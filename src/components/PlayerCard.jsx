import React, { useEffect, useState } from 'react';
import { EyeOff } from 'lucide-react';

const NATION_STRIPES = {
  AR: ['#74ACDF', '#FFFFFF', '#74ACDF'],
  BR: ['#009739', '#FEDD00', '#012169'],
  FR: ['#002395', '#FFFFFF', '#ED2939'],
  DE: ['#111827', '#DD0000', '#FFCE00'],
  ES: ['#AA151B', '#F1BF00', '#AA151B'],
  PT: ['#006600', '#FF0000', '#FFCC00'],
  IT: ['#009246', '#FFFFFF', '#CE2B37'],
  NL: ['#AE1C28', '#FFFFFF', '#21468B'],
  EN: ['#FFFFFF', '#CE1124', '#FFFFFF'],
  BE: ['#111827', '#FDDA24', '#EF3340'],
  HR: ['#FF0000', '#FFFFFF', '#171796'],
  UY: ['#FFFFFF', '#0038A8', '#FCD116'],
  CH: ['#FF0000', '#FFFFFF', '#FF0000'],
  PL: ['#FFFFFF', '#DC143C', '#DC143C'],
  SE: ['#006AA7', '#FECC00', '#006AA7'],
  NO: ['#BA0C2F', '#FFFFFF', '#00205B'],
  DK: ['#C60C30', '#FFFFFF', '#C60C30'],
  EG: ['#CE1126', '#FFFFFF', '#111827'],
  NG: ['#008751', '#FFFFFF', '#008751'],
  MA: ['#C1272D', '#006233', '#C1272D'],
  CI: ['#F77F00', '#FFFFFF', '#009E60'],
  CM: ['#007A5E', '#CE1126', '#FCD116'],
  RS: ['#C6363C', '#0C4076', '#FFFFFF'],
  CZ: ['#FFFFFF', '#D7141A', '#11457E'],
  TR: ['#E30A17', '#FFFFFF', '#E30A17'],
  SI: ['#FFFFFF', '#003DA5', '#ED1C24'],
  CA: ['#FF0000', '#FFFFFF', '#FF0000'],
  KR: ['#FFFFFF', '#CD2E3A', '#0047A0'],
  GE: ['#FFFFFF', '#FF0000', '#FFFFFF'],
  RU: ['#FFFFFF', '#0039A6', '#D52B1E'],
  HU: ['#CD2A3E', '#FFFFFF', '#436F4D'],
  GN: ['#CE1126', '#FCD116', '#009460'],
  EC: ['#FFDD00', '#034EA2', '#ED1C24'],
  GB: ['#012169', '#FFFFFF', '#C8102E'],
  CO: ['#FCD116', '#003893', '#CE1126'],
  CL: ['#0039A6', '#FFFFFF', '#D52B1E'],
  MX: ['#006847', '#FFFFFF', '#CE1126'],
  UA: ['#0057B7', '#FFD700', '#0057B7'],
  FI: ['#FFFFFF', '#003580', '#FFFFFF'],
  AT: ['#ED2939', '#FFFFFF', '#ED2939'],
  SN: ['#00853F', '#FDEF42', '#E31B23'],
  GH: ['#CE1126', '#FCD116', '#006B3F'],
  US: ['#B22234', '#FFFFFF', '#3C3B6E'],
  JP: ['#FFFFFF', '#BC002D', '#FFFFFF'],
  RO: ['#002B7F', '#FCD116', '#CE1126'],
  BG: ['#FFFFFF', '#00966E', '#D62612'],
  PY: ['#D52B1E', '#FFFFFF', '#0038A8'],
  PE: ['#D91023', '#FFFFFF', '#D91023'],
  SK: ['#FFFFFF', '#0B4EA2', '#EE1C25'],
  IE: ['#169B62', '#FFFFFF', '#FF883E'],
  DZ: ['#006233', '#FFFFFF', '#D21034'],
  GR: ['#0D5EAF', '#FFFFFF', '#0D5EAF'],
  NZ: ['#00247D', '#FFFFFF', '#CC142B'],
  BA: ['#002395', '#FECB00', '#002395'],
  ML: ['#14B53A', '#FCD116', '#CE1126'],
  LR: ['#BF0A30', '#FFFFFF', '#002868'],
  CR: ['#002B7F', '#FFFFFF', '#CE1126'],
  AM: ['#D90012', '#0033A0', '#F2A800'],
  BF: ['#EF2B2D', '#009E49', '#FCD116'],
  GA: ['#009E60', '#FCD116', '#3A75C4'],
  VE: ['#FFCC00', '#00247D', '#CF142B'],
  TT: ['#CE1126', '#FFFFFF', '#111827']
};

export function NationBadge({ code = '' }) {
  const upper = code.toUpperCase();
  const colors = NATION_STRIPES[upper] || ['#22C55E', '#F8FAFC', '#0F172A'];
  return (
    <span className="pcard-nation" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
      <svg width="12" height="8" viewBox="0 0 15 9" style={{ borderRadius: 2, overflow: 'hidden', flexShrink: 0, border: '1px solid rgba(255,255,255,0.2)' }} aria-hidden="true">
        <rect x="0" y="0" width="5" height="9" fill={colors[0]} />
        <rect x="5" y="0" width="5" height="9" fill={colors[1]} />
        <rect x="10" y="0" width="5" height="9" fill={colors[2]} />
      </svg>
      <span>{upper}</span>
    </span>
  );
}

// Clean, minimal football player card — ONLY essential details:
// Real sharp photo, Name, Position, Nation, Club, and OVR (hidden as ?? in Blind mode).
export default function PlayerCard({
  player,
  size = 'md',
  blind = false,
  justRevealed = false,
  onClick,
  selected = false,
  footer = null
}) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [player?.id, player?.photo]);

  if (!player) return null;
  const isHidden = blind || player.hidden || player.ovr === null;
  const tierClass = isHidden ? 'tier-mystery' : `tier-${player.tier || 'silver'}`;
  const hasPhoto = Boolean(player.photo && !imgFailed);

  return (
    <div
      className={`pcard ${tierClass} size-${size} ${justRevealed ? 'card-reveal-pop' : ''}`}
      onClick={onClick}
      style={{
        cursor: onClick ? 'pointer' : 'default',
        outline: selected ? '2px solid #facc15' : 'none',
        outlineOffset: 3
      }}
    >
      {/* Top Essentials Row: OVR + Role | Nation */}
      <div className="pcard-top">
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 7 }}>
          <span className="pcard-ovr">{isHidden ? '??' : player.ovr}</span>
          <span className="pcard-role">{player.role || player.pos}</span>
        </div>
        {isHidden ? (
          <span className="pcard-era">
            <EyeOff size={9} style={{ verticalAlign: '-1px', marginRight: 3 }} />
            BLIND
          </span>
        ) : (
          <NationBadge code={player.nation} />
        )}
      </div>

      {/* Real Uncovered Player Portrait */}
      <div className="pcard-portrait">
        {hasPhoto ? (
          <img
            src={player.photo}
            alt={player.name}
            decoding="async"
            className="pcard-photo"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div style={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center', fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 800, color: '#cbd5e1', background: '#0d1217' }}>
            {(player.shortName || player.name).slice(0, 2).toUpperCase()}
          </div>
        )}
        <div className="pcard-photo-fade" />
      </div>

      {/* Minimal Name & Club */}
      <div className="pcard-name" title={player.name}>
        {size === 'sm' ? player.shortName : player.name}
      </div>
      <div className="pcard-club">
        <span>{player.club}</span>
      </div>

      {footer && <div style={{ marginTop: 7 }}>{footer}</div>}
    </div>
  );
}
