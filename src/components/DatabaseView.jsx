import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Scale, Search, X } from 'lucide-react';
import PlayerCard from './PlayerCard.jsx';
import RadarChart from './RadarChart.jsx';

const GK_KEYS = [
  ['div', 'DIV'],
  ['han', 'HAN'],
  ['kic', 'KIC'],
  ['ref', 'REF'],
  ['pos', 'POS'],
  ['spe', 'SPE']
];

export default function DatabaseView({ meta }) {
  const [players, setPlayers] = useState([]);
  const [pool, setPool] = useState('global');
  const [era, setEra] = useState('mixed');
  const [pos, setPos] = useState('ALL');
  const [tier, setTier] = useState('all');
  const [q, setQ] = useState('');
  const [blindPreview, setBlindPreview] = useState(false);
  const [compare, setCompare] = useState([]);
  const [loading, setLoading] = useState(true);
  const [limit, setLimit] = useState(60);

  useEffect(() => {
    setLimit(60);
  }, [pool, era, pos, tier, q]);

  useEffect(() => {
    const params = new URLSearchParams({ pool, era, pos, tier, q });
    setLoading(true);
    fetch(`/api/players?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => {
        setPlayers(data.players || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [pool, era, pos, tier, q]);

  const toggleCompare = (pl) => {
    if (compare.some((x) => x.id === pl.id)) {
      setCompare(compare.filter((x) => x.id !== pl.id));
      return;
    }
    if (compare.length >= 2) setCompare([compare[1], pl]);
    else setCompare([...compare, pl]);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2>Player Scouting Database</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginTop: 4 }}>
              {loading ? 'Loading scouting database…' : <>Showing <strong>{players.length}</strong> players. Click any two cards to compare attributes head-to-head.</>}
            </p>
          </div>
          <button
            className={`btn btn-sm ${blindPreview ? 'btn-gold' : 'btn-secondary'}`}
            onClick={() => setBlindPreview((v) => !v)}
          >
            {blindPreview ? <><EyeOff size={15} /> Blind Preview ON</> : <><Eye size={15} /> Preview Blind Cards</>}
          </button>
        </div>

        <div className="grid-4" style={{ gap: 12 }}>
          <div style={{ position: 'relative' }}>
            <Search size={16} color="#94a3b8" style={{ position: 'absolute', left: 12, top: 13 }} />
            <input
              className="input"
              style={{ paddingLeft: 38 }}
              placeholder="Search player, club, nation…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <select className="select" value={pool} onChange={(e) => setPool(e.target.value)}>
            {(meta?.pools || []).map((p) => (
              <option key={p.id} value={p.id}>{p.badge} {p.name}</option>
            ))}
          </select>
          <select className="select" value={era} onChange={(e) => setEra(e.target.value)}>
            {(meta?.eras || []).map((e) => (
              <option key={e.id} value={e.id}>{e.name}</option>
            ))}
          </select>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            {['ALL', 'GK', 'DEF', 'MID', 'FWD'].map((p) => (
              <button
                key={p}
                className={`chip ${pos === p ? 'active' : ''}`}
                style={{ padding: '8px 10px', flex: 1, justifyContent: 'center' }}
                onClick={() => setPos(p)}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)', marginRight: 4 }}>Rating level:</span>
          {[['all', 'All (65–98)'], ['90+', '90–98 Icons'], ['80-89', '80–89 Stars'], ['65-79', '65–79 Gems & Depth']].map(([val, lbl]) => (
            <button key={val} type="button" className={`chip ${tier === val ? 'active' : ''}`} onClick={() => setTier(val)}>
              {lbl}
            </button>
          ))}
        </div>
      </div>

      {/* Head-to-Head Compare Drawer */}
      {compare.length > 0 && (
        <div className="panel" style={{ borderColor: 'rgba(245,158,11,0.45)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Scale size={18} color="#fcd34d" /> Head-to-Head Comparison
            </h3>
            <button className="btn btn-secondary btn-sm" onClick={() => setCompare([])}>
              <X size={14} /> Clear
            </button>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-around', alignItems: 'center', gap: 20 }}>
            <PlayerCard player={compare[0]} size="md" blind={blindPreview} />
            {!blindPreview && compare[0]?.attrs && (
              <RadarChart
                statsA={compare[0].attrs}
                labelA={compare[0].shortName}
                colorA="#10B981"
                statsB={compare[1]?.pos === compare[0]?.pos ? compare[1]?.attrs : null}
                labelB={compare[1]?.shortName}
                colorB="#F59E0B"
                keys={compare[0].pos === 'GK' ? GK_KEYS : undefined}
                size={230}
              />
            )}
            {compare[1] ? (
              <PlayerCard player={compare[1]} size="md" blind={blindPreview} />
            ) : (
              <div className="panel-soft" style={{ width: 220, textAlign: 'center', color: 'var(--text-muted)', padding: 30 }}>
                Click a second player card to compare!
              </div>
            )}
          </div>
        </div>
      )}

      {loading ? (
        <div className="panel" style={{ textAlign: 'center', padding: 36 }}>Loading players…</div>
      ) : (
        <>
          <div className="players-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(248px, 1fr))' }}>
            {players.slice(0, limit).map((pl) => (
              <PlayerCard
                key={pl.id}
                player={pl}
                size="md"
                blind={blindPreview}
                selected={compare.some((x) => x.id === pl.id)}
                onClick={() => toggleCompare(pl)}
              />
            ))}
          </div>
          {players.length > limit && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 12 }}>
              <button className="btn btn-secondary btn-lg" onClick={() => setLimit((n) => n + 60)}>
                Load 60 More ({players.length - limit} remaining)
              </button>
              <button className="btn btn-primary" onClick={() => setLimit(players.length)}>
                Show All {players.length}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
