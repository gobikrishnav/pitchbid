import React, { useMemo, useState } from 'react';
import { Award, BarChart3, RotateCcw, Sparkles, Trophy, Users, X } from 'lucide-react';
import RadarChart from './RadarChart.jsx';
import LiveStadiumSim from './LiveStadiumSim.jsx';
import { ChalkPitch } from './FormationSelectView.jsx';

const EVENT_TITLES = {
  goal: 'GOAL',
  stop: 'DEFENSIVE STOP',
  chance: 'CHANCE',
  save: 'SAVE',
  card: 'YELLOW CARD',
  woodwork: 'CROSSBAR',
  penalties: 'PENALTIES'
};

function EventTimeline({ events = [], minute = 90, filterMode }) {
  const shown = events
    .filter((e) => e.minute <= minute)
    .filter((e) => filterMode === 'all' || ['goal', 'save', 'woodwork', 'penalties', 'chance', 'stop'].includes(e.type));

  if (!shown.length) {
    return <div style={{ color: 'var(--text-dim)', fontSize: '0.8rem', padding: '14px 0' }}>Kickoff — waiting for the first highlight…</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', position: 'relative', maxHeight: 370, overflowY: 'auto', paddingRight: 4 }}>
      <div style={{ position: 'absolute', left: 13, top: 14, bottom: 14, width: 1.5, background: '#27272b' }} />
      {shown.map((ev, i) => {
        const isGoal = ev.type === 'goal' || ev.type === 'penalties';
        return (
          <div
            key={i}
            style={{
              display: 'flex',
              gap: 12,
              alignItems: 'flex-start',
              padding: '9px 10px 9px 0',
              borderRadius: 5,
              background: isGoal ? 'rgba(235, 122, 28, 0.14)' : 'transparent',
              marginBottom: 4,
              position: 'relative',
              zIndex: 1
            }}
          >
            <div
              className="tabular"
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                flexShrink: 0,
                display: 'grid',
                placeItems: 'center',
                fontSize: '0.68rem',
                fontWeight: 800,
                background: isGoal ? '#eb7a1c' : '#141417',
                border: isGoal ? '1.5px solid #eb7a1c' : '1.5px solid #3f3f46',
                color: isGoal ? '#0e0904' : '#e4e4e7'
              }}
            >
              {ev.minute}&apos;
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '0.68rem', fontWeight: 800, letterSpacing: '0.05em', color: isGoal ? '#eb7a1c' : '#f4f4f6' }}>
                {EVENT_TITLES[ev.type] || ev.type.toUpperCase()}
              </div>
              <div style={{ fontSize: '0.76rem', color: '#d4d4d8', marginTop: 2, lineHeight: 1.38 }}>
                {ev.text}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Shared rich Match Statistics + Visual Graphs (Win Prob, Momentum Chart, Unit Comparison, Radar)
function MatchStatsGraphs({ match }) {
  if (!match) return null;
  const colorA = match.teamA?.color || '#eb7a1c';
  const colorB = match.teamB?.color || '#3b82f6';
  const unitsA = match.teamA?.stats || {};
  const unitsB = match.teamB?.stats || {};
  const momentum = match.momentum || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 11, maxHeight: 465, overflowY: 'auto', paddingRight: 3 }}>
      {/* Pre-Match Win Probability Bar */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', fontWeight: 700, marginBottom: 4 }}>
          <span style={{ color: colorA }}>{match.teamA.name} {match.winProbA}%</span>
          <span style={{ color: 'var(--text-dim)' }}>Draw {match.drawProb}%</span>
          <span style={{ color: colorB }}>{match.winProbB}% {match.teamB.name}</span>
        </div>
        <div style={{ display: 'flex', height: 8, borderRadius: 99, overflow: 'hidden', background: '#18181b', border: '1px solid var(--line)' }}>
          <div style={{ width: `${match.winProbA}%`, background: colorA }} />
          <div style={{ width: `${match.drawProb}%`, background: '#52525b' }} />
          <div style={{ width: `${match.winProbB}%`, background: colorB }} />
        </div>
      </div>

      {/* Momentum Timeline Bar Graph (0' to 90') */}
      {momentum.length > 0 && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', fontWeight: 700, marginBottom: 4 }}>
            <span style={{ color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Match Momentum (0&apos; → 90&apos;)</span>
            <span style={{ color: 'var(--text-dim)' }}>Top: {match.teamA.name} · Bottom: {match.teamB.name}</span>
          </div>
          <div className="momentum-grid">
            <div className="momentum-axis" />
            {momentum.map((val, idx) => {
              const mag = Math.max(10, Math.min(100, Math.abs(val))) * 0.44;
              const isA = val >= 0;
              return (
                <div key={idx} style={{ height: '100%', position: 'relative', display: 'flex', justifyContent: 'center' }} title={`${idx * 9}'-${(idx + 1) * 9}': ${val > 0 ? match.teamA.name : match.teamB.name} (${val})`}>
                  <div
                    style={{
                      position: 'absolute',
                      left: '20%',
                      right: '20%',
                      top: isA ? `calc(50% - ${mag}%)` : '50%',
                      height: `${mag}%`,
                      background: isA ? colorA : colorB,
                      borderRadius: isA ? '3px 3px 0 0' : '0 0 3px 3px',
                      opacity: 0.92
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Hexagonal Radar Chart */}
      {match.teamA?.avgStats && match.teamB?.avgStats && (
        <RadarChart
          statsA={match.teamA.avgStats}
          labelA={match.teamA.name}
          colorA={colorA}
          statsB={match.teamB.avgStats}
          labelB={match.teamB.name}
          colorB={colorB}
          size={188}
        />
      )}

      {/* Unit Comparison Bars (ATK / MID / DEF / GK) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div className="eyebrow" style={{ fontSize: '0.62rem' }}>Unit Strength Comparison</div>
        {[['Attack', unitsA.atk, unitsB.atk], ['Midfield', unitsA.mid, unitsB.mid], ['Defense', unitsA.def, unitsB.def], ['Goalkeeper', unitsA.gk, unitsB.gk]].map(([lbl, vA = 75, vB = 75]) => (
            <div key={lbl} style={{ fontSize: '0.72rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                <strong className="tabular" style={{ color: colorA }}>{vA}</strong>
                <span style={{ color: 'var(--text-muted)' }}>{lbl}</span>
                <strong className="tabular" style={{ color: colorB }}>{vB}</strong>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 3, height: 5 }}>
                <div style={{ background: '#18181b', borderRadius: 4, display: 'flex', justifyContent: 'flex-end', overflow: 'hidden' }}>
                  <div style={{ width: `${Math.min(100, Math.max(0, vA))}%`, background: colorA }} />
                </div>
                <div style={{ background: '#18181b', borderRadius: 4, overflow: 'hidden' }}>
                  <div style={{ width: `${Math.min(100, Math.max(0, vB))}%`, background: colorB, height: '100%' }} />
                </div>
              </div>
            </div>
        ))}
      </div>

      {/* Box Score Comparison */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
        {[
          ['xG', match.xgA, match.xgB],
          ['Possession', `${match.possessionA}%`, `${match.possessionB}%`],
          ['Shots', match.shotsA, match.shotsB],
          ['On target', match.sotA, match.sotB],
          ['Saves', match.savesA ?? 0, match.savesB ?? 0],
          ['Chemistry', `${match.teamA.chemistry}%`, `${match.teamB.chemistry}%`]
        ].map(([l, a, b]) => (
          <div key={l} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', borderBottom: '1px solid var(--line)', paddingBottom: 4 }}>
            <strong className="tabular">{a}</strong>
            <span style={{ color: 'var(--text-muted)' }}>{l}</span>
            <strong className="tabular">{b}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

// Animated Final Champion + MVP + Top Scorer Celebration Banner
const CONFETTI_SPECS = [
  { left: '6%', delay: '0s', dur: '2.6s', color: '#eb7a1c' },
  { left: '14%', delay: '0.4s', dur: '3.1s', color: '#facc15' },
  { left: '23%', delay: '0.9s', dur: '2.8s', color: '#22c55e' },
  { left: '34%', delay: '0.2s', dur: '3.3s', color: '#f4f4f6' },
  { left: '46%', delay: '0.7s', dur: '2.5s', color: '#eb7a1c' },
  { left: '57%', delay: '1.1s', dur: '3.0s', color: '#facc15' },
  { left: '68%', delay: '0.3s', dur: '2.7s', color: '#3b82f6' },
  { left: '79%', delay: '0.8s', dur: '3.2s', color: '#eb7a1c' },
  { left: '89%', delay: '0.1s', dur: '2.9s', color: '#facc15' },
  { left: '95%', delay: '0.6s', dur: '2.6s', color: '#22c55e' }
];

function ChampionCelebration({ tournament, onHide }) {
  if (!tournament?.champion) return null;
  const { champion, tournamentMvp, goldenBoot = [], topAssists = [], bestKeeper } = tournament;
  const topScorer = goldenBoot[0] || null;
  const topPlaymaker = topAssists[0] || null;

  return (
    <div className="champion-banner">
      {CONFETTI_SPECS.map((c, idx) => (
        <span
          key={idx}
          className="confetti-piece"
          style={{
            left: c.left,
            background: c.color,
            animationDelay: c.delay,
            animationDuration: c.dur
          }}
        />
      ))}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap', position: 'relative', zIndex: 2 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div className="trophy-float" style={{ width: 64, height: 64, borderRadius: 10, overflow: 'hidden', border: '2px solid #facc15', flexShrink: 0, background: '#0e0904' }}>
            <img src="/images/trophy-real.jpg" alt="Championship Trophy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.7rem', fontWeight: 800, color: '#facc15', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              <Trophy size={13} color="#facc15" /> PitchBid Cup Champions
            </div>
            <h2 style={{ fontSize: '1.85rem', fontWeight: 800, color: '#ffffff', lineHeight: 1.08, marginTop: 2 }}>
              <span style={{ color: champion.color || '#eb7a1c' }}>{champion.name}</span> wins the title!
            </h2>
            <div style={{ fontSize: '0.8rem', color: '#d4d4d8', marginTop: 4 }}>
              Formation {champion.formation || '4-3-3'} · Squad OVR {champion.ovr ?? '—'}
            </div>
          </div>
        </div>

        {onHide && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={onHide} title="Minimize celebration">
            <X size={14} /> Hide
          </button>
        )}
      </div>

      {/* Tournament Honors Row: MVP + Golden Boot + Playmaker + Golden Glove */}
      <div className="grid-4" style={{ marginTop: 16, position: 'relative', zIndex: 2 }}>
        {tournamentMvp && (
          <div className="panel-soft" style={{ display: 'flex', alignItems: 'center', gap: 10, borderColor: 'rgba(250,204,21,0.45)', background: 'rgba(18,18,21,0.88)' }}>
            {tournamentMvp.photo && (
              <img src={tournamentMvp.photo} alt={tournamentMvp.name} style={{ width: 46, height: 46, borderRadius: '50%', objectFit: 'cover', objectPosition: 'center 14%', border: '2px solid #facc15', flexShrink: 0 }} />
            )}
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '0.62rem', fontWeight: 800, color: '#facc15', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Tournament MVP</div>
              <div style={{ fontWeight: 800, fontSize: '0.88rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{tournamentMvp.name}</div>
              <div className="tabular" style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                {tournamentMvp.teamName} · Rating {tournamentMvp.rating} · {tournamentMvp.goals}G
              </div>
            </div>
          </div>
        )}

        {topScorer && (
          <div className="panel-soft" style={{ display: 'flex', alignItems: 'center', gap: 10, borderColor: 'rgba(235,122,28,0.45)', background: 'rgba(18,18,21,0.88)' }}>
            {topScorer.photo && (
              <img src={topScorer.photo} alt={topScorer.name} style={{ width: 46, height: 46, borderRadius: '50%', objectFit: 'cover', objectPosition: 'center 14%', border: '2px solid #eb7a1c', flexShrink: 0 }} />
            )}
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '0.62rem', fontWeight: 800, color: '#eb7a1c', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Golden Boot</div>
              <div style={{ fontWeight: 800, fontSize: '0.88rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{topScorer.name}</div>
              <div className="tabular" style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                {topScorer.teamName} · <strong style={{ color: '#fff' }}>{topScorer.goals} goals</strong>
              </div>
            </div>
          </div>
        )}

        {topPlaymaker && (
          <div className="panel-soft" style={{ display: 'flex', alignItems: 'center', gap: 10, borderColor: 'rgba(59,130,246,0.4)', background: 'rgba(18,18,21,0.88)' }}>
            {topPlaymaker.photo && (
              <img src={topPlaymaker.photo} alt={topPlaymaker.name} style={{ width: 46, height: 46, borderRadius: '50%', objectFit: 'cover', objectPosition: 'center 14%', border: '2px solid #3b82f6', flexShrink: 0 }} />
            )}
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '0.62rem', fontWeight: 800, color: '#60a5fa', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Playmaker</div>
              <div style={{ fontWeight: 800, fontSize: '0.88rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{topPlaymaker.name}</div>
              <div className="tabular" style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                {topPlaymaker.teamName} · <strong style={{ color: '#fff' }}>{topPlaymaker.assists} assists</strong>
              </div>
            </div>
          </div>
        )}

        {bestKeeper && (
          <div className="panel-soft" style={{ display: 'flex', alignItems: 'center', gap: 10, borderColor: 'rgba(34,197,94,0.4)', background: 'rgba(18,18,21,0.88)' }}>
            {bestKeeper.photo && (
              <img src={bestKeeper.photo} alt={bestKeeper.name} style={{ width: 46, height: 46, borderRadius: '50%', objectFit: 'cover', objectPosition: 'center 14%', border: '2px solid #22c55e', flexShrink: 0 }} />
            )}
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '0.62rem', fontWeight: 800, color: '#4ade80', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Golden Glove</div>
              <div style={{ fontWeight: 800, fontSize: '0.88rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{bestKeeper.name}</div>
              <div className="tabular" style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                {bestKeeper.teamName} · <strong style={{ color: '#fff' }}>{bestKeeper.saves} saves</strong>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function MatchModal({ match, managers = [], onClose }) {
  const [liveMin, setLiveMin] = useState(0);
  const [sideTab, setSideTab] = useState('events');
  const [evFilter, setEvFilter] = useState('key');
  if (!match) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" style={{ maxWidth: 1080 }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span className="pill pill-orange">{match.roundLabel}</span>
          <button className="icon-btn" onClick={onClose}><X size={17} /></button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1.55fr 0.95fr', gap: 16 }}>
          <LiveStadiumSim match={match} managers={managers} autoStart onMinuteChange={setLiveMin} />
          <div className="panel" style={{ padding: 14 }}>
            <div className="seg-group" style={{ marginBottom: 12 }}>
              {[['events', 'Events'], ['stats', 'Stats']].map(([k, lbl]) => (
                <button key={k} className={`seg-btn ${sideTab === k ? 'active-outline' : ''}`} onClick={() => setSideTab(k)}>
                  {lbl}
                </button>
              ))}
            </div>
            {sideTab === 'events' ? (
              <>
                <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
                  <button className={`chip ${evFilter === 'key' ? 'active' : ''}`} onClick={() => setEvFilter('key')}>Key moments</button>
                  <button className={`chip ${evFilter === 'all' ? 'active' : ''}`} onClick={() => setEvFilter('all')}>All events</button>
                </div>
                <EventTimeline events={match.events} minute={liveMin} filterMode={evFilter} />
              </>
            ) : (
              <MatchStatsGraphs match={match} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ResultsView({ room, myId, meta, onRematch }) {
  const t = room.tournament;
  const featured = t?.knockouts?.[t.knockouts.length - 1] || t?.leagueMatches?.[0] || null;
  const [liveMatch, setLiveMatch] = useState(featured);
  const [liveMin, setLiveMin] = useState(0);
  const [sideTab, setSideTab] = useState('events'); // events | lineups | stats
  const [evFilter, setEvFilter] = useState('key');
  const [bottomTab, setBottomTab] = useState('table'); // table | matches | lineups | stats
  const [inspectId, setInspectId] = useState(t?.champion?.id || room.managers?.[0]?.id || null);
  const [ceremonyDismissed, setCeremonyDismissed] = useState(false);
  const [forceCeremony, setForceCeremony] = useState(false);

  const me = room.managers.find((m) => m.id === myId);
  const formations = meta?.formations || {};

  const orderedMgrs = useMemo(() => {
    const rankMap = new Map((t?.standings || []).map((s, idx) => [s.id, idx]));
    return [...(room.managers || [])].sort((a, b) => (rankMap.get(a.id) ?? 99) - (rankMap.get(b.id) ?? 99));
  }, [room.managers, t?.standings]);

  const inspectedMgr = useMemo(
    () => room.managers.find((m) => m.id === inspectId) || orderedMgrs[0] || null,
    [room.managers, inspectId, orderedMgrs]
  );

  if (!t) return null;

  const active = liveMatch || featured;
  const maxMin = active?.extraTime || active?.penalties ? 120 : 90;
  const isFinalDone = liveMin >= maxMin;
  const showCeremony = forceCeremony || (!ceremonyDismissed && isFinalDone);

  const mgrA = room.managers.find((m) => m.id === active?.teamA?.id);
  const mgrB = room.managers.find((m) => m.id === active?.teamB?.id);

  const orderedXI = (m) => {
    if (!m) return [];
    const byId = new Map((m.squad || []).map((p) => [p.id, p]));
    const slots = formations[m.formation]?.slots || [];
    if (m.lineup?.length === 11 && slots.length === 11) {
      return slots.map((s, i) => ({ slotRole: s.role, player: byId.get(m.lineup[i]) })).filter((x) => x.player);
    }
    return (m.squad || []).slice(0, 11).map((p) => ({ slotRole: p.role, player: p }));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Animated Winner Celebration + MVP + Golden Boot + Best Keeper */}
      {showCeremony ? (
        <ChampionCelebration tournament={t} onHide={() => { setCeremonyDismissed(true); setForceCeremony(false); }} />
      ) : (
        <div
          className="panel-soft"
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, padding: '10px 14px', borderColor: 'rgba(235,122,28,0.4)' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.84rem' }}>
            <Trophy size={16} color="#facc15" />
            <span>
              <strong>{t.champion.name}</strong> topped the cup · MVP: <strong>{t.tournamentMvp?.name || '—'}</strong> · Top Scorer: <strong>{t.goldenBoot?.[0]?.name || '—'}</strong> ({t.goldenBoot?.[0]?.goals || 0}G)
            </span>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => { setCeremonyDismissed(false); setForceCeremony(true); }}
          >
            <Sparkles size={13} /> Champion Ceremony
          </button>
        </div>
      )}

      {/* Top 2-Column Match Center */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.55fr 0.95fr', gap: 14, alignItems: 'start' }}>
        {/* LEFT: Isometric Crowd Stadium + Live Match */}
        <div className="panel" style={{ padding: 16 }}>
          {active && (
            <LiveStadiumSim
              match={active}
              managers={room.managers}
              autoStart
              onMinuteChange={setLiveMin}
            />
          )}
        </div>

        {/* RIGHT: Tabbed Events | Lineups | Stats */}
        <div className="panel" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', borderBottom: '1px solid var(--line)' }}>
            {[['events', 'Events'], ['lineups', 'Lineups'], ['stats', 'Stats']].map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setSideTab(k)}
                style={{
                  background: 'none',
                  border: 'none',
                  borderBottom: sideTab === k ? '2px solid #eb7a1c' : '2px solid transparent',
                  color: sideTab === k ? '#f4f4f6' : 'var(--text-muted)',
                  fontWeight: 700,
                  fontSize: '0.84rem',
                  padding: '8px 4px 10px',
                  cursor: 'pointer'
                }}
              >
                {lbl}
              </button>
            ))}
          </div>

          {sideTab === 'events' && active && (
            <>
              <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>Match events</div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button className={`chip ${evFilter === 'key' ? 'active' : ''}`} onClick={() => setEvFilter('key')}>Key moments</button>
                <button className={`chip ${evFilter === 'all' ? 'active' : ''}`} onClick={() => setEvFilter('all')}>All events</button>
              </div>
              <EventTimeline events={active.events} minute={liveMin} filterMode={evFilter} />
              <div style={{ fontSize: '0.72rem', color: '#22c55e', fontWeight: 600, paddingTop: 8, borderTop: '1px solid var(--line)' }}>
                ● {isFinalDone ? 'Full Time Complete' : 'Following live'}
              </div>
            </>
          )}

          {sideTab === 'lineups' && active && (
            <div className="grid-2" style={{ gap: 10 }}>
              {[mgrA, mgrB].filter(Boolean).map((m) => (
                <div key={m.id} className="panel-soft">
                  <div style={{ fontWeight: 800, fontSize: '0.82rem', color: m.color, marginBottom: 8 }}>
                    {m.name} ({m.formation})
                  </div>
                  {orderedXI(m).map(({ slotRole, player: pl }) => (
                    <div key={pl.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', padding: '3px 0', borderBottom: '1px solid #1e1e22', gap: 4 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5, minWidth: 0 }}>
                        {pl.photo && (
                          <img src={pl.photo} alt={pl.shortName} style={{ width: 18, height: 18, borderRadius: '50%', objectFit: 'cover', objectPosition: 'center 14%', flexShrink: 0 }} />
                        )}
                        <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{pl.shortName}</span>
                      </div>
                      <span className="tabular" style={{ color: 'var(--text-dim)', flexShrink: 0 }}>{slotRole} {pl.ovr || ''}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}

          {sideTab === 'stats' && active && <MatchStatsGraphs match={active} />}
        </div>
      </div>

      {/* Bottom 4-Tab Tournament Panel (Live table | Recent matches | All Lineups | Tournament stats) */}
      <div className="panel" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', borderBottom: '1px solid var(--line)', background: '#101012' }}>
          {[
            ['table', 'Live table'],
            ['matches', 'Recent matches'],
            ['lineups', 'All Lineups'],
            ['stats', 'Tournament stats']
          ].map(([k, lbl]) => (
            <button
              key={k}
              type="button"
              onClick={() => setBottomTab(k)}
              style={{
                background: 'none',
                border: 'none',
                borderBottom: bottomTab === k ? '2px solid #eb7a1c' : '2px solid transparent',
                color: bottomTab === k ? '#f4f4f6' : 'var(--text-muted)',
                fontWeight: 700,
                fontSize: '0.86rem',
                padding: '13px 10px',
                cursor: 'pointer'
              }}
            >
              {lbl}
            </button>
          ))}
        </div>

        <div style={{ padding: 18 }}>
          {bottomTab === 'table' && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <h3>Live table</h3>
                  <span className="pill pill-orange"><Trophy size={11} /> Champion: {t.champion.name}</span>
                </div>
                {me?.isHost && (
                  <button className="btn btn-primary btn-sm" onClick={onRematch}>
                    <RotateCcw size={14} /> Rematch
                  </button>
                )}
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>#</th><th>Manager</th><th>MP</th><th>W</th><th>D</th><th>L</th><th>GF</th><th>GA</th><th>GD</th><th>PTS</th><th>Last 5</th>
                    </tr>
                  </thead>
                  <tbody>
                    {t.standings.map((r, i) => (
                      <tr key={r.id} style={{ background: r.id === t.champion.id ? 'rgba(235,122,28,0.1)' : i === 1 ? 'rgba(59,130,246,0.08)' : 'transparent' }}>
                        <td style={{ fontWeight: 700 }}>{i + 1}</td>
                        <td style={{ fontWeight: 700 }}>
                          <span style={{ color: r.color, marginRight: 6 }}>●</span>{r.name}
                          {r.id === t.champion.id && <span style={{ marginLeft: 6, color: '#facc15', fontSize: '0.7rem' }}>★</span>}
                        </td>
                        <td>{r.p}</td><td>{r.w}</td><td>{r.d}</td><td>{r.l}</td><td>{r.gf}</td><td>{r.ga}</td>
                        <td>{r.gd > 0 ? `+${r.gd}` : r.gd}</td>
                        <td style={{ color: 'var(--orange)', fontWeight: 800 }}>{r.pts}</td>
                        <td>
                          <div style={{ display: 'flex', gap: 4 }}>
                            {(r.form || []).map((f, idx) => (
                              <span key={idx} style={{ width: 18, height: 18, borderRadius: 3, display: 'grid', placeItems: 'center', fontSize: '0.62rem', fontWeight: 800, background: f === 'W' ? '#16a34a' : f === 'D' ? '#52525b' : '#b91c1c', color: '#fff' }}>
                                {f}
                              </span>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {bottomTab === 'matches' && (
            <div className="grid-3">
              {[...(t.knockouts || []), ...(t.leagueMatches || [])].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className="panel-soft"
                  style={{ cursor: 'pointer', textAlign: 'left', borderColor: active?.id === m.id ? '#eb7a1c' : 'var(--line)' }}
                  onClick={() => setLiveMatch(m)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span className="eyebrow" style={{ fontSize: '0.62rem' }}>{m.roundLabel}</span>
                    <span style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>Watch live →</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '0.84rem' }}>
                    <span>{m.teamA.name}</span>
                    <span className="tabular" style={{ color: 'var(--orange)' }}>{m.goalsA} – {m.goalsB}</span>
                    <span>{m.teamB.name}</span>
                  </div>
                  {m.mvp && (
                    <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: 4 }}>
                      MVP: {m.mvp.name} ({m.mvp.rating})
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}

          {/* ALL TEAMS & LINEUPS INSPECTOR (View rival squads & pitch formations after final!) */}
          {bottomTab === 'lineups' && inspectedMgr && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <h3><Users size={15} style={{ verticalAlign: -2, marginRight: 6, color: '#eb7a1c' }} /> All Teams&apos; Squads &amp; Lineups</h3>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 2 }}>
                    Select any manager to inspect their starting XI, pitch formation, tactics, and ratings.
                  </div>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {orderedMgrs.map((m, idx) => {
                    const sel = m.id === inspectedMgr.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        className={`chip ${sel ? 'active' : ''}`}
                        onClick={() => setInspectId(m.id)}
                      >
                        <span style={{ width: 8, height: 8, borderRadius: '50%', background: m.color, display: 'inline-block' }} />
                        #{idx + 1} {m.name} {m.id === t.champion.id ? '🏆' : ''}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid-2" style={{ alignItems: 'start', gap: 18 }}>
                {/* Pitch Visualization with Real Player Faces */}
                <div className="panel-soft" style={{ padding: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <span style={{ fontWeight: 800, color: inspectedMgr.color }}>
                      {inspectedMgr.name} — {inspectedMgr.formation}
                    </span>
                    <span className="pill">{inspectedMgr.mentality} · {inspectedMgr.style}</span>
                  </div>
                  <ChalkPitch
                    formation={formations[inspectedMgr.formation]}
                    squad={inspectedMgr.squad || []}
                    lineup={inspectedMgr.lineup || []}
                  />
                </div>

                {/* Squad Breakdown & Unit Ratings */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {inspectedMgr.analysis && (
                    <div className="panel-soft">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                        <span className="eyebrow">Squad Rating &amp; Chemistry</span>
                        <strong className="tabular" style={{ color: 'var(--orange)', fontSize: '1.15rem' }}>
                          {inspectedMgr.analysis.overall} OVR · {inspectedMgr.analysis.chemistry}% Chem
                        </strong>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                        {[['GK', inspectedMgr.analysis.gk], ['DEF', inspectedMgr.analysis.def], ['MID', inspectedMgr.analysis.mid], ['ATK', inspectedMgr.analysis.atk]].map(([k, val]) => (
                          <div key={k} style={{ background: '#0e0e11', border: '1px solid var(--line)', borderRadius: 6, padding: '8px', textAlign: 'center' }}>
                            <div style={{ fontSize: '0.62rem', color: 'var(--text-dim)', fontWeight: 700 }}>{k}</div>
                            <div className="tabular" style={{ fontSize: '1.05rem', fontWeight: 800 }}>{val}</div>
                          </div>
                        ))}
                      </div>
                      {(inspectedMgr.analysis.star || inspectedMgr.analysis.weakLink) && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: 10, paddingTop: 8, borderTop: '1px solid var(--line)' }}>
                          <span>Star: <strong style={{ color: '#22c55e' }}>{inspectedMgr.analysis.star?.name} ({inspectedMgr.analysis.star?.effOvr})</strong></span>
                          <span>Weak link: <strong style={{ color: '#f59e0b' }}>{inspectedMgr.analysis.weakLink?.name} ({inspectedMgr.analysis.weakLink?.effOvr})</strong></span>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="panel-soft">
                    <div className="eyebrow" style={{ marginBottom: 8 }}>Starting XI &amp; Fees</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                      {orderedXI(inspectedMgr).map(({ slotRole, player: pl }) => (
                        <div key={pl.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', padding: '5px 0', borderBottom: '1px solid #1e1e22' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ width: 28, fontSize: '0.66rem', fontWeight: 800, color: 'var(--orange)' }}>{slotRole}</span>
                            {pl.photo && (
                              <img src={pl.photo} alt={pl.name} style={{ width: 26, height: 26, borderRadius: '50%', objectFit: 'cover', objectPosition: 'center 14%' }} />
                            )}
                            <div>
                              <div style={{ fontWeight: 700 }}>{pl.name}</div>
                              <div style={{ fontSize: '0.66rem', color: 'var(--text-dim)' }}>{pl.club} · {pl.role}</div>
                            </div>
                          </div>
                          <div className="tabular" style={{ textAlign: 'right' }}>
                            <strong style={{ color: '#fff', marginRight: 8 }}>{pl.ovr ?? '—'}</strong>
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>${pl.paid ?? 0}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {bottomTab === 'stats' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Points & Goals Comparison Graph Across All Teams */}
              <div className="panel-soft">
                <div className="eyebrow" style={{ marginBottom: 10 }}>
                  <BarChart3 size={12} style={{ verticalAlign: -2, marginRight: 5 }} />Standings &amp; Goalscoring Chart
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {(() => {
                    const maxPts = Math.max(1, ...t.standings.map((r) => r.pts));
                    const maxGf = Math.max(1, ...t.standings.map((r) => r.gf));
                    return t.standings.map((r) => (
                      <div key={r.id} style={{ display: 'grid', gridTemplateColumns: '150px 1fr 90px', alignItems: 'center', gap: 12, fontSize: '0.78rem' }}>
                        <div style={{ fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          <span style={{ color: r.color, marginRight: 6 }}>●</span>{r.name}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                          <div style={{ height: 6, background: '#18181b', borderRadius: 4, overflow: 'hidden' }}>
                            <div style={{ width: `${(r.pts / maxPts) * 100}%`, height: '100%', background: r.color || '#eb7a1c' }} />
                          </div>
                          <div style={{ height: 4, background: '#18181b', borderRadius: 4, overflow: 'hidden' }}>
                            <div style={{ width: `${(r.gf / maxGf) * 100}%`, height: '100%', background: '#e4e4e7', opacity: 0.7 }} />
                          </div>
                        </div>
                        <div className="tabular" style={{ textAlign: 'right', color: 'var(--text-muted)' }}>
                          <strong style={{ color: 'var(--orange)' }}>{r.pts} pts</strong> · {r.gf} GF
                        </div>
                      </div>
                    ));
                  })()}
                </div>
              </div>

              <div className="grid-2">
                <div className="panel-soft">
                  <div className="eyebrow" style={{ marginBottom: 8 }}>Top Scorers</div>
                  {(t.goldenBoot || []).length === 0 ? <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>No goals yet</div> : t.goldenBoot.map((g, i) => (
                    <div key={g.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 0', fontSize: '0.84rem', borderBottom: '1px solid #1e1e22' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <strong style={{ color: 'var(--text-dim)', width: 14 }}>{i + 1}</strong>
                        {g.photo && <img src={g.photo} alt={g.name} style={{ width: 22, height: 22, borderRadius: '50%', objectFit: 'cover', objectPosition: 'center 14%' }} />}
                        <span>{g.name}</span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>({g.teamName})</span>
                      </span>
                      <strong className="tabular" style={{ color: 'var(--orange)' }}>{g.goals}</strong>
                    </div>
                  ))}
                </div>
                <div className="panel-soft">
                  <div className="eyebrow" style={{ marginBottom: 8 }}>Top Assists</div>
                  {(t.topAssists || []).length === 0 ? <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>No assists yet</div> : t.topAssists.map((a, i) => (
                    <div key={`${a.name}-${i}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 0', fontSize: '0.84rem', borderBottom: '1px solid #1e1e22' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <strong style={{ color: 'var(--text-dim)', width: 14 }}>{i + 1}</strong>
                        {a.photo && <img src={a.photo} alt={a.name} style={{ width: 22, height: 22, borderRadius: '50%', objectFit: 'cover', objectPosition: 'center 14%' }} />}
                        <span>{a.name}</span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>({a.teamName})</span>
                      </span>
                      <strong className="tabular" style={{ color: 'var(--orange)' }}>{a.assists}</strong>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid-3">
                <div className="panel-soft" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.8rem' }}>Possession leader</div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{t.leaders?.possession?.name || '—'}</div>
                  </div>
                  <strong className="tabular" style={{ color: 'var(--orange)', fontSize: '1.1rem' }}>
                    {t.leaders?.possession ? `${t.leaders.possession.avg}%` : '—'}
                  </strong>
                </div>
                <div className="panel-soft" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.8rem' }}>Most league goals</div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{t.leaders?.mostGoals?.name || '—'}</div>
                  </div>
                  <strong className="tabular" style={{ color: 'var(--orange)', fontSize: '1.1rem' }}>
                    {t.leaders?.mostGoals?.val ?? '—'}
                  </strong>
                </div>
                <div className="panel-soft" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.8rem' }}>Fewest league goals conceded</div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{t.leaders?.fewestConceded?.name || '—'}</div>
                  </div>
                  <strong className="tabular" style={{ color: 'var(--orange)', fontSize: '1.1rem' }}>
                    {t.leaders?.fewestConceded?.val ?? '—'}
                  </strong>
                </div>
                <div className="panel-soft" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.8rem' }}>Best form (last 5)</div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{t.leaders?.bestForm?.name || '—'}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 3 }}>
                    {(t.leaders?.bestForm?.form || []).map((f, i) => (
                      <span key={i} style={{ width: 16, height: 16, borderRadius: 3, display: 'grid', placeItems: 'center', fontSize: '0.58rem', fontWeight: 800, background: f === 'W' ? '#16a34a' : f === 'D' ? '#52525b' : '#b91c1c', color: '#fff' }}>{f}</span>
                    ))}
                  </div>
                </div>
                <div className="panel-soft" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.8rem' }}>Most saves</div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{t.leaders?.mostSaves?.name || '—'}</div>
                  </div>
                  <strong className="tabular" style={{ color: 'var(--orange)', fontSize: '1.1rem' }}>
                    {t.leaders?.mostSaves?.val ?? '—'}
                  </strong>
                </div>
                <div className="panel-soft" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.8rem' }}>Champion</div>
                    <div style={{ fontSize: '0.74rem', color: t.champion.color, fontWeight: 700 }}>{t.champion.name}</div>
                  </div>
                  <Award size={20} color="#eb7a1c" />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
