import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import compression from 'compression';
import { Server } from 'socket.io';
import { ERAS, FORMATIONS, MENTALITIES, POOLS, STYLES, TEAM_COLORS } from './config.js';
import { PLAYERS } from './players.js';
import { analyzeSquad, autoAssignLineup, getDailyChallenge, simulateMatch } from './engine.js';
import { RoomManager } from './rooms.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distPath = path.resolve(__dirname, '../dist');

const app = express();
app.use(compression());
app.use(express.json({ limit: '256kb' }));

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' },
  pingInterval: 20000,
  pingTimeout: 25000
});

const roomManager = new RoomManager(io);
const socketMeta = new Map(); // socketId -> { code, managerId }

// Health check for Render & local verification
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'pitchbid', players: PLAYERS.length, time: new Date().toISOString() });
});

app.get('/api/rooms', (_req, res) => {
  res.json({ rooms: roomManager.getPublicRooms() });
});

app.get('/api/meta', (_req, res) => {
  res.json({
    pools: POOLS,
    eras: ERAS,
    formations: FORMATIONS,
    mentalities: MENTALITIES,
    styles: STYLES,
    teamColors: TEAM_COLORS,
    playerCount: PLAYERS.length
  });
});

app.get('/api/players', (req, res) => {
  const { pool = 'global', era = 'mixed', pos = 'ALL', tier = 'all', q = '' } = req.query;
  const query = String(q).trim().toLowerCase();
  const list = PLAYERS.filter((pl) => {
    if (pool !== 'global' && !pl.pools.includes(pool)) return false;
    if (era !== 'mixed' && pl.era !== era) return false;
    if (pos !== 'ALL' && pl.pos !== pos) return false;
    if (tier === '90+' && pl.ovr < 90) return false;
    if (tier === '80-89' && (pl.ovr < 80 || pl.ovr > 89)) return false;
    if (tier === '65-79' && pl.ovr >= 80) return false;
    if (query && !(`${pl.name} ${pl.club} ${pl.nation} ${pl.role} ${pl.tag}`.toLowerCase().includes(query))) return false;
    return true;
  }).sort((a, b) => b.ovr - a.ovr);
  res.json({ players: list, total: list.length });
});

app.get('/api/daily', (req, res) => {
  const dateStr = /^\d{4}-\d{2}-\d{2}$/.test(String(req.query.date || ''))
    ? String(req.query.date)
    : new Date().toISOString().slice(0, 10);
  res.json(getDailyChallenge(dateStr));
});

app.post('/api/daily/simulate', (req, res) => {
  const { date, selectedIds = [], formation = '4-3-3', mentality = 'balanced', style = 'tiki-taka', name = 'Your XI', color = '#10B981' } = req.body || {};
  const daily = getDailyChallenge(date);
  const byId = new Map(daily.market.map((p) => [p.id, p]));
  const picked = selectedIds.map((id) => byId.get(id)).filter(Boolean);
  if (picked.length !== 11) {
    return res.status(400).json({ error: 'Pick exactly 11 players to play the Daily Challenge.' });
  }
  const spent = picked.reduce((s, p) => s + p.price, 0);
  if (spent > daily.budget) {
    return res.status(400).json({ error: `Over budget ($${spent}/$${daily.budget}).` });
  }
  const userTeam = {
    id: 'daily-user',
    name: String(name).slice(0, 18) || 'Your XI',
    color,
    formation,
    mentality,
    style,
    squad: picked,
    lineup: autoAssignLineup(picked, formation)
  };
  const bossTeam = {
    id: 'daily-boss',
    name: daily.boss.name,
    color: daily.boss.color,
    formation: daily.boss.formation,
    mentality: daily.boss.mentality,
    style: daily.boss.style,
    squad: daily.boss.squad,
    lineup: daily.boss.lineup
  };

  // Best-of-3 Daily Showcase
  const legs = [
    simulateMatch(userTeam, bossTeam, { roundLabel: 'Match 1', knockout: false }),
    simulateMatch(bossTeam, userTeam, { roundLabel: 'Match 2', knockout: false }),
    simulateMatch(userTeam, bossTeam, { roundLabel: 'Decider', knockout: true })
  ];
  let userWins = 0;
  let bossWins = 0;
  if (legs[0].winner === 'A') userWins++; else if (legs[0].winner === 'B') bossWins++;
  if (legs[1].winner === 'B') userWins++; else if (legs[1].winner === 'A') bossWins++;
  if (legs[2].winner === 'A') userWins++; else if (legs[2].winner === 'B') bossWins++;

  res.json({
    wonSeries: userWins > bossWins,
    userWins,
    bossWins,
    spent,
    budget: daily.budget,
    userAnalysis: analyzeSquad(userTeam.squad, userTeam.lineup, formation, mentality, style),
    legs
  });
});

// Socket.IO Real-Time Auction Events
io.on('connection', (socket) => {
  socket.on('createRoom', (payload, cb) => {
    const { room, manager } = roomManager.createRoom({
      hostSocketId: socket.id,
      name: payload?.name,
      color: payload?.color,
      formation: payload?.formation,
      settings: payload?.settings
    });
    socket.join(room.code);
    socketMeta.set(socket.id, { code: room.code, managerId: manager.id });
    // Optionally seed bots immediately for Quick Play vs Bots
    const autoBots = Math.min(9, Math.max(0, Number(payload?.autoBots) || 0));
    for (let i = 0; i < autoBots; i++) roomManager.addBot(room);
    roomManager.broadcast(room);
    cb?.({ ok: true, code: room.code, managerId: manager.id, state: roomManager.serialize(room) });
  });

  socket.on('joinRoom', (payload, cb) => {
    const res = roomManager.joinRoom(payload?.code, {
      socketId: socket.id,
      name: payload?.name,
      color: payload?.color,
      formation: payload?.formation,
      reconnectId: payload?.reconnectId
    });
    if (res.error) return cb?.({ ok: false, error: res.error });
    socket.join(res.room.code);
    socketMeta.set(socket.id, { code: res.room.code, managerId: res.manager.id });
    roomManager.broadcast(res.room);
    cb?.({ ok: true, code: res.room.code, managerId: res.manager.id, state: roomManager.serialize(res.room) });
  });

  const getContext = () => {
    const meta = socketMeta.get(socket.id);
    if (!meta) return {};
    const room = roomManager.getRoom(meta.code);
    if (!room) return {};
    const manager = room.managers.find((m) => m.id === meta.managerId);
    return { room, manager };
  };

  socket.on('addBot', (_p, cb) => {
    const { room, manager } = getContext();
    if (!room || !manager?.isHost) return cb?.({ ok: false, error: 'Host only.' });
    const bot = roomManager.addBot(room);
    if (!bot) return cb?.({ ok: false, error: 'Room is full.' });
    roomManager.broadcast(room);
    cb?.({ ok: true });
  });

  socket.on('removeBot', (payload, cb) => {
    const { room, manager } = getContext();
    if (!room || !manager?.isHost) return cb?.({ ok: false });
    roomManager.removeBot(room, payload?.botId);
    roomManager.broadcast(room);
    cb?.({ ok: true });
  });

  socket.on('updateSettings', (payload, cb) => {
    const { room, manager } = getContext();
    if (!room || !manager?.isHost) return cb?.({ ok: false });
    roomManager.updateSettings(room, payload);
    roomManager.broadcast(room);
    cb?.({ ok: true });
  });

  socket.on('updateLobbyProfile', (payload) => {
    const { room, manager } = getContext();
    if (!room || !manager) return;
    roomManager.updateManagerLobby(room, manager, payload || {});
    roomManager.broadcast(room);
  });

  socket.on('startAuction', (_p, cb) => {
    const { room, manager } = getContext();
    if (!room || !manager?.isHost) return cb?.({ ok: false, error: 'Host only.' });
    const res = roomManager.startAuction(room);
    cb?.(res.error ? { ok: false, error: res.error } : { ok: true });
  });

  socket.on('setFormationReady', (payload) => {
    const { room, manager } = getContext();
    if (!room || !manager) return;
    roomManager.setFormationReady(room, manager, payload || {});
  });

  socket.on('forceStartWaves', () => {
    const { room, manager } = getContext();
    if (!room || !manager?.isHost || room.phase !== 'formation') return;
    roomManager.beginAuctionWaves(room);
  });

  socket.on('bid', (payload, cb) => {
    const { room, manager } = getContext();
    if (!room || !manager) return cb?.({ ok: false, error: 'Not in a room.' });
    const res = roomManager.placeBid(room, manager, payload?.amount);
    cb?.(res.error ? { ok: false, error: res.error } : { ok: true });
  });

  socket.on('pass', () => {
    const { room, manager } = getContext();
    if (!room || !manager) return;
    roomManager.passLot(room, manager);
  });

  socket.on('togglePause', () => {
    const { room, manager } = getContext();
    if (!room || !manager?.isHost) return;
    roomManager.togglePause(room);
  });

  socket.on('skipLot', () => {
    const { room, manager } = getContext();
    if (!room || !manager?.isHost) return;
    roomManager.skipLot(room);
  });

  socket.on('updateTactics', (payload) => {
    const { room, manager } = getContext();
    if (!room || !manager) return;
    roomManager.updateTactics(room, manager, payload || {});
  });

  socket.on('forceSimulate', () => {
    const { room, manager } = getContext();
    if (!room || !manager?.isHost) return;
    if (room.phase === 'tactics') roomManager.enterReviewPhase(room);
    else if (room.phase === 'review') roomManager.startSimulation(room);
  });

  socket.on('setReviewReady', (payload) => {
    const { room, manager } = getContext();
    if (!room || !manager) return;
    roomManager.setReviewReady(room, manager, payload?.ready !== false);
  });

  socket.on('sendChat', (payload) => {
    const { room, manager } = getContext();
    if (!room || !manager) return;
    roomManager.addChatMessage(room, manager, payload?.text);
  });

  socket.on('rematch', () => {
    const { room, manager } = getContext();
    if (!room || !manager?.isHost) return;
    roomManager.rematch(room);
  });

  socket.on('leaveRoom', () => {
    const { room, manager } = getContext();
    socketMeta.delete(socket.id);
    if (room && manager) {
      socket.leave(room.code);
      roomManager.leaveManager(room, manager.id);
    }
  });

  socket.on('disconnect', () => {
    const { room, manager } = getContext();
    socketMeta.delete(socket.id);
    if (room && manager) {
      manager.connected = false;
      roomManager.broadcast(room);
    }
  });
});

// Always serve real cached player portraits & stadium photography directly from public/
app.use('/players', express.static(path.resolve(__dirname, '../public/players'), { maxAge: '7d' }));
app.use('/images', express.static(path.resolve(__dirname, '../public/images'), { maxAge: '7d' }));

// Serve built frontend static files
app.use(express.static(distPath));

// SPA fallback (Express 5-safe middleware) — never return HTML for missing image assets!
app.use((req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/socket.io') || req.path.startsWith('/players/') || req.path.startsWith('/images/')) {
    return res.status(404).end();
  }
  res.sendFile(path.join(distPath, 'index.html'), (err) => {
    if (err) {
      res.status(200).send('PitchBid API is running. Run "npm run build" to compile the frontend.');
    }
  });
});

const PORT = Number(process.env.PORT) || 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`⚡ PitchBid server listening on http://localhost:${PORT} (${PLAYERS.length} players loaded)`);
});
