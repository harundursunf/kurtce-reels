// Sessiz render (token tasarruflu): Remotion'ın ilerleme çıktısı out/log/render-<Komp>.log dosyasına gider, ekrana yalnızca özet düşer.
// Bittiğinde ses ölçümü özet modda çalışır (yalnızca SESSİZ / KISIK / TAŞMA saniyeleri ve genel satır).
// Kullanım: node araclar/render.mjs <Kompozisyon> <ciktilar/video.mp4> [ek remotion bayrakları, ör. --frames=0-89]
// Uzun sürer (~20 dk / 70 sn video): Claude bunu arka planda çalıştırır. Aynı anda tek render (7,4 GB RAM).
import { spawn, spawnSync } from 'node:child_process';
import { createWriteStream, mkdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const kok = join(dirname(fileURLToPath(import.meta.url)), '..');
const [komp, cikti, ...ek] = process.argv.slice(2);
if (!komp || !cikti) { console.error('Kullanım: node araclar/render.mjs <Kompozisyon> <ciktilar/video.mp4> [ek bayraklar]'); process.exit(1); }

mkdirSync(join(kok, 'out', 'log'), { recursive: true });
const log = join(kok, 'out', 'log', `render-${komp}.log`);
const akis = createWriteStream(log);
const bas = Date.now();
const komut = ['npx remotion render src/index.jsx', komp, `"${cikti}"`, '--codec=h264 --crf=16 --audio-codec=aac --concurrency=2', ...ek].join(' ');
const p = spawn(komut, { cwd: kok, shell: true });
p.stdout.pipe(akis, { end: false });
p.stderr.pipe(akis, { end: false });
p.on('close', (kod) => {
  akis.end(() => {
    const dk = ((Date.now() - bas) / 60000).toFixed(1);
    if (kod) {
      console.error(`RENDER HATASI (kod ${kod}, ${dk} dk). Log: ${log}\n--- son 25 satır ---`);
      console.error(readFileSync(log, 'utf8').trim().split('\n').slice(-25).join('\n'));
      process.exit(1);
    }
    console.log(`Render bitti: ${cikti} (${dk} dk). Log: ${log}`);
    const r = spawnSync('python', ['-I', join(kok, 'araclar', 'ses-olc.py'), join(kok, cikti), '--ozet'], { encoding: 'utf8' });
    console.log((r.stdout + r.stderr).trim());
  });
});
