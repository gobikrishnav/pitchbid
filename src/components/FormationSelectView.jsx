import React, { useState } from 'react';
import { Check } from 'lucide-react';

// Shared chalkboard wireframe pitch component (exact Screenshot 1 & 2/3 mini-pitch!)
export function ChalkPitch({ formation, squad = [], lineup = [], mini = false }) {
  if (!formation) return null;
  const byId = new Map(squad.map((p) => [p.id, p]));

  return (
    <div className={`chalk-pitch ${mini ? 'mini' : ''}`}>
      <svg viewBox="0 0 100 135" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
        <g fill="none" stroke={mini ? '#71717a' : '#e4e4e7'} strokeWidth={mini ? '0.6' : '0.85'}>
          {/* Halfway line & center circle */}
          <line x1="0" y1="67.5" x2="100" y2="67.5" />
          <circle cx="50" cy="67.5" r="12.5" />
          <circle cx="50" cy="67.5" r="0.9" fill={mini ? '#71717a' : '#e4e4e7'} />
          {/* Top penalty box */}
          <rect x="20" y="0" width="60" height="22" />
          <rect x="34" y="0" width="32" height="8" />
          <path d="M39 22 A11 11 0 0 0 61 22" />
          {/* Bottom penalty box */}
          <rect x="20" y="113" width="60" height="22" />
          <rect x="34" y="127" width="32" height="8" />
          <path d="M39 113 A11 11 0 0 1 61 113" />
          {/* Corner arcs */}
          <path d="M0 4 A4 4 0 0 0 4 0" />
          <path d="M96 0 A4 4 0 0 0 100 4" />
          <path d="M0 131 A4 4 0 0 1 4 135" />
          <path d="M96 135 A4 4 0 0 1 100 131" />
        </g>
      </svg>

      {formation.slots.map((slot, idx) => {
        const assigned = byId.get(lineup[idx]) || null;
        return (
          <div
            key={slot.id}
            className="chalk-node"
            style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
          >
            {mini && <span className="chalk-lbl" style={{ marginBottom: 2 }}>{slot.role}</span>}
            <div className={`chalk-circle ${assigned ? 'filled' : ''}`}>
              {assigned?.photo ? (
                <img src={assigned.photo} alt={assigned.shortName} />
              ) : (
                <>
                  {!mini && <span>{slot.role === 'CAM' ? 'AM' : slot.role}</span>}
                  <span style={{ fontSize: mini ? '0.78rem' : '0.7rem', opacity: 0.85 }}>+</span>
                </>
              )}
            </div>
            {assigned && (
              <span className="chalk-lbl">{assigned.shortName}</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

const FORMATION_ORDER = [
  '4-3-3', '5-3-2', '5-4-1', '4-4-2', '4-2-4',
  '4-3-2-1', '4-2-3-1', '4-1-2-1-2', '3-5-2', '3-4-3'
];

export default function FormationSelectView({
  room,
  myId,
  meta,
  timeLeft,
  onSetReady,
  onForceStart,
  onLeave
}) {
  const me = room.managers.find((m) => m.id === myId);
  const [variant, setVariant] = useState('attacking');
  const formations = meta?.formations || {};
  const activeId = me?.formation || '4-3-3';
  const activeForm = formations[activeId];
  const readyCount = room.managers.filter((m) => m.ready).length;

  const mins = String(Math.floor(Math.max(0, timeLeft) / 60)).padStart(2, '0');
  const secs = String(Math.max(0, timeLeft) % 60).padStart(2, '0');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
      {/* Top Title + Countdown Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <div className="eyebrow">Before the auction</div>
          <h1 style={{ fontSize: '2.35rem', fontWeight: 800, marginTop: 4, lineHeight: 1.05 }}>
            Choose your formation.
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginTop: 6 }}>
            Your formation determines how many players you need from every auction group.
          </p>
        </div>

        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.08em', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            Time left
          </div>
          <div className="tabular" style={{ fontSize: '2.1rem', fontWeight: 800, color: 'var(--orange)', lineHeight: 1.05 }}>
            {mins}:{secs}
          </div>
        </div>
      </div>

      {/* Main Formation List + Chalkboard Pitch */}
      <div className="form-select-grid">
        {/* Left List */}
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.96rem', marginBottom: 10 }}>Formation</div>
          <div style={{ borderTop: '1px solid #222226' }}>
            {FORMATION_ORDER.filter((id) => formations[id]).map((id) => {
              const selected = activeId === id;
              return (
                <button
                  key={id}
                  type="button"
                  disabled={me?.ready}
                  className={`form-list-btn ${selected ? 'active' : ''}`}
                  onClick={() => onSetReady({ formation: id })}
                >
                  <span>{id === '4-1-2-1-2' ? '4-1-2-1-2 Narrow' : id}</span>
                  {selected && <Check size={16} color="#eb7a1c" />}
                </button>
              );
            })}
          </div>

          <div style={{ marginTop: 22 }}>
            <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 10 }}>Formation variant</div>
            <div className="seg-group">
              <button
                type="button"
                disabled={me?.ready}
                className={`seg-btn ${variant === 'attacking' ? 'active-outline' : ''}`}
                onClick={() => {
                  setVariant('attacking');
                  onSetReady({ formation: activeId, mentality: 'aggressive' });
                }}
              >
                Attacking
              </button>
              <button
                type="button"
                disabled={me?.ready}
                className={`seg-btn ${variant === 'holding' ? 'active-outline' : ''}`}
                onClick={() => {
                  setVariant('holding');
                  onSetReady({ formation: activeId, mentality: 'cautious' });
                }}
              >
                Holding
              </button>
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 8 }}>
              {variant === 'attacking'
                ? 'Wide attackers with an attacking midfielder.'
                : 'Compact midfield pivot shielding the back line.'}
            </p>
          </div>
        </div>

        {/* Right Chalkboard Pitch */}
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.98rem', marginBottom: 14 }}>{activeId}</div>
          <ChalkPitch formation={activeForm} />
          {activeForm && (
            <div
              className="tabular"
              style={{
                textAlign: 'center',
                marginTop: 18,
                paddingTop: 14,
                borderTop: '1px solid #222226',
                fontSize: '0.92rem',
                fontWeight: 700,
                letterSpacing: '0.04em',
                color: '#d4d4d8'
              }}
            >
              <span style={{ color: 'var(--orange)' }}>{activeForm.quota.GK}</span> GK &nbsp;·&nbsp;{' '}
              <span style={{ color: 'var(--orange)' }}>{activeForm.quota.DEF}</span> DEF &nbsp;·&nbsp;{' '}
              <span style={{ color: 'var(--orange)' }}>{activeForm.quota.MID}</span> MID &nbsp;·&nbsp;{' '}
              <span style={{ color: 'var(--orange)' }}>{activeForm.quota.FWD}</span> FWD
            </div>
          )}
        </div>
      </div>

      {/* Bottom Ready Footer */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
            {readyCount}/{room.managers.length} managers ready
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>
            You can change your choice until you are ready.
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          {me?.isHost && readyCount < room.managers.length && (
            <button className="btn btn-secondary" onClick={onForceStart}>
              Start Now
            </button>
          )}
          <button
            className={`btn btn-lg ${me?.ready ? 'btn-secondary' : 'btn-primary'}`}
            style={{ minWidth: 168, letterSpacing: '0.04em' }}
            onClick={() => onSetReady({ formation: activeId, mentality: variant === 'attacking' ? 'aggressive' : 'cautious', ready: !me?.ready })}
          >
            {me?.ready ? 'READY ✓ (UNDO)' : "I'M READY"}
          </button>
        </div>
      </div>

      {/* Subtle Bottom Leave Match Button */}
      <div style={{ textAlign: 'center', marginTop: 32 }}>
        <button className="btn btn-leave btn-sm" onClick={onLeave}>
          Leave match
        </button>
      </div>
    </div>
  );
}
