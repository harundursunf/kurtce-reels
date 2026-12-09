// "Ez ji te natirsim" tek parça film (dikey, YouTube): 4 bölümün yayın videoları ffmpeg ile kesilip birleştirilir, render gerekmez.
// Kullanıcı (2026-12-09): bölüm araları olmadan, film tadında. Kesilen ara parçalar: 2–4. bölümlerin açılış kesiti, "… berê", tekrarlanan
// "Hebû tune bû…" ve başlık kartı; 1–3. bölümlerin "Dê bidome…" kapanışı. Ninenin bölüm başı efsane sözleri (n2/n3) kalır.
// 2. bölüm tam sürüm (natirsim-02-tam-yayin.mp4). Her parçada 0,25 sn görüntü/ses geçişi.
// Kullanım: node araclar/ns-film.mjs [--cikti ciktilar/natirsim-film-dikey.mp4] [--yazdir] (yalnız kesim saatlerini yazar)
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { zamanCizelgesi } from '../src/zaman.js';

const kok = join(dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const ci = argv.indexOf('--cikti');
const cikti = ci >= 0 ? argv[ci + 1] : 'ciktilar/natirsim-film-dikey.mp4';
const zaman = async (sen, veri, ad = 'SENARYO', ek = null) => {
  const m = await import(pathToFileURL(join(kok, 'src', 'senaryo', `${sen}.js`)).href);
  const v = JSON.parse(readFileSync(join(kok, 'src', 'veri', `${veri}-ses.json`), 'utf8'));
  return zamanCizelgesi(m[ad], ek ? { ...v.klipler, ...ek } : v.klipler);
};
const B = [];
{ const Z = await zaman('natirsim-01', 'natirsim-01'); B.push({ ad: 'Beşa 1 · Aş', dosya: 'ciktilar/natirsim-01-yayin.mp4', parcalar: [[0, Z.V.kapanis.bas]] }); }
for (const [n, dosya] of [[2, 'ciktilar/natirsim-02-tam-yayin.mp4'], [3, 'ciktilar/natirsim-03-yayin.mp4'], [4, 'ciktilar/natirsim-04-yayin.mp4']]) {
  const Z = await zaman(`natirsim-0${n}`, `natirsim-0${n}`); const V = Z.V;
  const son = n === 4 ? Z.toplam : V.kapanis.bas;
  B.push({ ad: ['', '', 'Beşa 2 · Kevirê Reş', 'Beşa 3 · Şêro', 'Beşa 4 · Beşa dawî'][n], dosya, parcalar: [[V.n2.bas, V.baslik.bas], [V.baslik.bit, son]] });
}
let t = 0; const P = [];
for (const b of B) {
  b.filmBas = t;
  for (const [a, z] of b.parcalar) { P.push({ dosya: b.dosya, a, z }); t += z - a; }
}
const dk = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
console.log(B.map((b) => `${dk(b.filmBas)}  ${b.ad}`).join('\n') + `\ntoplam ${dk(t)} (${t.toFixed(1)} sn), ${P.length} parça`);
if (argv.includes('--yazdir')) process.exit(0);
for (const p of P) if (!existsSync(join(kok, p.dosya))) throw new Error(`yok: ${p.dosya}`);
const G = 0.25, girdiler = [], f = [];
P.forEach((p, i) => {
  girdiler.push('-ss', p.a.toFixed(3), '-to', p.z.toFixed(3), '-i', p.dosya);
  const L = p.z - p.a;
  f.push(`[${i}:v]setpts=PTS-STARTPTS,fps=30,format=yuv420p,setsar=1,fade=t=in:st=0:d=${G},fade=t=out:st=${(L - G).toFixed(3)}:d=${G}[v${i}]`);
  f.push(`[${i}:a]asetpts=PTS-STARTPTS,aresample=48000,afade=t=in:st=0:d=${G},afade=t=out:st=${(L - G).toFixed(3)}:d=${G}[a${i}]`);
});
f.push(`${P.map((_, i) => `[v${i}][a${i}]`).join('')}concat=n=${P.length}:v=1:a=1[v][a]`);
const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...girdiler, '-filter_complex', f.join(';'), '-map', '[v]', '-map', '[a]',
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', cikti],
{ cwd: kok, stdio: 'inherit' });
if (r.status !== 0) throw new Error('ffmpeg hata');
console.log(`hazır: ${cikti}`);
