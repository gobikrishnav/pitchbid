import React from 'react';

const OUTFIELD_KEYS = [
  ['pac', 'PAC'],
  ['sho', 'SHO'],
  ['pas', 'PAS'],
  ['vis', 'VIS'],
  ['def', 'DEF'],
  ['phy', 'PHY']
];

export default function RadarChart({
  statsA,
  labelA = 'Team A',
  colorA = '#10B981',
  statsB = null,
  labelB = 'Team B',
  colorB = '#F59E0B',
  keys = OUTFIELD_KEYS,
  size = 220
}) {
  if (!statsA) return null;
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.255;
  const n = keys.length;

  const pt = (val, idx, scale = 1) => {
    const angle = (Math.PI * 2 * idx) / n - Math.PI / 2;
    const r = radius * (Math.max(20, Math.min(100, val)) / 100) * scale;
    return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r];
  };

  const toPoly = (stats) =>
    keys.map(([k], idx) => pt(stats[k] ?? 65, idx).join(',')).join(' ');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {[0.35, 0.65, 1].map((ring) => (
          <polygon
            key={ring}
            points={keys.map((_, idx) => pt(100, idx, ring).join(',')).join(' ')}
            fill="none"
            stroke="rgba(148,163,184,0.22)"
            strokeWidth="1"
          />
        ))}
        {keys.map(([k, lbl], idx) => {
          const [x2, y2] = pt(100, idx);
          const [lx, ly] = pt(100, idx, 1.46);
          return (
            <g key={k}>
              <line x1={cx} y1={cy} x2={x2} y2={y2} stroke="rgba(148,163,184,0.16)" strokeWidth="1" />
              <text
                x={lx}
                y={ly + 3}
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill="#cbd5e1"
              >
                {lbl}
              </text>
            </g>
          );
        })}
        <polygon
          points={toPoly(statsA)}
          fill={`${colorA}38`}
          stroke={colorA}
          strokeWidth="2.2"
        />
        {statsB && (
          <polygon
            points={toPoly(statsB)}
            fill={`${colorB}30`}
            stroke={colorB}
            strokeWidth="2.2"
            strokeDasharray="4 2"
          />
        )}
      </svg>
      {statsB && (
        <div style={{ display: 'flex', gap: 14, fontSize: '0.74rem', fontWeight: 700 }}>
          <span style={{ color: colorA }}>● {labelA}</span>
          <span style={{ color: colorB }}>● {labelB}</span>
        </div>
      )}
    </div>
  );
}
