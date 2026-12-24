import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { PLAYERS } from '../server/players.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const mapPath = path.resolve(__dirname, '../server/playerImages.json');
const remoteBackupPath = path.resolve(__dirname, '../server/playerImages.remote.json');
const outDir = path.resolve(__dirname, '../public/players');
fs.mkdirSync(outDir, { recursive: true });

const localMap = fs.existsSync(mapPath) ? JSON.parse(fs.readFileSync(mapPath, 'utf8')) : {};
const remoteMap = fs.existsSync(remoteBackupPath) ? JSON.parse(fs.readFileSync(remoteBackupPath, 'utf8')) : {};

const TITLE_OVERRIDES = {
  'gk-simon': 'Unai Simón',
  'gk-costa': 'Diogo Costa',
  'gk-sanchez': 'Robert Sánchez',
  'gk-cillessen': 'Claudio Bravo',
  'gk-julio-cesar': 'Júlio César (footballer, born 1979)',
  'gk-juliocesar': 'Júlio César (footballer, born 1979)',
  'gk-valdes': 'Víctor Valdés',
  'gk-dudek': 'Jerzy Dudek',
  'def-stones': 'John Stones',
  'def-ake': 'Nathan Aké',
  'def-benwhite': 'Ben White (footballer)',
  'def-timber': 'Jurriën Timber',
  'def-james': 'Reece James (footballer, born 1999)',
  'def-colwill': 'Levi Colwill',
  'def-hall': 'Lewis Hall (footballer)',
  'def-guehi': 'Marc Guéhi',
  'def-carlosalberto': 'Carlos Alberto Torres',
  'def-nilton': 'Nílton Santos',
  'def-king': 'Ledley King',
  'def-bruce': 'Steve Bruce',
  'def-adams': 'Tony Adams',
  'def-dixon': 'Lee Dixon',
  'def-marquez': 'Rafael Márquez',
  'def-naldo': 'Dante (footballer)',
  'def-puyol-b': 'Joan Capdevila',
  'def-cole-a': 'Andy Cole',
  'mid-gavi': 'Gavi (footballer)',
  'mid-jones': 'Curtis Jones (footballer)',
  'mid-onana-m': 'Amadou Onana',
  'mid-rogers': 'Morgan Rogers (footballer)',
  'mid-ederson-m': 'Éderson (footballer, born 1999)',
  'mid-pote': 'Pedro Gonçalves',
  'mid-barella-frat': 'Mattéo Guendouzi',
  'mid-ricci': 'Samuele Ricci',
  'mid-paz': 'Nico Paz',
  'mid-didibr': 'Didi (footballer, born 1928)',
  'mid-gerson-70': 'Gérson',
  'mid-de-rossi': 'Daniele De Rossi',
  'mid-rui': 'Rui Costa',
  'mid-gourcuff': 'Juninho Pernambucano',
  'mid-hleb': 'Mousa Dembélé (Belgian footballer)',
  'mid-guardiola': 'Pep Guardiola',
  'mid-arteta': 'Mikel Arteta',
  'mid-alex': 'Alex (footballer, born June 1982)',
  'fwd-carvalho-r': 'Alex (footballer, born June 1982)',
  'fwd-jota': 'Diogo Jota',
  'fwd-nunez': 'Darwin Núñez',
  'fwd-madueke': 'Noni Madueke',
  'fwd-jackson': 'Nicolas Jackson (footballer)',
  'fwd-wood': 'Chris Wood (footballer, born 1991)',
  'fwd-joaopedro': 'João Pedro (footballer, born 2001)',
  'fwd-amadd': 'Amad Diallo',
  'fwd-santi': 'Santiago Giménez',
  'fwd-brahim': 'Brahim Díaz',
  'fwd-inaki': 'Iñaki Williams',
  'fwd-pedro-fla': 'Pedro (footballer, born 1997)',
  'fwd-hulks': 'Hulk (footballer)',
  'fwd-alvarez-m': 'Miguel Borja',
  'fwd-best': 'George Best',
  'fwd-raul': 'Raúl (footballer)',
  'fwd-torres': 'Fernando Torres',
  'fwd-villa': 'David Villa',
  'fwd-sanchez-alexis': 'Alexis Sánchez',
  'fwd-pauleta': 'Pauleta',
  'fwd-muller-t': 'Thomas Müller',
  'fwd-mane': 'Sadio Mané',
  'fwd-berg': 'Denis Law',
  'fwd-wright': 'Ian Wright',
  'fwd-silva-j': 'Jorge Campos',
  'fwd-reyes': 'Joaquín (footballer)',
  'fwd-guir': 'Donyell Malen',
  'fwd-adn': 'Danilo Pereira (footballer, born 1991)',
  'fwd-antony': 'Isco',
  'fwd-griez-k': 'Mikel Oyarzabal',
  'fwd-ben-yedder': 'Jonathan Clauss',
  'fwd-tostao-b': 'Careca (footballer)',
  'fwd-sensini': 'Roberto Sensini',
  'fwd-de-k': 'Maxim De Cuyper',
  'fwd-samu': 'Samu Aghehowa',
  'fwd-dante-b': 'Lukáš Provod',
  'fwd-marm-l': 'Jonathan Rowe (footballer)',
  'fwd-kolo-n': 'Evann Guessand',
  'fwd-schick-s': 'Vangelis Pavlidis',
  'fwd-santos': 'Andrey Santos (footballer)',
  'fwd-gabi-m': 'Gabriel Sara',
  'fwd-fabiano': 'Luís Fabiano',
  'fwd-navas-j': 'Jesús Navas',
  'fwd-kolo-2': 'Federico Chiesa',
  'fwd-lucho': 'Rodrigo Bentancur',
  'fwd-kov': 'Douglas Luiz',
  'fwd-suarez-l': 'Marcos Llorente',
  'fwd-koke': 'Koke (footballer, born 1992)',
  'fwd-barrios': 'Pablo Barrios (footballer)',
  'fwd-acu': 'Marcos Acuña',
  'fwd-montiel': 'Gonzalo Montiel',
  'fwd-paredes': 'Leandro Paredes',
  'fwd-lo-celso': 'Giovani Lo Celso',
  'fwd-quintero': 'Juan Fernando Quintero',
  'fwd-enzo-p': 'Enzo Pérez',
  'fwd-yurialberto': 'Yuri Alberto',
  'fwd-memphis': 'Memphis Depay',
  'fwd-garro': 'Rodrigo Garro',
  'fwd-igorjesus': 'Igor Jesus (footballer, born 2001)',
  'fwd-savarino': 'Jefferson Savarino',
  'fwd-angelgomes': 'Angel Gomes',
  'fwd-bouaddi': 'Ayyoub Bouaddi',
  'fwd-yoro': 'Leny Yoro',
  'fwd-vanderson': 'Vanderson',
  'fwd-kleindienst': 'Tim Kleindienst',
  'fwd-undav': 'Deniz Undav',
  'fwd-gittens': 'Jamie Gittens',
  'fwd-nmecha': 'Felix Nmecha',
  'fwd-emre': 'Emre Can',
  'fwd-goretzka': 'Leon Goretzka',
  'fwd-lainer': 'Konrad Laimer',
  'fwd-rapha': 'Raphaël Guerreiro',
  'fwd-budimir': 'Ante Budimir',
  'fwd-ayozep': 'Ayoze Pérez',
  'fwd-pellegrini': 'Lorenzo Pellegrini',
  'fwd-rashford': 'Marcus Rashford',
  'fwd-bebe-q': 'Ricardo Quaresma',
  'fwd-jese': 'Nani',
  'fwd-guti': 'Guti (footballer)',
  'fwd-costa-d': 'Diego Costa',
  'fwd-cole-a': 'Andy Cole',
  'fwd-rüştü': 'Rüştü Reçber',
  'fwd-hakan-s': 'Hakan Şükür',
  'fwd-yildiz-2': 'Arda Turan',
  'fwd-silvestre': 'Bacary Sagna',
  'fwd-le-boeuf': 'Frank Leboeuf',
  'fwd-lavezzi': 'Ezequiel Lavezzi',
  'fwd-higuain': 'Gonzalo Higuaín',
  'fwd-cav-b': 'Éver Banega',
  'fwd-cazorla': 'Santi Cazorla',
  'fwd-mata': 'Juan Mata',
  'fwd-rosicky': 'Tomáš Rosický',
  'fwd-ljungberg': 'Freddie Ljungberg',
  'fwd-gilberto': 'Gilberto Silva',
  'fwd-keown': 'Martin Keown',
  'fwd-riise': 'John Arne Riise',
  'fwd-kuyt': 'Dirk Kuyt',
  'fwd-hamann': 'Dietmar Hamann',
  'fwd-joe-cole': 'Joe Cole',
  'fwd-tresor': 'Marius Trésor',
  'fwd-tigana': 'Jean Tigana',
  'fwd-giresse': 'Alain Giresse',
  'fwd-djorkaeff': 'Youri Djorkaeff',
  'fwd-wiltord': 'Sylvain Wiltord',
  'fwd-anelka': 'Nicolas Anelka',
  'fwd-giroud': 'Olivier Giroud',
  'fwd-puyol-b': 'Joan Capdevila',
  'fwd-senna': 'Marcos Senna',
  'fwd-mendieta': 'Gaizka Mendieta',
  'fwd-valeron': 'Juan Carlos Valerón',
  'fwd-kanoute': 'Frédéric Kanouté',
  'fwd-hoddle': 'Glenn Hoddle',
  'fwd-gazza': 'Paul Gascoigne',
  'fwd-waddle': 'Chris Waddle',
  'fwd-barnes': 'John Barnes (footballer)',
  'fwd-keegan': 'Kevin Keegan',
  'fwd-stoe': 'Preben Elkjær',
  'fwd-simonsen': 'Allan Simonsen',
  'fwd-breitner': 'Paul Breitner',
  'fwd-netzer': 'Günter Netzer',
  'fwd-overath': 'Wolfgang Overath',
  'fwd-mazzola': 'Sandro Mazzola',
  'fwd-briegel': 'Hans-Peter Briegel',
  'fwd-vinci-l': 'Gianluca Vialli',
  'fwd-mancini-r': 'Roberto Mancini',
  'fwd-signori': 'Giuseppe Signori',
  'fwd-tardelli': 'Marco Tardelli',
  'fwd-conti': 'Bruno Conti',
  'fwd-boniek': 'Zbigniew Boniek',
  'fwd-makan': 'Mario Mandžukić',
  'fwd-dzeko': 'Edin Džeko',
  'fwd-gomez-m': 'Mario Gómez',
  'fwd-elber': 'Giovane Élber',
  'fwd-makaay': 'Roy Makaay',
  'fwd-pizarro': 'Claudio Pizarro',
  'fwd-berbatov': 'Dimitar Berbatov',
  'fwd-yorke': 'Dwight Yorke',
  'fwd-sheringham': 'Teddy Sheringham',
  'fwd-solskjaer': 'Ole Gunnar Solskjær',
  'fwd-kanu': 'Nwankwo Kanu',
  'fwd-fowler': 'Robbie Fowler',
  'fwd-vardy': 'Jamie Vardy',
  'fwd-mahrez': 'Riyad Mahrez',
  'fwd-hasselbaink': 'Jimmy Floyd Hasselbaink',
  'fwd-morientes': 'Fernando Morientes',
  'fwd-higuita': 'René Higuita',
  'fwd-chilavert': 'José Luis Chilavert',
  'fwd-rogerio': 'Rogério Ceni',
  'fwd-francescoli': 'Enzo Francescoli',
  'fwd-ortega': 'Ariel Ortega',
  'fwd-palermo': 'Martín Palermo',
  'fwd-leandrinho': 'Leônidas (footballer)',
  'fwd-kubala': 'László Kubala',
  'fwd-sindelar': 'Matthias Sindelar',
  'fwd-milla': 'Roger Milla',
  'fwd-skriniar': 'Milan Škriniar',
  'fwd-laporte': 'Aymeric Laporte',
  'fwd-nachoo': 'Nacho (footballer, born 1990)',
  'fwd-frendrup': 'Morten Frendrup',
  'fwd-zambo': 'Denis Zakaria',
  'fwd-palhinha': 'João Palhinha',
  'fwd-ugarte': 'Manuel Ugarte',
  'fwd-asensio': 'Marco Asensio',
  'fwd-felipe': 'João Félix',
  'fwd-sterling': 'Raheem Sterling',
  'fwd-sancho': 'Jadon Sancho',
  'fwd-leao-n': 'Nuno Tavares',
  'fwd-icardi': 'Mauro Icardi',
  'fwd-davinson': 'Davinson Sánchez',
  'fwd-tillman': 'Malik Tillman',
  'fwd-simons-l': 'Dávid Hancko',
  'fwd-trincao': 'Francisco Trincão',
  'fwd-actur': 'Kerem Aktürkoğlu'
};

const HEADERS = { 'User-Agent': 'PitchBidApp/1.0 (educational football auction game)' };

async function fetchBatch(titles, attempt = 1) {
  const url = `https://en.wikipedia.org/w/api.php?action=query&format=json&prop=pageimages|description&piprop=thumbnail&pithumbsize=280&redirects=1&titles=${encodeURIComponent(titles.join('|'))}`;
  const res = await fetch(url, { headers: HEADERS });
  if (res.status === 429 && attempt < 5) {
    const wait = 3000 * attempt;
    console.log(`429 rate-limit on batch, backing off ${wait}ms...`);
    await new Promise((r) => setTimeout(r, wait));
    return fetchBatch(titles, attempt + 1);
  }
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function searchFallback(name, attempt = 1) {
  const q = `${name} footballer`;
  const url = `https://en.wikipedia.org/w/api.php?action=query&format=json&generator=search&gsrsearch=${encodeURIComponent(q)}&gsrlimit=2&prop=pageimages|description&piprop=thumbnail&pithumbsize=280`;
  const res = await fetch(url, { headers: HEADERS });
  if (res.status === 429 && attempt < 4) {
    await new Promise((r) => setTimeout(r, 2800 * attempt));
    return searchFallback(name, attempt + 1);
  }
  if (!res.ok) return null;
  const data = await res.json();
  const pages = Object.values(data?.query?.pages || {}).sort((a, b) => (a.index || 9) - (b.index || 9));
  return pages.find((p) => p?.thumbnail?.source && /(football|soccer|goalkeeper|midfielder|defender|striker|forward|winger|manager|player)/i.test(p.description || '')) || pages.find((p) => p?.thumbnail?.source) || null;
}

function extFrom(ct, url) {
  const c = (ct || '').toLowerCase();
  if (c.includes('png')) return 'png';
  if (c.includes('webp')) return 'webp';
  const clean = url.split('?')[0].toLowerCase();
  if (clean.endsWith('.png')) return 'png';
  if (clean.endsWith('.webp')) return 'webp';
  return 'jpg';
}

async function downloadOne(id, url, attempt = 1) {
  const target = attempt === 1 ? url : url.split('?')[0];
  try {
    const res = await fetch(target, { headers: HEADERS });
    if (res.status === 429 && attempt < 4) {
      await new Promise((r) => setTimeout(r, 1500 * attempt));
      return downloadOne(id, url, attempt + 1);
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 1000) throw new Error('Too small');
    const ext = extFrom(res.headers.get('content-type'), target);
    fs.writeFileSync(path.join(outDir, `${id}.${ext}`), buf);
    return `/players/${id}.${ext}`;
  } catch {
    if (attempt < 3) {
      await new Promise((r) => setTimeout(r, 900 * attempt));
      return downloadOne(id, url, attempt + 1);
    }
    return null;
  }
}

async function main() {
  const todo = PLAYERS.filter((pl) => {
    const existing = localMap[pl.id];
    if (existing && existing.startsWith('/players/')) {
      const f = path.resolve(__dirname, '../public', existing.slice(1));
      if (fs.existsSync(f)) return false;
    }
    return true;
  });

  console.log(`TOTAL PLAYERS: ${PLAYERS.length} | ALREADY CACHED: ${PLAYERS.length - todo.length} | TO FETCH: ${todo.length}`);

  const foundRemote = {};
  const missing = [];
  const batchSize = 40;

  for (let i = 0; i < todo.length; i += batchSize) {
    const slice = todo.slice(i, i + batchSize);
    const titleFor = new Map();
    const titles = slice.map((pl) => {
      const t = TITLE_OVERRIDES[pl.id] || pl.wikiTitle || pl.name;
      titleFor.set(pl.id, t);
      return t;
    });

    try {
      const data = await fetchBatch(titles);
      const norm = new Map((data?.query?.normalized || []).map((n) => [n.from, n.to]));
      const redir = new Map((data?.query?.redirects || []).map((r) => [r.from, r.to]));
      const pages = new Map(Object.values(data?.query?.pages || {}).map((pg) => [pg.title, pg]));

      for (const pl of slice) {
        let t = titleFor.get(pl.id);
        for (let k = 0; k < 3; k++) {
          if (norm.has(t)) t = norm.get(t);
          if (redir.has(t)) t = redir.get(t);
        }
        const pg = pages.get(t);
        if (pg?.thumbnail?.source) {
          foundRemote[pl.id] = pg.thumbnail.source;
        } else {
          missing.push(pl);
        }
      }
      console.log(`Batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(todo.length / batchSize)} ok -> ${Object.keys(foundRemote).length} URLs`);
    } catch (err) {
      console.warn('Batch error:', err.message);
      missing.push(...slice);
    }
    await new Promise((r) => setTimeout(r, 1400));
  }

  console.log(`Batch found ${Object.keys(foundRemote).length}, running fallback search for ${missing.length}...`);
  for (const pl of missing) {
    const pg = await searchFallback(pl.name);
    if (pg?.thumbnail?.source) {
      foundRemote[pl.id] = pg.thumbnail.source;
    } else {
      console.log(`NO PHOTO: ${pl.id} (${pl.name})`);
    }
    await new Promise((r) => setTimeout(r, 650));
  }

  const entries = Object.entries(foundRemote);
  let dlDone = 0;
  let dlOk = 0;
  const conc = 3;
  for (let i = 0; i < entries.length; i += conc) {
    const batch = entries.slice(i, i + conc);
    const res = await Promise.all(
      batch.map(async ([id, url]) => {
        const local = await downloadOne(id, url);
        remoteMap[id] = url;
        return [id, local, url];
      })
    );
    for (const [id, local, url] of res) {
      dlDone++;
      if (local) {
        localMap[id] = local;
        dlOk++;
      } else {
        localMap[id] = url;
      }
    }
    if (dlDone % 30 === 0 || dlDone === entries.length) {
      fs.writeFileSync(mapPath, JSON.stringify(localMap, null, 2));
      console.log(`Downloaded ${dlDone}/${entries.length} (${dlOk} saved locally)`);
    }
    await new Promise((r) => setTimeout(r, 500));
  }

  fs.writeFileSync(mapPath, JSON.stringify(localMap, null, 2));
  fs.writeFileSync(remoteBackupPath, JSON.stringify(remoteMap, null, 2));
  const totalWithPhoto = PLAYERS.filter((p) => Boolean(localMap[p.id])).length;
  console.log(`FINISHED! Players with photo: ${totalWithPhoto}/${PLAYERS.length}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
