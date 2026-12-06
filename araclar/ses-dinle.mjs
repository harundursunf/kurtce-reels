// Ses kaydını Gemini'ye dinletip ne söylendiğini zamanlarıyla yazdırır (TTS kotası değil, metin modeli kotası harcar).
// Kullanım: node araclar/ses-dinle.mjs <wav> [beklenen cümleler, "|" ile ayrılmış] [--model gemini-3.8-flash]
// Amaç: TTS'in metin dışı söz ekleyip eklemediğini, cümleyi atlayıp atlamadığını ve kesimlerin doğru yerde olup olmadığını bulmak.
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const kok = join(dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const mi = argv.indexOf('--model');
const model = mi >= 0 ? argv.splice(mi, 2)[1] : 'gemini-3.8-flash';
const [dosya, beklenen = ''] = argv;
if (!dosya) throw new Error('Kullanım: node araclar/ses-dinle.mjs <wav> ["cümle 1|cümle 2"]');
const _ai = process.argv.indexOf('--anahtar');
const _secili = _ai >= 0 ? process.argv.splice(_ai, 2)[1] : null; // --anahtar <dosya>
const anahtarYolu = [_secili && join(kok, _secili), join(kok, '.gemini-key'), 'C:/reelsvideo/.gemini-key'].filter(Boolean).find((y) => existsSync(y));
const anahtar = process.env.GEMINI_API_KEY || readFileSync(anahtarYolu, 'utf8').trim();
const cumleler = beklenen.split('|').map((s) => s.trim()).filter(Boolean);

const istem = `This is a recording in Northern Kurdish (Kurmanji). Transcribe exactly what is spoken, in Kurmanji Latin script, split into phrases at every pause.
For each phrase give start and end time in seconds (as precise as you can).
${cumleler.length ? `The speaker was supposed to read these sentences in this order, separated by pauses:\n${cumleler.map((c, i) => `${i + 1}. ${c}`).join('\n')}\nFor each phrase say which expected sentence number it belongs to (0 if it is not part of any). Then list problems: missing sentences, extra or repeated words, words that differ from the text.` : ''}
Answer only with JSON: {"phrases":[{"start":0.0,"end":0.0,"text":"","sentence":1}],"problems":["..."]}`;

const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
  method: 'POST', headers: { 'x-goog-api-key': anahtar, 'Content-Type': 'application/json' },
  body: JSON.stringify({
    contents: [{ parts: [{ inline_data: { mime_type: 'audio/wav', data: readFileSync(dosya).toString('base64') } }, { text: istem }] }],
    generationConfig: { responseMimeType: 'application/json', temperature: 0 },
  }),
});
const govde = await r.text();
if (!r.ok) { console.error(`HATA ${r.status}: ${govde.slice(0, 400)}`); process.exit(1); }
const metin = JSON.parse(govde).candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || '';
let j;
try { j = JSON.parse(metin); } catch { console.log(metin); process.exit(0); }
for (const p of j.phrases || []) console.log(`${p.start.toFixed(2).padStart(6)}–${p.end.toFixed(2).padEnd(6)} [${p.sentence}] ${p.text}`);
if (j.problems?.length) console.log(`\nSORUNLAR:\n- ${j.problems.join('\n- ')}`);
