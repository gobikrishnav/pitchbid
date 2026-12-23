import React, { useMemo, useState } from 'react';
import { Check } from 'lucide-react';

const FORMATION_ORDER = [
  '4-3-3', '5-3-2', '5-4-1', '4-4-2', '4-2-4',
  '4-3-2-1', '4-2-3-1', '4-1-2-1-2', '3-5-2', '3-4-3'
];

export default function TacticsView({
  room,
  myId,
  meta,
  tacticsTimeLeft,
  onUpdateTactics,
  onForceSimulate
}) {
  const me = room.managers.find((m) => m.id === myId);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [dragIdx, setDragIdx] = useState(null);
  const [variant, setVariant] = useState('attacking');

  const formations = meta?.formations || {};
  const mentalities = meta?.mentalities || [];
  const styles = meta?.styles || [];
  const activeId = me?.formation || '4-3-3';
  const activeForm = formations[activeId];
  const lineup = useMemo(() => me?.lineup || [], [me?.lineup]);
  const byId = useMemo(() => new Map((me?.squad || []).map((p) => [p.id, p])), [me?.squad]);

  if (!me) return null;

  const swapSlots = (a, b) => {
    if (me.ready || a === null || b === null || a === b) return;
    const next = [...lineup];
    [next[a], next[b]] = [next[b], next[a]];
    setSelectedSlot(null);
    onUpdateTactics({ lineup: next });
  };

  const handleSlotClick = (idx) => {
    if (me.ready) return;
    if (selectedSlot === null) setSelectedSlot(idx);
    else if (selectedSlot === idx) setSelectedSlot(null);
    else swapSlots(selectedSlot, idx);
  };

  const mins = String(Math.floor(Math.max(0, tacticsTimeLeft) / 60)).padStart(2, '0');
  const secs = String(Math.max(0, tacticsTimeLeft) % 60).padStart(2, '0');
  const readyCount = room.managers.filter((m) => m.ready).length;
  const selSlotObj = selectedSlot !== null ? activeForm?.slots?.[selectedSlot] : null;
  const selPlayer = selectedSlot !== null ? byId.get(lineup[selectedSlot]) : null;
  const activeMent = mentalities.find((x) => x.id === me.mentality) || mentalities[1];
  const activeStyle = styles.find((x) => x.id === me.style) || styles[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
      {/* Header matching Set your lineup. */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14 }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, lineHeight: 1.05 }}>Set your lineup.</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem', marginTop: 4 }}>
            Move players into the best roles to get the most out of your squad.
          </p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.08em', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            Time left
          </div>
          <div className="tabular" style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--orange)', lineHeight: 1.05 }}>
            {mins}:{secs}
          </div>
        </div>
      </div>

      {/* 3-Column Layout: Formation | Chalkboard Pitch | Tactics */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '260px 1fr 310px',
          gap: 26,
          padding: '18px 0 22px',
          margin: '16px 0',
          borderTop: '1px solid var(--line)',
          borderBottom: '1px solid var(--line)',
          alignItems: 'start'
        }}
      >
        {/* LEFT: Formation List + Variant */}
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.94rem', marginBottom: 8 }}>Formation</div>
          <div style={{ borderTop: '1px solid #222226' }}>
            {FORMATION_ORDER.filter((id) => formations[id]).map((id) => {
              const sel = activeId === id;
              return (
                <button
                  key={id}
                  type="button"
                  disabled={me.ready}
                  className={`form-list-btn ${sel ? 'active' : ''}`}
                  onClick={() => onUpdateTactics({ formation: id })}
                >
                  <span>{id === '4-1-2-1-2' ? '4-1-2-1-2 Narrow' : id}</span>
                  {sel && <Check size={15} color="#eb7a1c" />}
                </button>
              );
            })}
          </div>

          <div style={{ marginTop: 18 }}>
            <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 8 }}>Formation variant</div>
            <div className="seg-group">
              <button type="button" className={`seg-btn ${variant === 'attacking' ? 'active-outline' : ''}`} onClick={() => setVariant('attacking')}>
                Attacking
              </button>
              <button type="button" className={`seg-btn ${variant === 'holding' ? 'active-outline' : ''}`} onClick={() => setVariant('holding')}>
                Holding
              </button>
            </div>
            <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 7 }}>
              {variant === 'attacking' ? 'Wide attackers with an attacking midfielder.' : 'Compact midfield pivot shielding the defense.'}
            </p>
          </div>
        </div>

        {/* CENTER: Interactive Chalkboard Pitch */}
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.94rem', marginBottom: 12 }}>{activeId}</div>
          <div className="chalk-pitch" style={{ maxWidth: 360 }}>
            <svg viewBox="0 0 100 135" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
              <g fill="none" stroke="#e4e4e7" strokeWidth="0.85">
                <line x1="0" y1="67.5" x2="100" y2="67.5" />
                <circle cx="50" cy="67.5" r="12.5" />
                <circle cx="50" cy="67.5" r="0.9" fill="#e4e4e7" />
                <rect x="20" y="0" width="60" height="22" />
                <rect x="34" y="0" width="32" height="8" />
                <path d="M39 22 A11 11 0 0 0 61 22" />
                <rect x="20" y="113" width="60" height="22" />
                <rect x="34" y="127" width="32" height="8" />
                <path d="M39 113 A11 11 0 0 1 61 113" />
              </g>
            </svg>

            {activeForm?.slots?.map((slot, idx) => {
              const pl = byId.get(lineup[idx]) || null;
              const isSel = selectedSlot === idx;
              const roleStr = pl ? [pl.role, ...(pl.altRoles || []).slice(0, 1)].join('-') : '';
              return (
                <button
                  key={slot.id}
                  type="button"
                  draggable={!me.ready}
                  onDragStart={() => setDragIdx(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => { swapSlots(dragIdx, idx); setDragIdx(null); }}
                  onClick={() => handleSlotClick(idx)}
                  className="chalk-node"
                  style={{ left: `${slot.x}%`, top: `${slot.y}%`, cursor: me.ready ? 'default' : 'pointer' }}
                >
                  <div
                    className="chalk-circle"
                    style={{
                      width: 40,
                      height: 40,
                      borderColor: isSel ? '#eb7a1c' : '#e4e4e7',
                      boxShadow: isSel ? '0 0 0 3px rgba(235,122,28,0.4)' : 'none',
                      fontSize: '0.68rem'
                    }}
                  >
                    <span>{slot.role === 'CAM' ? 'AM' : slot.role}</span>
                  </div>
                  <span style={{ fontSize: '0.66rem', fontWeight: 700, color: '#fff', marginTop: 2, textShadow: '0 1px 4px #000', maxWidth: 68, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {pl ? pl.shortName : 'Empty'}
                  </span>
                  {roleStr && (
                    <span style={{ fontSize: '0.56rem', color: '#a1a1aa', textShadow: '0 1px 3px #000' }}>
                      {roleStr}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {activeForm && (
            <div style={{ textAlign: 'center', marginTop: 14, paddingTop: 12, borderTop: '1px solid #222226', fontSize: '0.9rem', fontWeight: 700 }}>
              <span style={{ color: 'var(--orange)' }}>{activeForm.quota.GK}</span> GK &nbsp;·&nbsp;{' '}
              <span style={{ color: 'var(--orange)' }}>{activeForm.quota.DEF}</span> DEF &nbsp;·&nbsp;{' '}
              <span style={{ color: 'var(--orange)' }}>{activeForm.quota.MID}</span> MID &nbsp;·&nbsp;{' '}
              <span style={{ color: 'var(--orange)' }}>{activeForm.quota.FWD}</span> FWD
            </div>
          )}

          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: 8 }}>
            Tap one player, then another to swap them. On desktop, you can also drag.
          </div>

          <div style={{ marginTop: 10 }}>
            <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--orange)' }}>Selected role</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
              {selPlayer
                ? `${selPlayer.name} (${selPlayer.role}) placed at ${selSlotObj?.role}`
                : 'Select a pitch position to review or swap players.'}
            </div>
          </div>
        </div>

        {/* RIGHT: Tactics (Mentality + 5 Attacking Style Radio Cards) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>Tactics</div>

          <div>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: 8 }}>Mentality</div>
            <div className="seg-group">
              {mentalities.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  disabled={me.ready}
                  className={`seg-btn ${me.mentality === m.id ? 'active-outline' : ''}`}
                  onClick={() => onUpdateTactics({ mentality: m.id })}
                >
                  {m.name}
                </button>
              ))}
            </div>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: 7 }}>
              {activeMent?.desc}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: 8 }}>Attacking style</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              {styles.map((st) => {
                const active = me.style === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    disabled={me.ready}
                    onClick={() => onUpdateTactics({ style: st.id })}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '11px 14px',
                      borderRadius: 6,
                      border: active ? '1.5px solid #eb7a1c' : '1px solid #2e2e34',
                      background: active ? 'rgba(235,122,28,0.08)' : '#0f0f11',
                      color: '#f4f4f6',
                      fontWeight: active ? 700 : 500,
                      fontSize: '0.84rem',
                      cursor: 'pointer'
                    }}
                  >
                    <span>{st.name}</span>
                    <span
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: '50%',
                        border: active ? '2px solid #eb7a1c' : '1.5px solid #52525b',
                        display: 'grid',
                        placeItems: 'center'
                      }}
                    >
                      {active && <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#eb7a1c' }} />}
                    </span>
                  </button>
                );
              })}
            </div>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: 8 }}>
              {activeStyle?.desc}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Ready Footer */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>
          {readyCount}/{room.managers.length} ready
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {me.isHost && (
            <button className="btn btn-secondary" onClick={onForceSimulate}>
              Lock Squads Now
            </button>
          )}
          <button
            className={`btn btn-lg ${me.ready ? 'btn-secondary' : 'btn-primary'}`}
            style={{ minWidth: 168 }}
            onClick={() => onUpdateTactics({ ready: !me.ready })}
          >
            {me.ready ? 'READY ✓ (UNDO)' : "I'M READY"}
          </button>
        </div>
      </div>
    </div>
  );
}
