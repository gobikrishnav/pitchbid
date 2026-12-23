export const POOLS = [
  { id: 'global', name: 'Global Mix', short: 'Global', badge: '🌍', description: 'Top stars across every major league & tournament' },
  { id: 'epl', name: 'Premier League', short: 'EPL', badge: '🏴', description: 'English top-flight icons & modern stars' },
  { id: 'laliga', name: 'La Liga', short: 'La Liga', badge: '🇪🇸', description: 'Spanish giants, tiki-taka maestros & Galácticos' },
  { id: 'seriea', name: 'Serie A', short: 'Serie A', badge: '🇮🇹', description: 'Italian defenders, tactical geniuses & legends' },
  { id: 'bundesliga', name: 'Bundesliga', short: 'Bundes', badge: '🇩🇪', description: 'Relentless pressing, pace & German legends' },
  { id: 'ligue1', name: 'Ligue 1', short: 'Ligue 1', badge: '🇫🇷', description: 'French flair, wingers & world champions' },
  { id: 'ucl', name: 'Champions League', short: 'UCL', badge: '⭐', description: 'European nights heroes & trophy lifters' },
  { id: 'worldcup', name: 'World Cup', short: 'World Cup', badge: '🏆', description: 'Greatest tournament winners & finalists' },
  { id: 'southamerica', name: 'South America', short: 'CONMEBOL', badge: '🌎', description: 'Brazilian magic, Argentine icons & Libertadores greats' }
];

export const ERAS = [
  { id: 'mixed', name: 'All-Time Mix', description: 'Current stars + legendary icons together' },
  { id: 'current', name: 'Current Stars', description: 'Active modern footballers only' },
  { id: 'legend', name: 'Icons & Legends', description: 'Retired football greats only' }
];

export const TEAM_COLORS = [
  { id: 'emerald', name: 'Emerald', hex: '#10B981', glow: 'rgba(16,185,129,0.45)' },
  { id: 'gold', name: 'Gold', hex: '#F59E0B', glow: 'rgba(245,158,11,0.45)' },
  { id: 'cyan', name: 'Cyan', hex: '#06B6D4', glow: 'rgba(6,182,212,0.45)' },
  { id: 'crimson', name: 'Crimson', hex: '#EF4444', glow: 'rgba(239,68,68,0.45)' },
  { id: 'royal', name: 'Royal', hex: '#3B82F6', glow: 'rgba(59,130,246,0.45)' },
  { id: 'violet', name: 'Violet', hex: '#8B5CF6', glow: 'rgba(139,92,246,0.45)' },
  { id: 'coral', name: 'Coral', hex: '#F97316', glow: 'rgba(249,115,22,0.45)' },
  { id: 'rose', name: 'Rose', hex: '#EC4899', glow: 'rgba(236,72,153,0.45)' },
  { id: 'lime', name: 'Lime', hex: '#84CC16', glow: 'rgba(132,204,22,0.45)' },
  { id: 'slate', name: 'Ice', hex: '#94A3B8', glow: 'rgba(148,163,184,0.45)' }
];

export const MENTALITIES = [
  {
    id: 'cautious',
    name: 'Cautious',
    short: 'CAUT',
    desc: 'Compact block, harder to break down, fewer big chances conceded.',
    atkMod: -0.10,
    defMod: 0.14
  },
  {
    id: 'balanced',
    name: 'Balanced',
    short: 'BAL',
    desc: 'Well-rounded control between defending, midfield and attack.',
    atkMod: 0.0,
    defMod: 0.0
  },
  {
    id: 'aggressive',
    name: 'Aggressive',
    short: 'AGG',
    desc: 'High press and wave after wave of attacks — leaves space behind.',
    atkMod: 0.16,
    defMod: -0.12
  }
];

export const STYLES = [
  {
    id: 'balanced',
    name: 'Balanced',
    desc: 'Mix central play, width and varied passing.',
    beats: null,
    weights: { pas: 0.25, vis: 0.25, pac: 0.25, sho: 0.25 }
  },
  {
    id: 'tiki-taka',
    name: 'Tiki-taka',
    desc: 'Possession mastery built on Passing & Vision. Edges Long ball control.',
    beats: 'long-ball',
    weights: { pas: 0.45, vis: 0.35, phy: 0.2 }
  },
  {
    id: 'down-the-wings',
    name: 'Out wide',
    desc: 'Stretch wide with blistering Pace & Crossing into the box.',
    beats: 'counter-attack',
    weights: { pac: 0.4, pas: 0.3, sho: 0.3 }
  },
  {
    id: 'long-ball',
    name: 'Long ball',
    desc: 'Direct, aerial & Physical dominance that bypasses busy midfields.',
    beats: 'down-the-wings',
    weights: { phy: 0.45, sho: 0.3, def: 0.25 }
  },
  {
    id: 'counter-attack',
    name: 'Counterattack',
    desc: 'Absorb and explode with Pace & Finishing. Punishes Aggressive lines.',
    beats: 'tiki-taka',
    weights: { pac: 0.45, sho: 0.35, def: 0.2 }
  }
];

// Each formation defines quota + 11 slots with pitch coords (x: 0..100 left-right, y: 0..100 top-bottom where GK is near y=89)
export const FORMATIONS = {
  '4-3-3': {
    id: '4-3-3',
    name: '4-3-3 Holding',
    quota: { GK: 1, DEF: 4, MID: 3, FWD: 3 },
    slots: [
      { id: 0, pos: 'GK', role: 'GK', x: 50, y: 88 },
      { id: 1, pos: 'DEF', role: 'LB', x: 14, y: 69 },
      { id: 2, pos: 'DEF', role: 'CB', x: 37, y: 73 },
      { id: 3, pos: 'DEF', role: 'CB', x: 63, y: 73 },
      { id: 4, pos: 'DEF', role: 'RB', x: 86, y: 69 },
      { id: 5, pos: 'MID', role: 'CDM', x: 50, y: 55 },
      { id: 6, pos: 'MID', role: 'CM', x: 28, y: 44 },
      { id: 7, pos: 'MID', role: 'CM', x: 72, y: 44 },
      { id: 8, pos: 'FWD', role: 'LW', x: 18, y: 24 },
      { id: 9, pos: 'FWD', role: 'ST', x: 50, y: 17 },
      { id: 10, pos: 'FWD', role: 'RW', x: 82, y: 24 }
    ]
  },
  '4-4-2': {
    id: '4-4-2',
    name: '4-4-2 Classic',
    quota: { GK: 1, DEF: 4, MID: 4, FWD: 2 },
    slots: [
      { id: 0, pos: 'GK', role: 'GK', x: 50, y: 88 },
      { id: 1, pos: 'DEF', role: 'LB', x: 14, y: 70 },
      { id: 2, pos: 'DEF', role: 'CB', x: 37, y: 73 },
      { id: 3, pos: 'DEF', role: 'CB', x: 63, y: 73 },
      { id: 4, pos: 'DEF', role: 'RB', x: 86, y: 70 },
      { id: 5, pos: 'MID', role: 'LM', x: 16, y: 46 },
      { id: 6, pos: 'MID', role: 'CM', x: 38, y: 48 },
      { id: 7, pos: 'MID', role: 'CM', x: 62, y: 48 },
      { id: 8, pos: 'MID', role: 'RM', x: 84, y: 46 },
      { id: 9, pos: 'FWD', role: 'ST', x: 35, y: 20 },
      { id: 10, pos: 'FWD', role: 'ST', x: 65, y: 20 }
    ]
  },
  '4-2-3-1': {
    id: '4-2-3-1',
    name: '4-2-3-1 Modern',
    quota: { GK: 1, DEF: 4, MID: 5, FWD: 1 },
    slots: [
      { id: 0, pos: 'GK', role: 'GK', x: 50, y: 88 },
      { id: 1, pos: 'DEF', role: 'LB', x: 14, y: 71 },
      { id: 2, pos: 'DEF', role: 'CB', x: 37, y: 74 },
      { id: 3, pos: 'DEF', role: 'CB', x: 63, y: 74 },
      { id: 4, pos: 'DEF', role: 'RB', x: 86, y: 71 },
      { id: 5, pos: 'MID', role: 'CDM', x: 35, y: 55 },
      { id: 6, pos: 'MID', role: 'CDM', x: 65, y: 55 },
      { id: 7, pos: 'MID', role: 'LW', x: 18, y: 34 },
      { id: 8, pos: 'MID', role: 'CAM', x: 50, y: 36 },
      { id: 9, pos: 'MID', role: 'RW', x: 82, y: 34 },
      { id: 10, pos: 'FWD', role: 'ST', x: 50, y: 17 }
    ]
  },
  '3-5-2': {
    id: '3-5-2',
    name: '3-5-2 Wingback',
    quota: { GK: 1, DEF: 3, MID: 5, FWD: 2 },
    slots: [
      { id: 0, pos: 'GK', role: 'GK', x: 50, y: 88 },
      { id: 1, pos: 'DEF', role: 'CB', x: 26, y: 72 },
      { id: 2, pos: 'DEF', role: 'CB', x: 50, y: 74 },
      { id: 3, pos: 'DEF', role: 'CB', x: 74, y: 72 },
      { id: 4, pos: 'MID', role: 'LM', x: 12, y: 49 },
      { id: 5, pos: 'MID', role: 'CDM', x: 50, y: 56 },
      { id: 6, pos: 'MID', role: 'CM', x: 31, y: 44 },
      { id: 7, pos: 'MID', role: 'CM', x: 69, y: 44 },
      { id: 8, pos: 'MID', role: 'RM', x: 88, y: 49 },
      { id: 9, pos: 'FWD', role: 'ST', x: 36, y: 20 },
      { id: 10, pos: 'FWD', role: 'ST', x: 64, y: 20 }
    ]
  },
  '5-3-2': {
    id: '5-3-2',
    name: '5-3-2 Fortress',
    quota: { GK: 1, DEF: 5, MID: 3, FWD: 2 },
    slots: [
      { id: 0, pos: 'GK', role: 'GK', x: 50, y: 88 },
      { id: 1, pos: 'DEF', role: 'LB', x: 11, y: 66 },
      { id: 2, pos: 'DEF', role: 'CB', x: 30, y: 73 },
      { id: 3, pos: 'DEF', role: 'CB', x: 50, y: 75 },
      { id: 4, pos: 'DEF', role: 'CB', x: 70, y: 73 },
      { id: 5, pos: 'DEF', role: 'RB', x: 89, y: 66 },
      { id: 6, pos: 'MID', role: 'CM', x: 26, y: 46 },
      { id: 7, pos: 'MID', role: 'CDM', x: 50, y: 50 },
      { id: 8, pos: 'MID', role: 'CM', x: 74, y: 46 },
      { id: 9, pos: 'FWD', role: 'ST', x: 36, y: 20 },
      { id: 10, pos: 'FWD', role: 'ST', x: 64, y: 20 }
    ]
  },
  '4-2-4': {
    id: '4-2-4',
    name: '4-2-4 Blitz',
    quota: { GK: 1, DEF: 4, MID: 2, FWD: 4 },
    slots: [
      { id: 0, pos: 'GK', role: 'GK', x: 50, y: 88 },
      { id: 1, pos: 'DEF', role: 'LB', x: 14, y: 70 },
      { id: 2, pos: 'DEF', role: 'CB', x: 37, y: 74 },
      { id: 3, pos: 'DEF', role: 'CB', x: 63, y: 74 },
      { id: 4, pos: 'DEF', role: 'RB', x: 86, y: 70 },
      { id: 5, pos: 'MID', role: 'CM', x: 36, y: 49 },
      { id: 6, pos: 'MID', role: 'CM', x: 64, y: 49 },
      { id: 7, pos: 'FWD', role: 'LW', x: 14, y: 24 },
      { id: 8, pos: 'FWD', role: 'ST', x: 38, y: 18 },
      { id: 9, pos: 'FWD', role: 'ST', x: 62, y: 18 },
      { id: 10, pos: 'FWD', role: 'RW', x: 86, y: 24 }
    ]
  },
  '3-4-3': {
    id: '3-4-3',
    name: '3-4-3 Press',
    quota: { GK: 1, DEF: 3, MID: 4, FWD: 3 },
    slots: [
      { id: 0, pos: 'GK', role: 'GK', x: 50, y: 88 },
      { id: 1, pos: 'DEF', role: 'CB', x: 26, y: 72 },
      { id: 2, pos: 'DEF', role: 'CB', x: 50, y: 74 },
      { id: 3, pos: 'DEF', role: 'CB', x: 74, y: 72 },
      { id: 4, pos: 'MID', role: 'LM', x: 14, y: 48 },
      { id: 5, pos: 'MID', role: 'CM', x: 38, y: 50 },
      { id: 6, pos: 'MID', role: 'CM', x: 62, y: 50 },
      { id: 7, pos: 'MID', role: 'RM', x: 86, y: 48 },
      { id: 8, pos: 'FWD', role: 'LW', x: 18, y: 23 },
      { id: 9, pos: 'FWD', role: 'ST', x: 50, y: 17 },
      { id: 10, pos: 'FWD', role: 'RW', x: 82, y: 23 }
    ]
  },
  '4-1-2-1-2': {
    id: '4-1-2-1-2',
    name: '4-1-2-1-2 Diamond',
    quota: { GK: 1, DEF: 4, MID: 4, FWD: 2 },
    slots: [
      { id: 0, pos: 'GK', role: 'GK', x: 50, y: 88 },
      { id: 1, pos: 'DEF', role: 'LB', x: 14, y: 70 },
      { id: 2, pos: 'DEF', role: 'CB', x: 37, y: 73 },
      { id: 3, pos: 'DEF', role: 'CB', x: 63, y: 73 },
      { id: 4, pos: 'DEF', role: 'RB', x: 86, y: 70 },
      { id: 5, pos: 'MID', role: 'CDM', x: 50, y: 57 },
      { id: 6, pos: 'MID', role: 'CM', x: 26, y: 45 },
      { id: 7, pos: 'MID', role: 'CM', x: 74, y: 45 },
      { id: 8, pos: 'MID', role: 'CAM', x: 50, y: 34 },
      { id: 9, pos: 'FWD', role: 'ST', x: 35, y: 18 },
      { id: 10, pos: 'FWD', role: 'ST', x: 65, y: 18 }
    ]
  },
  '5-4-1': {
    id: '5-4-1',
    name: '5-4-1 Iron Wall',
    quota: { GK: 1, DEF: 5, MID: 4, FWD: 1 },
    slots: [
      { id: 0, pos: 'GK', role: 'GK', x: 50, y: 88 },
      { id: 1, pos: 'DEF', role: 'LB', x: 11, y: 66 },
      { id: 2, pos: 'DEF', role: 'CB', x: 30, y: 73 },
      { id: 3, pos: 'DEF', role: 'CB', x: 50, y: 75 },
      { id: 4, pos: 'DEF', role: 'CB', x: 70, y: 73 },
      { id: 5, pos: 'DEF', role: 'RB', x: 89, y: 66 },
      { id: 6, pos: 'MID', role: 'LM', x: 16, y: 45 },
      { id: 7, pos: 'MID', role: 'CM', x: 39, y: 48 },
      { id: 8, pos: 'MID', role: 'CM', x: 61, y: 48 },
      { id: 9, pos: 'MID', role: 'RM', x: 84, y: 45 },
      { id: 10, pos: 'FWD', role: 'ST', x: 50, y: 18 }
    ]
  },
  '4-3-2-1': {
    id: '4-3-2-1',
    name: '4-3-2-1 Christmas',
    quota: { GK: 1, DEF: 4, MID: 5, FWD: 1 },
    slots: [
      { id: 0, pos: 'GK', role: 'GK', x: 50, y: 88 },
      { id: 1, pos: 'DEF', role: 'LB', x: 14, y: 70 },
      { id: 2, pos: 'DEF', role: 'CB', x: 37, y: 74 },
      { id: 3, pos: 'DEF', role: 'CB', x: 63, y: 74 },
      { id: 4, pos: 'DEF', role: 'RB', x: 86, y: 70 },
      { id: 5, pos: 'MID', role: 'CM', x: 25, y: 52 },
      { id: 6, pos: 'MID', role: 'CDM', x: 50, y: 55 },
      { id: 7, pos: 'MID', role: 'CM', x: 75, y: 52 },
      { id: 8, pos: 'MID', role: 'CAM', x: 35, y: 34 },
      { id: 9, pos: 'MID', role: 'CAM', x: 65, y: 34 },
      { id: 10, pos: 'FWD', role: 'ST', x: 50, y: 17 }
    ]
  }
};

export const BOT_PROFILES = [
  { name: 'Gaffer Pep', style: 'tiki-taka', mentality: 'aggressive', personality: 'tactician', formation: '4-3-3' },
  { name: 'Don Carlo', style: 'counter-attack', mentality: 'balanced', personality: 'balanced', formation: '4-2-3-1' },
  { name: 'El Cholo', style: 'long-ball', mentality: 'cautious', personality: 'value', formation: '5-3-2' },
  { name: 'Sir Alex', style: 'down-the-wings', mentality: 'aggressive', personality: 'big-spender', formation: '4-4-2' },
  { name: 'Jürgen Press', style: 'counter-attack', mentality: 'aggressive', personality: 'big-spender', formation: '4-3-3' },
  { name: 'La Masia AI', style: 'tiki-taka', mentality: 'balanced', personality: 'scout', formation: '3-4-3' },
  { name: 'Catenaccio', style: 'counter-attack', mentality: 'cautious', personality: 'value', formation: '3-5-2' },
  { name: 'Joga Bonito', style: 'down-the-wings', mentality: 'aggressive', personality: 'scout', formation: '4-2-4' },
  { name: 'Iron José', style: 'counter-attack', mentality: 'cautious', personality: 'balanced', formation: '4-1-2-1-2' }
];

export const POSITION_ORDER = ['GK', 'DEF', 'MID', 'FWD'];
