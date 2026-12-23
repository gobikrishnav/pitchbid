import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { PLAYERS } from '../server/players.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const outJson = path.resolve(__dirname, '../server/playerImages.json');

// Explicit Wikipedia titles to avoid disambiguation pages (wrong person!)
const TITLE_OVERRIDES = {
  'gk-ederson': 'Ederson (footballer, born 1993)',
  'gk-dida': 'Dida (footballer, born 1973)',
  'gk-vds': 'Edwin van der Sar',
  'def-vandijk': 'Virgil van Dijk',
  'def-theo': 'Theo Hernandez',
  'def-trent': 'Trent Alexander-Arnold',
  'def-gabriel': 'Gabriel Magalhães',
  'def-marquinhos': 'Marquinhos',
  'def-grimaldo': 'Álex Grimaldo',
  'def-bremer': 'Gleison Bremer',
  'def-romero': 'Cristian Romero (footballer, born 1998)',
  'def-danilo': 'Danilo (footballer, born 1991)',
  'def-rcarlos': 'Roberto Carlos',
  'def-thiagosilva': 'Thiago Silva',
  'mid-rodri': 'Rodri (footballer, born 1996)',
  'mid-pedri': 'Pedri',
  'mid-vitinha': 'Vitinha (footballer, born 2000)',
  'mid-bernardo': 'Bernardo Silva',
  'mid-bruno': 'Bruno Fernandes',
  'mid-enzo': 'Enzo Fernández',
  'mid-gerson': 'Gerson (footballer, born 1997)',
  'mid-socrates': 'Sócrates (footballer)',
  'fwd-vini': 'Vinícius Júnior',
  'fwd-raphinha': 'Raphinha',
  'fwd-rodrygo': 'Rodrygo',
  'fwd-nico': 'Nico Williams (footballer)',
  'fwd-estevão': 'Estêvão Willian',
  'fwd-r9': 'Ronaldo (Brazilian footballer)',
  'fwd-ronaldinho': 'Ronaldinho',
  'fwd-romario': 'Romário',
  'fwd-neymar': 'Neymar',
  'fwd-garrincha': 'Garrincha',
  'fwd-rib': 'Franck Ribéry',
  'fwd-pele': 'Pelé',
  'fwd-eusebio': 'Eusébio',
  'fwd-suarez': 'Luis Suárez',
  'fwd-son': 'Son Heung-min',
  'fwd-dante': 'Lilian Brassier',
  'fwd-kvara': 'Khvicha Kvaratskhelia',
  'fwd-griezmann': 'Antoine Griezmann',
  'fwd-alvarez': 'Julián Álvarez (footballer)'
};

const HEADERS = { 'User-Agent': 'PitchBidApp/1.0 (https://pitchbid.example; educational football auction game)' };

async function fetchBatch(titles) {
  const url = `https://en.wikipedia.org/w/api.php?action=query&format=json&prop=pageimages|description&piprop=thumbnail&pithumbsize=380&redirects=1&titles=${encodeURIComponent(titles.join('|'))}`;
  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function searchFallback(name) {
  const q = `${name} footballer`;
  const url = `https://en.wikipedia.org/w/api.php?action=query&format=json&generator=search&gsrsearch=${encodeURIComponent(q)}&gsrlimit=1&prop=pageimages|description&piprop=thumbnail&pithumbsize=380`;
  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) return null;
  const data = await res.json();
  const pages = Object.values(data?.query?.pages || {});
  return pages[0] || null;
}

async function main() {
  const mapping = {};
  const missing = [];
  const batchSize = 25;

  for (let i = 0; i < PLAYERS.length; i += batchSize) {
    const slice = PLAYERS.slice(i, i + batchSize);
    const titleForPlayer = new Map();
    const titles = slice.map((pl) => {
      const t = TITLE_OVERRIDES[pl.id] || pl.name;
      titleForPlayer.set(pl.id, t);
      return t;
    });

    const data = await fetchBatch(titles);
    const normMap = new Map();
    for (const n of data?.query?.normalized || []) normMap.set(n.from, n.to);
    const redirMap = new Map();
    for (const r of data?.query?.redirects || []) redirMap.set(r.from, r.to);
    const pageByTitle = new Map();
    for (const pg of Object.values(data?.query?.pages || {})) {
      pageByTitle.set(pg.title, pg);
    }

    for (const pl of slice) {
      let t = titleForPlayer.get(pl.id);
      if (normMap.has(t)) t = normMap.get(t);
      if (redirMap.has(t)) t = redirMap.get(t);
      if (normMap.has(t)) t = normMap.get(t);
      if (redirMap.has(t)) t = redirMap.get(t);

      const page = pageByTitle.get(t);
      if (page?.thumbnail?.source) {
        mapping[pl.id] = {
          url: page.thumbnail.source,
          title: page.title,
          desc: page.description || ''
        };
      } else {
        missing.push(pl);
      }
    }
    await new Promise((r) => setTimeout(r, 250));
  }

  // Fallback search for any missing players
  for (const pl of missing) {
    const pg = await searchFallback(pl.name);
    if (pg?.thumbnail?.source) {
      mapping[pl.id] = {
        url: pg.thumbnail.source,
        title: pg.title,
        desc: pg.description || ''
      };
      console.log(`FALLBACK FOUND: ${pl.id} -> ${pg.title} (${pg.description || ''})`);
    } else {
      console.log(`STILL MISSING: ${pl.id} (${pl.name})`);
    }
    await new Promise((r) => setTimeout(r, 200));
  }

  const stillMissing = PLAYERS.filter((p) => !mapping[p.id]);
  const suspicious = Object.entries(mapping).filter(([, v]) => {
    const d = (v.desc || '').toLowerCase();
    return d && !/(football|soccer|goalkeeper|midfielder|defender|striker|forward|winger|athlete|sports|manager|player)/.test(d);
  });

  console.log(`\nFOUND: ${Object.keys(mapping).length} / ${PLAYERS.length}`);
  console.log(`STILL MISSING (${stillMissing.length}):`, stillMissing.map((p) => p.id));
  console.log(`SUSPICIOUS (${suspicious.length}):`, suspicious.map(([id, v]) => `${id}: ${v.title} — ${v.desc}`));

  // Write simple id -> url JSON map
  const flat = {};
  for (const [id, v] of Object.entries(mapping)) flat[id] = v.url;
  fs.writeFileSync(outJson, JSON.stringify(flat, null, 2));
  console.log(`Saved ${outJson}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
