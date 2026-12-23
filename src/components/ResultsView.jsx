import React, { useState } from 'react';
import { Award, RotateCcw, Trophy, X } from 'lucide-react';
import RadarChart from './RadarChart.jsx';
import LiveStadiumSim from './LiveStadiumSim.jsx';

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
              {ev.minute}'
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
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <RadarChart statsA={match.teamA.avgStats} labelA={match.teamA.name} colorA={match.teamA.color} statsB={match.teamB.avgStats} labelB={match.teamB.name} colorB={match.teamB.color} size={215} />
                {[['xG', match.xgA, match.xgB], ['Possession', `${match.possessionA}%`, `${match.possessionB}%`], ['Shots', match.shotsA, match.shotsB], ['On target', match.sotA, match.sotB]].map(([l, a, b]) => (
                  <div key={l} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', borderBottom: '1px solid var(--line)', paddingBottom: 6 }}>
                    <strong className="tabular">{a}</strong>
                    <span style={{ color: 'var(--text-muted)' }}>{l}</span>
                    <strong className="tabular">{b}</strong>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ResultsView({ room, myId, onRematch }) {
  const t = room.tournament;
  const featured = t?.knockouts?.[t.knockouts.length - 1] || t?.leagueMatches?.[0] || null;
  const [liveMatch, setLiveMatch] = useState(featured);
  const [liveMin, setLiveMin] = useState(0);
  const [sideTab, setSideTab] = useState('events'); // events | lineups | stats
  const [evFilter, setEvFilter] = useState('key');
  const [bottomTab, setBottomTab] = useState('table'); // table | matches | stats
  const me = room.managers.find((m) => m.id === myId);
  if (!t) return null;

  const active = liveMatch || featured;
  const mgrA = room.managers.find((m) => m.id === active?.teamA?.id);
  const mgrB = room.managers.find((m) => m.id === active?.teamB?.id);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Top 2-Column Match Center (Exact Screenshots 4 & 5!) */}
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
                ● Following live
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
                  {(m.squad || []).slice(0, 11).map((pl) => (
                    <div key={pl.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', padding: '3px 0', borderBottom: '1px solid #1e1e22' }}>
                      <span>{pl.shortName}</span>
                      <span style={{ color: 'var(--text-dim)' }}>{pl.role}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}

          {sideTab === 'stats' && active && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <RadarChart statsA={active.teamA.avgStats} labelA={active.teamA.name} colorA={active.teamA.color} statsB={active.teamB.avgStats} labelB={active.teamB.name} colorB={active.teamB.color} size={220} />
              {[
                ['xG', active.xgA, active.xgB],
                ['Possession', `${active.possessionA}%`, `${active.possessionB}%`],
                ['Shots', active.shotsA, active.shotsB],
                ['On target', active.sotA, active.sotB],
                ['Saves', active.savesA ?? 0, active.savesB ?? 0],
                ['Chemistry', `${active.teamA.chemistry}%`, `${active.teamB.chemistry}%`]
              ].map(([l, a, b]) => (
                <div key={l} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', borderBottom: '1px solid var(--line)', paddingBottom: 5 }}>
                  <strong className="tabular">{a}</strong>
                  <span style={{ color: 'var(--text-muted)' }}>{l}</span>
                  <strong className="tabular">{b}</strong>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom 3-Tab Tournament Panel (Live table | Recent matches | Tournament stats) */}
      <div className="panel" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', borderBottom: '1px solid var(--line)', background: '#101012' }}>
          {[['table', 'Live table'], ['matches', 'Recent matches'], ['stats', 'Tournament stats']].map(([k, lbl]) => (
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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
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
                      <tr key={r.id} style={{ background: i === 0 ? 'rgba(235,122,28,0.1)' : i === 1 ? 'rgba(59,130,246,0.08)' : 'transparent' }}>
                        <td style={{ fontWeight: 700 }}>{i + 1}</td>
                        <td style={{ fontWeight: 700 }}><span style={{ color: r.color, marginRight: 6 }}>●</span>{r.name}</td>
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
                </button>
              ))}
            </div>
          )}

          {bottomTab === 'stats' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="grid-2">
                <div className="panel-soft">
                  <div className="eyebrow" style={{ marginBottom: 8 }}>Top Scorers</div>
                  {(t.goldenBoot || []).length === 0 ? <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>No goals yet</div> : t.goldenBoot.map((g, i) => (
                    <div key={g.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', fontSize: '0.84rem', borderBottom: '1px solid #1e1e22' }}>
                      <span><strong style={{ color: 'var(--text-dim)', marginRight: 8 }}>{i + 1}</strong>{g.name}</span>
                      <strong className="tabular" style={{ color: 'var(--orange)' }}>{g.goals}</strong>
                    </div>
                  ))}
                </div>
                <div className="panel-soft">
                  <div className="eyebrow" style={{ marginBottom: 8 }}>Top Assists</div>
                  {(t.topAssists || []).length === 0 ? <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>No assists yet</div> : t.topAssists.map((a, i) => (
                    <div key={`${a.name}-${i}`} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', fontSize: '0.84rem', borderBottom: '1px solid #1e1e22' }}>
                      <span><strong style={{ color: 'var(--text-dim)', marginRight: 8 }}>{i + 1}</strong>{a.name}</span>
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
