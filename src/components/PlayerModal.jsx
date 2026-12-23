import React, { useEffect } from 'react';
import { Scale, Shield, Sparkles, X } from 'lucide-react';
import RadarChart from './RadarChart.jsx';

const OUT_STATS = [
  ['pac', 'Pace'],
  ['sho', 'Shooting'],
  ['pas', 'Passing'],
  ['vis', 'Vision'],
  ['def', 'Defending'],
  ['phy', 'Physicality']
];

const GK_STATS = [
  ['div', 'Diving'],
  ['han', 'Handling'],
  ['kic', 'Kicking'],
  ['ref', 'Reflexes'],
  ['pos', 'Positioning'],
  ['spe', 'Speed']
];

export default function PlayerModal({ player, onClose, onCompare }) {
  useEffect(() => {
    if (!player) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [player, onClose]);

  if (!player) return null;
  const stats = player.pos === 'GK' ? GK_STATS : OUT_STATS;
  const [c1 = '#22c55e', c2 = '#0f172a'] = player.clubColors || ['#22c55e', '#0f172a'];

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card"
        onClick={(e) => e.stopPropagation()}
        style={{ padding: 0, overflow: 'hidden', maxWidth: 760 }}
      >
        {/* Club-colored header banner with real player portrait */}
        <div
          style={{
            position: 'relative',
            padding: '26px 26px 22px',
            background: `linear-gradient(125deg, ${c1}55 0%, ${c2}aa 55%, #0c1116 100%)`,
            borderBottom: '1px solid var(--line-strong)',
            display: 'grid',
            gridTemplateColumns: '185px 1fr',
            gap: 24,
            alignItems: 'center'
          }}
        >
          <button
            className="icon-btn"
            onClick={onClose}
            style={{ position: 'absolute', top: 14, right: 14, background: 'rgba(11,14,18,0.75)' }}
          >
            <X size={17} />
          </button>

          <div
            style={{
              height: 225,
              borderRadius: 14,
              overflow: 'hidden',
              border: '1px solid rgba(255,255,255,0.22)',
              boxShadow: '0 18px 42px rgba(0,0,0,0.6)',
              background: '#0d1217'
            }}
          >
            <img
              src={player.photo}
              alt={player.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 14%', display: 'block' }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
              <span className="pill pill-emerald">{player.role}</span>
              <span className="pill">{player.nation} · #{player.number}</span>
              {player.era === 'legend' && (
                <span className="pill pill-gold"><Sparkles size={11} /> All-Time Icon</span>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
              <span
                className="tabular"
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '3.6rem',
                  fontWeight: 800,
                  lineHeight: 0.9,
                  color: player.era === 'legend' ? '#facc15' : '#4ade80'
                }}
              >
                {player.ovr ?? '??'}
              </span>
              <div>
                <h2 style={{ fontSize: '2.1rem', lineHeight: 1.05 }}>{player.name}</h2>
                <div style={{ color: '#cbd5e1', fontSize: '0.9rem', marginTop: 4 }}>
                  {player.club} · <em>{player.tag}</em>
                </div>
              </div>
            </div>

            {player.altRoles?.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', color: '#cbd5e1' }}>
                <Shield size={13} color="#94a3b8" />
                <span>Alt Roles:</span>
                {player.altRoles.map((r) => (
                  <span key={r} className="pill" style={{ padding: '2px 8px', fontSize: '0.68rem' }}>{r}</span>
                ))}
              </div>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 2 }}>
              {(player.pools || []).slice(0, 6).map((pool) => (
                <span key={pool} className="pill" style={{ fontSize: '0.64rem', padding: '3px 7px', opacity: 0.85 }}>
                  {pool}
                </span>
              ))}
            </div>

            {onCompare && (
              <div style={{ marginTop: 6 }}>
                <button className="btn btn-gold btn-sm" onClick={() => { onCompare(player); onClose(); }}>
                  <Scale size={14} /> Add to Compare
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Stat Bars + Radar */}
        {player.attrs && (
          <div style={{ padding: 24, display: 'grid', gridTemplateColumns: '1.15fr 0.85fr', gap: 22, alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
              {stats.map(([k, lbl]) => {
                const v = player.attrs[k] ?? 60;
                const barColor = v >= 92 ? '#facc15' : v >= 85 ? '#22c55e' : v >= 78 ? '#38bdf8' : '#64748b';
                return (
                  <div key={k}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 4 }}>
                      <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>{lbl}</span>
                      <strong className="tabular" style={{ color: barColor, fontFamily: 'var(--font-display)', fontSize: '1.05rem' }}>{v}</strong>
                    </div>
                    <div style={{ height: 7, borderRadius: 99, background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                      <div style={{ width: `${Math.min(100, v)}%`, height: '100%', borderRadius: 99, background: barColor, transition: 'width 0.45s ease' }} />
                    </div>
                  </div>
                );
              })}
            </div>

            <RadarChart
              statsA={player.attrs}
              colorA={c1 === '#F8FAFC' || c1 === '#FFFFFF' ? '#22c55e' : c1}
              keys={stats.map(([k]) => [k, k.toUpperCase()])}
              size={225}
            />
          </div>
        )}
      </div>
    </div>
  );
}
