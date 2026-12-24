import React, { useMemo, useState } from 'react';
import { Check, Sparkles } from 'lucide-react';

const FORMATION_ORDER = [
  '4-3-3', '5-3-2', '5-4-1', '4-4-2', '4-2-4',
  '4-3-2-1', '4-2-3-1', '4-1-2-1-2', '3-5-2', '3-4-3'
];

function slotFitColor(pl, slot, selected) {
  if (selected) return '#eb7a1c';
  if (!pl || !slot) return '#e4e4e7';
  if (pl.role === slot.role) return '#22c55e';
  if (pl.altRoles?.includes(slot.role)) return '#22c55e';
  if (pl.pos === slot.pos) return '#e4e4e7';
  if (pl.pos === 'GK' || slot.pos === 'GK') return '#ef4444';
  return '#f59e0b';
}

function fitText(pl, slot) {
  if (!pl || !slot) return '';
  if (pl.role === slot.role) return 'Perfect fit';
  if (pl.altRoles?.includes(slot.role)) return 'Natural role';
  if (pl.pos === slot.pos) return 'Good sector fit';
  if (pl.pos === 'GK' || slot.pos === 'GK') return 'Wrong GK slot';
  return 'Out of position';
}

function computeBestLineup(squad = [], slots = []) {
  const remaining = [...squad];
  const out = new Array(11).fill(null);
  const prio = { GK: 0, DEF: 1, FWD: 2, MID: 3 };
  const ordered = slots.map((s, idx) => ({ s, idx })).sort((a, b) => prio[a.s.pos] - prio[b.s.pos]);
  for (const { s, idx } of ordered) {
    let bestI = -1;
    let bestScore = -1;
    for (let i = 0; i < remaining.length; i++) {
      const p = remaining[i];
      if (!p) continue;
      let fit = 0.54;
      if (p.role === s.role) fit = 1.0;
      else if (p.altRoles?.includes(s.role)) fit = 0.94;
      else if (p.pos === s.pos) fit = 0.87;
      else if (p.pos !== 'GK' && s.pos !== 'GK') fit = 0.72;
      else fit = 0.36;
      const sc = fit * 100 + (p.ovr || 75) * 0.2;
      if (sc > bestScore) { bestScore = sc; bestI = i; }
    }
    if (bestI >= 0) {
      out[idx] = remaining[bestI].id;
      remaining[bestI] = null;
    }
  }
  return out;
}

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
              <button type="button" disabled={me.ready} className={`seg-btn ${variant === 'attacking' ? 'active-outline' : ''}`} onClick={() => { setVariant('attacking'); onUpdateTactics({ mentality: 'aggressive' }); }}>
                Attacking
              </button>
              <button type="button" disabled={me.ready} className={`seg-btn ${variant === 'holding' ? 'active-outline' : ''}`} onClick={() => { setVariant('holding'); onUpdateTactics({ mentality: 'cautious' }); }}>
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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>{activeId}</div>
            {!me.ready && activeForm?.slots && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onUpdateTactics({ lineup: computeBestLineup(me.squad, activeForm.slots) })}
              >
                <Sparkles size={12} color="#eb7a1c" /> Auto-Fit Best XI
              </button>
            )}
          </div>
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
                    className={`chalk-circle ${pl ? 'filled' : ''}`}
                    style={{
                      width: 44,
                      height: 44,
                      borderColor: slotFitColor(pl, slot, isSel),
                      boxShadow: isSel ? '0 0 0 3px rgba(235,122,28,0.45)' : 'none',
                      fontSize: '0.68rem',
                      position: 'relative',
                      overflow: 'visible'
                    }}
                  >
                    {pl?.photo ? (
                      <img src={pl.photo} alt={pl.shortName} style={{ borderRadius: '50%' }} />
                    ) : (
                      <span>{slot.role === 'CAM' ? 'AM' : slot.role}</span>
                    )}
                    <span
                      style={{
                        position: 'absolute',
                        bottom: -5,
                        right: -5,
                        background: '#0e0e11',
                        border: `1px solid ${slotFitColor(pl, slot, isSel)}`,
                        color: '#fff',
                        fontSize: '0.52rem',
                        fontWeight: 800,
                        padding: '0 4px',
                        borderRadius: 4,
                        lineHeight: 1.35
                      }}
                    >
                      {slot.role === 'CAM' ? 'AM' : slot.role}
                    </span>
                  </div>
                  <span style={{ fontSize: '0.66rem', fontWeight: 700, color: '#fff', marginTop: 4, background: 'rgba(12,12,14,0.88)', padding: '1px 5px', borderRadius: 4, maxWidth: 76, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {pl ? pl.shortName : 'Empty'}
                  </span>
                  {roleStr && (
                    <span style={{ fontSize: '0.55rem', color: '#e4e4e7', background: 'rgba(12,12,14,0.84)', padding: '0 4px', borderRadius: 3, marginTop: 1 }}>
                      {roleStr}{pl?.ovr ? ` · ${pl.ovr}` : ''}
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
                ? `${selPlayer.name} (${selPlayer.role}${selPlayer.ovr ? ` · ${selPlayer.ovr}` : ''}) at ${selSlotObj?.role} — ${fitText(selPlayer, selSlotObj)}`
                : 'Select a pitch position to review or swap players. Green ring = natural role fit.'}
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
