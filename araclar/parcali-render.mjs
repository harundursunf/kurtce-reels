// Parça parça render (bilgisayar ısınmasın diye): video sessiz parçalar halinde, aralarda mola; ses ayrıca; sonunda birleştirme + ses ölçümü.
// Kullanım: node araclar/parcali-render.mjs <Kompozisyon> <ciktilar/video.mp4> [--parca 600] [--mola 240] [--es 1]
// Biten parçalar out/parca/<Komp>/pNN.mp4 olarak saklanır; yeniden çalıştırınca var olanlar atlanır (kaldığı yerden devam).
// Gereken: ffmpeg (PATH'te). Aynı anda tek render (7,4 GB RAM).
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync, readFileSync, appendFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const kok = join(dirname(fileURLToPath(import.meta.url)), '..');
const arg = process.argv.slice(2);
const deger = (ad, v) => { const i = arg.indexOf(ad); return i < 0 ? v : arg.splice(i, 2)[1]; };
const PARCA = Number(deger('--parca', 600)), MOLA = Number(deger('--mola', 240)), ES = Number(deger('--es', 1));
const [komp, cikti] = arg;
if (!komp || !cikti) { console.error('Kullanım: node araclar/parcali-render.mjs <Kompozisyon> <ciktilar/video.mp4> [--parca 600] [--mola 240] [--es 1]'); process.exit(1); }
const klasor = join(kok, 'out', 'parca', komp); mkdirSync(klasor, { recursive: true });
const log = join(kok, 'out', 'log', `parcali-${komp}.log`); mkdirSync(dirname(log), { recursive: true });
const yaz = (s) => { const satir = `[${new Date().toLocaleTimeString('tr-TR')}] ${s}`; console.log(satir); appendFileSync(log, `${satir}\n`); };
const calistir = (komut) => { const r = spawnSync(komut, { cwd: kok, shell: true, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }); if (r.status) { yaz(`HATA: ${komut}\n${(r.stdout + r.stderr).trim().split('\n').slice(-20).join('\n')}`); process.exit(1); } return `${r.stdout}\n${r.stderr}`; };
const bekle = (sn) => spawnSync(process.platform === 'win32' ? `powershell -NoProfile -Command "Start-Sleep -Seconds ${sn}"` : `sleep ${sn}`, { shell: true });

// 1) paket ve kare sayısı
const paket = join(kok, 'out', `bundle-${komp}`);
yaz('paketleniyor');
calistir(`npx remotion bundle src/index.jsx --out-dir "${paket}"`);
const bilgi = calistir(`npx remotion compositions "${paket}"`);
const satir = bilgi.split('\n').find((l) => l.trim().startsWith(komp + ' ') || l.includes(` ${komp} `) || l.trim().split(/\s+/)[0] === komp);
const kareler = Number(((satir || '').match(/\d+x\d+\s+(\d+)/) || [])[1] || 0);
if (!kareler) { yaz(`kare sayısı okunamadı: ${satir}`); process.exit(1); }
const n = Math.ceil(kareler / PARCA);
yaz(`${komp}: ${kareler} kare, ${n} parça × ${PARCA}, mola ${MOLA} sn, eşzamanlı ${ES}`);

// 2) sessiz video parçaları
const listeler = [];
for (let i = 0; i < n; i++) {
  const a = i * PARCA, b = Math.min(kareler, (i + 1) * PARCA) - 1;
  const dosya = join(klasor, `p${String(i).padStart(2, '0')}.mp4`);
  listeler.push(dosya);
  if (existsSync(dosya)) { yaz(`parça ${i + 1}/${n} hazır, atlanıyor`); continue; }
  const t0 = Date.now();
  yaz(`parça ${i + 1}/${n}: kare ${a}-${b}`);
  calistir(`npx remotion render "${paket}" ${komp} "${dosya}.tmp.mp4" --frames=${a}-${b} --muted --codec=h264 --crf=16 --concurrency=${ES} --log=error`);
  calistir(`powershell -NoProfile -Command "Move-Item -Force '${dosya}.tmp.mp4' '${dosya}'"`);
  yaz(`parça ${i + 1}/${n} bitti (${((Date.now() - t0) / 60000).toFixed(1)} dk)`);
  if (i < n - 1 && MOLA > 0) { yaz(`mola ${MOLA} sn`); bekle(MOLA); }
}

// 3) ses (kare çizmeden), 4) birleştir
const ses = join(klasor, 'ses.wav');
if (!existsSync(ses)) { yaz('ses çıkarılıyor'); calistir(`npx remotion render "${paket}" ${komp} "${ses}" --codec=wav --log=error`); }
const liste = join(klasor, 'liste.txt');
writeFileSync(liste, listeler.map((d) => `file '${d.replace(/\\/g, '/')}'`).join('\n'));
yaz('birleştiriliyor');
calistir(`ffmpeg -y -loglevel error -f concat -safe 0 -i "${liste}" -i "${ses}" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -shortest "${join(kok, cikti)}"`);
yaz(`bitti: ${cikti}`);
const olc = spawnSync('python', ['-I', join(kok, 'araclar', 'ses-olc.py'), join(kok, cikti), '--ozet'], { encoding: 'utf8' });
yaz((olc.stdout + olc.stderr).trim());
