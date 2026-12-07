// Dengê Dayikê tek parça YouTube filmi (1920×1080) · bu bilgisayarda, 3B yeniden çizilmeden (bulut kotası harcamaz).
// 1) Remotion: saydam yan katmanlar (DD-Film-Yan, n=1..3) ve 10 sn son kart (DD-Film-Son).
// 2) ffmpeg: her yayın videosu kesilir (1. bölüm baştan, 2–3 başlık kartından; hepsi kapanış kartından önce biter), ortaya 608×1080,
//    arkaya aynı görüntünün bulanık/karartılmış hâli, üstüne yan katman; sonda son kart + 3. bölümün kapanış sesi ("Hebû… tune bû.").
// Kullanım: node araclar/dd-film.mjs   → ciktilar/dengedayike-film-youtube.mp4 (bölüm başları ekrana yazılır).
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const kok = join(dirname(fileURLToPath(import.meta.url)), '..');
const calistir = (komut, args) => {
  const r = spawnSync(komut, args, { cwd: kok, encoding: 'utf8', shell: komut === 'npx', maxBuffer: 1 << 26 });
  if (r.status) { console.error(`${r.stdout}\n${r.stderr}`.trim().split('\n').slice(-25).join('\n')); process.exit(1); }
  return r;
};
const { zamanCizelgesi } = await import(pathToFileURL(join(kok, 'src', 'zaman.js')).href);
const kesimler = [];
for (const n of [1, 2, 3]) {
  const { SENARYO } = await import(pathToFileURL(join(kok, 'src', 'senaryo', `dengedayike-0${n}.js`)).href);
  const klipler = JSON.parse(readFileSync(join(kok, 'src', 'veri', `dengedayike-0${n}-ses.json`), 'utf8')).klipler;
  const { V } = zamanCizelgesi(SENARYO, klipler);
  const video = join(kok, 'ciktilar', `dengedayike-0${n}-yayin.mp4`);
  if (!existsSync(video)) throw new Error(`yok: ${video}`);
  kesimler.push({ n, video, a: n === 1 ? 0 : V.baslik.bas, b: V.kapanis.bas });
}
const SON = 10;
mkdirSync(join(kok, 'out', 'film'), { recursive: true });

// 1) Remotion parçaları
// Remotion parçaları varsa yeniden çizilmez (--remotion ile zorla).
const remotion = process.argv.includes('--remotion') || !existsSync(join(kok, 'out', 'film', 'dd-son.mp4'));
if (remotion) console.log('yan katmanlar ve son kart (Remotion)…');
if (remotion) for (const { n } of kesimler) {
  writeFileSync(join(kok, 'out', 'film', `dd-yan-${n}.json`), JSON.stringify({ n })); // kabuk tırnakları yutmasın diye dosyadan
  calistir('npx', ['remotion', 'still', 'src/index.jsx', 'DD-Film-Yan', `out/film/dd-yan-${n}.png`, `--props=out/film/dd-yan-${n}.json`, '--image-format=png', '--log=error']);
}
if (remotion) calistir('npx', ['remotion', 'render', 'src/index.jsx', 'DD-Film-Son', 'out/film/dd-son.mp4', '--muted', '--log=error', '--concurrency=2']);

// 2) ffmpeg
const g = [], s = (x) => x.toFixed(3);
const girdiler = [];
kesimler.forEach((k) => girdiler.push('-i', k.video));
kesimler.forEach((k) => girdiler.push('-i', join(kok, 'out', 'film', `dd-yan-${k.n}.png`)));
girdiler.push('-i', join(kok, 'out', 'film', 'dd-son.mp4'));
girdiler.push('-i', join(kok, 'public', 'efekt', 'ruzgar.wav'));
const SON_V = kesimler.length * 2;
g.push(`[2:a]asplit=2[a3k][a3s]`);
kesimler.forEach((k, i) => {
  const L = k.b - k.a, sesK = i === 2 ? '[a3k]' : `[${i}:a]`;
  const giris = i === 0 ? '' : ',fade=t=in:st=0:d=0.25';
  g.push(`[${i}:v]trim=start=${s(k.a)}:end=${s(k.b)},setpts=PTS-STARTPTS,fps=30,split=2[on${i}][ar${i}]`);
  g.push(`[ar${i}]scale=480:270:force_original_aspect_ratio=increase,crop=480:270,boxblur=10:2,scale=1920:1080,eq=brightness=-0.2:saturation=0.85[bl${i}]`);
  g.push(`[on${i}]scale=608:1080[ke${i}]`);
  g.push(`[bl${i}][ke${i}]overlay=656:0[c${i}]`);
  g.push(`[c${i}][${kesimler.length + i}:v]overlay=0:0,format=yuv420p,setsar=1${giris},fade=t=out:st=${s(L - 0.3)}:d=0.3[v${i}]`);
  g.push(`${sesK}atrim=start=${s(k.a)}:end=${s(k.b)},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,afade=t=in:d=0.08,afade=t=out:st=${s(L - 0.3)}:d=0.3[a${i}]`);
});
const kapBas = kesimler[2].b;
g.push(`[${SON_V}:v]fps=30,format=yuv420p,setsar=1,trim=duration=${SON}[vs]`);
g.push(`[a3s]atrim=start=${s(kapBas)},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,apad=whole_dur=${SON},afade=t=in:d=0.3,afade=t=out:st=${SON - 1.5}:d=1.5[ask]`);
// son kartın altında rüzgâr (ses bitince sessiz kalmasın)
g.push(`[${SON_V + 1}:a]atrim=duration=${SON},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,volume=0.32,afade=t=in:d=0.8,afade=t=out:st=${SON - 2}:d=2[ru]`);
g.push(`[ask][ru]amix=inputs=2:duration=first:normalize=0[as]`);
g.push(`${kesimler.map((_, i) => `[v${i}][a${i}]`).join('')}[vs][as]concat=n=${kesimler.length + 1}:v=1:a=1[v][a]`);
const cikti = join(kok, 'ciktilar', 'dengedayike-film-youtube.mp4');
console.log('ffmpeg ile birleştiriliyor…');
calistir('ffmpeg', ['-v', 'error', '-y', ...girdiler, '-filter_complex', g.join(';'), '-map', '[v]', '-map', '[a]',
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-r', '30', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', cikti]);
let t = 0;
const sa = (x) => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, '0')}`;
const adlar = ['Bang (Çağrı)', 'Du Deng (İki Ses)', 'Lorî (Ninni)'];
console.log(`hazır: ${cikti}\nBölüm başları:`);
kesimler.forEach((k, i) => { console.log(`${sa(t)} Beşa ${k.n} · ${adlar[i]}`); t += k.b - k.a; });
console.log(`${sa(t)} Dawî`);
