import React from 'react';
// Derzî · Beşa 1 · "Çil" · video. Zamanlama src/senaryo/derzi-01.js + src/veri/derzi-01-ses.json (zaman.js → zamanCizelgesi).
// Sahneler: oda (açılış) · koy · yaka · baslik · kapi · tandir · oda2 · axur · kapanis. Geçişler siyaha kararır (0,3 sn).
// Altyazı: Kürtçe kelime kelime sesle belirir (duraklar atlanır), altında küçük Türkçe. Ağızlar o anda ses varsa açılır.
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import sesVeri from '../veri/derzi-01-ses.json';
import { SENARYO, ISIM, RENK } from '../senaryo/derzi-01.js';
import { zamanCizelgesi, efektAnlari, sahneListesi, harfZamani, FPS } from '../zaman.js';
import { F } from '../stiller/ortak.jsx';
import { DAG_UZAK, DAG_YAKIN, Yildizlar } from '../stiller/sahne.jsx';
import { Rojin } from './kisiler.jsx';
import { Dergus, Lamba, Hesp } from './esyalar.jsx';
import { Kar, KarDam, Parilti, kamTransform, KapiSahnesi, TandirSahnesi } from './Bolum1Kareler.jsx';
import { UstBaslik, MONT } from './YaziKatmani.jsx';
import { KapanisKanca } from '../stiller/Kapanislar.jsx';

const Z = zamanCizelgesi(SENARYO, sesVeri.klipler || {});
const V = Z.V;
const SAHNELER = sahneListesi(Z);
export const DERZI1_SURE = Math.ceil(Z.toplam * FPS);

const KIS = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const lerp = (a, b, p) => a + (b - a) * p;
const yumusak = Easing.inOut(Easing.cubic);
const an = (x) => (typeof x === 'string' ? V[x].bas : x);

// Kamera anahtarları: [an (vuruş id ya da saniye), { x, y, s } odak ve ölçek, geçiş sn]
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

// Ağız: kişinin klibi o anda çalıyorsa ve durakta değilse açılıp kapanır.
const konusma = (kim, t) => {
  for (const v of Z.vuruslar) {
    if (v.kim !== kim || !v.klip || t < v.sesBas || t > v.sesBit) continue;
    const r = t - v.sesBas;
    if (v.klip.duraklar.some(([a, b]) => r > a + 0.03 && r < b - 0.03)) return 0;
    return 0.35 + 0.55 * Math.abs(Math.sin(r * 13)) * (0.6 + 0.4 * Math.sin(r * 5.3 + 1));
  }
  return 0;
};
const kirp = (f, o) => (f + o) % 117 < 4;
// Konuşma aralıkları: klip, 0,5 sn'den uzun duraklardan bölünür (mırıldanma aralarında müzik ve rüzgâr geri gelir; ses ölçümünde
// "KISIK" saniye çıkmasın diye, 2026-12-05).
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

// ------------------------------------------------------------------ Sahneler
const Oda = ({ t, f, gece }) => {
  const titre = 0.85 + 0.15 * Math.sin(f * 0.6) * Math.sin(f * 0.23);
  const aci = gece ? Math.sin(t * 1.3) * 1.2 : Math.sin(t * 2.4) * 5;
  const kam = gece
    ? kamera(t, [[0, { x: 540, y: 830, s: 1.05 }], ['hesp', { x: 790, y: 650, s: 2.1 }, 2.4]])
    : kamera(t, [[0, { x: 560, y: 900, s: 1.15 }], [0.2, { x: 590, y: 930, s: 1.32 }, 3.3]]);
  const ahir = gece && t > V.hesp.sesBas ? 0.45 + 0.55 * Math.abs(Math.sin(t * 6.5)) : 0;
  const bak = gece && t > V.hesp.sesBas + 0.3;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
      <defs>
        <radialGradient id="o-lamba" cx="130" cy="640" r="760" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffcf73" stopOpacity={0.5 * titre} /><stop offset="0.45" stopColor="#ffb85a" stopOpacity="0.12" /><stop offset="1" stopColor="#ffb85a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="o-karanlik" cx="420" cy="820" r="980" gradientUnits="userSpaceOnUse">
          <stop offset="0.35" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#05030a" stopOpacity="0.88" />
        </radialGradient>
        <clipPath id="o-pencere"><rect x={730} y={520} width={160} height={180} /></clipPath>
      </defs>
      <rect width={1080} height={1920} fill="#120c0a" />
      <g transform={kamTransform(kam)}>
        <rect x={-400} y={250} width={1880} height={840} fill="#5a4032" />
        {[[260, 420, 90, 40], [520, 880, 120, 50], [980, 380, 80, 36], [400, 620, 60, 30]].map(([x, y, rx, ry], i) => <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill="#4f372b" />)}
        <rect x={-400} y={-300} width={1880} height={560} fill="#24180f" />
        {Array.from({ length: 15 }, (_, i) => <rect key={i} x={-300 + i * 130} y={250} width={34} height={32} fill="#3a2616" />)}
        <rect x={718} y={508} width={184} height={204} fill="#3a2616" />
        <g clipPath="url(#o-pencere)">
          <rect x={730} y={520} width={160} height={180} fill="#1b2450" />
          <path d="M730 650 Q 810 640 890 655 L 890 700 L 730 700 Z" fill="#c6cfe8" />
          <path d="M768 652 L 768 602 L 862 602 L 862 654 Z" fill="#141a33" />
          <rect x={758} y={594} width={114} height={10} fill="#e9eef7" />
          <rect x={808} y={618} width={14} height={36} fill="#ffcf73" opacity={ahir} />
          {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={735 + ((i * 37 + f * 0.6) % 150)} cy={525 + ((i * 53 + f * 1.4) % 170)} r={1.8} fill="#fff" opacity={0.8} />)}
        </g>
        <rect x={806} y={520} width={8} height={180} fill="#3a2616" />
        <rect x={730} y={606} width={160} height={8} fill="#3a2616" />
        <path d="M70 724 L 70 604 Q 130 542 190 604 L 190 724 Z" fill="#2f2219" />
        <g transform="translate(130 720)"><Lamba titre={titre} /></g>
        <rect x={-400} y={1080} width={1880} height={1400} fill="#2e211b" />
        <path d="M120 1124 L 980 1124 L 1060 1310 L 40 1310 Z" fill="#8c2a26" />
        {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${200 + i * 115} 1190 l 26 26 l -26 26 l -26 -26 Z`} fill="#f2cc8f" opacity={0.8} />)}
        <path d="M120 1124 L 980 1124 M40 1310 L 1060 1310" stroke="#5e1c19" strokeWidth={10} />
        <g transform="translate(600 1112)"><Dergus aci={aci} /></g>
        {gece && <g transform="translate(300 1152)"><Rojin yuz={{ kas: 'endise', agiz: 'duz', bakX: bak ? 6 : 4, bakY: bak ? -5 : 0, kirp: kirp(f, 30) }} /></g>}
        <rect x={-400} y={-300} width={1880} height={2800} fill="url(#o-lamba)" />
        <rect x={-400} y={-300} width={1880} height={2800} fill="url(#o-karanlik)" />
      </g>
    </svg>
  );
};

const EVLER = [
  [40, 1000, 140, 60, 0], [230, 995, 120, 55, 0], [830, 1000, 150, 60, 0], [990, 998, 120, 55, 1],
  [760, 1032, 210, 112, 0], [420, 1012, 300, 172, 2], [60, 1062, 230, 130, 0],
];
const Koy = ({ t, f }) => {
  const sonme = V.olum.sesBas + 3.05; // "mir" kelimesi (elle kesilmiş klipte)
  const isik = t < sonme - 0.35 ? 1 : t < sonme ? (Math.sin(t * 70) > 0 ? 0.9 : 0.25) : 0;
  const kam = kamera(t, [[V.koy.bas, { x: 540, y: 820, s: 1.0 }], [V.koy.bas + 0.3, { x: 560, y: 900, s: 1.45 }, V.koy.bit - V.koy.bas], ['olum', { x: 560, y: 905, s: 1.62 }, 2.6]]);
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
      <defs>
        <linearGradient id="k-gok" x1="0" y1="0" x2="0" y2="1000" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#0b1030" /><stop offset="1" stopColor="#2a2f66" /></linearGradient>
        <linearGradient id="k-kar" x1="0" y1="980" x2="0" y2="1920" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#b9c3e3" /><stop offset="1" stopColor="#56628f" /></linearGradient>
        <filter id="k-parla" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="16" /></filter>
        <filter id="k-duman" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9" /></filter>
      </defs>
      <rect width={1080} height={1920} fill="#0b1030" />
      <g transform={kamTransform(kam)}>
        <rect x={-400} y={-300} width={1880} height={1400} fill="url(#k-gok)" />
        <Yildizlar n={70} renk="#fff6d8" seed="koy" maxY={720} kacin={[860, 420, 70]} />
        <circle cx={860} cy={420} r={46} fill="#f1e6c8" />
        <circle cx={880} cy={408} r={42} fill="#151a45" />
        <g transform="translate(0 -160)"><path d={DAG_UZAK} fill="#39417a" /><path d={DAG_YAKIN} fill="#2d3468" /></g>
        <path d="M-400 1000 Q 300 985 600 1000 T 1480 995 L1480 2400 L-400 2400 Z" fill="url(#k-kar)" />
        {EVLER.map(([x, alt, w, h, tur], i) => {
          const duvar = tur === 2 ? '#7d5a45' : alt > 1040 ? '#85604a' : '#6e5242';
          const y = alt - h;
          return (
            <g key={i}>
              <rect x={x} y={y} width={w} height={h} fill={duvar} />
              <rect x={x - 10} y={y - 14} width={w + 20} height={16} fill="#3a2416" />
              <KarDam x={x - 10} y={y - 12} w={w + 20} />
              <rect x={x + w * 0.62} y={alt - h * 0.55} width={w * 0.14} height={h * 0.55} fill="#2a1a12" />
              {tur !== 2 && <rect x={x + w * 0.2} y={y + h * 0.3} width={w * 0.18} height={h * 0.28} fill={tur === 1 ? '#ffd36b' : '#1b1a2a'} />}
            </g>
          );
        })}
        <rect x={504} y={874} width={76} height={68} fill="#3a2416" />
        <rect x={510} y={880} width={64} height={56} fill="#1b1a2a" />
        <rect x={510} y={880} width={64} height={56} fill="#ffd36b" opacity={isik} />
        <rect x={490} y={860} width={104} height={96} fill="#ffcf73" opacity={0.6 * isik} filter="url(#k-parla)" />
        <rect x={540} y={880} width={4} height={56} fill="#3a2416" />
        <g filter="url(#k-duman)" opacity={0.3}>
          {[0, 1, 2].map((i) => <ellipse key={i} cx={650 + Math.sin(t + i) * 12} cy={820 - (((t * 26) + i * 45) % 135)} rx={22 + i * 6} ry={30} fill="#c9cbe0" />)}
        </g>
      </g>
      <Kar f={f} seed="koy" n={80} hiz={1.3} />
    </svg>
  );
};

const Yaka = ({ t }) => {
  const kam = kamera(t, [[V.derzi.bas, { x: 560, y: 760, s: 1.0 }], [V.derzi.bas + 0.2, { x: 620, y: 820, s: 1.32 }, V.derzi.bit - V.derzi.bas]]);
  const halka = interpolate(t, [V.derzi.sesBas + 1.9, V.derzi.sesBas + 2.35], [0, 1], KIS);
  const hayalet = 0.35 + 0.35 * Math.sin(t * 3.2);
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
      <defs>
        <radialGradient id="y-mum" cx="380" cy="520" r="1100" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffcf73" stopOpacity="0.3" /><stop offset="0.5" stopColor="#000" stopOpacity="0.15" /><stop offset="1" stopColor="#05030a" stopOpacity="0.85" />
        </radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="#0d0a10" />
      <g transform={kamTransform(kam)}>
        <rect x={-400} y={-300} width={1880} height={2800} fill="#e8dcc6" />
        {['M-100 500 C 200 560, 300 900, 200 1300', 'M900 300 C 820 700, 1000 1000, 880 1400', 'M100 1200 C 400 1150, 700 1250, 1100 1180'].map((d, i) => <path key={i} d={d} stroke="#cdbd9f" strokeWidth={26} fill="none" opacity={0.6} />)}
        <path d="M340 240 L 760 240 L 560 800 Z" fill="#2a1f2c" />
        {[[340, 240, 560, 800], [760, 240, 560, 800]].map(([x1, y1, x2, y2], i) => (
          <g key={i}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#b83a3a" strokeWidth={36} strokeLinecap="round" />
            {Array.from({ length: 12 }, (_, j) => {
              const p = (j + 0.5) / 12, x = lerp(x1, x2, p), y = lerp(y1, y2, p);
              return <path key={j} d={`M${x - 9} ${y} l 9 -9 l 9 9 l -9 9 Z`} fill="#e3b04b" />;
            })}
          </g>
        ))}
        <circle cx={662} cy={866} r={3.5} fill="#5a4a3a" />
        <circle cx={676} cy={910} r={3.5} fill="#5a4a3a" />
        <line x1={652} y1={834} x2={686} y2={942} stroke="#9aa3ad" strokeWidth={4} strokeDasharray="10 9" opacity={hayalet} />
        <circle cx={668} cy={888} r={70 + 10 * (1 - halka)} fill="none" stroke="#d93a2b" strokeWidth={7} strokeDasharray="22 14" strokeDashoffset={-t * 40} opacity={halka} />
        <rect x={-400} y={-300} width={1880} height={2800} fill="url(#y-mum)" />
      </g>
    </svg>
  );
};

const Baslik = ({ t, f }) => {
  const t0 = V.baslik.bas + 0.15;
  const p = interpolate(t, [t0, t0 + 0.45], [0, 1], KIS);
  const olcek = 1.4 - 0.4 * Easing.out(Easing.back(1.6))(p);
  const alt = interpolate(t, [t0 + 0.5, t0 + 0.9], [0, 1], KIS);
  return (
    <>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
        <defs>
          <radialGradient id="b-kizil" cx="540" cy="760" r="620" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#5a0d12" stopOpacity={0.55 * p} /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
        </defs>
        <rect width={1080} height={1920} fill="#050407" />
        <rect width={1080} height={1920} fill="url(#b-kizil)" />
        <g opacity={p}>
          <line x1={170} y1={1000} x2={910} y2={560} stroke="#cfd6df" strokeWidth={7} strokeLinecap="round" />
          <ellipse cx={878} cy={579} rx={5} ry={14} fill="#050407" transform="rotate(-59 878 579)" />
          <Parilti x={895} y={570} s={1.1 + 0.3 * Math.sin(f / 3)} op={0.9} />
        </g>
        <Kar f={f} seed="baslik" n={40} hiz={1} />
      </svg>
      <div style={{ position: 'absolute', top: 560, left: 0, right: 0, textAlign: 'center', fontFamily: F.fredoka, fontWeight: 700, fontSize: 32, letterSpacing: '0.3em', color: '#ffd36b', opacity: alt }}>HEBÛ TUNE BÛ</div>
      <div style={{ position: 'absolute', top: 610, left: 0, right: 0, textAlign: 'center', fontFamily: F.baloo, fontWeight: 800, fontSize: 230, lineHeight: 1, color: '#fff', letterSpacing: '0.04em', opacity: p, transform: `scale(${olcek})`, WebkitTextStroke: '6px #0b0b22', paintOrder: 'stroke fill', textShadow: '0 0 40px rgba(217,58,43,0.55)' }}>DERZÎ</div>
      <div style={{ position: 'absolute', top: 880, left: 0, right: 0, textAlign: 'center', fontFamily: F.fredoka, fontWeight: 600, fontSize: 52, color: '#e9e2d0', opacity: alt }}>Beşa 1 · Çil</div>
    </>
  );
};

// Kapı ve tandır kameraları dışarıda: konuşma balonu (yazı stili 4) konuşanın başını ekranda bulmak için de kullanır.
const kapiKam = (t) => kamera(t, [
  ['gelis', { x: 540, y: 820, s: 1.0 }],
  ['zengin', { x: 720, y: 830, s: 1.45 }, 1.6],
  ['taziye', { x: 600, y: 860, s: 1.12 }, 1.0],
  ['soru', { x: 430, y: 850, s: 1.25 }, 1.0],
  ['meyreman', { x: 720, y: 830, s: 1.4 }, 1.2],
]);
const rojinYuruyus = (t) => interpolate(t, [V.gelis.bas, V.gelis.bit - 0.4], [0, 1], KIS);
const rojinXAn = (t) => lerp(-140, 330, Easing.out(Easing.quad)(rojinYuruyus(t)));
const tandirKam = (t) => kamera(t, [
  ['ebe', { x: 430, y: 820, s: 1.32 }],
  ['sabah', { x: 550, y: 840, s: 1.1 }, 1.2],
  ['kim', { x: 720, y: 820, s: 1.32 }, 0.7],
  ['hedi', { x: 390, y: 800, s: 1.25 }, 0.6],
  [V.hedi.sesBas + 0.9, { x: 175, y: 660, s: 2.15 }, 1.8],
]);
const ekranda = (k, x, y, olcek = 1) => ({ x: 540 + (x - k.x) * k.s, y: 760 + (y - k.y) * k.s, s: k.s * olcek });
// Konuşanın başının (yüz ortası) ekrandaki yeri; yoksa null.
const kafa = (sahne, kim, t) => {
  if (sahne === 'kapi') { const k = kapiKam(t); if (kim === 'bese') return ekranda(k, 742, 752); if (kim === 'rojin') return ekranda(k, rojinXAn(t) + 6, 734); }
  if (sahne === 'tandir') { const k = tandirKam(t); if (kim === 'hece') return ekranda(k, 335, 766, 0.92); if (kim === 'rojin') return ekranda(k, 764, 734); }
  return null;
};

const Kapi = ({ t, f }) => {
  const p = rojinYuruyus(t);
  const rojinX = rojinXAn(t);
  const adim = p < 1 ? (t - V.gelis.bas) / 0.42 : 0;
  const kam = kapiKam(t);
  const kapiKapan = interpolate(t, [V.meyreman.bit - 0.8, V.meyreman.bit - 0.15], [0, 1], KIS);
  const anahtar = interpolate(t, [V.meyreman.sesBas + 1.0, V.meyreman.sesBas + 1.4, V.meyreman.sesBas + 2.3], [0, 1, 0], KIS);
  return (
    <KapiSahnesi f={f} kam={kam} rojinX={rojinX} adim={adim} kapiKapan={kapiKapan} anahtar={anahtar}
      rojinYuz={{ acik: konusma('rojin', t), kirp: kirp(f, 11), bakX: 4 }}
      beseYuz={{ acik: konusma('bese', t), kirp: kirp(f, 57) }} />
  );
};

const Tandir = ({ t, f }) => {
  const alev = 0.85 + 0.15 * Math.sin(f * 0.8) * Math.sin(f * 0.27);
  const kam = tandirKam(t);
  const golge = interpolate(t, [V.kim.bas, V.kim.bas + 0.6], [0, 1], KIS);
  return (
    <TandirSahnesi f={f} kam={kam} alev={alev} beseGolge={golge} parilti={0.75 + 0.25 * Math.sin(f / 4)}
      heceYuz={{ acik: konusma('hece', t), kirp: kirp(f, 23), bakX: t > V.hedi.sesBas + 0.3 ? -6 : 4 }}
      rojinYuz={{ acik: konusma('rojin', t), kirp: kirp(f, 71) }} />
  );
};

const Axur = ({ t, f }) => {
  const ac = interpolate(t, [V.xwedan.bas + 0.05, V.xwedan.bas + 0.95], [0, 1], KIS);
  const vurus = V.por.bit - 1.2;
  const kam = kamera(t, [
    [V.xwedan.bas, { x: 330, y: 830, s: 1.25 }],
    [V.xwedan.bas + 1.0, { x: 560, y: 860, s: 1.08 }, 2.2],
    ['por', { x: 748, y: 760, s: 2.4 }, 1.6],
    [vurus, { x: 748, y: 750, s: 2.85 }, 0.25],
  ]);
  const karar = interpolate(t, [vurus + 0.05, vurus + 0.9], [0, 1], KIS);
  const buhar = (x0, y0, k) => [0, 1, 2, 3, 4].map((i) => {
    const r = ((t * 38 + i * 52 + k * 17) % 260) / 260;
    return <ellipse key={`${k}${i}`} cx={x0 + i * 55 + Math.sin(t * 1.5 + i) * 10} cy={y0 - r * 260} rx={34 + r * 30} ry={26 + r * 22} fill="#eef3ff" opacity={0.42 * (1 - r)} />;
  });
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
      <defs>
        <filter id="ax-siluet"><feColorMatrix type="matrix" values="0 0 0 0 0.05  0 0 0 0 0.04  0 0 0 0 0.08  0 0 0 1 0" /></filter>
        <filter id="ax-buhar" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="12" /></filter>
        <linearGradient id="ax-isik" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#e8efff" stopOpacity="0.55" /><stop offset="1" stopColor="#e8efff" stopOpacity="0" /></linearGradient>
        <radialGradient id="ax-karanlik" cx="560" cy="820" r="900" gradientUnits="userSpaceOnUse"><stop offset="0.4" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#05030a" stopOpacity="0.8" /></radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="#120c0a" />
      <g transform={kamTransform(kam)}>
        <rect x={-400} y={-300} width={1880} height={1400} fill="#4a3324" />
        {Array.from({ length: 28 }, (_, i) => <rect key={i} x={-400 + i * 70} y={-300} width={4} height={1400} fill="#3b281b" />)}
        <rect x={-400} y={370} width={1880} height={30} fill="#2e1f14" />
        <rect x={850} y={450} width={90} height={60} fill="#cfe0ff" />
        <path d="M850 450 L 940 450 L 1060 1100 L 820 1100 Z" fill="#cfe0ff" opacity={0.12} />
        <rect x={-400} y={1090} width={1880} height={1400} fill="#5b452f" />
        {Array.from({ length: 40 }, (_, i) => <path key={i} d={`M${-200 + ((i * 97) % 1400)} ${1110 + ((i * 53) % 300)} l ${20 + (i % 3) * 8} -6`} stroke="#7d6340" strokeWidth={4} strokeLinecap="round" />)}
        <path d="M860 1100 Q 900 930 990 940 Q 1080 900 1160 960 L 1200 1100 Z" fill="#c9a24f" />
        <path d="M900 1000 l 40 -20 M960 980 l 30 10 M1020 960 l 40 -10 M940 1040 l 50 -6" stroke="#a8832f" strokeWidth={4} />
        <g transform="translate(360 1060) scale(0.82)"><Hesp renk="#8d8f98" koyu="#6e707a" yele="#2e2e36" orgu ter /></g>
        <g filter="url(#ax-buhar)">{buhar(220, 790, 1)}</g>
        <g transform="translate(600 1110)"><Hesp orgu ter kil /></g>
        <g filter="url(#ax-buhar)">{buhar(470, 790, 2)}</g>
        <rect x={40} y={640} width={210} height={460} fill="#e8efff" opacity={ac} />
        <path d={`M250 1100 L 40 1100 L 520 1260 L 900 1260 Z`} fill="url(#ax-isik)" opacity={ac * 0.6} />
        <g opacity={interpolate(ac, [0.3, 0.8], [0, 1], KIS)} transform="translate(150 1100) scale(0.92)" filter="url(#ax-siluet)"><Rojin yuz={{ kirp: false }} /></g>
        <rect x={40} y={640} width={210 * (1 - ac)} height={460} fill="#3b281b" />
        <rect x={30} y={628} width={230} height={14} fill="#2e1f14" />
        <rect x={-400} y={-300} width={1880} height={2800} fill="url(#ax-karanlik)" />
      </g>
      <rect width={1080} height={1920} fill="#000" opacity={karar} />
    </svg>
  );
};

// Kapanış = seçilen kart 2 (sonraki bölüm kancası + hikâye çağrısı), src/stiller/Kapanislar.jsx → KapanisKanca.
const Kapanis = ({ t, f }) => <KapanisKanca r={t - V.kapanis.bas} f={f} dbAn={V.kapanis.sesBas - V.kapanis.bas} />;

const SAHNE = { oda: (p) => <Oda {...p} />, koy: Koy, yaka: Yaka, baslik: Baslik, kapi: Kapi, tandir: Tandir, oda2: (p) => <Oda {...p} gece />, axur: Axur, kapanis: Kapanis };

// ------------------------------------------------------------------ Altyazı
const harfSay = (s) => s.replace(/[^\p{L}\p{N}]/gu, '').length;
const norm = (s) => s.toLocaleLowerCase('tr').replace(/[^\p{L}\p{N}]/gu, '');
const KELIME = Object.fromEntries(Z.vuruslar.filter((v) => v.klip).map((v) => {
  const parca = v.ses.metin.split(/\s+/).filter(Boolean);
  const toplam = parca.reduce((a, p) => a + harfSay(p), 0) || 1;
  const kirmizi = new Set((v.kirmizi || '').split(/\s+/).map(norm).filter(Boolean));
  let once = 0;
  return [v.id, parca.map((p) => {
    const z = v.sesBas + harfZamani(v.klip, once / toplam);
    once += harfSay(p);
    return { p, z, k: kirmizi.has(norm(p)) };
  })];
}));

const AltyaziCanli = ({ t }) => {
  const v = Z.vuruslar.find((x) => t >= x.bas && t < x.bit);
  if (!v || !v.klip || v.final) return null;
  const cik = interpolate(t, [v.bit - 0.2, v.bit], [1, 0], KIS);
  const trOp = interpolate(t, [v.sesBas - 0.1, v.sesBas + 0.25], [0, 1], KIS);
  const kim = ISIM[v.kim];
  return (
    <div style={{ position: 'absolute', top: 1178, left: 80, width: 860, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', opacity: cik }}>
      <div style={{ visibility: kim ? 'visible' : 'hidden', fontFamily: F.fredoka, fontWeight: 700, fontSize: 26, letterSpacing: '0.1em', color: '#fff', background: RENK[v.kim] || '#444', borderRadius: 30, padding: '4px 20px', marginBottom: 12, border: '3px solid #0b0b22' }}>{kim || '·'}</div>
      <div style={{ fontFamily: F.baloo, fontWeight: 800, fontSize: v.ses.metin.length > 30 ? 66 : 84, lineHeight: 1.18, WebkitTextStroke: '7px #0b0b22', paintOrder: 'stroke fill', textShadow: '0 4px 0 #0b0b22, 0 6px 18px rgba(0,0,0,0.45)' }}>
        {KELIME[v.id].map(({ p, z, k }, i) => {
          const o = interpolate(t, [z - 0.06, z + 0.08], [0, 1], KIS);
          return <span key={i} style={{ display: 'inline-block', opacity: o, transform: `translateY(${(1 - o) * 12}px)`, color: k ? '#ff6b5a' : '#fff', marginRight: '0.24em' }}>{p}</span>;
        })}
      </div>
      <div style={{ opacity: trOp, fontFamily: F.baloo, fontWeight: 700, fontSize: 38, lineHeight: 1.2, marginTop: 12, color: '#ffe9a8', WebkitTextStroke: '5px #0b0b22', paintOrder: 'stroke fill', textShadow: '0 3px 0 #0b0b22' }}>{v.tr}</div>
    </div>
  );
};

// Yazı stili 2 · SİNEMA: satır bir kerede, yarı saydam kutu; konuşan adı satır başında, anlatıcı italik.
const AltyaziSinema = ({ t }) => {
  const v = Z.vuruslar.find((x) => t >= x.bas && t < x.bit);
  if (!v || !v.klip || v.final) return null;
  const op = Math.min(interpolate(t, [v.sesBas - 0.1, v.sesBas + 0.08], [0, 1], KIS), interpolate(t, [v.bit - 0.18, v.bit], [1, 0], KIS));
  const kim = ISIM[v.kim];
  return (
    <div style={{ position: 'absolute', top: 1250, left: 80, width: 860, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, textAlign: 'center', opacity: op }}>
      <div style={{ fontFamily: MONT, fontWeight: 600, fontStyle: kim ? 'normal' : 'italic', fontSize: 50, color: '#fff', background: 'rgba(8,8,14,0.72)', padding: '10px 22px', borderRadius: 8, lineHeight: 1.25 }}>
        {kim && <span style={{ color: '#ff9fc4', fontWeight: 800, fontStyle: 'normal', fontSize: 32, letterSpacing: '0.08em', marginRight: 14 }}>{kim}</span>}{v.ses.metin}
      </div>
      <div style={{ fontFamily: MONT, fontWeight: 500, fontStyle: 'italic', fontSize: 32, color: '#e6e6e6', background: 'rgba(8,8,14,0.5)', padding: '6px 16px', borderRadius: 6 }}>{v.tr}</div>
    </div>
  );
};

// Yazı stili 3 · MASAL KİTABI: serif, kelimeler sesle yumuşakça belirir; isim "— BESÊ —"; altta yumuşak karartma.
const AltyaziMasal = ({ t }) => {
  const v = Z.vuruslar.find((x) => t >= x.bas && t < x.bit);
  const karart = <div style={{ position: 'absolute', left: 0, right: 0, top: 1100, height: 820, background: 'linear-gradient(transparent, rgba(10,8,20,0.72) 30%)' }} />;
  if (!v || !v.klip || v.final) return karart;
  const cik = interpolate(t, [v.bit - 0.2, v.bit], [1, 0], KIS);
  const kim = ISIM[v.kim];
  return (
    <>
      {karart}
      <div style={{ position: 'absolute', top: 1196, left: 80, width: 860, textAlign: 'center', opacity: cik }}>
        <div style={{ visibility: kim ? 'visible' : 'hidden', fontFamily: F.cinzel, fontWeight: 700, fontSize: 26, letterSpacing: '0.3em', color: '#e8c77a' }}>— {kim || '·'} —</div>
        <div style={{ fontFamily: F.cormorant, fontWeight: 700, fontSize: v.ses.metin.length > 30 ? 70 : 88, lineHeight: 1.1, color: '#fff4dc', marginTop: 8, textShadow: '0 3px 16px #000, 0 0 4px #000' }}>
          {KELIME[v.id].map(({ p, z, k }, i) => (
            <span key={i} style={{ opacity: interpolate(t, [z - 0.05, z + 0.2], [0, 1], KIS), color: k ? '#ff8a73' : undefined, marginRight: '0.25em' }}>{p}</span>
          ))}
        </div>
        <div style={{ opacity: interpolate(t, [v.sesBas, v.sesBas + 0.35], [0, 1], KIS), fontFamily: F.cormorant, fontWeight: 600, fontStyle: 'italic', fontSize: 42, color: '#e8c77a', marginTop: 10, textShadow: '0 2px 10px #000' }}>{v.tr}</div>
      </div>
    </>
  );
};

// Yazı stili 4 · KONUŞMA BALONU: karakter replikleri başının üstünde balonda (sığmazsa altta, kuyruk yukarı); anlatıcı sarı kutuda.
const AltyaziBalon = ({ t }) => {
  const v = Z.vuruslar.find((x) => t >= x.bas && t < x.bit);
  if (!v || !v.klip || v.final) return null;
  const pop = interpolate(t, [v.sesBas - 0.12, v.sesBas + 0.05], [0, 1], KIS);
  const cik = interpolate(t, [v.bit - 0.18, v.bit], [1, 0], KIS);
  const kim = ISIM[v.kim];
  const h = kim ? kafa(sahneAn(t).id, v.kim, t) : null;
  const icerik = (
    <>
      {kim && <div style={{ fontFamily: F.bangers, fontSize: 28, letterSpacing: '0.1em', color: '#b83a3a' }}>{kim}</div>}
      <div style={{ fontFamily: F.patrick, fontSize: 54, lineHeight: 1.08, color: '#111' }}>{v.ses.metin}</div>
      <div style={{ borderTop: '2px solid #ccc', margin: '8px 30px 0', paddingTop: 4, fontFamily: F.patrick, fontSize: 32, lineHeight: 1.1, color: '#666' }}>{v.tr}</div>
    </>
  );
  if (!h) {
    return (
      <div style={{ position: 'absolute', top: 1196, left: 110, width: 800, textAlign: 'center', background: '#f6d55c', border: '5px solid #111', boxShadow: '6px 6px 0 rgba(0,0,0,0.35)', padding: '14px 24px', opacity: cik, transform: `scale(${0.85 + 0.15 * pop})` }}>
        {icerik}
      </div>
    );
  }
  const W = 600;
  const satir = Math.ceil(v.ses.metin.length / 22) * 58 + Math.ceil(v.tr.length / 34) * 36 + 30 + 52;
  const kafaUst = h.y - 66 * h.s;
  const ustte = kafaUst - 50 - satir >= 330;
  const bx = Math.max(60 + W / 2, Math.min(1020 - W / 2, h.x));
  const kenarY = ustte ? kafaUst - 50 : 1180;
  const hedef = ustte ? { x: h.x, y: kafaUst - 6 } : { x: h.x, y: h.y + 60 * h.s };
  const kok = Math.max(bx - W / 2 + 60, Math.min(bx + W / 2 - 60, h.x + (ustte ? -20 : 20)));
  // Kuyruk konuşana doğru en çok 110 px uzar (alttaki balonda gövdeyi delen uzun diken olmasın).
  const dx = hedef.x - kok, dy = hedef.y - kenarY, L = Math.hypot(dx, dy) || 1, boy = Math.min(L, 110);
  const uc = { x: kok + (dx / L) * boy, y: kenarY + (dy / L) * boy };
  return (
    <div style={{ opacity: cik }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
        <path d={`M${kok - 24} ${kenarY} L ${uc.x} ${uc.y} L ${kok + 24} ${kenarY} Z`} fill="#fffdf6" stroke="#111" strokeWidth={5} strokeLinejoin="round" opacity={pop} />
      </svg>
      <div style={{ position: 'absolute', left: bx - W / 2, width: W, [ustte ? 'bottom' : 'top']: ustte ? 1920 - kenarY - 3 : kenarY - 3, textAlign: 'center', background: '#fffdf6', border: '5px solid #111', borderRadius: 26, padding: '12px 22px', transform: `scale(${0.8 + 0.2 * pop})`, transformOrigin: ustte ? 'bottom center' : 'top center', opacity: pop }}>
        {icerik}
      </div>
    </div>
  );
};

// Yazı stili 5 · KARAOKE (Reels): cümle ≤16 harflik parçalar halinde; parça, ilk kelimesi söylenince gelir; o an söylenen kelime
// sarı kutuda. Kalın büyük harf (Kürtçe büyük harf: i→I, î→Î; Türkçe 'İ' kuralı kullanılmaz).
const PARCALAR = Object.fromEntries(Object.entries(KELIME).map(([id, ks]) => {
  const gruplar = [];
  let g = [];
  for (const k of ks) {
    const uzunluk = [...g, k].map((x) => x.p).join(' ').length;
    const noktalama = g.length && /[.,?!…]$/.test(g[g.length - 1].p);
    if (g.length && (uzunluk > 16 || noktalama)) { gruplar.push(g); g = []; }
    g.push(k);
  }
  if (g.length) gruplar.push(g);
  return [id, gruplar];
}));
const AltyaziKaraoke = ({ t }) => {
  const v = Z.vuruslar.find((x) => t >= x.bas && t < x.bit);
  if (!v || !v.klip || v.final) return null;
  const gruplar = PARCALAR[v.id];
  let gi = 0;
  gruplar.forEach((g, i) => { if (t >= g[0].z - 0.05) gi = i; });
  const grup = gruplar[gi];
  const hepsi = KELIME[v.id];
  const simdiki = t <= v.sesBit + 0.05 ? hepsi.reduce((s, k, i) => (t >= k.z - 0.03 ? i : s), -1) : -1;
  const ilk = hepsi.indexOf(grup[0]);
  const gir = interpolate(t, [grup[0].z - 0.08, grup[0].z + 0.06], [0, 1], KIS);
  const cik = interpolate(t, [v.bit - 0.18, v.bit], [1, 0], KIS);
  const kim = ISIM[v.kim];
  return (
    <div style={{ position: 'absolute', top: 1180, left: 60, width: 900, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', opacity: cik }}>
      <div style={{ visibility: kim ? 'visible' : 'hidden', fontFamily: MONT, fontWeight: 800, fontSize: 26, color: '#fff', background: RENK[v.kim] || '#444', padding: '4px 16px', borderRadius: 6, marginBottom: 14, letterSpacing: '0.12em' }}>{kim || '·'}</div>
      <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 68, lineHeight: 1.25, color: '#fff', WebkitTextStroke: '6px #000', paintOrder: 'stroke fill', opacity: gir, transform: `scale(${0.92 + 0.08 * gir})` }}>
        {grup.map((k, j) => {
          const vurgu = ilk + j === simdiki;
          return (
            <span key={j} style={{
              display: 'inline-block', padding: '0 12px', margin: '0 6px', borderRadius: 10,
              ...(vurgu
                ? { background: '#ffd400', color: '#111', WebkitTextStroke: '0', transform: 'scale(1.06) rotate(-2deg)' }
                : { color: k.k ? '#ff6b5a' : '#fff' }),
            }}>{k.p.toUpperCase()}</span>
          );
        })}
      </div>
      <div style={{ opacity: interpolate(t, [v.sesBas - 0.1, v.sesBas + 0.25], [0, 1], KIS), fontFamily: MONT, fontWeight: 600, fontSize: 32, color: 'rgba(255,255,255,0.92)', marginTop: 14, WebkitTextStroke: '4px #000', paintOrder: 'stroke fill' }}>{v.tr}</div>
    </div>
  );
};

// ------------------------------------------------------------------ Ses
const DIS = new Set(['koy', 'kapi', 'tandir', 'kapanis']);
const sahneAn = (t) => SAHNELER.find((s) => t >= s.bas && t < s.bit) || SAHNELER[SAHNELER.length - 1];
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
      const taban = s.id === 'baslik' ? 0.2 : DIS.has(s.id) ? 0.32 : 0.11;
      return taban * (1 - 0.45 * sesOrani(t)) * interpolate(t, [0, 1.2, Z.toplam - 1, Z.toplam], [0, 1, 1, 0], KIS);
    }} />
    <Audio src={staticFile(`muzik/${SENARYO.muzik.dosya}`)} volume={(fr) => SENARYO.muzik.ses * (1 - 0.5 * sesOrani(fr / FPS))} />
  </>
);

// yazi: yazı stili (1 şimdiki · 2 sinema · 3 masal kitabı · 4 konuşma balonu), bkz. src/stiller/YaziStilleri.jsx
const ALTYAZI = { 1: AltyaziCanli, 2: AltyaziSinema, 3: AltyaziMasal, 4: AltyaziBalon, 5: AltyaziKaraoke };
// yalin: yazısız kare (2. bölümün "önceki bölüm" görüntüleri için; Derzi-1-Yalin kompozisyonu).
export const Derzi1 = ({ yazi = 2, yalin = false, sessiz = false }) => { // 2 = sinema: kullanıcının seçtiği standart (2026-12-05)
  const f = useCurrentFrame();
  const t = f / FPS;
  const s = sahneAn(t);
  const Sahne = SAHNE[s.id];
  const op = Math.max(0, Math.min(1, (t - s.bas) / 0.3, (s.bit - t) / 0.3));
  const Alt = ALTYAZI[yazi] || AltyaziCanli;
  const yaziGorunur = yalin || s.id === 'baslik' || s.id === 'kapanis' ? 0 : 1;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <AbsoluteFill style={{ opacity: op }}><Sahne t={t} f={f} /></AbsoluteFill>
      <UstBaslik stil={yazi} op={yaziGorunur} />
      {yaziGorunur ? <Alt t={t} /> : null}
      {!sessiz && <Sesler />}
    </AbsoluteFill>
  );
};
