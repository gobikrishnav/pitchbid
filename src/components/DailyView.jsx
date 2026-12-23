import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, Flame, Play, RotateCcw, Shield, Trophy } from 'lucide-react';
import PlayerCard from './PlayerCard.jsx';
import { MatchModal } from './ResultsView.jsx';
import { sfx } from '../utils/sound.js';

export default function DailyView({ meta, onNotify }) {
  const [daily, setDaily] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState([]);
  const [posFilter, setPosFilter] = useState('ALL');
  const [formation, setFormation] = useState('4-3-3');
  const [mentality, setMentality] = useState('balanced');
  const [style, setStyle] = useState('tiki-taka');
  const [result, setResult] = useState(null);
  const [activeMatch, setActiveMatch] = useState(null);
  const [streak, setStreak] = useState(() => Number(localStorage.getItem('pitchbid_streak') || 0));

  useEffect(() => {
    setLoading(true);
    fetch('/api/daily')
      .then((r) => r.json())
      .then((data) => {
        setDaily(data);
        setLoading(false);
      })
      .catch(() => {
        onNotify('Failed to load Daily Challenge.', 'error');
        setLoading(false);
      });
  }, []);

  const spent = useMemo(() => {
    if (!daily) return 0;
    const byId = new Map(daily.market.map((p) => [p.id, p]));
    return selectedIds.reduce((sum, id) => sum + (byId.get(id)?.price || 0), 0);
  }, [daily, selectedIds]);

  const counts = useMemo(() => {
    const c = { GK: 0, DEF: 0, MID: 0, FWD: 0 };
    if (!daily) return c;
    const byId = new Map(daily.market.map((p) => [p.id, p]));
    selectedIds.forEach((id) => {
      const p = byId.get(id);
      if (p) c[p.pos]++;
    });
    return c;
  }, [daily, selectedIds]);

  const togglePlayer = (pl) => {
    if (selectedIds.includes(pl.id)) {
      setSelectedIds(selectedIds.filter((x) => x !== pl.id));
      sfx.click();
      return;
    }
    if (selectedIds.length >= 11) return onNotify('Squad already has 11 players.', 'error');
    if (spent + pl.price > daily.budget) return onNotify(`Over budget! ($${daily.budget - spent} left)`, 'error');
    setSelectedIds([...selectedIds, pl.id]);
    sfx.bid();
  };

  const simulate = async () => {
    const res = await fetch('/api/daily/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        date: daily.date,
        selectedIds,
        formation,
        mentality,
        style,
        name: localStorage.getItem('pitchbid_name') || 'Daily XI'
      })
    });
    const data = await res.json();
    if (!res.ok) return onNotify(data.error || 'Simulation failed.', 'error');
    setResult(data);
    if (data.wonSeries) {
      sfx.goal();
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      localStorage.setItem('pitchbid_streak', String(nextStreak));
    } else {
      sfx.whistle();
      setStreak(0);
      localStorage.setItem('pitchbid_streak', '0');
    }
  };

  if (loading) return <div className="panel" style={{ textAlign: 'center', padding: 40 }}>Loading today’s Boss Challenge…</div>;
  if (!daily) return null;

  const filteredMarket = daily.market.filter((p) => posFilter === 'ALL' || p.pos === posFilter);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header Banner */}
      <div className="panel" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
        <div>
          <span className="pill pill-cyan"><Calendar size={12} /> Daily Challenge · {daily.date}</span>
          <h2 style={{ marginTop: 8 }}>Defeat {daily.boss.name}</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: 4 }}>
            Boss OVR <strong style={{ color: 'var(--gold-bright)' }}>{daily.boss.analysis.overall}</strong> ·{' '}
            {daily.boss.formation} · {daily.boss.style}. Draft 11 players within{' '}
            <strong style={{ color: 'var(--emerald-bright)' }}>${daily.budget}</strong> for a Best-of-3 showcase.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span className="pill pill-gold" style={{ padding: '9px 14px', fontSize: '0.88rem' }}>
            <Flame size={15} /> Streak: {streak}
          </span>
          <button
            className="btn btn-primary btn-lg"
            disabled={selectedIds.length !== 11}
            onClick={simulate}
          >
            <Play size={18} /> Play Best-of-3 ({selectedIds.length}/11)
          </button>
        </div>
      </div>

      {/* Results Banner */}
      {result && (
        <div
          className="panel"
          style={{
            borderColor: result.wonSeries ? 'rgba(52,211,153,0.55)' : 'rgba(239,68,68,0.45)',
            background: result.wonSeries ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.08)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Trophy size={24} color={result.wonSeries ? '#fde047' : '#fca5a5'} />
              <div>
                <h3>{result.wonSeries ? 'VICTORY! You Conquered Today’s Boss!' : 'Defeated — Tweak Your XI & Try Again'}</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Series Score: {result.userWins}–{result.bossWins} · Your OVR {result.userAnalysis.overall} · Budget Used {result.spent}/{result.budget}
                </p>
              </div>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={() => setResult(null)}>
              <RotateCcw size={14} /> Clear Result
            </button>
          </div>
          <div className="grid-3">
            {result.legs.map((leg) => (
              <button
                key={leg.id}
                type="button"
                className="panel-soft"
                style={{ cursor: 'pointer', textAlign: 'left' }}
                onClick={() => setActiveMatch(leg)}
              >
                <span className="pill pill-cyan" style={{ fontSize: '0.68rem' }}>{leg.roundLabel}</span>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, marginTop: 8 }}>
                  <span>{leg.teamA.name}</span>
                  <span>{leg.goalsA}–{leg.goalsB}</span>
                  <span>{leg.teamB.name}</span>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>Click for stats &amp; commentary →</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Budget + Tactics Controls */}
      <div className="panel" style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
          <span className="pill pill-emerald tabular" style={{ fontSize: '0.86rem' }}>
            Budget Left: ${daily.budget - spent} / ${daily.budget}
          </span>
          <span className="pill">
            <Shield size={12} /> GK {counts.GK} · DEF {counts.DEF} · MID {counts.MID} · FWD {counts.FWD}
          </span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <select className="select" style={{ width: 130, padding: '8px 10px' }} value={formation} onChange={(e) => setFormation(e.target.value)}>
            {Object.keys(meta?.formations || { '4-3-3': {} }).map((f) => <option key={f} value={f}>{f}</option>)}
          </select>
          <select className="select" style={{ width: 140, padding: '8px 10px' }} value={mentality} onChange={(e) => setMentality(e.target.value)}>
            {(meta?.mentalities || []).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
          <select className="select" style={{ width: 165, padding: '8px 10px' }} value={style} onChange={(e) => setStyle(e.target.value)}>
            {(meta?.styles || []).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
      </div>

      {/* Position Filter */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {['ALL', 'GK', 'DEF', 'MID', 'FWD'].map((pos) => (
          <button key={pos} className={`chip ${posFilter === pos ? 'active' : ''}`} onClick={() => setPosFilter(pos)}>
            {pos}
          </button>
        ))}
        {selectedIds.length > 0 && (
          <button className="chip" onClick={() => setSelectedIds([])}>Clear Picks</button>
        )}
      </div>

      {/* Market Grid */}
      <div className="players-grid">
        {filteredMarket.map((pl) => {
          const picked = selectedIds.includes(pl.id);
          return (
            <PlayerCard
              key={pl.id}
              player={pl}
              size="sm"
              selected={picked}
              onClick={() => togglePlayer(pl)}
              footer={
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem', fontWeight: 700 }}>
                  <span className="tabular" style={{ color: 'var(--gold-bright)' }}>${pl.price}</span>
                  <span style={{ color: picked ? '#34d399' : '#94a3b8' }}>{picked ? '✓ In XI' : '+ Draft'}</span>
                </div>
              }
            />
          );
        })}
      </div>

      <MatchModal
        match={activeMatch}
        managers={
          daily
            ? [
                {
                  id: 'daily-user',
                  squad: daily.market.filter((p) => selectedIds.includes(p.id)),
                  lineup: selectedIds
                },
                {
                  id: 'daily-boss',
                  squad: daily.boss.squad,
                  lineup: daily.boss.lineup
                }
              ]
            : []
        }
        onClose={() => setActiveMatch(null)}
      />
    </div>
  );
}
