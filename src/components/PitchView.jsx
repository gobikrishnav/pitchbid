import React from 'react';

function getFitClient(player, slot) {
  if (!player || !slot) return { label: 'Empty', color: 'amber', eff: 0 };
  if (player.role === slot.role) return { label: 'Perfect', color: 'emerald', eff: player.ovr };
  if (player.altRoles?.includes(slot.role)) return { label: 'Natural', color: 'emerald', eff: Math.round(player.ovr * 0.97) };
  if (player.pos === slot.pos) return { label: 'Good', color: 'cyan', eff: Math.round(player.ovr * 0.93) };
  if (player.pos === 'GK' || slot.pos === 'GK') return { label: 'Wrong GK', color: 'red', eff: Math.round(player.ovr * 0.55) };
  return { label: 'Out of Pos', color: 'amber', eff: Math.round(player.ovr * 0.82) };
}

export default function PitchView({
  formation,
  squad = [],
  lineup = [],
  selectedIndex = null,
  onSelectSlot,
  compact = false,
  teamColor = '#10B981'
}) {
  if (!formation) return null;
  const byId = new Map(squad.map((p) => [p.id, p]));

  return (
    <div className="pitch-wrap" style={compact ? { maxWidth: 280 } : undefined}>
      {/* Crisp SVG pitch markings */}
      <svg
        viewBox="0 0 100 125"
        preserveAspectRatio="none"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
      >
        <g fill="none" stroke="rgba(255,255,255,0.42)" strokeWidth="0.65">
          <rect x="4" y="4" width="92" height="117" rx="1" />
          <line x1="4" y1="62.5" x2="96" y2="62.5" />
          <circle cx="50" cy="62.5" r="12" />
          <circle cx="50" cy="62.5" r="0.9" fill="rgba(255,255,255,0.65)" />
          {/* Top penalty box */}
          <rect x="24" y="4" width="52" height="18" />
          <rect x="37" y="4" width="26" height="6.5" />
          {/* Bottom penalty box */}
          <rect x="24" y="103" width="52" height="18" />
          <rect x="37" y="114.5" width="26" height="6.5" />
          <path d="M40 22 A11 11 0 0 0 60 22" />
          <path d="M40 103 A11 11 0 0 1 60 103" />
        </g>
      </svg>

      {formation.slots.map((slot, idx) => {
        const player = byId.get(lineup[idx]) || null;
        const fit = getFitClient(player, slot);
        if (compact) {
          return (
            <div
              key={slot.id}
              style={{
                position: 'absolute',
                left: `${slot.x}%`,
                top: `${slot.y}%`,
                transform: 'translate(-50%, -50%)',
                width: 24,
                height: 24,
                borderRadius: '50%',
                background: teamColor,
                border: '2px solid #f8fafc',
                display: 'grid',
                placeItems: 'center',
                fontSize: 8,
                fontWeight: 800,
                color: '#03150e',
                boxShadow: '0 4px 12px rgba(0,0,0,0.45)'
              }}
            >
              {slot.role.slice(0, 2)}
            </div>
          );
        }

        return (
          <button
            type="button"
            key={slot.id}
            className={`pitch-node ${selectedIndex === idx ? 'selected' : ''}`}
            style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
            onClick={() => onSelectSlot?.(idx)}
            title={player ? `${player.name} (${player.role} → ${slot.role}: ${fit.label})` : slot.role}
          >
            <div className={`pitch-circle fit-${fit.color}`} style={{ position: 'relative', overflow: 'hidden', padding: 0 }}>
              {player?.photo ? (
                <img
                  src={player.photo}
                  alt={player.shortName}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 15%', display: 'block' }}
                />
              ) : (
                player ? (player.ovr ?? '??') : slot.role
              )}
              {player && player.ovr !== null && (
                <span
                  style={{
                    position: 'absolute',
                    bottom: -1,
                    right: -1,
                    background: '#050b09',
                    color: '#fde047',
                    fontSize: '0.62rem',
                    fontWeight: 800,
                    padding: '1px 4px',
                    borderRadius: 6,
                    border: '1px solid rgba(252,211,77,0.45)',
                    lineHeight: 1.1
                  }}
                >
                  {player.ovr}
                </span>
              )}
            </div>
            <div className="pitch-label">
              {player ? player.shortName : 'Empty'}
            </div>
            <div className="pitch-role">
              {slot.role} · {player ? fit.label : 'Pick'}
            </div>
          </button>
        );
      })}
    </div>
  );
}
