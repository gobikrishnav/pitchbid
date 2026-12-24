import React, { useEffect, useRef, useState } from 'react';
import { Bot, FastForward, Gavel, MessageSquare, Pause, Play, Send, X } from 'lucide-react';
import { ChalkPitch } from './FormationSelectView.jsx';
import { sfx } from '../utils/sound.js';

const COUNTRY_NAMES = {
  AR: 'Argentina', BR: 'Brazil', FR: 'France', DE: 'Germany', ES: 'Spain',
  PT: 'Portugal', IT: 'Italy', NL: 'Netherlands', EN: 'England', BE: 'Belgium',
  HR: 'Croatia', UY: 'Uruguay', CH: 'Switzerland', PL: 'Poland', SE: 'Sweden',
  NO: 'Norway', DK: 'Denmark', EG: 'Egypt', NG: 'Nigeria', MA: 'Morocco',
  CI: 'Ivory Coast', CM: 'Cameroon', RS: 'Serbia', CZ: 'Czechia', TR: 'Turkey',
  SI: 'Slovenia', CA: 'Canada', KR: 'South Korea', GE: 'Georgia', RU: 'Russia',
  HU: 'Hungary', GN: 'Guinea', EC: 'Ecuador', GB: 'United Kingdom', CO: 'Colombia',
  CL: 'Chile', MX: 'Mexico', UA: 'Ukraine', FI: 'Finland', AT: 'Austria',
  SN: 'Senegal', GH: 'Ghana', US: 'United States', JP: 'Japan', RO: 'Romania',
  BG: 'Bulgaria', PY: 'Paraguay', PE: 'Peru', SK: 'Slovakia', IE: 'Ireland',
  DZ: 'Algeria', GR: 'Greece', NZ: 'New Zealand', BA: 'Bosnia', ML: 'Mali',
  LR: 'Liberia', CR: 'Costa Rica', AM: 'Armenia', BF: 'Burkina Faso', GA: 'Gabon',
  VE: 'Venezuela', TT: 'Trinidad & Tobago'
};

const POOL_LABELS = {
  global: 'Global', epl: 'Premier League', laliga: 'La Liga', seriea: 'Serie A',
  bundesliga: 'Bundesliga', ligue1: 'Ligue 1', ucl: 'Champions League',
  worldcup: 'World Cup', southamerica: 'Brasileirão'
};

const POS_LABEL = {
  GK: { pill: 'GOALKEEPERS ON SALE', sub: 'Goalkeepers' },
  DEF: { pill: 'DEFENDERS ON SALE', sub: 'Defenders' },
  MID: { pill: 'MIDFIELDERS ON SALE', sub: 'Midfielders' },
  FWD: { pill: 'FORWARDS ON SALE', sub: 'Forwards' }
};

export default function AuctionView({
  room,
  myId,
  meta,
  timeLeft,
  onBid,
  onPass,
  onTogglePause,
  onSkipLot,
  onSendChat,
  onLeave
}) {
  const me = room.managers.find((m) => m.id === myId);
  const lot = room.currentLot;
  const [totalInput, setTotalInput] = useState('');
  const [revealKey, setRevealKey] = useState('');
  const [showChat, setShowChat] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const prevBidRef = useRef(0);
  const prevSoldRef = useRef(false);

  const isSilent = room.settings.auctionMode === 'silent' && lot && !lot.sold;
  const mySealed = lot?.sealedBids?.[myId] || 0;
  const bidBase = isSilent ? mySealed : (lot?.currentBid || 0);
  const minBid = bidBase + 1;
  const maxBid = me?.maxBid ?? 0;
  const eligible = Boolean(lot && me && lot.eligibleIds.includes(me.id));
  const isLeading = Boolean(!isSilent && lot && me && lot.highestBidderId === me.id);
  const hasPassed = Boolean(lot && me && lot.passedIds.includes(me.id));
  const showOvr = Boolean(lot && (room.settings.mode === 'rated' || lot.revealed) && lot.player?.ovr !== null);
  const leadingMgr = !isSilent ? (room.managers.find((m) => m.id === lot?.highestBidderId) || null) : null;
  const labelInfo = POS_LABEL[lot?.pos] || { pill: 'AUCTION LIVE', sub: '' };

  const rivalMax = Math.max(
    0,
    ...room.managers
      .filter((m) => m.id !== myId && lot?.eligibleIds?.includes(m.id) && !lot?.passedIds?.includes(m.id))
      .map((m) => m.maxBid ?? 0)
  );
  const knockoutBid = rivalMax > 0 ? rivalMax + 1 : 0;
  const canKo = Boolean(!isLeading && knockoutBid >= minBid && knockoutBid <= maxBid);

  // Audio feedback
  useEffect(() => {
    if (!lot) return;
    if (lot.currentBid > prevBidRef.current) sfx.bid();
    prevBidRef.current = lot.currentBid;
  }, [lot?.currentBid, lot?.player?.id]);

  useEffect(() => {
    if (!lot) return;
    if (lot.sold && !prevSoldRef.current) {
      sfx.sold();
      setRevealKey(`${lot.player.id}-${Date.now()}`);
    }
    prevSoldRef.current = lot.sold;
  }, [lot?.sold, lot?.player?.id]);

  useEffect(() => {
    if (lot && !lot.sold && !room.paused && timeLeft > 0 && timeLeft <= 3) {
      sfx.tick(timeLeft === 1);
    }
  }, [timeLeft, lot?.sold, room.paused]);

  // Keyboard shortcuts 1 (+$1), 2 (+$5), 3 (+$10), 4 (Pass)
  useEffect(() => {
    const onKey = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      if (!eligible || lot?.sold || isLeading || room.paused) return;
      if (e.key === '1' && bidBase + 1 <= maxBid) onBid(bidBase + 1);
      else if (e.key === '2' && bidBase + 5 <= maxBid) onBid(bidBase + 5);
      else if (e.key === '3' && bidBase + 10 <= maxBid) onBid(bidBase + 10);
      else if (e.key === '4' && !hasPassed) onPass();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [eligible, lot?.sold, isLeading, room.paused, bidBase, maxBid, hasPassed, onBid, onPass]);

  // Split managers across left and right wings (matching Screenshots 2 & 3!)
  const leftMgrs = room.managers.filter((_, i) => i % 2 === 0);
  const rightMgrs = room.managers.filter((_, i) => i % 2 === 1);

  const biddingCount = (lot?.eligibleIds || []).filter((id) => !lot?.passedIds?.includes(id)).length;
  const outCount = (lot?.passedIds || []).length;
  const dcCount = room.managers.filter((m) => !m.connected && !m.isBot).length;

  const timerTotal = room.settings.timerSec || 10;
  const pct = Math.max(0, Math.min(100, (timeLeft / timerTotal) * 100));
  const secDisplay = `00:${String(Math.max(0, timeLeft)).padStart(2, '0')}`;

  const submitTotal = (e) => {
    e.preventDefault();
    const val = Number(totalInput);
    if (val >= minBid && val <= maxBid) {
      onBid(val);
      setTotalInput('');
    }
  };

  // Auto-place my current squad onto the mini chalkboard pitch for display
  const formations = meta?.formations || {};
  const myForm = formations[me?.formation || '4-3-3'];
  const myPitchLineup = (() => {
    if (!myForm || !me?.squad?.length) return new Array(11).fill(null);
    const out = new Array(11).fill(null);
    const used = new Set();
    myForm.slots.forEach((slot, idx) => {
      const exact = me.squad.find((p) => !used.has(p.id) && p.role === slot.role);
      if (exact) { out[idx] = exact.id; used.add(exact.id); }
    });
    myForm.slots.forEach((slot, idx) => {
      if (out[idx]) return;
      const samePos = me.squad.find((p) => !used.has(p.id) && p.pos === slot.pos);
      if (samePos) { out[idx] = samePos.id; used.add(samePos.id); }
    });
    return out;
  })();

  const renderWing = (list) => {
    const isSingle = list.length === 1;
    return (
      <div>
        {list.map((m) => {
          const leading = lot?.highestBidderId === m.id && !lot?.sold;
          const passed = lot?.passedIds?.includes(m.id);
          const posCount = m.counts?.[lot?.pos] ?? 0;
          const posQuota = m.quota?.[lot?.pos] ?? 0;
          return (
            <div key={m.id}>
              <div className={`mgr-wing-card ${leading ? 'leading' : ''}`} style={{ borderColor: leading ? '#eb7a1c' : m.color === '#F8FAFC' ? '#52525b' : `${m.color}99` }}>
                <div className="mgr-avatar" style={{ width: 42, height: 42, borderColor: m.color }}>
                  {m.isBot ? <Bot size={18} color={m.color} /> : m.name.slice(0, 2).toUpperCase()}
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.82rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    <span style={{ color: m.color }}>●</span> {m.name}
                  </div>
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 2 }}>
                    {m.isHost && <span className="pill" style={{ padding: '1px 4px', fontSize: '0.54rem' }}>HOST</span>}
                    <span className="pill tabular" style={{ padding: '1px 4px', fontSize: '0.54rem' }}>{posCount}/{posQuota} {lot?.pos}</span>
                    {m.id === myId && <span className="pill" style={{ padding: '1px 4px', fontSize: '0.54rem' }}>YOU</span>}
                  </div>
                  <div className="tabular" style={{ fontSize: '0.7rem', color: passed ? '#f87171' : 'var(--text-muted)', marginTop: 2 }}>
                    ${m.lastBid || 0} last bid · ${m.budget} left
                  </div>
                </div>
              </div>

              {/* 4 Dashed Player History Boxes matching Screenshots 2 & 3 */}
              {isSingle && [0, 1, 2, 3].map((slotIdx) => {
                const recent = m.squad?.[m.squad.length - 1 - slotIdx];
                return (
                  <div key={slotIdx} className={`mgr-wing-box ${recent ? 'won' : ''}`}>
                    {recent ? (
                      <>
                        <img src={recent.photo} alt={recent.shortName} />
                        <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontWeight: 600 }}>
                          {recent.shortName}
                        </span>
                        <strong className="tabular" style={{ color: 'var(--orange)' }}>${recent.paid ?? 0}</strong>
                      </>
                    ) : (
                      <span style={{ width: 10, height: 10, border: '1px solid #3f3f46', borderRadius: 2 }} />
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    );
  };

  const myAvgOvr = (() => {
    if (room.settings.mode === 'blind' && !room.settings.revealOveralls) return null;
    const rated = (me?.squad || []).filter((p) => typeof p.ovr === 'number');
    if (!rated.length) return null;
    return Math.round(rated.reduce((s, p) => s + p.ovr, 0) / rated.length);
  })();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Exact Top Header Strip */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, lineHeight: 1.05 }}>Live auction</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: 3 }}>
            Plan your budget and complete your XI.
          </p>
          <div style={{ display: 'flex', gap: 8, marginTop: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="pill pill-orange" style={{ borderRadius: 999, padding: '4px 10px' }}>
              {labelInfo.pill}
            </span>
            {me?.isHost && (
              <>
                <button className="btn btn-secondary btn-sm" onClick={onTogglePause}>
                  {room.paused ? <><Play size={12} /> Resume</> : <><Pause size={12} /> Pause</>}
                </button>
                <button className="btn btn-secondary btn-sm" disabled={lot?.sold} onClick={onSkipLot}>
                  <FastForward size={12} /> Settle Now
                </button>
              </>
            )}
          </div>
        </div>

        <div style={{ textAlign: 'right' }}>
          <div style={{ fontWeight: 700, fontSize: '0.86rem', textTransform: 'capitalize' }}>
            {room.settings.pool}
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
            {room.settings.era === 'current' ? 'Current players' : room.settings.era === 'legend' ? 'Legends' : 'All-time mix'}
          </div>
        </div>
      </div>

      {/* Exact 2-Column Outer Layout: Main Arena | My Squad Sidebar */}
      <div className="live-auction-outer">
        {/* LEFT MAIN ARENA */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="auction-stage-frame">
            <div className="auction-3col">
              {/* Left Manager Wing */}
              {renderWing(leftMgrs)}

              {/* Center Spotlight Player Stage */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <span className="eyebrow">Current Player</span>
                  <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{labelInfo.sub}</span>
                </div>

                <div className={`digital-clock ${timeLeft <= 3 && !lot?.sold ? 'urgent' : ''}`}>
                  {lot?.sold ? 'SOLD' : secDisplay}
                </div>
                <div className="clock-bar">
                  <div style={{ width: `${lot?.sold ? 100 : pct}%`, background: timeLeft <= 3 && !lot?.sold ? '#ef4444' : '#eb7a1c' }} />
                </div>

                {/* EXACT Minimal Auction Card (matching Manuel Akanji screenshot!) */}
                {lot && (
                  <div
                    key={lot.sold ? revealKey : lot.player.id}
                    className={`lot-split-card ${lot.sold ? 'card-reveal-pop' : ''}`}
                    style={{
                      borderColor: lot.currentBid > 0 || lot.sold ? '#eb7a1c' : '#3f3f46',
                      background: lot.currentBid > 0 || lot.sold
                        ? 'linear-gradient(135deg, #2b180b 0%, #17120e 58%, #21150c 100%)'
                        : undefined
                    }}
                  >
                    <div className="lot-split-photo">
                      <img src={lot.player.photo} alt={lot.player.name} decoding="async" />
                    </div>
                    <div className="lot-split-info">
                      <div>
                        <div className="lot-split-name">{lot.player.name}</div>
                        <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 8 }}>
                          <span className="lot-split-role" style={{ marginTop: 0 }}>
                            {[lot.player.role || lot.player.pos, ...(lot.player.altRoles || []).slice(0, 1)].join(' / ')}
                          </span>
                          {showOvr && (
                            <span className="lot-split-role tabular" style={{ marginTop: 0, borderColor: '#f4f4f6', color: '#ffffff' }}>
                              {lot.player.ovr}
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: '#e4e4e7', marginTop: 11 }}>
                          {COUNTRY_NAMES[lot.player.nation] || lot.player.nation}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: '#d4d4d8', marginTop: 2 }}>
                          {lot.player.club}
                        </div>
                        <div style={{ height: 1, background: 'rgba(255,255,255,0.16)', marginTop: 14 }} />
                      </div>

                      <div>
                        <div className="lot-split-price" style={{ color: isSilent || lot.currentBid > 0 || lot.sold ? '#eb7a1c' : '#8e8e95' }}>
                          {isSilent ? `$${mySealed || 0}` : `$${lot.sold ? lot.soldPrice : lot.currentBid}`}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#d4d4d8', marginTop: 2 }}>
                          {isSilent ? `Your sealed bid (${lot.sealedCount || 0} bids placed)` : 'Current bid'}
                        </div>
                        <div style={{ height: 1, background: 'rgba(255,255,255,0.16)', margin: '10px 0 8px' }} />
                        <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#f4f4f6' }}>
                          {POOL_LABELS[room.settings.pool] || 'Global'}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* LEADING BID Banner Right Under Card (exact Manuel Akanji screenshot!) */}
                {lot && leadingMgr && !lot.sold && (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginTop: 12 }}>
                    <div className="mgr-avatar" style={{ width: 38, height: 38, borderRadius: '50%', borderColor: leadingMgr.color || '#eb7a1c' }}>
                      {leadingMgr.isBot ? <Bot size={16} color={leadingMgr.color || '#eb7a1c'} /> : leadingMgr.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className="eyebrow" style={{ fontSize: '0.62rem' }}>Leading bid</div>
                      <div className="tabular" style={{ fontWeight: 800, fontSize: '1.02rem', color: '#ffffff' }}>
                        {leadingMgr.name} · ${lot.currentBid}
                      </div>
                    </div>
                  </div>
                )}

                {lot?.sold && (
                  <div className="sold-banner-inline" style={{ marginTop: 10 }}>
                    <Gavel size={15} /> SOLD! {lot.soldTo?.name} · ${lot.soldPrice}
                  </div>
                )}

                {/* Status Dots Row */}
                <div style={{ display: 'flex', justifyContent: 'center', gap: 18, marginTop: 12, fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                  <span><strong style={{ color: '#22c55e' }}>●</strong> {biddingCount} bidding</span>
                  <span><strong style={{ color: '#a855f7' }}>●</strong> {outCount} out</span>
                  <span><strong style={{ color: '#71717a' }}>●</strong> {dcCount} disconnected</span>
                </div>
              </div>

              {/* Right Manager Wing */}
              {renderWing(rightMgrs)}
            </div>

            {/* Thin Orange Notice Strip */}
            <div className="notice-bar">
              If nobody bids, each eligible manager loses up to $1. Squad reserve is protected. Unbeatable bids win instantly without waiting for the timer.
            </div>
          </div>

          {/* EXACT "Your bid" Deck (Screenshots 2 & 3) */}
          <div className="bid-deck">
            <div className="bid-buttons-row">
              <div style={{ paddingRight: 10 }}>
                <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>Your bid</div>
                <div className="tabular" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  ${me?.budget ?? 0} available
                </div>
              </div>

              {[1, 5, 10].map((inc) => {
                const target = bidBase + inc;
                return (
                  <button
                    key={inc}
                    type="button"
                    className="bid-inc-btn tabular"
                    disabled={!eligible || lot?.sold || isLeading || target > maxBid || room.paused}
                    onClick={() => onBid(target)}
                  >
                    +${inc}
                  </button>
                );
              })}

              <button
                type="button"
                className="bid-inc-btn allin tabular"
                disabled={!eligible || lot?.sold || isLeading || maxBid < minBid || room.paused}
                onClick={() => onBid(canKo ? knockoutBid : maxBid)}
                title={canKo ? 'Unbeatable knockout bid — win immediately!' : 'Bid your maximum safe amount'}
              >
                {canKo ? `All in (KO $${knockoutBid})` : 'All in'}
              </button>

              <button
                type="button"
                className="bid-inc-btn out"
                disabled={!eligible || lot?.sold || isLeading || hasPassed || room.paused}
                onClick={onPass}
              >
                {hasPassed ? 'Out' : "I'm out"}
              </button>
            </div>

            <form onSubmit={submitTotal}>
              <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#d4d4d8', marginBottom: 6 }}>Total bid</div>
              <div style={{ display: 'flex', gap: 10 }}>
                <input
                  type="number"
                  className="input tabular"
                  placeholder={`Enter total price ($${minBid}–$${maxBid})`}
                  min={minBid}
                  max={maxBid}
                  value={totalInput}
                  onChange={(e) => setTotalInput(e.target.value)}
                  disabled={!eligible || lot?.sold || isLeading || room.paused}
                />
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ minWidth: 104 }}
                  disabled={!eligible || lot?.sold || isLeading || room.paused || Number(totalInput) < minBid || Number(totalInput) > maxBid}
                >
                  Bid total
                </button>
              </div>
              <div className="tabular" style={{ fontSize: '0.68rem', color: 'var(--text-dim)', marginTop: 6 }}>
                Enter the total price, not an increase. Minimum: ${minBid}. Maximum: ${maxBid}.
              </div>
            </form>
          </div>
        </div>

        {/* RIGHT SIDEBAR: My Squad (exact Screenshots 2 & 3) */}
        <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h3>My squad</h3>
              <div className="tabular" style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>
                {me?.squad?.length || 0}/11 players
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', marginTop: 2 }}>
                {me?.formation || '4-3-3'}
              </div>
            </div>
            <span className="tabular" style={{ color: 'var(--orange)', fontSize: '0.78rem', fontWeight: 700 }}>
              ${me?.budget ?? 0} remaining
            </span>
          </div>

          <ChalkPitch
            formation={myForm}
            squad={me?.squad || []}
            lineup={myPitchLineup}
            mini
          />

          {/* Team Overall Box */}
          <div className="panel-soft">
            <div style={{ fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.07em', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Team Overall
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
              <strong className="tabular" style={{ fontSize: '1.25rem' }}>
                {myAvgOvr ?? '—'}
              </strong>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>
                {room.settings.mode === 'blind' ? 'Blind mode' : 'Rated'}
              </span>
            </div>
          </div>

          {/* Top Purchases */}
          <div className="panel-soft">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.64rem', fontWeight: 700, letterSpacing: '0.07em', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 8 }}>
              <span>Top Purchases</span>
              <span>Top 5</span>
            </div>
            {(!room.topPurchases || room.topPurchases.length === 0) ? (
              <div style={{ fontSize: '0.74rem', color: 'var(--text-dim)' }}>No purchases yet</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {room.topPurchases.map((tp, idx) => (
                  <div key={`${tp.id}-${idx}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem', gap: 6 }}>
                    <div style={{ minWidth: 0, display: 'flex', gap: 6, alignItems: 'center' }}>
                      <span className="tabular" style={{ color: 'var(--text-dim)', width: 12 }}>{idx + 1}</span>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{tp.name}</div>
                        <div style={{ fontSize: '0.64rem', color: 'var(--text-dim)' }}>by {tp.buyer}</div>
                      </div>
                    </div>
                    <strong className="tabular" style={{ color: 'var(--orange)' }}>${tp.price}</strong>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button className="btn btn-leave" style={{ width: '100%' }} onClick={onLeave}>
            Leave match
          </button>

          {/* Show Chat Button + Pop-Open Room Chat Drawer */}
          <button
            type="button"
            className="btn btn-secondary"
            style={{ width: '100%', justifyContent: 'center', borderColor: showChat ? '#eb7a1c' : undefined }}
            onClick={() => setShowChat((v) => !v)}
          >
            <MessageSquare size={15} color="#eb7a1c" /> {showChat ? 'Hide chat' : `Show chat (${room.chat?.length || 0})`}
          </button>

          {showChat && (
            <div className="panel-soft" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.74rem', fontWeight: 700 }}>Room Chat</span>
                <button type="button" onClick={() => setShowChat(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                  <X size={14} />
                </button>
              </div>
              <div style={{ maxHeight: 150, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 5 }}>
                {(!room.chat || room.chat.length === 0) ? (
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>Say hi to other managers…</div>
                ) : room.chat.map((c) => (
                  <div key={c.id} style={{ fontSize: '0.74rem', lineHeight: 1.35 }}>
                    <strong style={{ color: c.color }}>{c.sender}:</strong> <span style={{ color: '#e4e4e7' }}>{c.text}</span>
                  </div>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!chatInput.trim()) return;
                  onSendChat?.(chatInput.trim());
                  setChatInput('');
                }}
                style={{ display: 'flex', gap: 6 }}
              >
                <input
                  className="input"
                  style={{ padding: '6px 9px', fontSize: '0.78rem' }}
                  placeholder="Message…"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                />
                <button type="submit" className="btn btn-primary btn-sm"><Send size={12} /></button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
