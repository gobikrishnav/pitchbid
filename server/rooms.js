import { BOT_PROFILES, FORMATIONS, POSITION_ORDER, TEAM_COLORS } from './config.js';
import { filterPlayers } from './players.js';
import { analyzeSquad, autoAssignLineup, runTournament } from './engine.js';

const rooms = new Map();

const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export function generateRoomCode() {
  let code = '';
  do {
    code = Array.from({ length: 5 }, () => CHARS[Math.floor(Math.random() * CHARS.length)]).join('');
  } while (rooms.has(code));
  return code;
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function sanitizeSettings(raw = {}) {
  const budget = Math.max(20, Math.min(9999, Number(raw.budget) || 100));
  const timerSec = [6, 10, 15].includes(Number(raw.timerSec)) ? Number(raw.timerSec) : 10;
  const capacity = Math.max(2, Math.min(10, Number(raw.capacity) || 10));
  return {
    pool: raw.pool || 'global',
    era: ['current', 'legend', 'mixed'].includes(raw.era) ? raw.era : 'current',
    budget,
    mode: raw.mode === 'blind' ? 'blind' : 'rated', // rated | blind
    auctionMode: raw.auctionMode === 'silent' ? 'silent' : 'classic',
    visibility: raw.visibility === 'public' ? 'public' : 'private',
    capacity,
    leagueRounds: Number(raw.leagueRounds) === 2 ? 2 : 1,
    revealOveralls: raw.revealOveralls !== false,
    format: ['auto', 'league', 'league-final', 'league-ko', 'double'].includes(raw.format) ? raw.format : 'auto',
    timerSec
  };
}

function countByPos(squad) {
  const c = { GK: 0, DEF: 0, MID: 0, FWD: 0 };
  for (const pl of squad) c[pl.pos] = (c[pl.pos] || 0) + 1;
  return c;
}

function getQuota(manager) {
  return (FORMATIONS[manager.formation] || FORMATIONS['4-3-3']).quota;
}

function needsPosition(manager, pos) {
  const c = countByPos(manager.squad);
  const q = getQuota(manager);
  return (c[pos] || 0) < (q[pos] || 0);
}

function remainingSlotsTotal(manager) {
  return Math.max(0, 11 - manager.squad.length);
}

export function maxAllowedBid(manager) {
  const rem = remainingSlotsTotal(manager);
  if (rem <= 0) return 0;
  return Math.max(0, manager.budget - (rem - 1));
}

export class RoomManager {
  constructor(io) {
    this.io = io;
    // Periodic cleanup of stale rooms (older than 4 hours with no activity)
    setInterval(() => {
      const now = Date.now();
      for (const [code, room] of rooms.entries()) {
        if (now - room.updatedAt > 4 * 60 * 60 * 1000) {
          this.clearTimers(room);
          rooms.delete(code);
        }
      }
    }, 10 * 60 * 1000).unref?.();
  }

  clearTimers(room) {
    if (room.tickTimer) {
      clearInterval(room.tickTimer);
      room.tickTimer = null;
    }
    if (room.botTimer) {
      clearTimeout(room.botTimer);
      room.botTimer = null;
    }
    if (room.nextLotTimer) {
      clearTimeout(room.nextLotTimer);
      room.nextLotTimer = null;
    }
    if (room.tacticsTimer) {
      clearInterval(room.tacticsTimer);
      room.tacticsTimer = null;
    }
    if (room.formationTimer) {
      clearInterval(room.formationTimer);
      room.formationTimer = null;
    }
    if (room.reviewTimer) {
      clearInterval(room.reviewTimer);
      room.reviewTimer = null;
    }
  }

  getRoom(code) {
    return rooms.get(String(code || '').toUpperCase().trim()) || null;
  }

  getPublicRooms() {
    const out = [];
    for (const room of rooms.values()) {
      if (room.phase === 'lobby' && room.settings.visibility === 'public' && room.managers.length < room.settings.capacity) {
        const host = room.managers.find((m) => m.isHost) || room.managers[0];
        out.push({
          code: room.code,
          hostName: host?.name || 'Host',
          count: room.managers.length,
          capacity: room.settings.capacity,
          pool: room.settings.pool,
          era: room.settings.era,
          mode: room.settings.mode,
          budget: room.settings.budget
        });
      }
    }
    return out.slice(0, 8);
  }

  leaveManager(room, managerId) {
    if (!room || !managerId) return;
    const idx = room.managers.findIndex((m) => m.id === managerId);
    if (idx < 0) return;
    const leaving = room.managers[idx];
    if (room.phase === 'lobby') {
      room.managers.splice(idx, 1);
      if (room.managers.filter((m) => !m.isBot).length === 0) {
        this.clearTimers(room);
        rooms.delete(room.code);
        return;
      }
      if (leaving.isHost) {
        const nextHost = room.managers.find((m) => !m.isBot);
        if (nextHost) nextHost.isHost = true;
      }
      this.pushFeed(room, `${leaving.name} left the lobby.`);
    } else {
      leaving.connected = false;
      this.pushFeed(room, `${leaving.name} disconnected.`);
    }
    room.updatedAt = Date.now();
    this.broadcast(room);
  }

  createRoom({ hostSocketId, name, color, formation, settings }) {
    const code = generateRoomCode();
    const safeColor = TEAM_COLORS.find((c) => c.hex === color)?.hex || TEAM_COLORS[0].hex;
    const safeForm = FORMATIONS[formation] ? formation : '4-3-3';
    const host = {
      id: `m-${Math.random().toString(36).slice(2, 9)}`,
      socketId: hostSocketId,
      name: String(name || 'Host FC').trim().slice(0, 18) || 'Host FC',
      color: safeColor,
      isHost: true,
      isBot: false,
      connected: true,
      formation: safeForm,
      mentality: 'balanced',
      style: 'tiki-taka',
      budget: sanitizeSettings(settings).budget,
      lastBid: 0,
      squad: [],
      lineup: [],
      ready: false
    };
    const room = {
      code,
      phase: 'lobby', // lobby | auction | tactics | results
      settings: sanitizeSettings(settings),
      managers: [host],
      poolQueue: { GK: [], DEF: [], MID: [], FWD: [] },
      usedPlayerIds: new Set(),
      posWaveIndex: 0,
      currentLot: null,
      paused: false,
      feed: [],
      topPurchases: [],
      chat: [],
      formationTimeLeft: 120,
      tacticsTimeLeft: 120,
      reviewTimeLeft: 40,
      tournament: null,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      tickTimer: null,
      botTimer: null,
      nextLotTimer: null,
      formationTimer: null,
      tacticsTimer: null,
      reviewTimer: null
    };
    rooms.set(code, room);
    return { room, manager: host };
  }

  joinRoom(code, { socketId, name, color, formation, reconnectId }) {
    const room = this.getRoom(code);
    if (!room) return { error: 'Lobby not found. Check the 5-character code.' };

    // Handle seamless reconnect by manager id
    if (reconnectId) {
      const existing = room.managers.find((m) => m.id === reconnectId && !m.isBot);
      if (existing) {
        existing.socketId = socketId;
        existing.connected = true;
        room.updatedAt = Date.now();
        return { room, manager: existing, reconnected: true };
      }
    }

    if (room.phase !== 'lobby') {
      return { error: 'This auction has already started.' };
    }
    if (room.managers.length >= 10) {
      return { error: 'Lobby is full (maximum 10 managers).' };
    }
    const usedColors = new Set(room.managers.map((m) => m.color));
    const chosen = TEAM_COLORS.find((c) => c.hex === color && !usedColors.has(c.hex))
      || TEAM_COLORS.find((c) => !usedColors.has(c.hex))
      || TEAM_COLORS[0];

    const manager = {
      id: `m-${Math.random().toString(36).slice(2, 9)}`,
      socketId,
      name: String(name || `Manager ${room.managers.length + 1}`).trim().slice(0, 18) || `Manager ${room.managers.length + 1}`,
      color: chosen.hex,
      isHost: false,
      isBot: false,
      connected: true,
      formation: FORMATIONS[formation] ? formation : '4-3-3',
      mentality: 'balanced',
      style: 'tiki-taka',
      budget: room.settings.budget,
      lastBid: 0,
      squad: [],
      lineup: [],
      ready: false
    };
    room.managers.push(manager);
    room.updatedAt = Date.now();
    this.pushFeed(room, `${manager.name} joined the lobby.`);
    return { room, manager };
  }

  addBot(room) {
    if (room.phase !== 'lobby' || room.managers.length >= 10) return null;
    const usedNames = new Set(room.managers.map((m) => m.name));
    const usedColors = new Set(room.managers.map((m) => m.color));
    const profile = BOT_PROFILES.find((bp) => !usedNames.has(bp.name)) || BOT_PROFILES[room.managers.length % BOT_PROFILES.length];
    const color = TEAM_COLORS.find((c) => !usedColors.has(c.hex))?.hex || '#38BDF8';
    const bot = {
      id: `bot-${Math.random().toString(36).slice(2, 8)}`,
      socketId: null,
      name: usedNames.has(profile.name) ? `${profile.name} ${room.managers.length}` : profile.name,
      color,
      isHost: false,
      isBot: true,
      personality: profile.personality,
      connected: true,
      formation: profile.formation,
      mentality: profile.mentality,
      style: profile.style,
      budget: room.settings.budget,
      lastBid: 0,
      squad: [],
      lineup: [],
      ready: true
    };
    room.managers.push(bot);
    room.updatedAt = Date.now();
    this.pushFeed(room, `AI Manager ${bot.name} entered the lobby.`);
    return bot;
  }

  removeBot(room, botId) {
    if (room.phase !== 'lobby') return;
    room.managers = room.managers.filter((m) => !(m.id === botId && m.isBot));
    room.updatedAt = Date.now();
  }

  updateManagerLobby(room, manager, { formation, color, name }) {
    if (formation && FORMATIONS[formation]) manager.formation = formation;
    if (color && TEAM_COLORS.some((c) => c.hex === color)) manager.color = color;
    if (name && room.phase === 'lobby') manager.name = String(name).trim().slice(0, 18) || manager.name;
    room.updatedAt = Date.now();
  }

  updateSettings(room, settings) {
    if (room.phase !== 'lobby') return;
    room.settings = sanitizeSettings(settings);
    for (const m of room.managers) m.budget = room.settings.budget;
    room.updatedAt = Date.now();
  }

  pushFeed(room, text, type = 'info') {
    room.feed.unshift({ id: Math.random().toString(36).slice(2, 8), text, type, ts: Date.now() });
    if (room.feed.length > 36) room.feed.length = 36;
  }

  preparePools(room) {
    const base = filterPlayers(room.settings.pool, room.settings.era);
    room.usedPlayerIds = new Set();
    room.poolQueue = { GK: [], DEF: [], MID: [], FWD: [] };
    for (const pos of POSITION_ORDER) {
      const subset = base.filter((p) => p.pos === pos);
      const source = subset.length >= 4 ? subset : filterPlayers('global', 'mixed').filter((p) => p.pos === pos);
      const elite = shuffle(source.filter((p) => p.ovr >= 88));
      const core = shuffle(source.filter((p) => p.ovr >= 80 && p.ovr < 88));
      const bargain = shuffle(source.filter((p) => p.ovr < 80));
      const mixed = [];
      const maxLen = Math.max(elite.length, core.length, bargain.length);
      for (let i = 0; i < maxLen; i++) {
        if (elite[i]) mixed.push(elite[i]);
        if (core[i]) mixed.push(core[i]);
        if (bargain[i]) mixed.push(bargain[i]);
      }
      room.poolQueue[pos] = mixed;
    }
  }

  refillPosition(room, pos) {
    const base = filterPlayers(room.settings.pool, room.settings.era).filter((p) => p.pos === pos && !room.usedPlayerIds.has(p.id));
    if (base.length) {
      room.poolQueue[pos] = shuffle(base);
      return;
    }
    const global = filterPlayers('global', 'mixed').filter((p) => p.pos === pos && !room.usedPlayerIds.has(p.id));
    room.poolQueue[pos] = shuffle(global.length ? global : filterPlayers('global', 'mixed').filter((p) => p.pos === pos));
  }

  startAuction(room) {
    if (room.managers.length < 2) return { error: 'At least 2 managers are required.' };
    this.clearTimers(room);
    // Step into the pre-auction "Choose your formation." phase first!
    room.phase = 'formation';
    room.paused = false;
    room.formationTimeLeft = 120;
    room.topPurchases = [];
    for (const m of room.managers) {
      m.budget = room.settings.budget;
      m.lastBid = 0;
      m.squad = [];
      m.lineup = [];
      m.ready = m.isBot;
    }
    this.pushFeed(room, 'Before the auction — choose your formation.', 'accent');
    this.broadcast(room);

    room.formationTimer = setInterval(() => {
      if (room.phase !== 'formation') return;
      room.formationTimeLeft -= 1;
      if (room.formationTimeLeft <= 0) {
        this.beginAuctionWaves(room);
      } else {
        this.io.to(room.code).emit('formationTimer', { timeLeft: room.formationTimeLeft });
      }
    }, 1000);
    return { ok: true };
  }

  setFormationReady(room, manager, { formation, mentality, ready }) {
    if (room.phase !== 'formation') return;
    if (formation && FORMATIONS[formation]) manager.formation = formation;
    if (mentality && ['cautious', 'balanced', 'aggressive'].includes(mentality)) manager.mentality = mentality;
    if (typeof ready === 'boolean') manager.ready = ready;
    room.updatedAt = Date.now();
    if (room.managers.every((m) => m.ready)) {
      this.beginAuctionWaves(room);
    } else {
      this.broadcast(room);
    }
  }

  beginAuctionWaves(room) {
    this.clearTimers(room);
    room.phase = 'auction';
    room.paused = false;
    room.posWaveIndex = 0;
    room.tournament = null;
    room.topPurchases = [];
    this.preparePools(room);
    room.feed = [];
    this.pushFeed(room, `Auction started! Pool: ${room.settings.pool.toUpperCase()} · ${room.settings.mode.toUpperCase()}`, 'accent');
    this.nextLot(room);
    this.broadcast(room);
  }

  pickNextPos(room) {
    for (let offset = 0; offset < POSITION_ORDER.length; offset++) {
      const idx = (room.posWaveIndex + offset) % POSITION_ORDER.length;
      const pos = POSITION_ORDER[idx];
      if (room.managers.some((m) => needsPosition(m, pos))) {
        room.posWaveIndex = idx;
        return pos;
      }
    }
    return null;
  }

  nextLot(room) {
    this.clearTimers(room);
    const pos = this.pickNextPos(room);
    if (!pos) {
      this.enterTacticsPhase(room);
      return;
    }
    if (!room.poolQueue[pos].length) this.refillPosition(room, pos);
    const player = room.poolQueue[pos].shift();
    if (!player) {
      this.enterTacticsPhase(room);
      return;
    }
    room.usedPlayerIds.add(player.id);

    const eligibleIds = room.managers.filter((m) => needsPosition(m, pos)).map((m) => m.id);
    const lot = {
      player,
      pos,
      currentBid: 0,
      highestBidderId: null,
      highestBidderName: null,
      sealedBids: {},
      timeLeft: room.settings.timerSec,
      eligibleIds,
      passedIds: [],
      sold: false,
      soldTo: null,
      soldPrice: 0,
      revealed: room.settings.mode === 'rated'
    };
    room.currentLot = lot;
    for (const m of room.managers) m.lastBid = 0;
    room.updatedAt = Date.now();

    // If only 1 manager still needs this position, award it immediately (no wasted bidding timer!)
    if (eligibleIds.length === 1) {
      const solo = room.managers.find((m) => m.id === eligibleIds[0]);
      const autoPrice = Math.min(1, solo?.budget || 0);
      lot.currentBid = autoPrice;
      lot.highestBidderId = solo?.id || null;
      lot.highestBidderName = solo?.name || null;
      this.pushFeed(room, `Last manager needing ${pos} — auto-assigned to ${solo?.name} for $${autoPrice}!`, 'accent');
      this.finalizeLot(room, true);
      return;
    }

    this.startLotTimer(room);
    this.scheduleBotBids(room);
    this.broadcast(room);
  }

  startLotTimer(room) {
    if (room.tickTimer) clearInterval(room.tickTimer);
    room.tickTimer = setInterval(() => {
      if (room.phase !== 'auction' || room.paused || !room.currentLot || room.currentLot.sold) return;
      room.currentLot.timeLeft -= 1;
      if (room.currentLot.timeLeft <= 0) {
        this.finalizeLot(room);
      } else {
        this.io.to(room.code).emit('timer', { timeLeft: room.currentLot.timeLeft });
      }
    }, 1000);
  }

  placeBid(room, manager, amount) {
    const lot = room.currentLot;
    if (room.phase !== 'auction' || !lot || lot.sold || room.paused) return { error: 'No active lot.' };
    if (!lot.eligibleIds.includes(manager.id)) return { error: `Your ${lot.pos} quota is already filled.` };
    const bid = Math.floor(Number(amount));
    const isSilent = room.settings.auctionMode === 'silent';
    const prevMine = lot.sealedBids?.[manager.id] || 0;
    const minBid = isSilent ? prevMine + 1 : lot.currentBid + 1;
    const maxBid = maxAllowedBid(manager);
    if (!Number.isFinite(bid) || bid < minBid) return { error: `Bid must be at least ${minBid}.` };
    if (bid > maxBid) return { error: `Max allowed bid is $${maxBid} (reserve $1 per remaining slot).` };

    lot.sealedBids[manager.id] = bid;
    manager.lastBid = bid;
    lot.passedIds = lot.passedIds.filter((id) => id !== manager.id);

    if (isSilent) {
      const top = Object.entries(lot.sealedBids).sort((a, b) => b[1] - a[1])[0];
      if (top) {
        const winMgr = room.managers.find((x) => x.id === top[0]);
        lot.currentBid = top[1];
        lot.highestBidderId = winMgr?.id || null;
        lot.highestBidderName = winMgr?.name || null;
      }
      room.updatedAt = Date.now();
      this.pushFeed(room, `${manager.name} placed a sealed bid.`, 'bid');
      const allActed = lot.eligibleIds.every((id) => lot.sealedBids[id] > 0 || lot.passedIds.includes(id));
      if (allActed) {
        this.finalizeLot(room);
        return { ok: true, instantWin: true };
      }
      this.scheduleBotBids(room);
      this.broadcast(room);
      return { ok: true };
    }

    lot.currentBid = bid;
    lot.highestBidderId = manager.id;
    lot.highestBidderName = manager.name;
    lot.timeLeft = room.settings.timerSec;
    room.updatedAt = Date.now();
    this.pushFeed(room, `${manager.name} bid $${bid} on ${lot.player.shortName}`, 'bid');

    // Instant win if NO other active eligible rival can afford bid + 1!
    const someoneCanOutbid = room.managers.some(
      (m) =>
        m.id !== manager.id &&
        lot.eligibleIds.includes(m.id) &&
        !lot.passedIds.includes(m.id) &&
        maxAllowedBid(m) >= bid + 1
    );
    if (!someoneCanOutbid) {
      this.pushFeed(room, `Unbeatable bid! No rival can afford $${bid + 1}.`, 'accent');
      this.finalizeLot(room);
      return { ok: true, instantWin: true };
    }

    this.scheduleBotBids(room);
    this.broadcast(room);
    return { ok: true };
  }

  passLot(room, manager) {
    const lot = room.currentLot;
    if (room.phase !== 'auction' || !lot || lot.sold) return;
    if (!lot.eligibleIds.includes(manager.id)) return;
    if (lot.highestBidderId === manager.id) return;
    if (!lot.passedIds.includes(manager.id)) {
      lot.passedIds.push(manager.id);
    }
    const activeContenders = lot.eligibleIds.filter((id) => {
      if (id === lot.highestBidderId || lot.passedIds.includes(id)) return false;
      const m = room.managers.find((x) => x.id === id);
      return m && maxAllowedBid(m) >= lot.currentBid + 1;
    });
    if (activeContenders.length === 0) {
      this.finalizeLot(room);
    } else {
      this.broadcast(room);
    }
  }

  scheduleBotBids(room) {
    if (room.botTimer) clearTimeout(room.botTimer);
    const lot = room.currentLot;
    if (!lot || lot.sold || room.paused) return;

    const botCandidates = room.managers.filter(
      (m) => m.isBot && lot.eligibleIds.includes(m.id) && m.id !== lot.highestBidderId && !lot.passedIds.includes(m.id)
    );
    if (!botCandidates.length) return;

    const delay = Math.min(Math.max(700, (room.settings.timerSec || 10) * 240), 850 + Math.floor(Math.random() * 1450));
    room.botTimer = setTimeout(() => {
      if (room.phase !== 'auction' || room.paused || !room.currentLot || room.currentLot !== lot || lot.sold) return;
      // Pick one interested bot
      const shuffled = shuffle(botCandidates);
      for (const bot of shuffled) {
        const cap = this.computeBotValuation(room, bot, lot.player);
        const maxAllow = maxAllowedBid(bot);
        const effectiveCap = Math.min(cap, maxAllow);
        const nextBid = lot.currentBid + (effectiveCap - lot.currentBid >= 6 && Math.random() < 0.35 ? 2 : 1);
        if (nextBid <= effectiveCap) {
          this.placeBid(room, bot, nextBid);
          return;
        }
        // Bot passes cleanly if price exceeded valuation
        if (!lot.passedIds.includes(bot.id)) lot.passedIds.push(bot.id);
      }
      const activeContenders = lot.eligibleIds.filter((id) => {
        if (id === lot.highestBidderId || lot.passedIds.includes(id)) return false;
        const m = room.managers.find((x) => x.id === id);
        return m && maxAllowedBid(m) >= lot.currentBid + 1;
      });
      if (activeContenders.length === 0) {
        this.finalizeLot(room);
      } else {
        this.broadcast(room);
      }
    }, delay);
  }

  computeBotValuation(room, bot, player) {
    const startBudget = room.settings.budget;
    const remSlots = remainingSlotsTotal(bot);
    const maxSafe = maxAllowedBid(bot);
    if (remSlots <= 0 || maxSafe <= 0) return 0;

    // Role/position synergy check for bot squad needs
    const quota = getQuota(bot);
    const counts = countByPos(bot.squad);
    const posNeed = (quota[player.pos] || 1) - (counts[player.pos] || 0);
    const scarcityBonus = posNeed === 1 ? 1.14 : posNeed >= 3 ? 0.96 : 1.02;

    // Smart Footbauction-style valuation calibrated to player OVR, remaining slots & budget pace
    const ovr = room.settings.mode === 'blind'
      ? player.ovr + (Math.random() * 5 - 2.5) // realistic scouting intuition without x-ray
      : player.ovr;

    // Tiered share of total starting budget scaled cleanly against average budget per remaining slot
    let tierMult = 0.65;
    if (ovr >= 95) tierMult = 2.65;
    else if (ovr >= 92) tierMult = 2.15;
    else if (ovr >= 89) tierMult = 1.65;
    else if (ovr >= 86) tierMult = 1.25;
    else if (ovr >= 83) tierMult = 0.9;
    else tierMult = 0.55;

    if (bot.personality === 'big-spender' && ovr >= 89) tierMult *= 1.22;
    if (bot.personality === 'value') tierMult *= 0.84;
    if (bot.personality === 'scout' && (player.attrs.pac >= 90 || player.attrs.vis >= 90)) tierMult *= 1.14;
    if (bot.personality === 'tactician' && (player.attrs.pas >= 88 || player.attrs.def >= 88)) tierMult *= 1.14;

    const avgBudgetLeft = bot.budget / Math.max(1, remSlots);
    const expectedRemainingBudget = (startBudget / 11) * remSlots;
    const paceFactor = Math.max(0.65, Math.min(1.45, bot.budget / Math.max(1, expectedRemainingBudget)));

    const rawTarget = Math.round(avgBudgetLeft * tierMult * paceFactor * scarcityBonus * (0.9 + Math.random() * 0.2));
    return Math.min(maxSafe, Math.max(1, Math.min(Math.round(bot.budget * 0.5), rawTarget)));
  }

  addChatMessage(room, manager, text) {
    const clean = String(text || '').trim().slice(0, 180);
    if (!clean) return;
    room.chat = [
      ...(room.chat || []),
      { id: Math.random().toString(36).slice(2, 8), sender: manager.name, color: manager.color, text: clean, ts: Date.now() }
    ].slice(-40);
    room.updatedAt = Date.now();
    this.broadcast(room);
  }

  finalizeLot(room, quickAuto = false) {
    const lot = room.currentLot;
    if (!lot || lot.sold) return;
    this.clearTimers(room);

    // If nobody bid, auto-assign to an eligible manager at $1 (prefers least filled / highest budget)
    let winner = room.managers.find((m) => m.id === lot.highestBidderId);
    let price = lot.currentBid;
    if (!winner) {
      const eligible = room.managers
        .filter((m) => lot.eligibleIds.includes(m.id))
        .sort((a, b) => b.budget - a.budget || a.squad.length - b.squad.length);
      winner = eligible[0];
      price = Math.min(1, winner?.budget || 0);
      if (winner) {
        this.pushFeed(room, `No bids — ${lot.player.shortName} assigned to ${winner.name} ($${price})`, 'info');
      }
    } else if (!quickAuto) {
      this.pushFeed(room, `SOLD! ${lot.player.shortName} → ${winner.name} for $${price}`, 'sold');
    }

    if (winner) {
      winner.budget = Math.max(0, winner.budget - price);
      winner.squad.push({ ...lot.player, paid: price });
      room.topPurchases = [
        ...(room.topPurchases || []),
        { id: lot.player.id, name: lot.player.name, shortName: lot.player.shortName, photo: lot.player.photo, buyer: winner.name, buyerColor: winner.color, price }
      ]
        .sort((a, b) => b.price - a.price)
        .slice(0, 5);
    }

    lot.sold = true;
    lot.soldTo = winner ? { id: winner.id, name: winner.name, color: winner.color } : null;
    lot.soldPrice = price;
    lot.revealed = true;
    lot.timeLeft = 0;
    room.updatedAt = Date.now();
    this.broadcast(room);

    room.nextLotTimer = setTimeout(() => {
      if (room.phase === 'auction') this.nextLot(room);
    }, quickAuto ? 950 : room.settings.mode === 'blind' ? 2000 : 1350);
  }

  togglePause(room) {
    if (room.phase !== 'auction') return;
    room.paused = !room.paused;
    this.pushFeed(room, room.paused ? 'Auction paused by host.' : 'Auction resumed by host.');
    if (!room.paused) this.scheduleBotBids(room);
    this.broadcast(room);
  }

  skipLot(room) {
    if (room.phase !== 'auction' || !room.currentLot || room.currentLot.sold) return;
    this.finalizeLot(room);
  }

  enterTacticsPhase(room) {
    this.clearTimers(room);
    room.phase = 'tactics';
    room.currentLot = null;
    room.tacticsTimeLeft = 120;
    for (const m of room.managers) {
      m.lineup = autoAssignLineup(m.squad, m.formation);
      m.ready = m.isBot;
    }
    this.pushFeed(room, 'Set your lineup — move players into their best roles.', 'accent');
    this.broadcast(room);

    room.tacticsTimer = setInterval(() => {
      if (room.phase !== 'tactics') return;
      room.tacticsTimeLeft -= 1;
      if (room.tacticsTimeLeft <= 0) {
        this.enterReviewPhase(room);
      } else {
        this.io.to(room.code).emit('tacticsTimer', { timeLeft: room.tacticsTimeLeft });
      }
    }, 1000);
  }

  enterReviewPhase(room) {
    this.clearTimers(room);
    room.phase = 'review';
    room.reviewTimeLeft = 40;
    for (const m of room.managers) {
      m.ready = m.isBot;
    }
    this.pushFeed(room, 'Squads are locked! Review every lineup before simulation.', 'accent');
    this.broadcast(room);

    room.reviewTimer = setInterval(() => {
      if (room.phase !== 'review') return;
      room.reviewTimeLeft -= 1;
      if (room.reviewTimeLeft <= 0) {
        this.startSimulation(room);
      } else {
        this.io.to(room.code).emit('reviewTimer', { timeLeft: room.reviewTimeLeft });
      }
    }, 1000);
  }

  setReviewReady(room, manager, ready = true) {
    if (room.phase !== 'review') return;
    manager.ready = Boolean(ready);
    room.updatedAt = Date.now();
    if (room.managers.every((m) => m.ready)) {
      this.startSimulation(room);
    } else {
      this.broadcast(room);
    }
  }

  updateTactics(room, manager, { formation, mentality, style, lineup, ready }) {
    if (room.phase !== 'tactics') return;
    if (formation && FORMATIONS[formation]) {
      manager.formation = formation;
      if (!lineup) manager.lineup = autoAssignLineup(manager.squad, formation);
    }
    if (mentality) manager.mentality = mentality;
    if (style) manager.style = style;
    if (Array.isArray(lineup) && lineup.length === 11) {
      const validIds = new Set(manager.squad.map((p) => p.id));
      if (lineup.every((id) => validIds.has(id))) manager.lineup = lineup;
    }
    if (typeof ready === 'boolean') manager.ready = ready;
    room.updatedAt = Date.now();

    if (room.managers.every((m) => m.ready)) {
      this.enterReviewPhase(room);
    } else {
      this.broadcast(room);
    }
  }

  startSimulation(room) {
    this.clearTimers(room);
    let effectiveFormat = room.settings.format;
    if (effectiveFormat === 'auto') {
      effectiveFormat = room.settings.leagueRounds === 2 ? 'double' : 'league-ko';
    }
    room.tournament = runTournament(room.managers, effectiveFormat);
    room.phase = 'results';
    room.updatedAt = Date.now();
    this.pushFeed(room, `🏆 ${room.tournament.champion.name} won the PitchBid Cup!`, 'sold');
    this.broadcast(room);
  }

  rematch(room) {
    this.clearTimers(room);
    room.phase = 'lobby';
    room.currentLot = null;
    room.tournament = null;
    room.paused = false;
    for (const m of room.managers) {
      m.budget = room.settings.budget;
      m.squad = [];
      m.lineup = [];
      m.ready = m.isBot;
    }
    this.pushFeed(room, 'Lobby reset for a rematch!');
    this.broadcast(room);
  }

  serialize(room) {
    const hideRatings = room.phase === 'auction' && room.settings.mode === 'blind';
    const redactPlayer = (pl, forceReveal = false) => {
      if (!hideRatings || forceReveal) return pl;
      return {
        id: pl.id,
        name: pl.name,
        shortName: pl.shortName,
        club: pl.club,
        clubColors: pl.clubColors,
        nation: pl.nation,
        number: pl.number,
        pos: pl.pos,
        role: pl.role,
        altRoles: pl.altRoles,
        era: pl.era,
        tier: 'mystery',
        ovr: null,
        attrs: null,
        tag: 'Blind Mode Hidden',
        photo: pl.photo || null,
        portrait: pl.portrait,
        hidden: true
      };
    };

    const hideSilent = room.phase === 'auction' && room.settings.auctionMode === 'silent' && room.currentLot && !room.currentLot.sold;
    const currentLot = room.currentLot
      ? {
          ...room.currentLot,
          currentBid: hideSilent ? 0 : room.currentLot.currentBid,
          highestBidderId: hideSilent ? null : room.currentLot.highestBidderId,
          highestBidderName: hideSilent ? null : room.currentLot.highestBidderName,
          sealedCount: Object.keys(room.currentLot.sealedBids || {}).length,
          player: redactPlayer(room.currentLot.player, room.currentLot.revealed)
        }
      : null;

    return {
      code: room.code,
      phase: room.phase,
      settings: room.settings,
      paused: room.paused,
      formationTimeLeft: room.formationTimeLeft,
      tacticsTimeLeft: room.tacticsTimeLeft,
      reviewTimeLeft: room.reviewTimeLeft,
      topPurchases: room.topPurchases || [],
      chat: room.chat || [],
      feed: room.feed.slice(0, 18),
      currentLot,
      managers: room.managers.map((m) => {
        const counts = countByPos(m.squad);
        const quota = getQuota(m);
        const analysis = room.phase === 'tactics' || room.phase === 'review' || room.phase === 'results'
          ? analyzeSquad(m.squad, m.lineup, m.formation, m.mentality, m.style)
          : null;
        return {
          id: m.id,
          name: m.name,
          color: m.color,
          isHost: m.isHost,
          isBot: m.isBot,
          personality: m.personality || null,
          connected: m.connected,
          formation: m.formation,
          mentality: m.mentality,
          style: m.style,
          budget: m.budget,
          lastBid: hideSilent && m.socketId ? (room.currentLot.sealedBids?.[m.id] || 0) : hideSilent ? 0 : (m.lastBid || 0),
          maxBid: maxAllowedBid(m),
          counts,
          quota,
          ready: m.ready,
          squad: m.squad.map((pl) => redactPlayer(pl, room.phase !== 'auction' || room.settings.revealOveralls)),
          lineup: m.lineup,
          analysis: analysis && (!hideRatings && (room.settings.mode === 'rated' || room.settings.revealOveralls || room.phase === 'review' || room.phase === 'results'))
            ? {
                overall: analysis.overall,
                gk: analysis.gk,
                def: analysis.def,
                mid: analysis.mid,
                atk: analysis.atk,
                chemistry: analysis.chemistry,
                avgStats: analysis.avgStats,
                weakLink: analysis.weakLink,
                star: analysis.star
              }
            : null
        };
      }),
      tournament: room.tournament
    };
  }

  broadcast(room) {
    this.io.to(room.code).emit('roomState', this.serialize(room));
  }
}
