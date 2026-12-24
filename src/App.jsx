import React, { useEffect, useRef, useState } from 'react';
import { Calendar, Compass, Gavel, LogOut, Users, Volume2, VolumeX } from 'lucide-react';
import HomeView from './components/HomeView.jsx';
import LobbyView from './components/LobbyView.jsx';
import FormationSelectView from './components/FormationSelectView.jsx';
import AuctionView from './components/AuctionView.jsx';
import TacticsView from './components/TacticsView.jsx';
import ReviewView from './components/ReviewView.jsx';
import ResultsView from './components/ResultsView.jsx';
import DailyView from './components/DailyView.jsx';
import DatabaseView from './components/DatabaseView.jsx';
import { getSocket } from './utils/socket.js';
import { setSoundEnabled } from './utils/sound.js';

export default function App() {
  const [meta, setMeta] = useState(null);
  const [view, setView] = useState('home'); // home | daily | players | room
  const [room, setRoom] = useState(null);
  const [myId, setMyId] = useState(null);
  const [timeLeft, setTimeLeft] = useState(10);
  const [formationTimeLeft, setFormationTimeLeft] = useState(120);
  const [tacticsTimeLeft, setTacticsTimeLeft] = useState(120);
  const [reviewTimeLeft, setReviewTimeLeft] = useState(40);
  const [soundOn, setSoundOn] = useState(true);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const notify = (msg, kind = 'ok') => {
    setToast({ msg, kind });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    fetch('/api/meta')
      .then((r) => r.json())
      .then((d) => setMeta(d))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const socket = getSocket();

    const onRoomState = (next) => {
      setRoom(next);
      if (next?.currentLot) setTimeLeft(next.currentLot.timeLeft ?? 10);
      if (typeof next?.formationTimeLeft === 'number') setFormationTimeLeft(next.formationTimeLeft);
      if (typeof next?.tacticsTimeLeft === 'number') setTacticsTimeLeft(next.tacticsTimeLeft);
      if (typeof next?.reviewTimeLeft === 'number') setReviewTimeLeft(next.reviewTimeLeft);
    };
    const onTimer = ({ timeLeft: t }) => setTimeLeft(t);
    const onFormationTimer = ({ timeLeft: t }) => setFormationTimeLeft(t);
    const onTacticsTimer = ({ timeLeft: t }) => setTacticsTimeLeft(t);
    const onReviewTimer = ({ timeLeft: t }) => setReviewTimeLeft(t);

    socket.on('roomState', onRoomState);
    socket.on('timer', onTimer);
    socket.on('formationTimer', onFormationTimer);
    socket.on('tacticsTimer', onTacticsTimer);
    socket.on('reviewTimer', onReviewTimer);

    // Handle invite URL ?room=XXXXX
    const params = new URLSearchParams(window.location.search);
    const inviteCode = params.get('room');
    if (inviteCode) {
      const savedName = localStorage.getItem('pitchbid_name') || 'Guest FC';
      const savedId = localStorage.getItem(`pitchbid_mgr_${inviteCode.toUpperCase()}`);
      socket.emit('joinRoom', { code: inviteCode, name: savedName, reconnectId: savedId }, (res) => {
        if (res?.ok) {
          setRoom(res.state);
          setMyId(res.managerId);
          setView('room');
          localStorage.setItem(`pitchbid_mgr_${res.code}`, res.managerId);
          notify(`Joined lobby ${res.code}!`);
        } else {
          notify(res?.error || 'Could not join room from link.', 'error');
        }
      });
    }

    return () => {
      socket.off('roomState', onRoomState);
      socket.off('timer', onTimer);
      socket.off('formationTimer', onFormationTimer);
      socket.off('tacticsTimer', onTacticsTimer);
      socket.off('reviewTimer', onReviewTimer);
    };
  }, []);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
  };

  const createLobby = (name, autoBots = 0, pool = 'global') => {
    const socket = getSocket();
    socket.emit('createRoom', { name: name || 'Host FC', autoBots, settings: { pool } }, (res) => {
      if (res?.ok) {
        setRoom(res.state);
        setMyId(res.managerId);
        setView('room');
        localStorage.setItem(`pitchbid_mgr_${res.code}`, res.managerId);
        window.history.replaceState({}, '', `/?room=${res.code}`);
        notify(autoBots ? `Quick Play lobby ${res.code} ready with ${autoBots} AI bots!` : `Private lobby ${res.code} created!`);
      } else {
        notify(res?.error || 'Failed to create room.', 'error');
      }
    });
  };

  const joinLobby = (code, name) => {
    const socket = getSocket();
    const upper = code.toUpperCase();
    const reconnectId = localStorage.getItem(`pitchbid_mgr_${upper}`);
    socket.emit('joinRoom', { code: upper, name: name || 'Guest FC', reconnectId }, (res) => {
      if (res?.ok) {
        setRoom(res.state);
        setMyId(res.managerId);
        setView('room');
        localStorage.setItem(`pitchbid_mgr_${res.code}`, res.managerId);
        window.history.replaceState({}, '', `/?room=${res.code}`);
        notify(`Joined lobby ${res.code}!`);
      } else {
        notify(res?.error || 'Lobby not found.', 'error');
      }
    });
  };

  const leaveRoom = () => {
    getSocket().emit('leaveRoom');
    setRoom(null);
    setMyId(null);
    setView('home');
    window.history.replaceState({}, '', '/');
  };

  const socket = getSocket();

  return (
    <div className="app-shell">
      <header className="navbar">
        <div className="navbar-inner">
          <button className="brand" onClick={() => setView(room ? 'room' : 'home')}>
            <div className="brand-ball">
              <svg width="32" height="32" viewBox="0 0 36 36" aria-hidden="true">
                <circle cx="18" cy="18" r="16" fill="#f4f4f6" stroke="#27272b" strokeWidth="1.5" />
                <polygon points="18,10 25,15 22,23 14,23 11,15" fill="#18181b" />
                <path d="M18 2v8M32 13l-7 2M27 30l-5-7M9 30l5-7M4 13l7 2" stroke="#18181b" strokeWidth="1.6" />
              </svg>
            </div>
            <div className="brand-name">
              pitch<span>bid</span>
            </div>
          </button>

          <nav className="nav-links" aria-label="Main navigation">
            <button
              className={`nav-btn ${view === 'home' && !room ? 'active' : ''}`}
              onClick={() => setView('home')}
            >
              <Gavel size={14} /> Play
            </button>
            {room && (
              <button
                className={`nav-btn ${view === 'room' ? 'active' : ''}`}
                onClick={() => setView('room')}
              >
                <Users size={15} /> Room {room.code}
              </button>
            )}
            <button
              className={`nav-btn ${view === 'daily' ? 'active' : ''}`}
              onClick={() => setView('daily')}
            >
              <Calendar size={15} /> Daily
            </button>
            <button
              className={`nav-btn ${view === 'players' ? 'active' : ''}`}
              onClick={() => setView('players')}
            >
              <Compass size={15} /> Players
            </button>
          </nav>

          <div className="nav-right">
            <button className="icon-btn" onClick={toggleSound} title={soundOn ? 'Mute sound FX' : 'Enable sound FX'}>
              {soundOn ? <Volume2 size={17} /> : <VolumeX size={17} />}
            </button>
            {room && (
              <button className="btn btn-secondary btn-sm" onClick={leaveRoom}>
                <LogOut size={14} /> Leave
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="page">
        {view === 'home' && (
          <HomeView
            meta={meta}
            onQuickPlay={(name) => createLobby(name, 3, 'global')}
            onCreateLobby={(name, pool) => createLobby(name, 0, pool || 'global')}
            onJoinLobby={joinLobby}
            onNavigate={setView}
          />
        )}

        {view === 'daily' && <DailyView meta={meta} onNotify={notify} />}

        {view === 'players' && <DatabaseView meta={meta} />}

        {view === 'room' && room && room.phase === 'lobby' && (
          <LobbyView
            room={room}
            myId={myId}
            meta={meta}
            onUpdateSettings={(s) => socket.emit('updateSettings', s)}
            onUpdateProfile={(p) => socket.emit('updateLobbyProfile', p)}
            onAddBot={() => socket.emit('addBot', {}, (r) => r && !r.ok && notify(r.error, 'error'))}
            onRemoveBot={(botId) => socket.emit('removeBot', { botId })}
            onStartAuction={() => socket.emit('startAuction', {}, (r) => r && !r.ok && notify(r.error, 'error'))}
            onLeave={leaveRoom}
            onNotify={notify}
          />
        )}

        {view === 'room' && room && room.phase === 'formation' && (
          <FormationSelectView
            room={room}
            myId={myId}
            meta={meta}
            timeLeft={formationTimeLeft}
            onSetReady={(payload) => socket.emit('setFormationReady', payload)}
            onForceStart={() => socket.emit('forceStartWaves')}
            onLeave={leaveRoom}
          />
        )}

        {view === 'room' && room && room.phase === 'auction' && (
          <AuctionView
            room={room}
            myId={myId}
            meta={meta}
            timeLeft={timeLeft}
            onBid={(amount) => socket.emit('bid', { amount }, (r) => r && !r.ok && notify(r.error, 'error'))}
            onPass={() => socket.emit('pass')}
            onTogglePause={() => socket.emit('togglePause')}
            onSkipLot={() => socket.emit('skipLot')}
            onSendChat={(text) => socket.emit('sendChat', { text })}
            onLeave={leaveRoom}
          />
        )}

        {view === 'room' && room && room.phase === 'tactics' && (
          <TacticsView
            room={room}
            myId={myId}
            meta={meta}
            tacticsTimeLeft={tacticsTimeLeft}
            onUpdateTactics={(patch) => socket.emit('updateTactics', patch)}
            onForceSimulate={() => socket.emit('forceSimulate')}
          />
        )}

        {view === 'room' && room && room.phase === 'review' && (
          <ReviewView
            room={room}
            myId={myId}
            meta={meta}
            timeLeft={reviewTimeLeft}
            onSetReady={(ready) => socket.emit('setReviewReady', { ready })}
            onForceSim={() => socket.emit('forceSimulate')}
            onLeave={leaveRoom}
          />
        )}

        {view === 'room' && room && room.phase === 'results' && (
          <ResultsView
            room={room}
            myId={myId}
            meta={meta}
            onRematch={() => socket.emit('rematch')}
          />
        )}
      </main>

      <footer style={{ borderTop: '1px solid var(--line)', padding: '18px 20px', textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-dim)' }}>
        PitchBid — Free live football auction &amp; tactics simulator · Portraits via Wikimedia Commons / Wikipedia · Ready for Render
      </footer>

      {toast && <div className={`toast ${toast.kind === 'error' ? 'error' : ''}`}>{toast.msg}</div>}
    </div>
  );
}
