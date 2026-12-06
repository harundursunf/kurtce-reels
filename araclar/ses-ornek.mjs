// Ses örneği: node araclar/ses-ornek.mjs <ad> "<stil>" "<metin>" Ses1 Ses2 ...
// Her ses 1 Gemini TTS isteği (ücretsiz katman: günde 10, dakikada 3). Çıktı: ses-ornekleri/<ad>-<Ses>.wav (24 kHz mono).
// Anahtar sırası: GEMINI_API_KEY ortam değişkeni → bu klasördeki .gemini-key → C:\reelsvideo\.gemini-key. Anahtar ekrana basılmaz.
// C:\reelsvideo\araclar\ses-karakter-ornek.mjs'in kopyası; yalnızca anahtar yolu ve çıktı adı değişti.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const kok = join(dirname(fileURLToPath(import.meta.url)), '..');
const ayar = JSON.parse(readFileSync(join(kok, 'araclar', 'ses-ayar.json'), 'utf8'));
const _ai = process.argv.indexOf('--anahtar');
const _secili = _ai >= 0 ? process.argv.splice(_ai, 2)[1] : null; // --anahtar <dosya>
const anahtarYolu = [_secili && join(kok, _secili), join(kok, '.gemini-key'), 'C:/reelsvideo/.gemini-key'].filter(Boolean).find((y) => existsSync(y));
const anahtar = process.env.GEMINI_API_KEY || (anahtarYolu ? readFileSync(anahtarYolu, 'utf8').trim() : '');
if (!anahtar) throw new Error('Gemini API anahtarı yok');
// --bekle N: ilk istekten önce N saniye bekle (dakikada 3 istek sınırı için).
const argv = process.argv.slice(2);
const bi = argv.indexOf('--bekle');
const bekleSn = bi >= 0 ? Number(argv.splice(bi, 2)[1]) : 0;
const [ad, stil, metin, ...sesler] = argv;
if (bekleSn) { console.log(`dakikalık sınır için ${bekleSn} sn bekleniyor`); await new Promise((r) => setTimeout(r, bekleSn * 1000)); }
if (!ad || !stil || !metin || !sesler.length) throw new Error('Kullanım: node araclar/ses-ornek.mjs <ad> "<stil>" "<metin>" Ses1 Ses2 ...');
const API = 'https://generativelanguage.googleapis.com/v1beta';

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
const wavYaz = (dosya, pcm, sr) => {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8); h.write('fmt ', 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(sr, 24);
  h.writeUInt32LE(sr * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  writeFileSync(dosya, Buffer.concat([h, pcm]));
};

mkdirSync(join(kok, 'ses-ornekleri'), { recursive: true });
for (const ses of sesler) {
  process.stdout.write(`${ad} · ${ses}... `);
  const r = await fetch(`${API}/interactions`, {
    method: 'POST', headers: { 'x-goog-api-key': anahtar, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: ayar.model,
      input: [{ type: 'user_input', content: [{ type: 'text', text: metin, annotations: [{ type: 'speech_metadata', style: stil }] }] }],
      response_format: { type: 'audio' },
      generation_config: { speech_config: [{ voice: ses }] },
    }),
  });
  const govde = await r.text();
  if (!r.ok) { console.log(`HATA ${r.status}: ${govde.slice(0, 300)}`); continue; }
  const d = sesBul(JSON.parse(govde));
  if (!d) { console.log('cevapta ses yok'); continue; }
  const { pcm, sr } = pcmAl(Buffer.from(d, 'base64'));
  const dosya = join(kok, 'ses-ornekleri', `${ad}-${ses}.wav`);
  wavYaz(dosya, pcm, sr);
  console.log(`ses-ornekleri/${ad}-${ses}.wav (${(pcm.length / 2 / sr).toFixed(1)} sn)`);
}
