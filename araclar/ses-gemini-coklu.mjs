// Çok sesli seslendirme: senaryodaki her vuruşun `kim` alanına göre SESLER[kim] sesiyle okur. Her karakter TEK istek (cümleleri
// <long pause> ile birleştirir, sessizliklerden böler; ses-gemini.mjs ile aynı bölme/inceleme mantığı). Çıktı aynı biçim:
// public/ses/<video>/<id>.wav + src/veri/<video>-ses.json. Kullanım: node araclar/ses-gemini-coklu.mjs <video> [--bol]
// Ücretsiz katman: dakikada 3 istek; karakterler arasında 25 sn beklenir. Mustafa Bey dizisi (2026-11-01) için yazıldı.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { zamanCizelgesi } from '../src/zaman.js';

process.on('uncaughtException', (e) => { console.error(`HATA: ${e.message}`); process.exit(1); });
const kok = join(dirname(fileURLToPath(import.meta.url)), '..');
const ayar = JSON.parse(readFileSync(join(kok, 'araclar', 'ses-ayar.json'), 'utf8'));
const API = 'https://generativelanguage.googleapis.com/v1beta';
const argv = process.argv.slice(2);
// --anahtar <dosya>: hangi anahtar dosyası (varsayılan .gemini-key). Kürtçe dizi: birden çok hesap anahtarı (.gemini-key, -3 …).
const ai = argv.indexOf('--anahtar');
const anahtarDosyasi = ai >= 0 ? argv.splice(ai, 2)[1] : '.gemini-key';
const anahtar = process.env.GEMINI_API_KEY || readFileSync(join(kok, anahtarDosyasi), 'utf8').trim();
const yenidenBol = argv.includes('--bol') || argv.includes('--kesim');
// --hazir: public/ses/<video>/_tamami-<kim>.wav elle konmuşsa (ör. ses-ornekleri'ndeki aynı metinli deneme) istek atmadan onu böl.
// Kürtçe dizi (2026-12-05): kota az olduğu için eklendi.
const hazir = argv.includes('--hazir');
// --kesim selim=4.2,10.7,21.5,25.2 : o karakterin ham kaydını bu saniyelerden böl (DP yerine; ses-dogrula.mjs ile doğrulanmış sınırlar).
// Elle bölünen cümlelerin sonu kırpılmaz (alçak söylenen son kelime, ör. mahcup "Olur mu?", sessizlik sanılıp kesilmesin).
const elleKesim = {};
{ const i = argv.indexOf('--kesim'); if (i >= 0) for (const p of argv[i + 1].split(';')) { const [kim, s] = p.split('='); elleKesim[kim] = s.split(',').map(Number); } }
const komut = argv.find((a, i) => !a.startsWith('--') && argv[i - 1] !== '--kesim');
if (!komut) throw new Error('Kullanım: node araclar/ses-gemini-coklu.mjs <video> [--bol]');
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));

const sesBul = (o) => {
  if (!o || typeof o !== 'object') return null;
  if (o.type === 'audio' && typeof o.data === 'string') return o.data;
  if (o.inlineData?.data) return o.inlineData.data;
  for (const v of Object.values(o)) { const s = sesBul(v); if (s) return s; }
  return null;
};
const pcmAl = (buf) => {
  let sr = 24000;
  if (buf.toString('ascii', 0, 4) === 'RIFF') {
    let i = 12;
    while (i + 8 <= buf.length) {
      const id = buf.toString('ascii', i, i + 4);
      const n = Math.min(buf.readUInt32LE(i + 4), buf.length - i - 8);
      if (id === 'fmt ') sr = buf.readUInt32LE(i + 12);
      if (id === 'data') return { pcm: buf.subarray(i + 8, i + 8 + n), sr };
      i += 8 + n + (n % 2);
    }
  }
  return { pcm: buf, sr };
};
async function sentezle(metin, stil, ses) {
  for (let deneme = 0; deneme < 6; deneme++) {
    const r = await fetch(`${API}/interactions`, {
      method: 'POST', headers: { 'x-goog-api-key': anahtar, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: ayar.model, input: [{ type: 'user_input', content: [{ type: 'text', text: metin, annotations: [{ type: 'speech_metadata', style: stil }] }] }], response_format: { type: 'audio' }, generation_config: { speech_config: [{ voice: ses }] } }),
    });
    const govde = await r.text();
    if (r.ok) { const d = sesBul(JSON.parse(govde)); if (!d) throw new Error('cevapta ses yok'); return pcmAl(Buffer.from(d, 'base64')); }
    if (r.status === 429 && /per ?day|PerDay|daily/i.test(govde)) throw new Error(`Günlük kota doldu. ${govde.slice(0, 200)}`);
    if (r.status === 429 || r.status >= 500) { const m = govde.match(/retry in (\d+)/i); const sn = m ? Number(m[1]) + 2 : 30; console.log(`  bekle ${sn} sn (${r.status})`); await bekle(sn * 1000); continue; }
    throw new Error(`${r.status}: ${govde.slice(0, 400)}`);
  }
  throw new Error('çok fazla deneme');
}
const ornekle = (pcm) => { const n = Math.floor(pcm.length / 2); const o = new Int16Array(n); for (let i = 0; i < n; i++) o[i] = pcm.readInt16LE(i * 2); return o; };
const sesliPencereler = (ornek, sr) => { const p = Math.round(sr * 0.01), s = []; for (let i = 0; i + p <= ornek.length; i += p) { let t = 0; for (let j = i; j < i + p; j++) t += ornek[j] * ornek[j]; s.push(Math.sqrt(t / p) / 32768 > 0.015); } return s; };
const yumusat = (sesli, enKisa) => { const s = sesli.slice(); for (let i = 0; i < s.length;) { if (!s[i]) { i++; continue; } let j = i; while (j < s.length && s[j]) j++; if (j - i < enKisa) s.fill(false, i, j); i = j; } return s; };
const bosluklariBul = (sesli, enAz) => { const ilk = sesli.indexOf(true), son = sesli.lastIndexOf(true), b = []; let k = null; for (let w = ilk; w <= son; w++) { if (!sesli[w]) { if (k === null) k = w; } else if (k !== null) { if (w - k >= enAz) b.push([k, w]); k = null; } } return b; };
function bol(ornek, sr, metinler) {
  const p = Math.round(sr * 0.01);
  const sesli = yumusat(sesliPencereler(ornek, sr), 12);
  const ilk = sesli.indexOf(true), son = sesli.lastIndexOf(true) + 1;
  const adaylar = bosluklariBul(sesli, 30);
  const N = metinler.length, G = adaylar.length;
  if (N === 1) return [ornek];
  if (G < N - 1) return null;
  const harf = metinler.map((m) => m.replace(/<[^>]+>/g, '').replace(/[^\p{L}\p{N}]/gu, '').length);
  const toplamHarf = harf.reduce((a, b) => a + b, 0);
  const ceza = (j) => 0.3 * Math.max(0, 1 - (adaylar[j][1] - adaylar[j][0]) / 100);
  const coz = (hiz) => {
    const m = (a, b, i) => { const e = harf[i] * hiz; return (((b - a) - e) / e) ** 2; };
    const dp = Array.from({ length: N - 1 }, () => new Array(G).fill(Infinity));
    const geri = Array.from({ length: N - 1 }, () => new Array(G).fill(-1));
    for (let j = 0; j < G; j++) dp[0][j] = m(ilk, adaylar[j][0], 0) + ceza(j);
    for (let i = 1; i < N - 1; i++) for (let j = i; j < G; j++) for (let q = i - 1; q < j; q++) { const c = dp[i - 1][q] + m(adaylar[q][1], adaylar[j][0], i) + ceza(j); if (c < dp[i][j]) { dp[i][j] = c; geri[i][j] = q; } }
    let enIyi = Infinity, j0 = -1;
    for (let j = N - 2; j < G; j++) { const c = dp[N - 2][j] + m(adaylar[j][1], son, N - 1); if (c < enIyi) { enIyi = c; j0 = j; } }
    const secilen = [];
    for (let i = N - 2, j = j0; i >= 0; j = geri[i][j], i--) secilen.unshift(adaylar[j]);
    return { maliyet: enIyi, secilen };
  };
  const enUzun = adaylar.map(([a, b]) => b - a).sort((a, b) => b - a).slice(0, N - 1).reduce((a, b) => a + b, 0);
  let sonuc = coz((son - ilk - enUzun) / toplamHarf);
  const bosluk = sonuc.secilen.reduce((a, [x, y]) => a + y - x, 0);
  sonuc = coz((son - ilk - bosluk) / toplamHarf);
  console.log(`  bölme: ${G} boşluktan ${N - 1} sınır, uyum hatası ${sonuc.maliyet.toFixed(2)}${sonuc.maliyet > 1 ? '  UYARI: kontrol edin' : ''}`);
  const kesimler = [0, ...sonuc.secilen.map(([a, b]) => Math.round((a + b) / 2) * p), ornek.length];
  return kesimler.slice(0, -1).map((a, i) => ornek.slice(a, kesimler[i + 1]));
}
function incele(ornek, sr, kuyrukKes = true) {
  const p = Math.round(sr * 0.01);
  const sesli = yumusat(sesliPencereler(ornek, sr), 4);
  const kosu = [];
  for (let i = 0; i < sesli.length;) { if (!sesli[i]) { i++; continue; } let j = i; while (j < sesli.length && sesli[j]) j++; kosu.push([i, j]); i = j; }
  if (!kosu.length) throw new Error('üretilen ses boş');
  while (kosu.length > 1 && kosu[0][1] - kosu[0][0] < 15 && kosu[1][0] - kosu[0][1] >= 30) kosu.shift();
  while (kosu.length > 1 && kosu.at(-1)[1] - kosu.at(-1)[0] < 15 && kosu.at(-1)[0] - kosu.at(-2)[1] >= 30) kosu.pop();
  const bas = Math.max(0, kosu[0][0] - 4), bit = kuyrukKes ? Math.min(sesli.length, kosu.at(-1)[1] + 12) : sesli.length;
  const duraklar = [];
  for (let i = 1; i < kosu.length; i++) { const [a, b] = [kosu[i - 1][1], kosu[i][0]]; if (b - a >= 8) duraklar.push([(a - bas) / 100, (b - bas) / 100]); }
  return { kesit: ornek.slice(bas * p, Math.min(ornek.length, bit * p)), duraklar };
}
function wavYaz(dosya, ornek, sr) {
  const veri = Buffer.alloc(ornek.length * 2);
  ornek.forEach((v, i) => veri.writeInt16LE(v, i * 2));
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + veri.length, 4); h.write('WAVE', 8); h.write('fmt ', 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(sr, 24);
  h.writeUInt32LE(sr * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(veri.length, 40);
  writeFileSync(dosya, Buffer.concat([h, veri]));
}

const mod = await import(pathToFileURL(join(kok, 'src', 'senaryo', `${komut}.js`)).href);
const S = mod.SENARYO, SESLER = mod.SESLER;
if (!SESLER) throw new Error('senaryoda SESLER yok');
const veriYolu = join(kok, 'src', 'veri', `${komut}-ses.json`);
const veri = existsSync(veriYolu) ? JSON.parse(readFileSync(veriYolu, 'utf8')) : {};
veri.klipler = veri.klipler || {}; veri.model = ayar.model; veri.ses = 'coklu'; veri.tamami = veri.tamami || {};
mkdirSync(join(kok, 'public', 'ses', komut), { recursive: true });
const sesli = S.vuruslar.filter((v) => v.ses);
const yaz = (v, kesit, sr, duraklar) => {
  wavYaz(join(kok, 'public', 'ses', komut, `${v.id}.wav`), kesit, sr);
  veri.klipler[v.id] = { dosya: `${v.id}.wav`, metin: v.ses.metin, soz: v.ses.soz || v.ses.metin, sure: +(kesit.length / sr).toFixed(3), duraklar, kim: v.kim };
  console.log(`  ${v.id} (${v.kim}): ${(kesit.length / sr).toFixed(2)} sn  "${v.ses.metin}"`);
};
let ilkIstek = true;
for (const kim of Object.keys(SESLER)) {
  const liste = sesli.filter((v) => (v.kim || 'anlatici') === kim);
  if (!liste.length) continue;
  const { ses, stil } = SESLER[kim];
  const tamYol = join(kok, 'public', 'ses', komut, `_tamami-${kim}.wav`);
  const guncel = liste.every((v) => veri.klipler[v.id] && veri.klipler[v.id].soz === (v.ses.soz || v.ses.metin) && veri.klipler[v.id].kim === kim);
  let ornek, sr;
  if (yenidenBol || guncel) {
    if (!existsSync(tamYol)) { if (guncel) { console.log(`${kim}: güncel`); continue; } throw new Error(`saklı kayıt yok: ${tamYol}`); }
    if (guncel && !yenidenBol) { console.log(`${kim}: güncel`); continue; }
    ({ pcm: ornek, sr } = pcmAl(readFileSync(tamYol))); ornek = ornekle(ornek);
    console.log(`${kim}: saklı kayıt yeniden bölünüyor`);
  } else if (hazir && existsSync(tamYol)) {
    ({ pcm: ornek, sr } = pcmAl(readFileSync(tamYol))); ornek = ornekle(ornek);
    veri.tamami[kim] = { dosya: `_tamami-${kim}.wav`, idler: liste.map((v) => v.id), kaynak: 'hazir' };
    console.log(`${kim}: hazır kayıt bölünüyor (istek yok)`);
  } else {
    if (!ilkIstek) { console.log('  dakikalık kota için 25 sn bekleniyor'); await bekle(25000); }
    ilkIstek = false;
    console.log(`${kim} (${ses}): ${liste.length} cümle tek istekte`);
    const metin = liste.map((v) => (v.ses.soz || v.ses.metin).replace(/\s*<short pause>\s*/g, ' ')).join(' <long pause> ');
    const r = await sentezle(metin, stil, ses);
    ornek = ornekle(r.pcm); sr = r.sr;
    wavYaz(tamYol, ornek, sr);
    veri.tamami[kim] = { dosya: `_tamami-${kim}.wav`, idler: liste.map((v) => v.id) };
  }
  const elle = elleKesim[kim];
  if (elle && elle.length !== liste.length - 1) throw new Error(`${kim}: --kesim ${liste.length - 1} sınır istiyor, ${elle.length} verildi`);
  const parcalar = elle
    ? [0, ...elle.map((s) => Math.round(s * sr)), ornek.length].slice(0, -1).map((a, i, d) => ornek.slice(a, i + 1 < d.length ? d[i + 1] : ornek.length))
    : bol(ornek, sr, liste.map((v) => v.ses.soz || v.ses.metin));
  if (elle) console.log(`  elle kesim: ${elle.join(', ')} sn`);
  if (!parcalar) throw new Error(`${kim}: cümleler ayrılamadı`);
  liste.forEach((v, i) => { const { kesit, duraklar } = incele(parcalar[i], sr, !elle); yaz(v, kesit, sr, duraklar); });
  writeFileSync(veriYolu, JSON.stringify(veri, null, 2));
}
writeFileSync(veriYolu, JSON.stringify(veri, null, 2));
const Z = zamanCizelgesi(S, veri.klipler);
console.log(`hazır: ${Object.keys(veri.klipler).length} cümle → src/veri/${komut}-ses.json · video süresi: ${Z.toplam.toFixed(1)} sn${S.hedefSure ? ` (hedef ${S.hedefSure})` : ''}`);
