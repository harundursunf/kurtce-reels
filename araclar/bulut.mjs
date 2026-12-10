// GitHub Actions'ta bulut render: başlat, izle, indir. Kimlik: bilgisayarda kayıtlı GitHub girişi (git credential; ekrana yazılmaz).
// Kullanım:
//   node araclar/bulut.mjs baslat <Kompozisyon> <cikti-adi> [parca=6] [ses_props='{"yalnizSes":true}']
//   node araclar/bulut.mjs durum            → son çalıştırma ve işlerin durumu
//   node araclar/bulut.mjs bekle            → bitene kadar 30 sn'de bir yoklar, iş durumlarını yazar
//   node araclar/bulut.mjs indir [hedef=ciktilar]  → son başarılı çalıştırmanın "video" çıktısını indirir, açar
//   node araclar/bulut.mjs blender [betik] ["args"] [sürüm] [mpfb] [parca=1] [fps=24]  → Blender çizimi (blender.yml, parça parça paralel);
//   kareler [hedef] [çalıştırma no] → PNG'leri (ve klip.mp4'ü) indirir
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync, renameSync, readdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const kok = join(dirname(fileURLToPath(import.meta.url)), '..');
const DEPO = 'harundursunf/kurtce-reels';
const API = `https://api.github.com/repos/${DEPO}`;
const anahtar = (() => {
  const r = spawnSync('git', ['-c', 'credential.interactive=never', 'credential', 'fill'], { input: 'protocol=https\nhost=github.com\n\n', encoding: 'utf8', env: { ...process.env, GCM_INTERACTIVE: 'never' } });
  const m = (r.stdout || '').match(/^password=(.+)$/m);
  if (!m) { console.error('GitHub girişi bulunamadı'); process.exit(1); }
  return m[1].trim();
})();
const ist = async (yol, ek = {}) => {
  const r = await fetch(yol.startsWith('http') ? yol : `${API}${yol}`, { ...ek, headers: { Authorization: `Bearer ${anahtar}`, Accept: 'application/vnd.github+json', ...(ek.headers || {}) } });
  if (!r.ok && r.status !== 204) throw new Error(`${r.status} ${await r.text()}`);
  return r;
};
const sonCalisma = async () => (await (await ist('/actions/runs?per_page=1')).json()).workflow_runs[0];
const isler = async (id) => (await (await ist(`/actions/runs/${id}/jobs?per_page=50`)).json()).jobs;
const ozet = (j) => `${j.name.padEnd(34)} ${j.status}${j.conclusion ? ' / ' + j.conclusion : ''}${j.started_at && j.completed_at ? `  ${((new Date(j.completed_at) - new Date(j.started_at)) / 60000).toFixed(1)} dk` : ''}`;
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));

const [komut, ...arg] = process.argv.slice(2);
if (komut === 'baslat') {
  const [komp, cikti, parca = '6', sesProps = '{"yalnizSes":true}'] = arg;
  await ist('/actions/workflows/render.yml/dispatches', { method: 'POST', body: JSON.stringify({ ref: 'main', inputs: { komp, cikti, parca, ses_props: sesProps } }) });
  console.log(`başlatıldı: ${komp} → ${cikti}.mp4 (${parca} parça)`);
} else if (komut === 'durum' || komut === 'bekle') {
  let onceki = '';
  for (;;) {
    const c = await sonCalisma();
    const j = await isler(c.id);
    const metin = [`çalıştırma #${c.run_number}: ${c.status}${c.conclusion ? ' / ' + c.conclusion : ''}  (${c.html_url})`, ...j.map(ozet)].join('\n');
    if (metin !== onceki) { console.log(`[${new Date().toLocaleTimeString('tr-TR')}]\n${metin}`); onceki = metin; }
    if (komut === 'durum' || c.status === 'completed') break;
    await bekle(30000);
  }
} else if (komut === 'blender') {
  const [betik = 'blender/degirmen.py', args = '--kamera genis,yakin --ornek 128', surum = '5.2.5', mpfb = 'hayir', parca = '1', fps = '24'] = arg;
  const onceki = (await sonCalisma())?.id;
  await ist('/actions/workflows/blender.yml/dispatches', { method: 'POST', body: JSON.stringify({ ref: 'main', inputs: { betik, args, surum, mpfb, parca, fps } }) });
  for (let i = 0; i < 20 && (await sonCalisma())?.id === onceki; i++) await bekle(2000);   // yeni çalıştırma listeye girene kadar (bekle/durum eskisini görmesin)
  console.log(`başlatıldı: Blender ${surum} · ${betik} ${args}${mpfb === 'evet' ? ' · MakeHuman' : ''} · ${parca} parça`);
} else if (komut === 'kareler') {
  // node araclar/bulut.mjs kareler [hedef=ciktilar/blender] → son başarılı Blender çalıştırmasının PNG'lerini açar
  const hedef = join(kok, arg[0] || 'ciktilar/blender');
  const kosular = (await (await ist('/actions/workflows/blender.yml/runs?per_page=20&status=completed')).json()).workflow_runs;
  const c = arg[1] ? kosular.find((x) => String(x.run_number) === String(arg[1])) : kosular[0];
  const a = (await (await ist(`/actions/runs/${c.id}/artifacts`)).json()).artifacts.find((x) => x.name === 'blender');
  if (!a) { console.error('blender çıktısı yok'); process.exit(1); }
  mkdirSync(hedef, { recursive: true });
  const zip = join(hedef, '_blender.zip');
  writeFileSync(zip, Buffer.from(await (await ist(a.archive_download_url)).arrayBuffer()));
  spawnSync('powershell', ['-NoProfile', '-Command', `Expand-Archive -Force '${zip}' '${hedef}'`]);
  rmSync(zip);
  console.log(`indirildi (#${c.run_number}): ${hedef}\n${readdirSync(hedef).join('  ')}`);
} else if (komut === 'parcalar') {
  // node araclar/bulut.mjs parcalar <çalıştırma no> [hedef=ciktilar/blender/parcalar] → Blender çalıştırmasının parca-* eklerini tek klasöre açar
  const hedef = join(kok, arg[1] || 'ciktilar/blender/parcalar');
  const kosular = (await (await ist('/actions/workflows/blender.yml/runs?per_page=30')).json()).workflow_runs;
  const c = kosular.find((x) => String(x.run_number) === String(arg[0]));
  if (!c) { console.error('çalıştırma yok'); process.exit(1); }
  const ekler = (await (await ist(`/actions/runs/${c.id}/artifacts?per_page=100`)).json()).artifacts.filter((x) => x.name.startsWith('parca-') && !x.expired);
  mkdirSync(hedef, { recursive: true });
  for (const a of ekler) {
    const zip = join(hedef, `_${a.name}.zip`);
    writeFileSync(zip, Buffer.from(await (await ist(a.archive_download_url)).arrayBuffer()));
    spawnSync('powershell', ['-NoProfile', '-Command', `Expand-Archive -Force '${zip}' '${hedef}'`]);
    rmSync(zip); console.log(`${a.name} açıldı`);
  }
  console.log(`${ekler.length} parça → ${hedef}`);
} else if (komut === 'indir') {
  const hedef = join(kok, arg[0] || 'ciktilar');
  const c = (await (await ist('/actions/workflows/render.yml/runs?per_page=10&status=success')).json()).workflow_runs[0];
  const a = (await (await ist(`/actions/runs/${c.id}/artifacts`)).json()).artifacts.find((x) => x.name === 'video');
  if (!a) { console.error('video çıktısı yok'); process.exit(1); }
  const zip = await (await ist(a.archive_download_url)).arrayBuffer();
  const gecici = join(kok, 'out', 'bulut'); rmSync(gecici, { recursive: true, force: true }); mkdirSync(gecici, { recursive: true });
  writeFileSync(join(gecici, 'video.zip'), Buffer.from(zip));
  spawnSync('powershell', ['-NoProfile', '-Command', `Expand-Archive -Force '${join(gecici, 'video.zip')}' '${gecici}'`]);
  mkdirSync(hedef, { recursive: true });
  for (const d of readdirSync(gecici).filter((x) => x.endsWith('.mp4'))) { renameSync(join(gecici, d), join(hedef, d)); console.log(`indirildi: ${join(hedef, d)}`); }
} else if (komut === 'log') {
  const c = await sonCalisma();
  for (const j of (await isler(c.id)).filter((x) => x.conclusion === 'failure' || arg[0] === 'hepsi')) {
    const metin = await (await ist(`/actions/jobs/${j.id}/logs`)).text();
    const satirlar = metin.split(/\r?\n/);
    console.log(`===== ${j.name}`); console.log(satirlar.slice(-Number(arg[1] || 40)).join('\n'));
  }
} else {
  console.log('komut: baslat | durum | bekle | indir | log | blender | kareler | parcalar');
}
