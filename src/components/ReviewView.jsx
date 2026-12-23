import React from 'react';
import { Clock, Zap } from 'lucide-react';

// Exact replica of "Squads are locked." pre-simulation review screen!
export default function ReviewView({
  room,
  myId,
  meta,
  timeLeft,
  onSetReady,
  onForceSim,
  onLeave
}) {
  const me = room.managers.find((m) => m.id === myId);
  const formations = meta?.formations || {};
  const readyCount = room.managers.filter((m) => m.ready).length;
  const hiddenRatings = room.settings.mode === 'blind' && !room.settings.revealOveralls;
  const pct = Math.max(0, Math.min(1, timeLeft / 40));
  const dash = 2 * Math.PI * 20;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Header + Hidden Ratings Notice */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 22, flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, lineHeight: 1.05 }}>Squads are locked.</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem', marginTop: 4 }}>
            Review every lineup before the simulation begins.
          </p>
        </div>

        {hiddenRatings && (
          <div style={{ padding: '10px 16px', borderRadius: 6, border: '1px solid rgba(235,122,28,0.45)', background: 'rgba(235,122,28,0.06)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', fontWeight: 700, color: '#f4f4f6' }}>
              <Zap size={13} color="#eb7a1c" /> Hidden Ratings
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 2 }}>
              Individual player and team ratings remain hidden before simulation.
            </div>
          </div>
        )}
      </div>

      {/* Side-by-Side Lineup Review Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(2, room.managers.length)}, 1fr)`, gap: 16 }}>
        {room.managers.map((m) => {
          const form = formations[m.formation] || formations['4-3-3'];
          const byId = new Map((m.squad || []).map((p) => [p.id, p]));
          return (
            <div
              key={m.id}
              className="panel"
              style={{ borderColor: m.ready ? `${m.color}88` : m.id === myId ? '#e4e4e7' : '#2e2e34', padding: 16 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: '50%',
                      border: `2px solid ${m.color}`,
                      display: 'grid',
                      placeItems: 'center',
                      fontWeight: 800,
                      color: m.color,
                      fontSize: '0.92rem'
                    }}
                  >
                    {m.name.slice(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <strong style={{ fontSize: '0.95rem' }}>{m.name}</strong>
                      {m.isHost && <span className="pill" style={{ padding: '1px 5px', fontSize: '0.56rem' }}>HOST</span>}
                    </div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{m.formation}</div>
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.62rem', color: 'var(--text-dim)', fontWeight: 700 }}>OVR</div>
                  <div className="tabular" style={{ fontSize: '1.1rem', fontWeight: 800, color: hiddenRatings ? 'var(--text-muted)' : 'var(--orange)' }}>
                    {hiddenRatings ? '- -' : (m.analysis?.overall ?? '- -')}
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: 10 }}>
                <span className={`pill ${m.ready ? 'pill-orange' : ''}`} style={{ fontSize: '0.6rem', padding: '2px 7px' }}>
                  {m.ready ? 'READY' : 'NOT READY'}
                </span>
              </div>

              {/* Clean Landscape Pitch Preview with Colored Player Circles */}
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  aspectRatio: '16 / 10.5',
                  background: '#17171a',
                  border: '1.5px solid #d4d4d8',
                  borderRadius: 4,
                  overflow: 'hidden'
                }}
              >
                <svg viewBox="0 0 100 66" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
                  <g fill="none" stroke="#d4d4d8" strokeWidth="0.6">
                    <circle cx="50" cy="0" r="14" />
                    <rect x="26" y="48" width="48" height="18" />
                  </g>
                </svg>

                {form?.slots?.map((slot, idx) => {
                  const pl = byId.get(m.lineup?.[idx]) || m.squad?.[idx];
                  return (
                    <div
                      key={slot.id}
                      style={{
                        position: 'absolute',
                        left: `${slot.x}%`,
                        top: `${Math.min(89, Math.max(11, slot.y))}%`,
                        transform: 'translate(-50%, -50%)',
                        width: 44,
                        height: 44,
                        borderRadius: '50%',
                        background: m.color,
                        color: '#ffffff',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        textAlign: 'center',
                        padding: 2,
                        boxShadow: '0 4px 12px rgba(0,0,0,0.45)',
                        lineHeight: 1.05
                      }}
                    >
                      <span style={{ fontSize: '0.48rem', opacity: 0.9, fontWeight: 700 }}>{slot.role === 'CAM' ? 'AM' : slot.role}</span>
                      <span style={{ fontSize: '0.56rem', fontWeight: 800, maxWidth: 40, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {pl ? pl.shortName : ''}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Readiness + Auto-Start Countdown Bar */}
      <div
        className="panel"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 16,
          padding: '14px 20px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Clock size={24} color="#f4f4f6" />
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{readyCount}/{room.managers.length} squads ready</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              {hiddenRatings ? 'Ratings reveal after simulation' : 'All squads locked in'}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>Simulation will automatically start in</span>
          <div style={{ position: 'relative', width: 46, height: 46, display: 'grid', placeItems: 'center' }}>
            <svg width="46" height="46" style={{ position: 'absolute', transform: 'rotate(-90deg)' }}>
              <circle cx="23" cy="23" r="20" fill="none" stroke="#27272b" strokeWidth="3" />
              <circle cx="23" cy="23" r="20" fill="none" stroke="#f4f4f6" strokeWidth="3" strokeDasharray={dash} strokeDashoffset={dash * (1 - pct)} />
            </svg>
            <span className="tabular" style={{ fontSize: '0.74rem', fontWeight: 800 }}>00:{String(Math.max(0, timeLeft)).padStart(2, '0')}</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          {me?.isHost && (
            <button className="btn btn-secondary" onClick={onForceSim}>Start Sim Now</button>
          )}
          <button
            className={`btn btn-lg ${me?.ready ? 'btn-secondary' : 'btn-primary'}`}
            style={{ minWidth: 160 }}
            onClick={() => onSetReady(!me?.ready)}
          >
            {me?.ready ? 'Ready ✓' : "I'm ready"}
          </button>
        </div>
      </div>

      <div style={{ textAlign: 'center' }}>
        <button className="btn btn-leave btn-sm" onClick={onLeave}>Leave match</button>
      </div>
    </div>
  );
}
