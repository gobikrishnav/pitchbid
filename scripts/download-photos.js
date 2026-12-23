import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const mapPath = path.resolve(__dirname, '../server/playerImages.json');
const outDir = path.resolve(__dirname, '../public/players');
fs.mkdirSync(outDir, { recursive: true });

const remoteMap = JSON.parse(fs.readFileSync(mapPath, 'utf8'));
// Fix Luis Suárez (Uruguayan footballer, born 1987)
remoteMap['fwd-suarez'] = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f7/Luis_Su%C3%A1rez_2026_%28cropped%29.jpg/500px-Luis_Su%C3%A1rez_2026_%28cropped%29.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail';

const HEADERS = {
  'User-Agent': 'PitchBidApp/1.0 (https://github.com/pitchbid; educational football auction game)'
};

function extFromTypeOrUrl(contentType, url) {
  const ct = (contentType || '').toLowerCase();
  if (ct.includes('png')) return 'png';
  if (ct.includes('webp')) return 'webp';
  if (ct.includes('jpeg') || ct.includes('jpg')) return 'jpg';
  const clean = url.split('?')[0].toLowerCase();
  if (clean.endsWith('.png')) return 'png';
  if (clean.endsWith('.webp')) return 'webp';
  return 'jpg';
}

async function downloadOne(id, url, attempt = 1) {
  // Strip query string if needed for cleaner caching, keep exact URL if first fails
  const existing = ['jpg', 'png', 'webp'].find((e) => fs.existsSync(path.join(outDir, `${id}.${e}`)));
  if (existing && id !== 'fwd-suarez') {
    return `/players/${id}.${existing}`;
  }
  const targetUrl = attempt === 1 ? url : url.split('?')[0];
  try {
    const res = await fetch(targetUrl, { headers: HEADERS });
    if (res.status === 429 && attempt < 4) {
      await new Promise((r) => setTimeout(r, 1500 * attempt));
      return downloadOne(id, url, attempt + 1);
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const ct = res.headers.get('content-type') || '';
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 1000) throw new Error(`Too small (${buf.length}b)`);
    const ext = extFromTypeOrUrl(ct, targetUrl);
    fs.writeFileSync(path.join(outDir, `${id}.${ext}`), buf);
    return `/players/${id}.${ext}`;
  } catch (err) {
    if (attempt < 3) {
      await new Promise((r) => setTimeout(r, 900 * attempt));
      return downloadOne(id, url, attempt + 1);
    }
    console.warn(`FAILED ${id}: ${err.message} — keeping remote URL`);
    return url;
  }
}

async function main() {
  const entries = Object.entries(remoteMap);
  const localMap = {};
  let done = 0;
  let localCount = 0;
  const concurrency = 4;

  for (let i = 0; i < entries.length; i += concurrency) {
    const batch = entries.slice(i, i + concurrency);
    const results = await Promise.all(
      batch.map(async ([id, url]) => {
        const out = await downloadOne(id, url);
        return [id, out];
      })
    );
    for (const [id, out] of results) {
      localMap[id] = out;
      if (out.startsWith('/players/')) localCount++;
      done++;
    }
    if (done % 40 === 0 || done === entries.length) {
      console.log(`Progress: ${done}/${entries.length} (${localCount} cached locally)`);
    }
    await new Promise((r) => setTimeout(r, 250));
  }

  fs.writeFileSync(mapPath, JSON.stringify(localMap, null, 2));
  const remoteBackup = path.resolve(__dirname, '../server/playerImages.remote.json');
  fs.writeFileSync(remoteBackup, JSON.stringify(remoteMap, null, 2));
  console.log(`DONE! Local cached: ${localCount}/${entries.length}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
