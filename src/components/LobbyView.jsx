import React, { useState } from 'react';
import { Bot, Eye, EyeOff, Globe, Lock, Plus, Trash2, User } from 'lucide-react';

const COLOR_SWATCHES = [
  '#EB7A1C', '#3B82F6', '#84CC16', '#9333EA', '#06B6D4', '#16A34A',
  '#EC4899', '#EF4444', '#F8FAFC', '#1E3A8A', '#78350F', '#71717A'
];

const PRIMARY_POOLS = [
  { id: 'global', name: 'Global', icon: '🌍' },
  { id: 'epl', name: 'Premier League', icon: '🏴' },
  { id: 'southamerica', name: 'Brasileirão', icon: '🇧🇷' },
  { id: 'ucl', name: 'Champions League', icon: '⭐' },
  { id: 'worldcup', name: 'World Cup', icon: '🏆' }
];

const OTHER_POOLS = [
  { id: 'laliga', name: 'La Liga' },
  { id: 'seriea', name: 'Serie A' },
  { id: 'bundesliga', name: 'Bundesliga' },
  { id: 'ligue1', name: 'Ligue 1' }
];

export default function LobbyView({
  room,
  myId,
  meta,
  onUpdateSettings,
  onUpdateProfile,
  onAddBot,
  onRemoveBot,
  onStartAuction,
  onLeave,
  onNotify
}) {
  const me = room.managers.find((m) => m.id === myId);
  const isHost = Boolean(me?.isHost);
  const [hideCode, setHideCode] = useState(false);
  const [showOtherPools, setShowOtherPools] = useState(false);
  const [showCustomBudget, setShowCustomBudget] = useState(false);

  const inviteUrl = `${window.location.origin}/?room=${room.code}`;
  const capacity = room.settings.capacity || 10;

  const copy = (text, label) => {
    navigator.clipboard?.writeText(text).then(() => onNotify(`${label} copied!`)).catch(() => onNotify(text));
  };

  const setField = (patch) => {
    if (!isHost) return;
    onUpdateSettings({ ...room.settings, ...patch });
  };

  const slots = Array.from({ length: capacity }, (_, i) => room.managers[i] || null);
  const isOtherActive = OTHER_POOLS.some((p) => p.id === room.settings.pool);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Exact Header */}
      <div>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, lineHeight: 1.05 }}>Lobby ready.</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginTop: 4 }}>
          Invite your friends and choose the player pool.
        </p>
      </div>

      {/* Exact 2-Column Lobby Grid */}
      <div className="lobby-grid">
        {/* LEFT COLUMN */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Managers Panel */}
          <div className="panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
                <h3>Managers</h3>
                <span className="tabular" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {room.managers.length}/{capacity} joined
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Capacity</span>
                <div style={{ display: 'inline-flex', alignItems: 'center', border: '1px solid var(--line-strong)', borderRadius: 6, background: 'var(--bg-inset)' }}>
                  <button
                    type="button"
                    disabled={!isHost || capacity <= Math.max(2, room.managers.length)}
                    onClick={() => setField({ capacity: capacity - 1 })}
                    style={{ background: 'none', border: 'none', color: '#fff', padding: '4px 10px', cursor: 'pointer' }}
                  >
                    −
                  </button>
                  <span className="tabular" style={{ minWidth: 26, textAlign: 'center', fontWeight: 700, fontSize: '0.82rem' }}>{capacity}</span>
                  <button
                    type="button"
                    disabled={!isHost || capacity >= 10}
                    onClick={() => setField({ capacity: capacity + 1 })}
                    style={{ background: 'none', border: 'none', color: '#fff', padding: '4px 10px', cursor: 'pointer' }}
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* 2 × 5 Manager Slots */}
            <div className="mgr-slots-grid">
              {slots.map((m, idx) =>
                m ? (
                  <div key={m.id} className="mgr-slot filled" style={{ justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 11, minWidth: 0 }}>
                      <div className="mgr-avatar" style={{ borderColor: m.color }}>
                        {m.isBot ? <Bot size={18} color={m.color} /> : m.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.88rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {m.name}
                        </div>
                        <div style={{ display: 'flex', gap: 4, marginTop: 3, flexWrap: 'wrap' }}>
                          {m.id === myId && <span className="pill" style={{ padding: '1px 5px', fontSize: '0.58rem' }}>YOU</span>}
                          {m.isHost && <span className="pill" style={{ padding: '1px 5px', fontSize: '0.58rem' }}>HOST</span>}
                          {m.isBot && <span className="pill pill-orange" style={{ padding: '1px 5px', fontSize: '0.58rem' }}>BOT</span>}
                        </div>
                        <div style={{ fontSize: '0.68rem', color: '#22c55e', marginTop: 2, fontWeight: 600 }}>● Ready</div>
                      </div>
                    </div>
                    {isHost && m.isBot && (
                      <button className="icon-btn" style={{ width: 28, height: 28 }} onClick={() => onRemoveBot(m.id)} title="Remove bot">
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                ) : (
                  <div key={`empty-${idx}`} className="mgr-slot empty">
                    <div style={{ width: 42, height: 42, borderRadius: 6, background: '#18181b', display: 'grid', placeItems: 'center', color: '#52525b' }}>
                      <User size={20} />
                    </div>
                    <span style={{ fontSize: '0.8rem' }}>Waiting for manager</span>
                  </div>
                )
              )}
            </div>

            {/* Your Team Color Swatches */}
            {me && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--line)' }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.8rem' }}>Your team color</div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)', marginTop: 2 }}>
                    Choose your team’s visual identity.
                  </div>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, alignItems: 'center' }}>
                  {COLOR_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => onUpdateProfile({ color: hex })}
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: '50%',
                        background: hex,
                        border: me.color === hex ? '2.5px solid #ffffff' : '1px solid rgba(255,255,255,0.2)',
                        outline: me.color === hex ? '2px solid #eb7a1c' : 'none',
                        cursor: 'pointer'
                      }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Quick Bot Helpers */}
            {isHost && room.managers.length < capacity && (
              <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                <button className="btn btn-secondary btn-sm" onClick={onAddBot}>
                  <Plus size={14} /> Add AI Bot
                </button>
                {room.managers.length < 4 && (
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      const need = 4 - room.managers.length;
                      for (let i = 0; i < need; i++) onAddBot();
                    }}
                  >
                    <Bot size={14} /> Fill to 4 Managers
                  </button>
                )}
              </div>
            )}

            {/* Primary Start Auction / Leave Lobby Row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 14 }}>
              <button
                className="btn btn-primary btn-lg"
                disabled={!isHost || room.managers.length < 2}
                onClick={onStartAuction}
              >
                {isHost ? 'Start Auction' : 'Waiting for Host'}
              </button>
              <button className="btn btn-leave btn-lg" onClick={onLeave}>
                Leave Lobby
              </button>
            </div>
            {room.managers.length < 2 && (
              <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', marginTop: 8 }}>
                ⓘ At least 2 managers are required. Click <strong>Add AI Bot</strong> to test solo instantly.
              </div>
            )}
          </div>

          {/* Tournament Format Panel */}
          <div className="panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3>Tournament format</h3>
              {isHost && <span className="pill" style={{ fontSize: '0.62rem' }}>HOST ONLY</span>}
            </div>

            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginBottom: 7 }}>Competition format</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14 }}>
              {[
                { id: 'auto', label: 'Automatic' },
                { id: 'league', label: 'League only' },
                { id: 'league-final', label: 'League + final' },
                { id: 'league-ko', label: 'League + semifinals + final' }
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  disabled={!isHost}
                  className={`fmt-card ${room.settings.format === opt.id ? 'active' : ''}`}
                  onClick={() => setField({ format: opt.id })}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginBottom: 7 }}>League rounds</div>
            <div className="seg-group">
              <button
                type="button"
                disabled={!isHost}
                className={`seg-btn ${room.settings.leagueRounds !== 2 ? 'active-outline' : ''}`}
                onClick={() => setField({ leagueRounds: 1 })}
              >
                1 &nbsp;Each opponent once
              </button>
              <button
                type="button"
                disabled={!isHost}
                className={`seg-btn ${room.settings.leagueRounds === 2 ? 'active-outline' : ''}`}
                onClick={() => setField({ leagueRounds: 2 })}
              >
                2 &nbsp;Home and away
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Invite Friends */}
          <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3>Invite friends</h3>
              {isHost && <span className="pill" style={{ fontSize: '0.62rem' }}>HOST ONLY</span>}
            </div>

            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 6 }}>Lobby visibility</div>
              <div className="seg-group">
                <button
                  type="button"
                  disabled={!isHost}
                  className={`seg-btn ${room.settings.visibility !== 'public' ? 'active' : ''}`}
                  onClick={() => setField({ visibility: 'private' })}
                >
                  <Lock size={13} /> Private
                </button>
                <button
                  type="button"
                  disabled={!isHost}
                  className={`seg-btn ${room.settings.visibility === 'public' ? 'active' : ''}`}
                  onClick={() => setField({ visibility: 'public' })}
                >
                  <Globe size={13} /> Public
                </button>
              </div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)', marginTop: 5 }}>
                {room.settings.visibility === 'public'
                  ? 'Listed publicly — any player on Home can join with one click.'
                  : 'Only people with your code or link can join.'}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 6 }}>Invite by code or link</div>
              <div className="code-display tabular">
                <span>{hideCode ? '• • • • •' : room.code}</span>
                <button
                  type="button"
                  onClick={() => setHideCode((v) => !v)}
                  style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'grid', placeItems: 'center' }}
                  title={hideCode ? 'Show code' : 'Hide code'}
                >
                  {hideCode ? <Eye size={16} /> : <EyeOff size={16} />}
                </button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 8 }}>
                <button type="button" className="btn btn-chalk" onClick={() => copy(room.code, 'Code')}>
                  Copy code
                </button>
                <button type="button" className="btn btn-chalk" onClick={() => copy(inviteUrl, 'Invite link')}>
                  Copy link
                </button>
              </div>
            </div>
          </div>

          {/* Auction Settings */}
          <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3>Auction settings</h3>
              {isHost && <span className="pill" style={{ fontSize: '0.62rem' }}>HOST ONLY</span>}
            </div>

            {/* 3×2 Player Pool Tiles */}
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 7 }}>Player Pool</div>
              <div className="pool-grid-6">
                {PRIMARY_POOLS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    disabled={!isHost}
                    className={`pool-box ${room.settings.pool === p.id ? 'active' : ''}`}
                    onClick={() => { setField({ pool: p.id }); setShowOtherPools(false); }}
                  >
                    <span style={{ fontSize: '1.25rem' }}>{p.icon}</span>
                    <span>{p.name}</span>
                  </button>
                ))}
                <button
                  type="button"
                  disabled={!isHost}
                  className={`pool-box ${isOtherActive || showOtherPools ? 'active' : ''}`}
                  onClick={() => setShowOtherPools((v) => !v)}
                >
                  <span style={{ fontSize: '1.1rem' }}>🇪🇸 🇮🇹 🇩🇪 🇫🇷</span>
                  <span>Other leagues ▾</span>
                </button>
              </div>
              {showOtherPools && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 6, marginTop: 8 }}>
                  {OTHER_POOLS.map((op) => (
                    <button
                      key={op.id}
                      type="button"
                      disabled={!isHost}
                      className={`chip ${room.settings.pool === op.id ? 'active' : ''}`}
                      style={{ justifyContent: 'center' }}
                      onClick={() => setField({ pool: op.id })}
                    >
                      {op.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="panel-soft" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem' }}>
              <div>
                <div style={{ fontWeight: 700, color: 'var(--text)' }}>Included competitions</div>
                <div style={{ color: 'var(--text-dim)', fontSize: '0.7rem' }}>
                  {meta?.playerCount || 900}+ real players with verified photos (OVR 65–98)
                </div>
              </div>
              <span style={{ color: 'var(--orange)', fontWeight: 700 }}>9 pools</span>
            </div>

            {/* Players Era & Rate Mode side-by-side */}
            <div className="grid-2" style={{ gap: 10 }}>
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 6 }}>Players Era</div>
                <div className="seg-group">
                  <button type="button" disabled={!isHost} className={`seg-btn ${room.settings.era === 'current' ? 'active-outline' : ''}`} onClick={() => setField({ era: 'current' })}>
                    Current
                  </button>
                  <button type="button" disabled={!isHost} className={`seg-btn ${room.settings.era === 'mixed' ? 'active-outline' : ''}`} onClick={() => setField({ era: 'mixed' })}>
                    All-time
                  </button>
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 6 }}>Rate mode</div>
                <div className="seg-group">
                  <button type="button" disabled={!isHost} className={`seg-btn ${room.settings.mode === 'rated' ? 'active-outline' : ''}`} onClick={() => setField({ mode: 'rated' })}>
                    Rated
                  </button>
                  <button type="button" disabled={!isHost} className={`seg-btn ${room.settings.mode === 'blind' ? 'active-outline' : ''}`} onClick={() => setField({ mode: 'blind' })}>
                    Blind
                  </button>
                </div>
              </div>
            </div>

            {/* Reveal overall toggle */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.8rem' }}>Show team overall before simulation</div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>Real player photos stay visible in all modes.</div>
              </div>
              <button
                type="button"
                disabled={!isHost}
                className={`switch-track ${room.settings.revealOveralls !== false ? 'on' : ''}`}
                onClick={() => setField({ revealOveralls: room.settings.revealOveralls === false })}
                aria-label="Show team overall before simulation"
              >
                <span className="switch-thumb" />
              </button>
            </div>

            {/* Auction Mode */}
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 6 }}>Auction Mode</div>
              <div className="seg-group">
                <button type="button" disabled={!isHost} className={`seg-btn ${room.settings.auctionMode !== 'silent' ? 'active-outline' : ''}`} onClick={() => setField({ auctionMode: 'classic' })}>
                  Classic
                </button>
                <button type="button" disabled={!isHost} className={`seg-btn ${room.settings.auctionMode === 'silent' ? 'active-outline' : ''}`} onClick={() => setField({ auctionMode: 'silent' })}>
                  Silent
                </button>
              </div>
            </div>

            {/* Starting Budget ($ USD) */}
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 6 }}>Starting budget ($ USD)</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
                {[100, 250, 500].map((v) => (
                  <button
                    key={v}
                    type="button"
                    disabled={!isHost}
                    className={`fmt-card tabular ${room.settings.budget === v && !showCustomBudget ? 'active' : ''}`}
                    onClick={() => { setShowCustomBudget(false); setField({ budget: v }); }}
                  >
                    ${v}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={!isHost}
                  className={`fmt-card ${showCustomBudget || ![100, 250, 500].includes(room.settings.budget) ? 'active' : ''}`}
                  onClick={() => setShowCustomBudget((v) => !v)}
                >
                  {![100, 250, 500].includes(room.settings.budget) ? `$${room.settings.budget}` : 'Custom'}
                </button>
              </div>
              {showCustomBudget && (
                <input
                  type="number"
                  className="input tabular"
                  style={{ marginTop: 8 }}
                  min={20}
                  max={9999}
                  disabled={!isHost}
                  value={room.settings.budget}
                  onChange={(e) => setField({ budget: Number(e.target.value) })}
                />
              )}
              <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)', marginTop: 5 }}>Dollars per manager.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
