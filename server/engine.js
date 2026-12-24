import { FORMATIONS, MENTALITIES, STYLES } from './config.js';
import { PLAYERS } from './players.js';

export function computeFit(player, slot) {
  if (!player || !slot) return { score: 0.7, label: 'Sub', color: 'amber' };
  if (player.role === slot.role) return { score: 1.0, label: 'Perfect', color: 'emerald' };
  if (player.altRoles?.includes(slot.role)) return { score: 0.94, label: 'Natural', color: 'emerald' };
  if (player.pos === slot.pos) {
    // Wing/central micro differences
    const sameSide =
      (['LB', 'LM', 'LW'].includes(player.role) && ['LB', 'LM', 'LW'].includes(slot.role)) ||
      (['RB', 'RM', 'RW'].includes(player.role) && ['RB', 'RM', 'RW'].includes(slot.role)) ||
      (['CB', 'CDM', 'CM', 'CAM', 'ST'].includes(player.role) && ['CB', 'CDM', 'CM', 'CAM', 'ST'].includes(slot.role));
    return sameSide
      ? { score: 0.9, label: 'Strong', color: 'emerald' }
      : { score: 0.85, label: 'Good', color: 'cyan' };
  }
  if (player.pos === 'GK' || slot.pos === 'GK') return { score: 0.36, label: 'Wrong GK', color: 'red' };
  const order = { DEF: 0, MID: 1, FWD: 2 };
  const diff = Math.abs(order[player.pos] - order[slot.pos]);
  if (diff === 1) return { score: 0.72, label: 'Out of Pos', color: 'amber' };
  return { score: 0.54, label: 'Far Out', color: 'red' };
}

export function autoAssignLineup(squad, formationId) {
  const form = FORMATIONS[formationId] || FORMATIONS['4-3-3'];
  const remaining = [...squad];
  const lineup = new Array(11).fill(null);

  // Greedy best-fit assignment prioritizing exact matches
  const slotIndices = form.slots.map((s, idx) => ({ s, idx })).sort((a, b) => {
    const prio = { GK: 0, DEF: 1, FWD: 2, MID: 3 };
    return prio[a.s.pos] - prio[b.s.pos];
  });

  for (const { s, idx } of slotIndices) {
    let bestI = -1;
    let bestScore = -1;
    for (let i = 0; i < remaining.length; i++) {
      const pl = remaining[i];
      if (!pl) continue;
      const fit = computeFit(pl, s).score;
      const score = fit * 100 + pl.ovr * 0.2;
      if (score > bestScore) {
        bestScore = score;
        bestI = i;
      }
    }
    if (bestI >= 0) {
      lineup[idx] = remaining[bestI].id;
      remaining[bestI] = null;
    }
  }
  return lineup;
}

export function getOutfieldStatAverage(player, key) {
  if (!player) return 60;
  if (player.pos === 'GK') {
    const map = {
      pac: player.attrs.spe,
      sho: player.attrs.kic,
      pas: player.attrs.kic,
      vis: player.attrs.pos,
      def: (player.attrs.div + player.attrs.ref + player.attrs.han) / 3,
      phy: (player.attrs.han + player.attrs.pos) / 2
    };
    return map[key] ?? player.ovr;
  }
  return player.attrs[key] ?? player.ovr;
}

export function analyzeSquad(squad = [], lineupIds = [], formationId = '4-3-3', mentalityId = 'balanced', styleId = 'tiki-taka') {
  const form = FORMATIONS[formationId] || FORMATIONS['4-3-3'];
  const style = STYLES.find((s) => s.id === styleId) || STYLES[0];
  const byId = new Map(squad.map((p) => [p.id, p]));
  const ids = lineupIds?.length === 11 ? lineupIds : autoAssignLineup(squad, formationId);

  const slots = form.slots.map((slot, idx) => {
    const player = byId.get(ids[idx]) || null;
    const fit = computeFit(player, slot);
    const effOvr = player ? Math.round(player.ovr * (0.45 + 0.55 * fit.score)) : 0;
    return { slot, player, fit, effOvr };
  });

  const filled = slots.filter((x) => x.player);
  const avg = (arr, fn) => (arr.length ? arr.reduce((s, x) => s + fn(x), 0) / arr.length : 60);

  const gkSlots = slots.filter((x) => x.slot.pos === 'GK' && x.player);
  const defSlots = slots.filter((x) => x.slot.pos === 'DEF' && x.player);
  const midSlots = slots.filter((x) => x.slot.pos === 'MID' && x.player);
  const fwdSlots = slots.filter((x) => x.slot.pos === 'FWD' && x.player);

  const gkRating = avg(gkSlots, (x) =>
    ((x.player.attrs.div ?? 60) * 0.25 +
      (x.player.attrs.ref ?? 60) * 0.3 +
      (x.player.attrs.han ?? 60) * 0.2 +
      (x.player.attrs.pos ?? 60) * 0.2 +
      (x.player.attrs.kic ?? 60) * 0.05) * (0.55 + 0.45 * x.fit.score)
  );

  const defRating = avg(defSlots, (x) =>
    (getOutfieldStatAverage(x.player, 'def') * 0.5 +
      getOutfieldStatAverage(x.player, 'phy') * 0.25 +
      getOutfieldStatAverage(x.player, 'pac') * 0.15 +
      getOutfieldStatAverage(x.player, 'pas') * 0.1) * (0.5 + 0.5 * x.fit.score)
  );

  const midRating = avg(midSlots, (x) =>
    (getOutfieldStatAverage(x.player, 'pas') * 0.3 +
      getOutfieldStatAverage(x.player, 'vis') * 0.3 +
      getOutfieldStatAverage(x.player, 'phy') * 0.15 +
      getOutfieldStatAverage(x.player, 'def') * 0.12 +
      getOutfieldStatAverage(x.player, 'pac') * 0.13) * (0.5 + 0.5 * x.fit.score)
  );

  const atkRating = avg(fwdSlots, (x) =>
    (getOutfieldStatAverage(x.player, 'sho') * 0.38 +
      getOutfieldStatAverage(x.player, 'pac') * 0.25 +
      getOutfieldStatAverage(x.player, 'vis') * 0.17 +
      getOutfieldStatAverage(x.player, 'pas') * 0.1 +
      getOutfieldStatAverage(x.player, 'phy') * 0.1) * (0.5 + 0.5 * x.fit.score)
  );

  // Chemistry: avg position fit + slight club/nation link bonus
  const fitAvg = avg(filled, (x) => x.fit.score * 100);
  let linkBonus = 0;
  for (let i = 0; i < filled.length; i++) {
    for (let j = i + 1; j < filled.length; j++) {
      if (filled[i].player.club === filled[j].player.club) linkBonus += 2.2;
      else if (filled[i].player.nation === filled[j].player.nation) linkBonus += 1.4;
    }
  }
  const chemistry = Math.min(100, Math.round(fitAvg * 0.88 + Math.min(12, linkBonus)));

  // Style fit multiplier from team's actual attributes
  const outfield = filled.filter((x) => x.player.pos !== 'GK');
  const styleScore = Object.entries(style.weights).reduce(
    (sum, [k, w]) => sum + avg(outfield, (x) => getOutfieldStatAverage(x.player, k)) * w,
    0
  );

  const rawOvr = gkRating * 0.12 + defRating * 0.28 + midRating * 0.3 + atkRating * 0.3;
  const chemBonus = (chemistry - 78) * 0.11;
  const overall = Math.round(Math.max(40, Math.min(99, rawOvr + chemBonus)));

  const sortedByEff = [...filled].sort((a, b) => a.effOvr - b.effOvr);
  const weakLink = sortedByEff[0]
    ? { name: sortedByEff[0].player.shortName, effOvr: sortedByEff[0].effOvr, role: sortedByEff[0].slot.role, fitLabel: sortedByEff[0].fit.label }
    : null;
  const star = sortedByEff.length
    ? { name: sortedByEff[sortedByEff.length - 1].player.shortName, effOvr: sortedByEff[sortedByEff.length - 1].effOvr, role: sortedByEff[sortedByEff.length - 1].slot.role }
    : null;

  const avgStats = {
    pac: Math.round(avg(outfield, (x) => getOutfieldStatAverage(x.player, 'pac'))),
    sho: Math.round(avg(outfield, (x) => getOutfieldStatAverage(x.player, 'sho'))),
    pas: Math.round(avg(outfield, (x) => getOutfieldStatAverage(x.player, 'pas'))),
    vis: Math.round(avg(outfield, (x) => getOutfieldStatAverage(x.player, 'vis'))),
    def: Math.round(avg(outfield, (x) => getOutfieldStatAverage(x.player, 'def'))),
    phy: Math.round(avg(outfield, (x) => getOutfieldStatAverage(x.player, 'phy')))
  };

  return {
    formationId: form.id,
    mentalityId,
    styleId,
    overall,
    gk: Math.round(gkRating),
    def: Math.round(defRating),
    mid: Math.round(midRating),
    atk: Math.round(atkRating),
    chemistry,
    styleFit: Math.round(styleScore),
    avgStats,
    weakLink,
    star,
    slots,
    lineupIds: ids
  };
}

function poissonRandom(lambda, rng = Math.random) {
  const L = Math.exp(-Math.max(0.15, Math.min(4.8, lambda)));
  let k = 0;
  let p = 1;
  do {
    k++;
    p *= rng();
  } while (p > L && k < 9);
  return k - 1;
}

function pickWeighted(items, weightFn, rng = Math.random) {
  const weights = items.map((x) => Math.max(0.1, weightFn(x)));
  const total = weights.reduce((a, b) => a + b, 0);
  let r = rng() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

export function simulateMatch(teamA, teamB, opts = {}) {
  const { knockout = false, roundLabel = 'League Match', rng = Math.random } = opts;
  const a = analyzeSquad(teamA.squad, teamA.lineup, teamA.formation, teamA.mentality, teamA.style);
  const b = analyzeSquad(teamB.squad, teamB.lineup, teamB.formation, teamB.mentality, teamB.style);

  const mentA = MENTALITIES.find((m) => m.id === teamA.mentality) || MENTALITIES[1];
  const mentB = MENTALITIES.find((m) => m.id === teamB.mentality) || MENTALITIES[1];
  const styleA = STYLES.find((s) => s.id === teamA.style) || STYLES[0];
  const styleB = STYLES.find((s) => s.id === teamB.style) || STYLES[0];

  // Style RPS edge + Counter punishes Aggressive high line
  let tactBonusA = 0;
  let tactBonusB = 0;
  if (styleA.beats === styleB.id) tactBonusA += 0.14;
  if (styleB.beats === styleA.id) tactBonusB += 0.14;
  if (styleA.id === 'counter-attack' && mentB.id === 'aggressive') tactBonusA += 0.18;
  if (styleB.id === 'counter-attack' && mentA.id === 'aggressive') tactBonusB += 0.18;

  // Attribute-weighted expected goals
  const atkPowerA = a.atk * 0.45 + a.mid * 0.35 + a.styleFit * 0.20 + (a.chemistry - 80) * 0.2;
  const defPowerB = b.def * 0.48 + b.gk * 0.30 + b.mid * 0.22 + (b.chemistry - 80) * 0.2;
  const atkPowerB = b.atk * 0.45 + b.mid * 0.35 + b.styleFit * 0.20 + (b.chemistry - 80) * 0.2;
  const defPowerA = a.def * 0.48 + a.gk * 0.30 + a.mid * 0.22 + (a.chemistry - 80) * 0.2;

  let lambdaA = 1.38 + (atkPowerA - defPowerB) * 0.048 + mentA.atkMod * 1.4 - mentB.defMod * 0.9 + tactBonusA;
  let lambdaB = 1.38 + (atkPowerB - defPowerA) * 0.048 + mentB.atkMod * 1.4 - mentA.defMod * 0.9 + tactBonusB;

  lambdaA = Math.max(0.28, Math.min(4.1, lambdaA));
  lambdaB = Math.max(0.28, Math.min(4.1, lambdaB));

  // Pre-match win probability estimate
  const strengthDiff = (lambdaA - lambdaB) * 1.3;
  const sig = 1 / (1 + Math.exp(-strengthDiff));
  const drawProb = Math.round(24 - Math.min(14, Math.abs(lambdaA - lambdaB) * 8));
  const winProbA = Math.max(6, Math.min(88, Math.round((100 - drawProb) * sig)));
  const winProbB = Math.max(6, 100 - drawProb - winProbA);

  let goalsA = poissonRandom(lambdaA, rng);
  let goalsB = poissonRandom(lambdaB, rng);

  const xgA = Number((Math.max(0.25, lambdaA * (0.85 + rng() * 0.32))).toFixed(2));
  const xgB = Number((Math.max(0.25, lambdaB * (0.85 + rng() * 0.32))).toFixed(2));

  const possFactor =
    (a.mid * 0.6 + a.avgStats.pas * 0.4 + (styleA.id === 'tiki-taka' ? 8 : 0)) -
    (b.mid * 0.6 + b.avgStats.pas * 0.4 + (styleB.id === 'tiki-taka' ? 8 : 0));
  const possessionA = Math.max(30, Math.min(72, Math.round(50 + possFactor * 0.72 + (rng() * 4 - 2))));
  const possessionB = 100 - possessionA;

  const events = [];
  const usedMin = new Set();
  const getMin = (lo = 3, hi = 90) => {
    for (let t = 0; t < 20; t++) {
      const m = Math.floor(lo + rng() * (hi - lo + 1));
      if (!usedMin.has(m)) {
        usedMin.add(m);
        return m;
      }
    }
    return Math.min(90, lo + Math.floor(rng() * (hi - lo + 1)));
  };

  const scorers = [];
  const addGoals = (count, side, team, analysis, lo = 5, hi = 90) => {
    const outfield = analysis.slots.filter((x) => x.player && x.slot.pos !== 'GK').map((x) => x.player);
    if (!outfield.length) return;
    for (let i = 0; i < count; i++) {
      const scorer = pickWeighted(
        outfield,
        (pl) => (pl.pos === 'FWD' ? 4.2 : pl.pos === 'MID' ? 1.9 : 0.45) * (pl.attrs.sho || 65) / 70,
        rng
      );
      const assistPool = outfield.filter((x) => x.id !== scorer.id);
      const assister = assistPool.length && rng() < 0.72
        ? pickWeighted(assistPool, (pl) => (pl.attrs.vis || 65) * 0.55 + (pl.attrs.pas || 65) * 0.45, rng)
        : null;
      const minute = getMin(lo, hi);
      const finishFlavors = [
        `curls a sublime strike into the far corner`,
        `buries a thunderous half-volley`,
        `races through on goal and slots it coolly home`,
        `powers a towering header past the keeper`,
        `taps in a clinical low finish from inside the box`,
        `rips a rocket from outside the area`
      ];
      const flavor = finishFlavors[Math.floor(rng() * finishFlavors.length)];
      scorers.push({ side, playerId: scorer.id, name: scorer.shortName, teamName: team.name, minute, assister: assister?.shortName || null, assisterId: assister?.id || null });
      events.push({
        minute,
        type: 'goal',
        side,
        teamName: team.name,
        player: scorer.shortName,
        assist: assister?.shortName || null,
        text: `${scorer.shortName} ${flavor}${assister ? ` (assist: ${assister.shortName})` : ''}!`
      });
    }
  };

  addGoals(goalsA, 'A', teamA, a, 5, 90);
  addGoals(goalsB, 'B', teamB, b, 5, 90);

  // Add rich flavor moments (defensive stops, chances, key saves, woodwork, yellow cards)
  let savesA = 0;
  let savesB = 0;
  const addFlavor = (side, team, analysis, oppAnalysis) => {
    const gk = analysis.slots.find((x) => x.slot.pos === 'GK')?.player;
    const myDefs = analysis.slots.filter((x) => x.slot.pos === 'DEF' || x.slot.pos === 'MID').map((x) => x.player);
    const oppFwd = oppAnalysis.slots.filter((x) => x.slot.pos === 'FWD' || x.slot.pos === 'MID').map((x) => x.player);
    const oppTeam = side === 'A' ? teamB : teamA;

    // 2 defensive stops per side
    for (let k = 0; k < 2; k++) {
      if (myDefs.length && oppFwd.length) {
        const d = myDefs[Math.floor(rng() * myDefs.length)];
        const f = oppFwd[Math.floor(rng() * oppFwd.length)];
        events.push({
          minute: getMin(4, 88),
          type: 'stop',
          side,
          teamName: team.name,
          player: d.shortName,
          text: `${d.name} stops ${f.name}.`
        });
      }
    }
    // 1-2 chances per side
    for (let k = 0; k < (rng() < 0.7 ? 2 : 1); k++) {
      if (oppFwd.length >= 2) {
        const creator = oppFwd[Math.floor(rng() * oppFwd.length)];
        const finisher = oppFwd[Math.floor(rng() * oppFwd.length)];
        if (creator.id !== finisher.id) {
          events.push({
            minute: getMin(7, 89),
            type: 'chance',
            side: side === 'A' ? 'B' : 'A',
            teamName: oppTeam.name,
            player: finisher.shortName,
            text: `${creator.name} sets up ${finisher.name}. ${finisher.name} misses the chance.`
          });
        }
      }
    }
    if (gk && oppFwd.length && rng() < 0.92) {
      const m = getMin(10, 86);
      const attacker = oppFwd[Math.floor(rng() * oppFwd.length)];
      if (side === 'A') savesA += 2 + Math.floor(rng() * 3);
      else savesB += 2 + Math.floor(rng() * 3);
      events.push({
        minute: m,
        type: 'save',
        side,
        teamName: team.name,
        player: gk.shortName,
        text: `Sensational reflex stop by ${gk.shortName} to deny ${attacker.shortName}!`
      });
    }
    if (myDefs.length && rng() < 0.55) {
      const m = getMin(14, 88);
      const pl = myDefs[Math.floor(rng() * myDefs.length)];
      events.push({
        minute: m,
        type: 'card',
        side,
        teamName: team.name,
        player: pl.shortName,
        text: `${pl.shortName} picks up a yellow card for a crunching tactical foul.`
      });
    }
    if (oppFwd.length && rng() < 0.4) {
      const m = getMin(18, 84);
      const attacker = oppFwd[Math.floor(rng() * oppFwd.length)];
      events.push({
        minute: m,
        type: 'woodwork',
        side: side === 'A' ? 'B' : 'A',
        teamName: oppTeam.name,
        player: attacker.shortName,
        text: `${attacker.shortName} smashes the crossbar!`
      });
    }
  };
  addFlavor('A', teamA, a, b);
  addFlavor('B', teamB, b, a);

  let extraTime = false;
  let penalties = null;
  let winner = goalsA > goalsB ? 'A' : goalsB > goalsA ? 'B' : 'D';

  if (knockout && goalsA === goalsB) {
    extraTime = true;
    const etA = poissonRandom(lambdaA * 0.34, rng);
    const etB = poissonRandom(lambdaB * 0.34, rng);
    if (etA > 0) addGoals(etA, 'A', teamA, a, 92, 119);
    if (etB > 0) addGoals(etB, 'B', teamB, b, 92, 119);
    goalsA += etA;
    goalsB += etB;
    if (goalsA !== goalsB) {
      winner = goalsA > goalsB ? 'A' : 'B';
    } else {
      // Penalty shootout weighted by keeper reflex + team finishing
      const penEdgeA = ((a.avgStats.sho + a.gk) - (b.avgStats.sho + b.gk)) * 0.004;
      let pA = 0;
      let pB = 0;
      for (let i = 0; i < 5; i++) {
        if (rng() < 0.76 + penEdgeA) pA++;
        if (rng() < 0.76 - penEdgeA) pB++;
      }
      while (pA === pB) {
        const sA = rng() < 0.72 + penEdgeA;
        const sB = rng() < 0.72 - penEdgeA;
        if (sA) pA++;
        if (sB) pB++;
      }
      penalties = { A: pA, B: pB };
      winner = pA > pB ? 'A' : 'B';
      events.push({
        minute: 120,
        type: 'penalties',
        side: winner,
        teamName: winner === 'A' ? teamA.name : teamB.name,
        text: `Penalty Shootout Drama! ${winner === 'A' ? teamA.name : teamB.name} wins ${pA}–${pB} on pens!`
      });
    }
  }

  events.sort((x, y) => x.minute - y.minute);

  // Pick MVP with real player ID & photo lookup
  const allGoalCounts = {};
  scorers.forEach((sc) => {
    allGoalCounts[sc.playerId] = (allGoalCounts[sc.playerId] || 0) + 1;
  });
  let mvp = null;
  const topScorerEntry = Object.entries(allGoalCounts).sort((x, y) => y[1] - x[1])[0];
  if (topScorerEntry) {
    const pl = PLAYERS.find((x) => x.id === topScorerEntry[0]);
    mvp = {
      id: topScorerEntry[0],
      name: pl?.shortName || 'Star',
      fullName: pl?.name || 'Star',
      photo: pl?.photo || null,
      reason: `${topScorerEntry[1]} goal${topScorerEntry[1] > 1 ? 's' : ''}`,
      rating: Number((8.1 + Math.min(1.8, topScorerEntry[1] * 0.55) + rng() * 0.3).toFixed(1))
    };
  } else {
    const winAnalysis = winner === 'B' ? b : a;
    const gk = winAnalysis.slots.find((x) => x.slot.pos === 'GK')?.player;
    mvp = {
      id: gk?.id || null,
      name: gk?.shortName || 'Captain',
      fullName: gk?.name || 'Captain',
      photo: gk?.photo || null,
      reason: 'Clean sheet wall',
      rating: Number((8.2 + rng() * 0.7).toFixed(1))
    };
  }

  const shotsA = Math.max(goalsA + 2, Math.round(xgA * 7.2 + rng() * 4));
  const shotsB = Math.max(goalsB + 2, Math.round(xgB * 7.2 + rng() * 4));
  const sotA = Math.max(goalsA, Math.min(shotsA, Math.round(shotsA * (0.38 + rng() * 0.16))));
  const sotB = Math.max(goalsB, Math.min(shotsB, Math.round(shotsB * (0.38 + rng() * 0.16))));
  // Mathematically exact goalkeeper saves = opponent shots on target - opponent goals
  savesA = Math.max(0, sotB - goalsB);
  savesB = Math.max(0, sotA - goalsA);

  // Build momentum timeline (10 segments of 9 min)
  const momentum = Array.from({ length: 10 }, (_, idx) => {
    const base = (possessionA - 50) * 1.1;
    const goalBoost = events
      .filter((e) => e.type === 'goal' && e.minute >= idx * 9 && e.minute < (idx + 1) * 9 + 2)
      .reduce((acc, e) => acc + (e.side === 'A' ? 35 : -35), 0);
    return Math.max(-100, Math.min(100, Math.round(base + goalBoost + (rng() * 38 - 19))));
  });

  return {
    id: `${teamA.id}-${teamB.id}-${roundLabel.replace(/\s+/g, '')}`,
    roundLabel,
    knockout,
    teamA: { id: teamA.id, name: teamA.name, color: teamA.color, formation: a.formationId, mentality: teamA.mentality, style: teamA.style, overall: a.overall, chemistry: a.chemistry, stats: { atk: a.atk, mid: a.mid, def: a.def, gk: a.gk }, avgStats: a.avgStats },
    teamB: { id: teamB.id, name: teamB.name, color: teamB.color, formation: b.formationId, mentality: teamB.mentality, style: teamB.style, overall: b.overall, chemistry: b.chemistry, stats: { atk: b.atk, mid: b.mid, def: b.def, gk: b.gk }, avgStats: b.avgStats },
    goalsA,
    goalsB,
    xgA,
    xgB,
    possessionA,
    possessionB,
    shotsA,
    shotsB,
    sotA,
    sotB,
    savesA,
    savesB,
    winProbA,
    drawProb,
    winProbB,
    extraTime,
    penalties,
    winner,
    winnerId: winner === 'A' ? teamA.id : winner === 'B' ? teamB.id : null,
    mvp,
    scorers,
    events,
    momentum
  };
}

export function runTournament(managers, format = 'league-ko') {
  const leagueMatches = [];
  const doubleLeg = format === 'double';

  for (let i = 0; i < managers.length; i++) {
    for (let j = i + 1; j < managers.length; j++) {
      leagueMatches.push(simulateMatch(managers[i], managers[j], { roundLabel: 'League' }));
      if (doubleLeg) {
        leagueMatches.push(simulateMatch(managers[j], managers[i], { roundLabel: 'Return Leg' }));
      }
    }
  }

  // Standings
  const tableMap = new Map(
    managers.map((m) => [
      m.id,
      { id: m.id, name: m.name, color: m.color, isBot: m.isBot, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, gd: 0, pts: 0, ovr: analyzeSquad(m.squad, m.lineup, m.formation, m.mentality, m.style).overall }
    ])
  );

  const bootMap = new Map();
  const assistMap = new Map();
  const possAgg = new Map();
  const saveAgg = new Map();
  const formAgg = new Map();

  const trackScorers = (match) => {
    for (const sc of match.scorers) {
      const prev = bootMap.get(sc.playerId) || { id: sc.playerId, name: sc.name, teamName: sc.teamName, goals: 0 };
      prev.goals++;
      bootMap.set(sc.playerId, prev);
      if (sc.assister) {
        const ak = `${sc.assisterId || sc.assister}|${sc.teamName}`;
        const prevA = assistMap.get(ak) || { id: sc.assisterId || null, name: sc.assister, teamName: sc.teamName, assists: 0 };
        prevA.assists++;
        assistMap.set(ak, prevA);
      }
    }
  };

  for (const m of leagueMatches) {
    trackScorers(m);
    const ta = tableMap.get(m.teamA.id);
    const tb = tableMap.get(m.teamB.id);
    ta.p++; tb.p++;
    ta.gf += m.goalsA; ta.ga += m.goalsB;
    tb.gf += m.goalsB; tb.ga += m.goalsA;
    const pA = possAgg.get(m.teamA.id) || { name: m.teamA.name, sum: 0, n: 0 };
    pA.sum += m.possessionA; pA.n++; possAgg.set(m.teamA.id, pA);
    const pB = possAgg.get(m.teamB.id) || { name: m.teamB.name, sum: 0, n: 0 };
    pB.sum += m.possessionB; pB.n++; possAgg.set(m.teamB.id, pB);
    saveAgg.set(m.teamA.id, { name: m.teamA.name, saves: (saveAgg.get(m.teamA.id)?.saves || 0) + (m.savesA || 0) });
    saveAgg.set(m.teamB.id, { name: m.teamB.name, saves: (saveAgg.get(m.teamB.id)?.saves || 0) + (m.savesB || 0) });
    const fA = formAgg.get(m.teamA.id) || [];
    const fB = formAgg.get(m.teamB.id) || [];
    if (m.goalsA > m.goalsB) {
      ta.w++; ta.pts += 3; tb.l++;
      fA.push('W'); fB.push('L');
    } else if (m.goalsB > m.goalsA) {
      tb.w++; tb.pts += 3; ta.l++;
      fB.push('W'); fA.push('L');
    } else {
      ta.d++; tb.d++; ta.pts += 1; tb.pts += 1;
      fA.push('D'); fB.push('D');
    }
    formAgg.set(m.teamA.id, fA);
    formAgg.set(m.teamB.id, fB);
  }

  const standings = [...tableMap.values()]
    .map((r) => ({ ...r, gd: r.gf - r.ga, form: (formAgg.get(r.id) || []).slice(-5) }))
    .sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf || b.ovr - a.ovr);

  const knockouts = [];
  let championId = standings[0]?.id;

  if (format === 'league-ko' || format === 'double-ko' || format === 'double') {
    const byId = new Map(managers.map((m) => [m.id, m]));
    if (standings.length >= 4) {
      const sf1 = simulateMatch(byId.get(standings[0].id), byId.get(standings[3].id), { knockout: true, roundLabel: 'Semifinal 1' });
      const sf2 = simulateMatch(byId.get(standings[1].id), byId.get(standings[2].id), { knockout: true, roundLabel: 'Semifinal 2' });
      trackScorers(sf1); trackScorers(sf2);
      const final = simulateMatch(byId.get(sf1.winnerId), byId.get(sf2.winnerId), { knockout: true, roundLabel: 'Grand Final' });
      trackScorers(final);
      knockouts.push(sf1, sf2, final);
      championId = final.winnerId;
    } else if (standings.length >= 2) {
      const final = simulateMatch(byId.get(standings[0].id), byId.get(standings[1].id), { knockout: true, roundLabel: 'Grand Final' });
      trackScorers(final);
      knockouts.push(final);
      championId = final.winnerId;
    }
  } else if (format === 'league-final' && standings.length >= 2) {
    const byId = new Map(managers.map((m) => [m.id, m]));
    const final = simulateMatch(byId.get(standings[0].id), byId.get(standings[1].id), { knockout: true, roundLabel: 'Grand Final' });
    trackScorers(final);
    knockouts.push(final);
    championId = final.winnerId;
  }

  const goldenBoot = [...bootMap.values()]
    .map((g) => {
      const pl = PLAYERS.find((x) => x.id === g.id);
      return { ...g, photo: pl?.photo || null, role: pl?.role || 'FWD', ovr: pl?.ovr || null };
    })
    .sort((a, b) => b.goals - a.goals)
    .slice(0, 6);
  const topAssists = [...assistMap.values()]
    .map((a) => {
      const pl = (a.id && PLAYERS.find((x) => x.id === a.id)) || PLAYERS.find((x) => x.shortName === a.name);
      return { ...a, photo: pl?.photo || null, role: pl?.role || 'MID' };
    })
    .sort((a, b) => b.assists - a.assists)
    .slice(0, 6);
  const possLeader = [...possAgg.values()].map((x) => ({ name: x.name, avg: Math.round(x.sum / Math.max(1, x.n)) })).sort((a, b) => b.avg - a.avg)[0] || null;
  const mostGoals = [...standings].sort((a, b) => b.gf - a.gf)[0] || null;
  const fewestConceded = [...standings].sort((a, b) => a.ga - b.ga)[0] || null;
  const mostSaves = [...saveAgg.values()].sort((a, b) => b.saves - a.saves)[0] || null;
  const champion = managers.find((m) => m.id === championId) || managers[0];

  // Tournament MVP: top star from champion squad or overall top goalscorer
  const champAnalysis = analyzeSquad(champion.squad, champion.lineup, champion.formation, champion.mentality, champion.style);
  const champBest = [...(champion.squad || [])].sort((a, b) => b.ovr - a.ovr)[0];
  const mvpGoalEntry = goldenBoot.find((g) => g.teamName === champion.name) || goldenBoot[0];
  const mvpPlayer = (mvpGoalEntry && PLAYERS.find((x) => x.id === mvpGoalEntry.id)) || champBest || null;
  const tournamentMvp = mvpPlayer
    ? {
        id: mvpPlayer.id,
        name: mvpPlayer.name,
        shortName: mvpPlayer.shortName,
        photo: mvpPlayer.photo,
        ovr: mvpPlayer.ovr,
        role: mvpPlayer.role,
        teamName: champion.name,
        goals: goldenBoot.find((g) => g.id === mvpPlayer.id)?.goals || 0,
        rating: Number(Math.min(9.9, 8.3 + (mvpPlayer.ovr - 80) * 0.05 + (goldenBoot.find((g) => g.id === mvpPlayer.id)?.goals || 0) * 0.25).toFixed(1))
      }
    : null;
  const champGk = champAnalysis.slots.find((x) => x.slot.pos === 'GK')?.player || null;

  return {
    format,
    leagueMatches,
    standings,
    knockouts,
    goldenBoot,
    topAssists,
    tournamentMvp,
    bestKeeper: champGk ? { id: champGk.id, name: champGk.name, photo: champGk.photo, ovr: champGk.ovr, teamName: champion.name, saves: saveAgg.get(champion.id)?.saves || 0 } : null,
    leaders: {
      possession: possLeader,
      mostGoals: mostGoals ? { name: mostGoals.name, val: mostGoals.gf } : null,
      fewestConceded: fewestConceded ? { name: fewestConceded.name, val: fewestConceded.ga } : null,
      bestForm: standings[0] ? { name: standings[0].name, form: standings[0].form } : null,
      mostSaves: mostSaves ? { name: mostSaves.name, val: mostSaves.saves } : null
    },
    champion: { id: champion.id, name: champion.name, color: champion.color, ovr: champAnalysis.overall, formation: champion.formation }
  };
}

// Deterministic seeded PRNG for Daily Challenge
function mulberry32(seed) {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getDailyChallenge(dateStr = new Date().toISOString().slice(0, 10)) {
  const seed = [...dateStr].reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 17) >>> 0;
  const rng = mulberry32(seed);
  const pick = (arr, n) => {
    const copy = [...arr];
    const out = [];
    for (let i = 0; i < n && copy.length; i++) {
      const idx = Math.floor(rng() * copy.length);
      out.push(copy.splice(idx, 1)[0]);
    }
    return out;
  };

  const gks = PLAYERS.filter((p) => p.pos === 'GK');
  const defs = PLAYERS.filter((p) => p.pos === 'DEF');
  const mids = PLAYERS.filter((p) => p.pos === 'MID');
  const fwds = PLAYERS.filter((p) => p.pos === 'FWD');

  const bossNames = ['Galáctico XI', 'Invincibles FC', 'Tiki-Taka Legends', 'Midnight Kings', 'Golden Era FC', 'Catenaccio XI'];
  const bossFormation = '4-3-3';
  const bossSquad = [
    ...pick(gks.filter((x) => x.ovr >= 88), 1),
    ...pick(defs.filter((x) => x.ovr >= 86), 4),
    ...pick(mids.filter((x) => x.ovr >= 87), 3),
    ...pick(fwds.filter((x) => x.ovr >= 87), 3)
  ];

  const bossIds = new Set(bossSquad.map((p) => p.id));
  const availGks = pick(gks.filter((x) => !bossIds.has(x.id)), 3);
  const availDefs = pick(defs.filter((x) => !bossIds.has(x.id)), 7);
  const availMids = pick(mids.filter((x) => !bossIds.has(x.id)), 6);
  const availFwds = pick(fwds.filter((x) => !bossIds.has(x.id)), 6);

  const market = [...availGks, ...availDefs, ...availMids, ...availFwds].map((pl) => ({
    ...pl,
    price: Math.max(4, Math.round((pl.ovr - 72) * 1.1 + (pl.era === 'legend' ? 3 : 0)))
  }));

  const boss = {
    id: 'daily-boss',
    name: bossNames[Math.floor(rng() * bossNames.length)],
    color: '#F59E0B',
    formation: bossFormation,
    mentality: ['balanced', 'aggressive', 'cautious'][Math.floor(rng() * 3)],
    style: ['tiki-taka', 'counter-attack', 'down-the-wings', 'long-ball'][Math.floor(rng() * 4)],
    squad: bossSquad,
    lineup: autoAssignLineup(bossSquad, bossFormation)
  };

  return {
    date: dateStr,
    budget: 145,
    boss: {
      ...boss,
      analysis: analyzeSquad(boss.squad, boss.lineup, boss.formation, boss.mentality, boss.style)
    },
    market
  };
}
