import React from 'react';
// Derzî bölüm motoru (Bölüm 2'den itibaren): senaryo + ses verisinden zaman çizelgesi, kamera, ağız, sinema altyazısı, ses karışımı.
// Bölüm 1 (Bolum1.jsx) kendi içindeki eski kopyayı kullanır; yayındaki videoyu bozmamak için ona dokunulmadı.
// Altyazı metni: vuruşta `ku` varsa o (sesin gerçekte söylediği), yoksa ses.metin.
import { Audio, Easing, Sequence, interpolate, staticFile } from 'remotion';
import { zamanCizelgesi, efektAnlari, sahneListesi, harfZamani, FPS } from '../zaman.js';
import { MONT } from './YaziKatmani.jsx';

export const KIS = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
export const lerp = (a, b, p) => a + (b - a) * p;
const yumusak = Easing.inOut(Easing.cubic);
const harfSay = (s) => s.replace(/[^\p{L}\p{N}]/gu, '').length;
const norm = (s) => s.toLocaleLowerCase('tr').replace(/[^\p{L}\p{N}]/gu, '');
export const kirp = (f, o) => (f + o) % 117 < 4;

export const motor = (SENARYO, sesVeri, { ISIM = {}, DIS = [] } = {}) => {
  const Z = zamanCizelgesi(SENARYO, sesVeri.klipler || {});
  const V = Z.V;
  const SAHNELER = sahneListesi(Z);
  const an = (x) => (typeof x === 'string' ? V[x].bas : x);
  const metin = (v) => v.ku ?? v.ses.metin;

  // Kamera anahtarları: [an (vuruş id ya da saniye), { x, y, s }, geçiş sn]; odak (x, y) ekranda (540, 760)'a gelir.
  const kamera = (t, A) => {
    let k = A[0][1];
    for (let i = 1; i < A.length; i++) {
      const [ta, h, g = 1.2] = A[i];
      if (t < an(ta)) break;
      const p = yumusak(Math.min(1, (t - an(ta)) / g));
      const o = A[i - 1][1];
      k = { x: lerp(o.x, h.x, p), y: lerp(o.y, h.y, p), s: lerp(o.s, h.s, p) };
    }
    return k;
  };

  const konusma = (kim, t) => {
    for (const v of Z.vuruslar) {
      if (v.kim !== kim || !v.klip || t < v.sesBas || t > v.sesBit) continue;
      const r = t - v.sesBas;
      if (v.klip.duraklar.some(([a, b]) => r > a + 0.03 && r < b - 0.03)) return 0;
      return 0.35 + 0.55 * Math.abs(Math.sin(r * 13)) * (0.6 + 0.4 * Math.sin(r * 5.3 + 1));
    }
    return 0;
  };

  const KONUSMA = Z.vuruslar.filter((v) => v.klip).flatMap((v) => {
    const ara = [];
    let a = 0;
    for (const [d0, d1] of v.klip.duraklar) if (d1 - d0 >= 0.5) { ara.push([a, d0]); a = d1; }
    ara.push([a, v.klip.sure]);
    return ara.map(([x, y]) => [v.sesBas + x, v.sesBas + y]);
  });
  const sesOrani = (t) => {
    let m = 0;
    for (const [a, b] of KONUSMA) m = Math.max(m, interpolate(t, [a - 0.25, a, b, b + 0.3], [0, 1, 1, 0], KIS));
    return m;
  };
  const sahneAn = (t) => SAHNELER.find((s) => t >= s.bas && t < s.bit) || SAHNELER[SAHNELER.length - 1];

  const KELIME = Object.fromEntries(Z.vuruslar.filter((v) => v.klip).map((v) => {
    const parca = metin(v).split(/\s+/).filter(Boolean);
    const toplam = parca.reduce((a, p) => a + harfSay(p), 0) || 1;
    const kirmizi = new Set((v.kirmizi || '').split(/\s+/).map(norm).filter(Boolean));
    let once = 0;
    return [v.id, parca.map((p) => { const z = v.sesBas + harfZamani(v.klip, once / toplam); once += harfSay(p); return { p, z, k: kirmizi.has(norm(p)) }; })];
  }));

  // Yazı stili 2 · SİNEMA (kanalın standardı): satır bir kerede; konuşan adı satır başında, anlatıcı italik; kırmızı kelimeler.
  const AltyaziSinema = ({ t }) => {
    const v = Z.vuruslar.find((x) => t >= x.bas && t < x.bit);
    if (!v || !v.klip || v.final) return null;
    const op = Math.min(interpolate(t, [v.sesBas - 0.1, v.sesBas + 0.08], [0, 1], KIS), interpolate(t, [v.bit - 0.18, v.bit], [1, 0], KIS));
    const kim = ISIM[v.kim];
    return (
      <div style={{ position: 'absolute', top: 1250, left: 80, width: 860, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, textAlign: 'center', opacity: op }}>
        <div style={{ fontFamily: MONT, fontWeight: 600, fontStyle: kim ? 'normal' : 'italic', fontSize: 50, color: '#fff', background: 'rgba(8,8,14,0.72)', padding: '10px 22px', borderRadius: 8, lineHeight: 1.25 }}>
          {kim && <span style={{ color: '#ff9fc4', fontWeight: 800, fontStyle: 'normal', fontSize: 32, letterSpacing: '0.08em', marginRight: 14 }}>{kim}</span>}
          {KELIME[v.id].map(({ p, k }, i) => <span key={i} style={{ color: k ? '#ff6b5a' : undefined }}>{p}{' '}</span>)}
        </div>
        <div style={{ fontFamily: MONT, fontWeight: 500, fontStyle: 'italic', fontSize: 32, color: '#e6e6e6', background: 'rgba(8,8,14,0.5)', padding: '6px 16px', borderRadius: 6 }}>{v.tr}</div>
      </div>
    );
  };

  // Yatay (1920×1080) film için aynı altyazı: alt ortada, daha küçük (Ez ji te natirsim filmi, 2026-12-09)
  const AltyaziYatay = ({ t }) => {
    const v = Z.vuruslar.find((x) => t >= x.bas && t < x.bit);
    if (!v || !v.klip || v.final) return null;
    const op = Math.min(interpolate(t, [v.sesBas - 0.1, v.sesBas + 0.08], [0, 1], KIS), interpolate(t, [v.bit - 0.18, v.bit], [1, 0], KIS));
    const kim = ISIM[v.kim];
    return (
      <div style={{ position: 'absolute', bottom: 54, left: 240, right: 240, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, textAlign: 'center', opacity: op }}>
        <div style={{ fontFamily: MONT, fontWeight: 600, fontStyle: kim ? 'normal' : 'italic', fontSize: 44, color: '#fff', background: 'rgba(8,8,14,0.7)', padding: '8px 22px', borderRadius: 8, lineHeight: 1.22 }}>
          {kim && <span style={{ color: '#ff9fc4', fontWeight: 800, fontStyle: 'normal', fontSize: 28, letterSpacing: '0.08em', marginRight: 14 }}>{kim}</span>}
          {KELIME[v.id].map(({ p, k }, i) => <span key={i} style={{ color: k ? '#ff6b5a' : undefined }}>{p}{' '}</span>)}
        </div>
        <div style={{ fontFamily: MONT, fontWeight: 500, fontStyle: 'italic', fontSize: 28, color: '#e6e6e6', background: 'rgba(8,8,14,0.5)', padding: '5px 16px', borderRadius: 6 }}>{v.tr}</div>
      </div>
    );
  };

  const disari = new Set(DIS);
  const EFEKTLER = Z.vuruslar.flatMap((v) => (v.efekt || []).flatMap((e) => efektAnlari(e, v, []).map((z, i) => ({ key: `${v.id}-${e.ad}-${i}-${z}`, z, ...e }))));
  const Sesler = () => (
    <>
      {Z.vuruslar.filter((v) => v.klip).map((v) => (
        <Sequence key={`s-${v.id}`} from={Math.round(v.sesBas * FPS)} durationInFrames={Math.ceil((v.klip.sure + 0.3) * FPS)} layout="none">
          <Audio src={staticFile(`ses/${SENARYO.id}/${v.klip.dosya}`)} />
        </Sequence>
      ))}
      {EFEKTLER.map((e) => (
        <Sequence key={e.key} from={Math.max(0, Math.round(e.z * FPS))} durationInFrames={6 * FPS} layout="none">
          <Audio src={staticFile(`efekt/${e.ad}.wav`)} volume={e.ses} />
        </Sequence>
      ))}
      <Audio src={staticFile('efekt/ruzgar.wav')} volume={(fr) => {
        const t = fr / FPS, s = sahneAn(t);
        const taban = s.id === 'baslik' ? 0.2 : disari.has(s.id) ? 0.32 : 0.12;
        return taban * (1 - 0.45 * sesOrani(t)) * interpolate(t, [0, 1.2, Z.toplam - 1, Z.toplam], [0, 1, 1, 0], KIS);
      }} />
      <Audio src={staticFile(`muzik/${SENARYO.muzik.dosya}`)} volume={(fr) => SENARYO.muzik.ses * (1 - 0.5 * sesOrani(fr / FPS))} />
    </>
  );

  // Müzik işaretleri (araclar/muzik-derzi.py): gece = `gece: true` ya da sahne 'gece'nin başı, donus = `donus: true`,
  // vurus = vurus efektli vuruşun sonu - 1,2, kapanis = son vuruşun başı.
  const vurusV = Z.vuruslar.find((v) => (v.efekt || []).some((e) => e.ad === 'vurus'));
  const geceV = Z.vuruslar.find((v) => v.gece || v.sahne === 'gece');
  const MUZIK = {
    sure: +Z.toplam.toFixed(2),
    gece: +(geceV ? geceV.bas : Z.toplam * 0.65).toFixed(2),
    donus: +((Z.vuruslar.find((v) => v.donus) || Z.vuruslar[3]).bas).toFixed(2),
    vurus: +(vurusV ? vurusV.bit - 1.2 : Z.toplam - 6).toFixed(2),
    kapanis: +Z.vuruslar[Z.vuruslar.length - 1].bas.toFixed(2),
  };

  return { Z, V, SAHNELER, SURE: Math.ceil(Z.toplam * FPS), an, kamera, konusma, sesOrani, sahneAn, KELIME, AltyaziSinema, AltyaziYatay, Sesler, MUZIK };
};
