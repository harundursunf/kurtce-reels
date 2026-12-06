// Stil deneme karelerini PNG olarak çıkarır: node araclar/stil-kareleri.mjs [Kompozisyon ...] [--kare 40] [--paketleme-yok]
// Varsayılan: altı stil + temas sayfası (Stiller-Hepsi). Çıktı: ciktilar/stiller/<Kompozisyon>.png
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openBrowser, renderStill, selectComposition } from '@remotion/renderer';

const kok = join(dirname(fileURLToPath(import.meta.url)), '..');
const arg = process.argv.slice(2);
const i = arg.indexOf('--kare');
const kare = i >= 0 ? Number(arg.splice(i, 2)[1]) : 40;
const k = arg.indexOf('--klasor');
const altKlasor = k >= 0 ? arg.splice(k, 2)[1] : 'stiller';
const j = arg.indexOf('--paketleme-yok');
const paketYok = j >= 0 && arg.splice(j, 1);
const idler = arg.length ? arg : ['S1-Siluet', 'S2-Noir', 'S3-Animasyon', 'S4-Kagit', 'S5-Dosya', 'S6-Vhs', 'Stiller-Hepsi'];

const paket = join(kok, 'out', 'bundle');
if (!paketYok || !existsSync(paket)) {
  const r = spawnSync('npx remotion bundle src/index.jsx --out-dir out/bundle', { cwd: kok, shell: true, encoding: 'utf8' });
  if (r.status) { console.error(`${r.stdout}\n${r.stderr}`.trim().split('\n').slice(-30).join('\n')); process.exit(1); }
}
const klasor = join(kok, 'ciktilar', altKlasor);
mkdirSync(klasor, { recursive: true });
const tarayici = await openBrowser('chrome');
try {
  for (const id of idler) {
    const composition = await selectComposition({ serveUrl: paket, id, puppeteerInstance: tarayici, logLevel: 'error' });
    const output = join(klasor, `${id}.png`);
    await renderStill({ composition, serveUrl: paket, output, frame: kare, puppeteerInstance: tarayici, logLevel: 'error', overwrite: true });
    console.log(output);
  }
} finally {
  await tarayici.close({ silent: true }).catch(() => {});
}
