// Kontrol kareleri (token tasarruflu): her vuruştan bir kare + 6 kareyi tek görselde toplayan temas sayfaları.
// Kullanım: node araclar/kareler.mjs <Kompozisyon> [senaryo-id] [--kare 120,300] [--oran 0.75] [--sayfa 6] [--paketleme-yok]
//   senaryo-id verilirse kareler vuruşlardan seçilir (vuruşun %75'i: balon büyük ölçüde yazılmış olur); verilmezse eşit aralıklı 12 kare.
//   --kare: elle kare listesi. --paketleme-yok: out/bundle yeniden üretilmez (yalnızca kod değişmediyse).
// Çıktı: out/kontrol/<Komp>-<kare>.png (tam boy; kullanıcı bakar) ve out/kontrol/<Komp>-sayfa-<n>.png (Claude bakar; sayfa = 1 görsel).
// Tek tarayıcı açılır, bütün kareler onunla alınır (her kare için ayrı npx çalıştırmaktan çok daha hızlı).
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { openBrowser, renderStill, selectComposition } from '@remotion/renderer';
import { zamanCizelgesi, FPS } from '../src/zaman.js';

const kok = join(dirname(fileURLToPath(import.meta.url)), '..');
const arg = process.argv.slice(2);
const deger = (ad) => { const i = arg.indexOf(ad); return i < 0 ? undefined : arg.splice(i, 2)[1]; };
const bayrak = (ad) => { const i = arg.indexOf(ad); if (i >= 0) arg.splice(i, 1); return i >= 0; };
const paketYok = bayrak('--paketleme-yok');
const elle = deger('--kare');
const oran = Number(deger('--oran') ?? 0.75);
const sayfaBasi = Number(deger('--sayfa') ?? 6);
const [komp, senaryoId] = arg;
if (!komp) { console.error('Kullanım: node araclar/kareler.mjs <Kompozisyon> [senaryo-id] [--kare 120,300] [--oran 0.75] [--sayfa 6] [--paketleme-yok]'); process.exit(1); }

// 1) Paket (çıktısı yalnızca hata olursa basılır)
const paket = join(kok, 'out', 'bundle');
if (!paketYok || !existsSync(paket)) {
  const r = spawnSync('npx remotion bundle src/index.jsx --out-dir out/bundle', { cwd: kok, shell: true, encoding: 'utf8' });
  if (r.status) { console.error(`${r.stdout}\n${r.stderr}`.trim().split('\n').slice(-30).join('\n')); process.exit(1); }
}

// 2) Kompozisyon ve kare listesi
const tarayici = await openBrowser('chrome');
const kompozisyon = await selectComposition({ serveUrl: paket, id: komp, puppeteerInstance: tarayici, logLevel: 'error' });
const son = kompozisyon.durationInFrames - 1;
let kareler;
if (elle) {
  kareler = elle.split(',').map((x) => ({ kare: Math.min(son, Number(x)), ad: '' }));
} else if (senaryoId) {
  const { SENARYO } = await import(pathToFileURL(join(kok, 'src', 'senaryo', `${senaryoId}.js`)).href);
  const sesYolu = join(kok, 'src', 'veri', `${senaryoId}-ses.json`);
  const klipler = existsSync(sesYolu) ? JSON.parse(readFileSync(sesYolu, 'utf8')).klipler || {} : {};
  kareler = zamanCizelgesi(SENARYO, klipler).vuruslar.map((v) => ({ kare: Math.min(son, Math.round((v.bas + oran * (v.bit - v.bas)) * FPS)), ad: v.id }));
} else {
  kareler = Array.from({ length: 12 }, (_, i) => ({ kare: Math.round((son * (i + 0.5)) / 12), ad: '' }));
}

// 3) Kareler (eski kareler silinir; yanlışlıkla bayat kareye bakılmasın)
const klasor = join(kok, 'out', 'kontrol');
mkdirSync(klasor, { recursive: true });
for (const f of readdirSync(klasor)) if (f.startsWith(`${komp}-`)) rmSync(join(klasor, f));
try {
  for (const k of kareler) {
    await renderStill({ composition: kompozisyon, serveUrl: paket, output: join(klasor, `${komp}-${k.kare}.png`), frame: k.kare, puppeteerInstance: tarayici, logLevel: 'error', overwrite: true });
  }
} finally {
  await tarayici.close({ silent: true }).catch(() => {});
}

// 4) Temas sayfaları
const py = 'python'; // sistem python (numpy + Pillow var)
const r = spawnSync(py, [join(kok, 'araclar', 'kare-sayfa.py'), klasor, komp, String(sayfaBasi), ...kareler.map((k) => `${k.kare}:${k.ad}`)], { encoding: 'utf8' });
if (r.status) { console.error(r.stderr); process.exit(1); }
console.log(`${kareler.length} kare · ${kareler.map((k) => `${k.kare}${k.ad ? ` ${k.ad}` : ''}`).join(' · ')}`);
console.log(r.stdout.trim());
