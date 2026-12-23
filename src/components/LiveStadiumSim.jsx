import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bot, Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import { sfx } from '../utils/sound.js';

function defaultSlots(id = '4-3-3') {
  const map = {
    '4-3-3': [{ pos: 'GK', role: 'GK', x: 50, y: 88 }, { pos: 'DEF', role: 'LB', x: 14, y: 69 }, { pos: 'DEF', role: 'CB', x: 37, y: 73 }, { pos: 'DEF', role: 'CB', x: 63, y: 73 }, { pos: 'DEF', role: 'RB', x: 86, y: 69 }, { pos: 'MID', role: 'CDM', x: 50, y: 55 }, { pos: 'MID', role: 'CM', x: 28, y: 44 }, { pos: 'MID', role: 'CM', x: 72, y: 44 }, { pos: 'FWD', role: 'LW', x: 18, y: 24 }, { pos: 'FWD', role: 'ST', x: 50, y: 17 }, { pos: 'FWD', role: 'RW', x: 82, y: 24 }],
    '4-4-2': [{ pos: 'GK', role: 'GK', x: 50, y: 88 }, { pos: 'DEF', role: 'LB', x: 14, y: 70 }, { pos: 'DEF', role: 'CB', x: 37, y: 73 }, { pos: 'DEF', role: 'CB', x: 63, y: 73 }, { pos: 'DEF', role: 'RB', x: 86, y: 70 }, { pos: 'MID', role: 'LM', x: 16, y: 46 }, { pos: 'MID', role: 'CM', x: 38, y: 48 }, { pos: 'MID', role: 'CM', x: 62, y: 48 }, { pos: 'MID', role: 'RM', x: 84, y: 46 }, { pos: 'FWD', role: 'ST', x: 35, y: 20 }, { pos: 'FWD', role: 'ST', x: 65, y: 20 }],
    '3-5-2': [{ pos: 'GK', role: 'GK', x: 50, y: 88 }, { pos: 'DEF', role: 'CB', x: 26, y: 72 }, { pos: 'DEF', role: 'CB', x: 50, y: 74 }, { pos: 'DEF', role: 'CB', x: 74, y: 72 }, { pos: 'MID', role: 'LM', x: 12, y: 49 }, { pos: 'MID', role: 'CDM', x: 50, y: 56 }, { pos: 'MID', role: 'CM', x: 31, y: 44 }, { pos: 'MID', role: 'CM', x: 69, y: 44 }, { pos: 'MID', role: 'RM', x: 88, y: 49 }, { pos: 'FWD', role: 'ST', x: 36, y: 20 }, { pos: 'FWD', role: 'ST', x: 64, y: 20 }],
    '5-3-2': [{ pos: 'GK', role: 'GK', x: 50, y: 88 }, { pos: 'DEF', role: 'LB', x: 11, y: 66 }, { pos: 'DEF', role: 'CB', x: 30, y: 73 }, { pos: 'DEF', role: 'CB', x: 50, y: 75 }, { pos: 'DEF', role: 'CB', x: 70, y: 73 }, { pos: 'DEF', role: 'RB', x: 89, y: 66 }, { pos: 'MID', role: 'CM', x: 26, y: 46 }, { pos: 'MID', role: 'CDM', x: 50, y: 50 }, { pos: 'MID', role: 'CM', x: 74, y: 46 }, { pos: 'FWD', role: 'ST', x: 36, y: 20 }, { pos: 'FWD', role: 'ST', x: 64, y: 20 }],
    '4-2-3-1': [{ pos: 'GK', role: 'GK', x: 50, y: 88 }, { pos: 'DEF', role: 'LB', x: 14, y: 71 }, { pos: 'DEF', role: 'CB', x: 37, y: 74 }, { pos: 'DEF', role: 'CB', x: 63, y: 74 }, { pos: 'DEF', role: 'RB', x: 86, y: 71 }, { pos: 'MID', role: 'CDM', x: 35, y: 55 }, { pos: 'MID', role: 'CDM', x: 65, y: 55 }, { pos: 'MID', role: 'LW', x: 18, y: 34 }, { pos: 'MID', role: 'CAM', x: 50, y: 36 }, { pos: 'MID', role: 'RW', x: 82, y: 34 }, { pos: 'FWD', role: 'ST', x: 50, y: 17 }],
    '4-2-4': [{ pos: 'GK', role: 'GK', x: 50, y: 88 }, { pos: 'DEF', role: 'LB', x: 14, y: 70 }, { pos: 'DEF', role: 'CB', x: 37, y: 74 }, { pos: 'DEF', role: 'CB', x: 63, y: 74 }, { pos: 'DEF', role: 'RB', x: 86, y: 70 }, { pos: 'MID', role: 'CM', x: 36, y: 49 }, { pos: 'MID', role: 'CM', x: 64, y: 49 }, { pos: 'FWD', role: 'LW', x: 14, y: 24 }, { pos: 'FWD', role: 'ST', x: 38, y: 18 }, { pos: 'FWD', role: 'ST', x: 62, y: 18 }, { pos: 'FWD', role: 'RW', x: 86, y: 24 }]
  };
  return map[id] || map['4-3-3'];
}

function toPitchXY(slots, side) {
  return slots.map((s) => {
    const depth = (100 - s.y) / 100;
    const px = side === 'A' ? 5 + depth * 42 : 95 - depth * 42;
    const py = side === 'A' ? s.x : 100 - s.x;
    return { x: px, y: py, role: s.role, pos: s.pos };
  });
}

// Procedural terraced crowd dot seats (Team A left/orange, Team B right/blue)
function StadiumCrowd({ colorA = '#eb7a1c', colorB = '#3b82f6' }) {
  const dots = useMemo(() => {
    const out = [];
    // Top curved stand (3 rows)
    for (let r = 0; r < 3; r++) {
      for (let i = 0; i < 34; i++) {
        const x = 110 + i * 23;
        const y = 18 + r * 14;
        const isA = i < 20;
        const active = (i * 7 + r * 11) % 3 !== 0;
        out.push({ cx: x, cy: y, fill: active ? (isA ? colorA : colorB) : '#3f3f46', key: `t-${r}-${i}` });
      }
    }
    // Left curved stand (3 cols)
    for (let c = 0; c < 3; c++) {
      for (let j = 0; j < 18; j++) {
        const x = 26 + c * 15 + j * 0.4;
        const y = 70 + j * 21;
        const active = (j * 5 + c * 3) % 4 !== 0;
        out.push({ cx: x, cy: y, fill: active ? colorA : '#52525b', key: `l-${c}-${j}` });
      }
    }
    // Right curved stand (3 cols)
    for (let c = 0; c < 3; c++) {
      for (let j = 0; j < 18; j++) {
        const x = 974 - c * 15 - j * 0.4;
        const y = 70 + j * 21;
        const active = (j * 5 + c * 3) % 4 !== 0;
        out.push({ cx: x, cy: y, fill: active ? colorB : '#52525b', key: `r-${c}-${j}` });
      }
    }
    return out;
  }, [colorA, colorB]);

  return (
    <svg viewBox="0 0 1000 470" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
      {/* Outer concrete bowl stands */}
      <path d="M90 12 L910 12 Q980 12 990 78 L990 462 L915 462 L915 95 Q915 62 880 62 L120 62 Q85 62 85 95 L85 462 L10 462 L10 78 Q20 12 90 12 Z" fill="#a8a29e" opacity="0.28" stroke="#d4d4d8" strokeOpacity="0.2" strokeWidth="1.5" />
      <path d="M100 28 L900 28 Q960 28 968 85 L968 456 L925 456 L925 100 Q925 70 890 70 L110 70 Q75 70 75 100 L75 456 L32 456 L32 85 Q40 28 100 28 Z" fill="none" stroke="#d4d4d8" strokeOpacity="0.22" strokeWidth="1.2" />
      {dots.map((d) => (
        <circle key={d.key} cx={d.cx} cy={d.cy} r="5.2" fill={d.fill} stroke="#111113" strokeWidth="1.2" />
      ))}
    </svg>
  );
}

export default function LiveStadiumSim({
  match,
  managers = [],
  autoStart = true,
  onMinuteChange
}) {
  const maxMin = match?.extraTime || match?.penalties ? 120 : 90;
  const [minute, setMinute] = useState(autoStart ? 0 : maxMin);
  const [playing, setPlaying] = useState(autoStart);
  const [speed, setSpeed] = useState(1); // 1 | 2 | 4
  const [ball, setBall] = useState({ x: 50, y: 50 });
  const [flash, setFlash] = useState(null);
  const lastIdx = useRef(-1);

  const mgrA = useMemo(() => managers.find((m) => m.id === match?.teamA?.id) || null, [managers, match?.teamA?.id]);
  const mgrB = useMemo(() => managers.find((m) => m.id === match?.teamB?.id) || null, [managers, match?.teamB?.id]);

  const baseA = useMemo(() => toPitchXY(defaultSlots(match?.teamA?.formation), 'A'), [match?.teamA?.formation]);
  const baseB = useMemo(() => toPitchXY(defaultSlots(match?.teamB?.formation), 'B'), [match?.teamB?.formation]);

  useEffect(() => {
    setMinute(autoStart ? 0 : maxMin);
    setPlaying(autoStart);
    setBall({ x: 50, y: 50 });
    setFlash(null);
    lastIdx.current = -1;
    onMinuteChange?.(autoStart ? 0 : maxMin);
  }, [match?.id, autoStart, maxMin]);

  useEffect(() => {
    if (!playing || !match) return;
    if (minute >= maxMin) {
      setPlaying(false);
      setFlash({ type: 'ft', text: `FULL TIME · ${match.goalsA} – ${match.goalsB}` });
      sfx.whistle();
      return;
    }
    const ms = speed === 4 ? 140 : speed === 2 ? 260 : 480;
    const t = setTimeout(() => {
      const next = Math.min(maxMin, minute + 1);
      setMinute(next);
      onMinuteChange?.(next);

      const ev = match.events.find((e, idx) => e.minute <= next && idx > lastIdx.current);
      if (ev) {
        lastIdx.current = match.events.indexOf(ev);
        if (ev.type === 'goal') {
          setBall({ x: ev.side === 'A' ? 97 : 3, y: 50 });
          setFlash({ type: 'goal', text: `GOAL · ${ev.player} (${ev.minute}')` });
          sfx.goal();
        } else if (ev.type === 'save') {
          setBall({ x: ev.side === 'A' ? 6 : 94, y: 48 });
          setFlash({ type: 'save', text: `SAVE · ${ev.player}` });
        } else if (ev.type === 'woodwork') {
          setBall({ x: ev.side === 'A' ? 95 : 5, y: 42 });
          setFlash({ type: 'woodwork', text: `CROSSBAR · ${ev.player}` });
        }
      } else {
        const seg = Math.min(9, Math.floor((next / 90) * 10));
        const mom = match.momentum?.[seg] ?? 0;
        setBall({
          x: Math.max(12, Math.min(88, 50 + mom * 0.34 + (Math.random() - 0.5) * 32)),
          y: Math.max(16, Math.min(84, 50 + (Math.random() - 0.5) * 58))
        });
        setFlash((prev) => (prev && prev.type !== 'ft' && Math.random() < 0.35 ? null : prev));
      }
    }, ms);
    return () => clearTimeout(t);
  }, [playing, minute, speed, maxMin, match]);

  if (!match) return null;
  const goalsA = match.events.filter((e) => e.type === 'goal' && e.side === 'A' && e.minute <= minute).length;
  const goalsB = match.events.filter((e) => e.type === 'goal' && e.side === 'B' && e.minute <= minute).length;
  const colorA = match.teamA.color || '#eb7a1c';
  const colorB = match.teamB.color || '#3b82f6';
  const bX = (ball.x - 50) * 0.22;
  const bY = (ball.y - 50) * 0.14;

  const renderDots = (base, side, color) =>
    base.map((p, idx) => {
      const isGk = p.pos === 'GK';
      const x = Math.max(5, Math.min(95, p.x + (isGk ? bX * 0.08 : bX * (p.pos === 'FWD' ? 1.1 : 0.78)) + (playing && !isGk ? Math.sin(minute * 1.1 + idx * 2 + (side === 'B' ? 1 : 0)) * 2 : 0)));
      const y = Math.max(9, Math.min(91, p.y + (isGk ? bY * 0.26 : bY * 0.65) + (playing && !isGk ? Math.cos(minute * 0.9 + idx * 1.6) * 2.4 : 0)));
      return (
        <div
          key={`${side}-${idx}`}
          style={{
            position: 'absolute',
            left: `${x}%`,
            top: `${y}%`,
            width: 14,
            height: 14,
            borderRadius: '50%',
            background: color,
            border: '1.8px solid #0a0a0b',
            transform: 'translate(-50%, -50%)',
            boxShadow: '0 2px 5px rgba(0,0,0,0.65)',
            transition: `left ${speed === 4 ? 140 : speed === 2 ? 250 : 460}ms ease, top ${speed === 4 ? 140 : speed === 2 ? 250 : 460}ms ease`,
            zIndex: 6
          }}
        />
      );
    });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {/* Round Pill + Clock + Scoreboard matching exact screenshot */}
      <div style={{ textAlign: 'center' }}>
        <span className="pill pill-orange" style={{ borderRadius: 999, padding: '3px 14px' }}>
          {match.roundLabel}
        </span>
        <div className="tabular" style={{ fontSize: '0.74rem', color: '#f4f4f6', fontWeight: 700, marginTop: 4, display: 'flex', justifyContent: 'center', gap: 6, alignItems: 'center' }}>
          <span>{minute >= maxMin ? 'FT' : `${String(minute).padStart(2, '0')}:00`}</span>
          {minute < maxMin && <span style={{ background: '#dc2626', color: '#fff', fontSize: '0.58rem', padding: '1px 5px', borderRadius: 3 }}>LIVE</span>}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', gap: 14, maxWidth: 640, width: '100%', margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'flex-end' }}>
          <div className="mgr-avatar" style={{ width: 42, height: 42, borderRadius: '50%', borderColor: colorA }}>
            {mgrA?.isBot ? <Bot size={18} color={colorA} /> : match.teamA.name.slice(0, 2).toUpperCase()}
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontWeight: 800, fontSize: '0.96rem', color: colorA, textTransform: 'uppercase' }}>{match.teamA.name}</div>
            <div style={{ fontSize: '0.64rem', color: 'var(--text-dim)' }}>{match.teamA.formation} · {match.teamA.mentality} · {match.teamA.style}</div>
          </div>
        </div>

        <div className="tabular" style={{ fontSize: '2.1rem', fontWeight: 800, letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>
          {goalsA} <span style={{ color: '#52525b' }}>—</span> {goalsB}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: '0.96rem', color: colorB, textTransform: 'uppercase' }}>{match.teamB.name}</div>
            <div style={{ fontSize: '0.64rem', color: 'var(--text-dim)' }}>{match.teamB.formation} · {match.teamB.mentality} · {match.teamB.style}</div>
          </div>
          <div className="mgr-avatar" style={{ width: 42, height: 42, borderRadius: '50%', borderColor: colorB }}>
            {mgrB?.isBot ? <Bot size={18} color={colorB} /> : match.teamB.name.slice(0, 2).toUpperCase()}
          </div>
        </div>
      </div>

      {/* Isometric Wrap-Around Stadium Bowl */}
      <div style={{ position: 'relative', width: '100%', aspectRatio: '16 / 7.8', background: '#0e0e10', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--line)' }}>
        <StadiumCrowd colorA={colorA} colorB={colorB} />

        {/* Inner Green Pitch Bowl */}
        <div
          style={{
            position: 'absolute',
            left: '9.2%',
            right: '9.2%',
            top: '15.5%',
            bottom: '5%',
            background: 'repeating-linear-gradient(to right, #2e6f1e 0%, #2e6f1e 8.333%, #3c8225 8.333%, #3c8225 16.666%)',
            border: '2px solid #f4f4f6',
            boxShadow: 'inset 0 0 40px rgba(0,0,0,0.28)',
            overflow: 'hidden'
          }}
        >
          <svg viewBox="0 0 100 58" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            <g fill="none" stroke="rgba(255,255,255,0.78)" strokeWidth="0.45">
              <line x1="50" y1="0" x2="50" y2="58" />
              <circle cx="50" cy="29" r="7.5" />
              <circle cx="50" cy="29" r="0.55" fill="#fff" />
              <rect x="0" y="13" width="14" height="32" />
              <rect x="0" y="21" width="5" height="16" />
              <rect x="86" y="13" width="14" height="32" />
              <rect x="95" y="21" width="5" height="16" />
            </g>
          </svg>

          {renderDots(baseA, 'A', colorA)}
          {renderDots(baseB, 'B', colorB)}

          {/* White Match Ball */}
          <div
            style={{
              position: 'absolute',
              left: `${ball.x}%`,
              top: `${ball.y}%`,
              width: 10,
              height: 10,
              borderRadius: '50%',
              background: '#ffffff',
              border: '1.2px solid #09090b',
              transform: 'translate(-50%, -50%)',
              boxShadow: '0 2px 6px rgba(0,0,0,0.8)',
              transition: `left ${speed === 4 ? 130 : speed === 2 ? 240 : 430}ms ease, top ${speed === 4 ? 130 : speed === 2 ? 240 : 430}ms ease`,
              zIndex: 12
            }}
          />

          {flash && (
            <div className={`sim-banner ${flash.type}`} style={{ top: 10, fontSize: '0.82rem', padding: '5px 14px' }}>
              {flash.text}
            </div>
          )}
        </div>
      </div>

      {/* Bottom 1x / 2x / 4x Control Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {[1, 2, 4].map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => setSpeed(sp)}
              style={{
                padding: '5px 12px',
                borderRadius: 4,
                fontWeight: 800,
                fontSize: '0.78rem',
                border: speed === sp ? '1px solid #eb7a1c' : '1px solid #2e2e34',
                background: speed === sp ? '#eb7a1c' : '#141417',
                color: speed === sp ? '#0e0904' : '#d4d4d8',
                cursor: 'pointer'
              }}
            >
              {sp}x
            </button>
          ))}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              if (minute >= maxMin) { setMinute(0); lastIdx.current = -1; setPlaying(true); }
              else setPlaying((p) => !p);
            }}
          >
            {playing ? <><Pause size={12} /> Pause</> : minute >= maxMin ? <><RotateCcw size={12} /> Replay</> : <><Play size={12} /> Play</>}
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setMinute(maxMin); setPlaying(false); onMinuteChange?.(maxMin); }}>
            <SkipForward size={12} /> FT
          </button>
          <span style={{ fontSize: '0.72rem', color: '#22c55e', fontWeight: 600, marginLeft: 6 }}>
            ● Online / synchronized
          </span>
        </div>

        <span className="tabular" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
          Poss <strong style={{ color: colorA }}>{match.possessionA}%</strong> – <strong style={{ color: colorB }}>{match.possessionB}%</strong> &nbsp;·&nbsp; xG {match.xgA} – {match.xgB}
        </span>
      </div>
    </div>
  );
}
