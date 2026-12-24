import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bot,
  Calendar,
  Compass,
  Eye,
  EyeOff,
  Gavel,
  Shield,
  Trophy,
  Users
} from 'lucide-react';
import PlayerCard from './PlayerCard.jsx';
import PlayerModal from './PlayerModal.jsx';

const SHOWCASE_IDS = ['fwd-messi', 'fwd-mbappe', 'fwd-haaland'];
const MARQUEE_IDS = [
  'fwd-pele', 'mid-maradona', 'mid-zidane', 'fwd-r9', 'fwd-cr7', 'def-maldini',
  'gk-buffon', 'fwd-ronaldinho', 'fwd-henry', 'fwd-yamal', 'mid-bellingham',
  'fwd-salah', 'mid-rodri', 'mid-kdb', 'def-vandijk', 'fwd-vini'
];

const POOL_STARS = {
  global: ['fwd-messi', 'fwd-cr7', 'fwd-mbappe'],
  epl: ['fwd-haaland', 'fwd-salah', 'def-vandijk'],
  laliga: ['fwd-messi', 'fwd-mbappe', 'fwd-yamal'],
  seriea: ['def-maldini', 'gk-buffon', 'fwd-lautaro'],
  bundesliga: ['fwd-kane', 'mid-musiala', 'mid-wirtz'],
  ligue1: ['gk-donnarumma', 'def-hakimi', 'fwd-dembele'],
  ucl: ['fwd-cr7', 'mid-zidane', 'mid-bellingham'],
  worldcup: ['fwd-pele', 'mid-maradona', 'fwd-r9'],
  southamerica: ['fwd-ronaldinho', 'fwd-neymar', 'mid-zico']
};

export default function HomeView({
  meta,
  onQuickPlay,
  onCreateLobby,
  onJoinLobby,
  onNavigate
}) {
  const [previewBlind, setPreviewBlind] = useState(false);
  const [showcaseIdx, setShowcaseIdx] = useState(0);
  const [playerMap, setPlayerMap] = useState(new Map());
  const [joinCode, setJoinCode] = useState('');
  const [myName, setMyName] = useState(() => localStorage.getItem('pitchbid_name') || 'Gaffer');
  const [justFlipped, setJustFlipped] = useState(false);
  const [dossier, setDossier] = useState(null);
  const [publicRooms, setPublicRooms] = useState([]);

  useEffect(() => {
    fetch('/api/players')
      .then((r) => r.json())
      .then((data) => {
        setPlayerMap(new Map((data?.players || []).map((p) => [p.id, p])));
      })
      .catch(() => {});
    fetch('/api/rooms')
      .then((r) => r.json())
      .then((d) => setPublicRooms(d?.rooms || []))
      .catch(() => {});
  }, []);

  const showcaseList = SHOWCASE_IDS.map((id) => playerMap.get(id)).filter(Boolean);
  const marqueeList = MARQUEE_IDS.map((id) => playerMap.get(id)).filter(Boolean);
  const activePlayer = showcaseList[showcaseIdx] || null;

  const handleToggleMode = (blind) => {
    if (blind === previewBlind) return;
    setPreviewBlind(blind);
    setJustFlipped(true);
    setTimeout(() => setJustFlipped(false), 540);
  };

  const saveName = (val) => {
    setMyName(val);
    localStorage.setItem('pitchbid_name', val);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* ─── Hero with REAL Santiago Bernabéu Matchday Photograph ─── */}
      <section className="home-hero hero-photo-bg">
        <img
          src="/images/stadium-auction.jpg"
          alt="Packed football stadium"
          className="hero-real-photo"
        />
        <div className="hero-photo-scrim" />

        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="pill pill-emerald">
              <span className="live-dot" /> Live Multiplayer · No Sign-Up
            </span>
            <span className="pill" style={{ background: 'rgba(11,14,18,0.72)' }}>
              {meta?.playerCount || 900}+ Real Players · 100% Real Photos
            </span>
          </div>

          <h1 className="hero-title">
            Bid on real players.<br />
            <span>Build your XI.</span><br />
            Lift the trophy.
          </h1>

          <p className="hero-sub">
            Private transfer-room auctions for 2–10 friends or smart AI bots. Draft through GK → DEF → MID → FWD with a resetting shot clock, arrange your tactics on the pitch, and watch every match play out automatically.
          </p>

          {/* Compact Glassy Play Console */}
          <div className="play-console">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto auto', gap: 8, alignItems: 'center' }}>
              <input
                className="input"
                placeholder="Your club / manager name"
                value={myName}
                maxLength={18}
                onChange={(e) => saveName(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') onCreateLobby(myName, 'global'); }}
              />
              <button className="btn btn-primary" onClick={() => onCreateLobby(myName, 'global')}>
                <Gavel size={15} /> Create Lobby
              </button>
              <button className="btn btn-secondary" onClick={() => onQuickPlay(myName)}>
                <Bot size={15} /> vs AI Bots
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '148px auto 1fr auto', gap: 8, alignItems: 'center' }}>
              <input
                className="input tabular"
                style={{ textTransform: 'uppercase', letterSpacing: '0.12em', fontWeight: 700 }}
                placeholder="ROOM CODE"
                maxLength={5}
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                onKeyDown={(e) => { if (e.key === 'Enter' && joinCode.trim().length >= 4) onJoinLobby(joinCode.trim(), myName); }}
              />
              <button
                className="btn btn-secondary"
                disabled={joinCode.trim().length < 4}
                onClick={() => onJoinLobby(joinCode.trim(), myName)}
              >
                <Users size={15} /> Join
              </button>
              <div />
              <button className="btn btn-gold btn-sm" onClick={() => onNavigate('daily')}>
                <Calendar size={14} /> Daily Challenge
              </button>
            </div>
          </div>

          <div className="hero-stats">
            <div className="hero-stat tabular">
              <strong>{meta?.playerCount || 900}+</strong>
              <span>Verified Photos</span>
            </div>
            <div className="hero-stat tabular">
              <strong>9</strong>
              <span>League Pools</span>
            </div>
            <div className="hero-stat tabular">
              <strong>10</strong>
              <span>Formations</span>
            </div>
            <div className="hero-stat tabular">
              <strong>2–10</strong>
              <span>Friends or Bots</span>
            </div>
          </div>
        </div>

        {/* Interactive Fanned 3-Card Real-Photo Collector Stack */}
        <div className="showcase-wrap">
          <div className="mode-switch">
            <button className={!previewBlind ? 'active' : ''} onClick={() => handleToggleMode(false)}>
              <Eye size={13} /> Rated Card
            </button>
            <button className={previewBlind ? 'blind-active' : ''} onClick={() => handleToggleMode(true)}>
              <EyeOff size={13} /> Blind Ratings
            </button>
          </div>

          <div className="card-stack">
            {showcaseList.map((sp, i) => {
              const offset = (i - showcaseIdx + showcaseList.length) % showcaseList.length;
              const isFront = offset === 0;
              const tx = offset === 1 ? 66 : offset === 2 ? -66 : 0;
              const rot = offset === 1 ? 8 : offset === 2 ? -8 : 0;
              const sc = isFront ? 1 : 0.84;
              return (
                <div
                  key={sp.id}
                  onClick={() => {
                    if (isFront) setDossier(sp);
                    else {
                      setShowcaseIdx(i);
                      setJustFlipped(true);
                      setTimeout(() => setJustFlipped(false), 500);
                    }
                  }}
                  style={{
                    position: isFront ? 'relative' : 'absolute',
                    top: 0,
                    left: isFront ? 0 : '50%',
                    transform: isFront
                      ? `scale(${sc})`
                      : `translateX(calc(-50% + ${tx}px)) rotate(${rot}deg) scale(${sc})`,
                    zIndex: isFront ? 10 : 5 - offset,
                    opacity: isFront ? 1 : 0.78,
                    filter: isFront ? 'none' : 'brightness(0.72)',
                    transition: 'all 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
                    cursor: 'pointer'
                  }}
                >
                  <PlayerCard
                    player={sp}
                    size="lg"
                    blind={isFront && previewBlind}
                    justRevealed={isFront && justFlipped}
                  />
                </div>
              );
            })}
          </div>

          <div style={{ display: 'flex', gap: 6 }}>
            {showcaseList.map((sp, i) => (
              <button
                key={sp.id}
                className={`chip ${showcaseIdx === i ? 'active' : ''}`}
                onClick={() => {
                  setShowcaseIdx(i);
                  setJustFlipped(true);
                  setTimeout(() => setJustFlipped(false), 480);
                }}
              >
                {sp.shortName}
              </button>
            ))}
          </div>
          {activePlayer && (
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              Click front card to inspect scouting dossier
            </span>
          )}
        </div>
      </section>

      {/* ─── Open Public Lobbies (when hosts set Visibility = Public) ─── */}
      {publicRooms.length > 0 && (
        <section className="panel" style={{ padding: '14px 18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <h3 style={{ fontSize: '0.94rem' }}>Open Public Lobbies</h3>
            <span className="pill pill-emerald">{publicRooms.length} live</span>
          </div>
          <div className="grid-3">
            {publicRooms.map((pr) => (
              <button
                key={pr.code}
                type="button"
                className="pool-card-rich"
                onClick={() => onJoinLobby(pr.code, myName)}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{pr.hostName}&apos;s Room · {pr.code}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>
                    {pr.pool} · {pr.mode} · ${pr.budget} · {pr.count}/{pr.capacity} managers
                  </div>
                </div>
                <span className="pill pill-orange">Join →</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* ─── Icons & Superstars Real-Photo Strip ─── */}
      {marqueeList.length > 0 && (
        <section className="panel" style={{ padding: '16px 20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h3 style={{ fontSize: '0.96rem', letterSpacing: '0.02em' }}>Featured Stars &amp; All-Time Icons</h3>
            <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('players')}>
              <Compass size={13} /> View All {meta?.playerCount || 'All'}
            </button>
          </div>
          <div className="marquee-strip">
            {marqueeList.map((pl) => (
              <button key={pl.id} type="button" className="star-chip" onClick={() => setDossier(pl)}>
                <img src={pl.photo} alt={pl.shortName} loading="lazy" />
                <div style={{ textAlign: 'left', minWidth: 0 }}>
                  <div className="star-chip-name">{pl.shortName}</div>
                  <div className="star-chip-meta tabular">{pl.ovr} · {pl.role}</div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* ─── Competition Pool Cards with Real Overlapping Star Avatars ─── */}
      <section className="panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
          <div>
            <h3>Launch a League or Cup Lobby</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem', marginTop: 2 }}>
              Select any competition pool below to immediately open a private room pre-filtered to its real stars &amp; legends.
            </p>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('players')}>
            Scout Database <ArrowRight size={13} />
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 12 }}>
          {(meta?.pools || []).map((pool) => {
            const faces = (POOL_STARS[pool.id] || POOL_STARS.global)
              .map((id) => playerMap.get(id))
              .filter(Boolean);
            return (
              <button
                key={pool.id}
                type="button"
                className="pool-card-rich"
                onClick={() => onCreateLobby(myName, pool.id)}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.94rem', color: 'var(--text)' }}>
                    {pool.name}
                  </div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: 3 }}>
                    {pool.description}
                  </div>
                </div>
                <div className="avatar-stack">
                  {faces.map((f) => (
                    <img key={f.id} src={f.photo} alt={f.shortName} title={f.name} loading="lazy" />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* ─── Daily Challenge Showcase w/ REAL World Cup Trophy Photo ─── */}
      <section
        className="panel"
        style={{
          position: 'relative',
          overflow: 'hidden',
          display: 'grid',
          gridTemplateColumns: '1fr auto',
          alignItems: 'center',
          gap: 24,
          background: 'linear-gradient(110deg, #12171d 0%, #191d14 60%, #241d0f 100%)',
          borderColor: 'rgba(234,179,8,0.32)'
        }}
      >
        <img
          src="/images/stadium-hero.jpg"
          alt="Allianz Arena"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: 0.14,
            pointerEvents: 'none'
          }}
        />
        <div style={{ position: 'relative', zIndex: 2 }}>
          <span className="pill pill-gold"><Trophy size={11} /> Daily Seeded Challenge</span>
          <h2 style={{ fontSize: '2.1rem', marginTop: 8 }}>Beat Today’s Boss XI on a Fixed Budget</h2>
          <p style={{ color: '#cbd5e1', fontSize: '0.9rem', marginTop: 6, maxWidth: 620 }}>
            Every day generates a brand-new Boss XI and 22-player transfer market. Draft 11 bargains under the $ budget cap, configure your tactics, and watch an automated Best-of-3 showcase live on the pitch.
          </p>
          <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
            <button className="btn btn-gold" onClick={() => onNavigate('daily')}>
              <Calendar size={15} /> Play Today’s Challenge
            </button>
            <button className="btn btn-secondary" onClick={() => onQuickPlay(myName)}>
              <Bot size={15} /> Practice vs 3 AI Bots
            </button>
          </div>
        </div>
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            width: 118,
            height: 118,
            borderRadius: 18,
            overflow: 'hidden',
            border: '2px solid rgba(234,179,8,0.5)',
            boxShadow: '0 16px 36px rgba(0,0,0,0.55)'
          }}
        >
          <img
            src="/images/trophy-real.jpg"
            alt="Championship Trophy"
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        </div>
      </section>

      {/* 4-Step Game Flow */}
      <section className="grid-4">
        {[
          { step: '01', icon: Users, title: 'Create or Join Room', desc: 'Share a 5-character code with 2–10 friends or fill seats with AI bots, then pick your starting formation.' },
          { step: '02', icon: Gavel, title: 'Live Bidding Waves', desc: 'Players drop GK → DEF → MID → FWD. Use keys 1–4 for quick bids. Real portraits stay crisp in Blind mode.' },
          { step: '03', icon: Shield, title: 'Pitch Tactics & Fit', desc: 'Swap real photo nodes on the pitch for green fit rings. Choose Mentality + Tiki-taka, Counter, Wings, or Long Ball.' },
          { step: '04', icon: Trophy, title: 'Auto-Played Cup', desc: 'League table, knockouts, Golden Boot & live 0\'→90\' replay run automatically with xG, momentum & radar charts.' }
        ].map(({ step, icon: Icon, title, desc }) => (
          <div key={step} className="panel-soft" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="tabular" style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '0.92rem', color: 'var(--accent)', letterSpacing: '0.06em' }}>
                STEP {step}
              </span>
              <Icon size={16} color="#64707d" />
            </div>
            <h4 style={{ fontSize: '0.94rem' }}>{title}</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', lineHeight: 1.5 }}>{desc}</p>
          </div>
        ))}
      </section>

      <PlayerModal player={dossier} onClose={() => setDossier(null)} />
    </div>
  );
}
