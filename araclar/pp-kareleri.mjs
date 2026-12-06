// Profil fotoğrafı önerilerini PNG çıkarır: node araclar/pp-kareleri.mjs [Kompozisyon ...] [--paketleme-yok]
// Ayrı giriş (src/profil/index.jsx) ve ayrı paket (out/bundle-profil): başka sohbette süren render ya da out/bundle bozulmaz.
// public/ kopyalanmaz (boş klasör verilir), paket küçük kalır. Çıktı: ciktilar/profil/<Kompozisyon>.png
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openBrowser, renderStill, selectComposition } from '@remotion/renderer';

const kok = join(dirname(fileURLToPath(import.meta.url)), '..');
const arg = process.argv.slice(2);
const j = arg.indexOf('--paketleme-yok');
const paketYok = j >= 0 && arg.splice(j, 1);
const idler = arg.length ? arg : ['PP-1', 'PP-2', 'PP-3', 'PP-4', 'PP-5', 'PP-6', 'PP-Hepsi'];

const paket = join(kok, 'out', 'bundle-profil');
if (!paketYok || !existsSync(paket)) {
  mkdirSync(join(kok, 'out', 'bos-public'), { recursive: true });
  const r = spawnSync('npx remotion bundle src/profil/index.jsx --out-dir out/bundle-profil --public-dir out/bos-public', { cwd: kok, shell: true, encoding: 'utf8' });
  if (r.status) { console.error(`${r.stdout}\n${r.stderr}`.trim().split('\n').slice(-30).join('\n')); process.exit(1); }
}
const klasor = join(kok, 'ciktilar', 'profil');
mkdirSync(klasor, { recursive: true });
const tarayici = await openBrowser('chrome');
try {
  for (const id of idler) {
    const composition = await selectComposition({ serveUrl: paket, id, puppeteerInstance: tarayici, logLevel: 'error' });
    const output = join(klasor, `${id}.png`);
    await renderStill({ composition, serveUrl: paket, output, frame: 0, puppeteerInstance: tarayici, logLevel: 'error', overwrite: true });
    console.log(output);
  }
} finally {
  await tarayici.close({ silent: true }).catch(() => {});
}
