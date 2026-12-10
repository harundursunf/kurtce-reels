// Ses kaydını Gemini'ye dinletip HER KELİMENİN başlangıç/bitiş saniyesini alır (dudak senkronu ve jest zamanlaması için).
// Metin modeli kotası harcar (TTS değil). Kullanım: node araclar/ses-kelime.mjs <wav> "<okunan metin>" [--anahtar .gemini-key-3]
// Çıktı: <wav yanına> <ad>.kelime.json  → {"kelimeler":[{"k":"Nesrîn","bas":0.05,"son":0.52}], "olaylar":[{"tur":"kahkaha","bas":..,"son":..}]}
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const kok = join(dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const ai = argv.indexOf('--anahtar'); const secili = ai >= 0 ? argv.splice(ai, 2)[1] : null;
const mi = argv.indexOf('--model'); const model = mi >= 0 ? argv.splice(mi, 2)[1] : 'gemini-3.8-flash';
const [dosya, metin] = argv;
if (!dosya || !metin) { console.error('Kullanım: node araclar/ses-kelime.mjs <wav> "<metin>"'); process.exit(1); }
const anahtarYolu = [secili && join(kok, secili), join(kok, '.gemini-key'), 'C:/reelsvideo/.gemini-key'].filter(Boolean).find((y) => existsSync(y));
const anahtar = process.env.GEMINI_API_KEY || readFileSync(anahtarYolu, 'utf8').trim();
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));

const istem = `This is a short recording in Northern Kurdish (Kurmanji). The speaker says exactly this text:
"${metin}"
Listen carefully and give the start and end time in seconds (two decimals, as precise as you can) of EVERY word of the text, in order.
Laughter such as "Ha ha ha" counts as words (one entry per "ha"). Also list non-speech events you hear (laughter, breath, pause longer than 0.3 s) with their times.
Answer only with JSON: {"words":[{"w":"","start":0.00,"end":0.00}],"events":[{"type":"laughter|breath|pause","start":0.00,"end":0.00}]}`;

let govde = '', tamam = false;
for (let deneme = 0; deneme < 5 && !tamam; deneme++) {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST', headers: { 'x-goog-api-key': anahtar, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ inline_data: { mime_type: 'audio/wav', data: readFileSync(dosya).toString('base64') } }, { text: istem }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0 },
    }),
  });
  govde = await r.text();
  if (r.ok) { tamam = true; break; }
  if (r.status === 503 || r.status === 429) { console.error(`  ${r.status}, ${15 * (deneme + 1)} sn bekleniyor`); await bekle(15000 * (deneme + 1)); continue; }
  console.error(`HATA ${r.status}: ${govde.slice(0, 300)}`); process.exitCode = 1; break;
}
if (tamam) {
  const yazi = JSON.parse(govde).candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || '';
  const j = JSON.parse(yazi);
  const cikti = { kelimeler: (j.words || []).map((w) => ({ k: w.w, bas: +w.start, son: +w.end })), olaylar: (j.events || []).map((e) => ({ tur: e.type, bas: +e.start, son: +e.end })) };
  const hedef = dosya.replace(/\.wav$/i, '.kelime.json');
  writeFileSync(hedef, JSON.stringify(cikti, null, 1));
  for (const w of cikti.kelimeler) console.log(`${w.bas.toFixed(2).padStart(6)}–${w.son.toFixed(2).padEnd(6)} ${w.k}`);
  for (const e of cikti.olaylar) console.log(`  [${e.tur}] ${e.bas.toFixed(2)}–${e.son.toFixed(2)}`);
} else if (!process.exitCode) { console.error('yanıt alınamadı (model yoğun)'); process.exitCode = 1; }
