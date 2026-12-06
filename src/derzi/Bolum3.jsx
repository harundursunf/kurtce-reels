import React from 'react';
// Derzî · Beşa 3 · "Lêpirsîn" · video (motor.jsx). Sahneler: oda · onceki · baslik · kacis (ahırdan kaçış, lamba düşer) · gece (oda,
// Rojîn beşik başında) · sabah · kalo (Kalo'nun odası) · hews (avlu, odun kıran Ferhat) · zelal (pencere, bez bebek, tırnak izleri) ·
// sindoq (Besê'nin odası, sandık, yazmaya sarılı iğne, arkada Besê) · vala (boş beşik) · kapanis (kanca: kundak tutan meyreman).
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import sesVeri from '../veri/derzi-03-ses.json';
import { SENARYO, ISIM } from '../senaryo/derzi-03.js';
import { FPS } from '../zaman.js';
import { F } from '../stiller/ortak.jsx';
import { motor, KIS, lerp, kirp } from './motor.jsx';
import { Rojin, Bese, Ferhat, Kalo, Zelal } from './kisiler.jsx';
import { Dergus, Lamba, Hesp, Sindoq } from './esyalar.jsx';
import { Kar, KarDam, Kiris, Parilti, kamTransform } from './Bolum1Kareler.jsx';
import { Ahir } from './Bolum2.jsx';
import { UstBaslik } from './YaziKatmani.jsx';
import { KapanisKanca } from '../stiller/Kapanislar.jsx';

const M = motor(SENARYO, sesVeri, { ISIM, DIS: ['hews', 'kapanis'] });
const { V, kamera, konusma, sahneAn, AltyaziSinema, Sesler, KELIME } = M;
export const DERZI3_SURE = M.SURE;
const kelimeAni = (id, kelime) => (KELIME[id].find((k) => k.p.toLocaleLowerCase('tr').startsWith(kelime)) || KELIME[id][0]).z;
const SVG = ({ children, bg = '#000' }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}><rect width={1080} height={1920} fill={bg} />{children}</svg>
);
const adimZip = (t, t0, hiz = 0.45, boy = 8) => -Math.abs(Math.sin(((t - t0) / hiz) * Math.PI)) * boy;

// ------------------------------------------------------------------ Ortak oda (beşikli). ton: 'gece' | 'sabah' | 'aksam'
export const OdaArka = ({ kam, ton = 'gece', titre = 1, aci = 0, bos = false, pencereAcik = false, f = 0, children }) => {
  const duvar = ton === 'sabah' ? '#8a6a50' : ton === 'aksam' ? '#4a4560' : '#5a4032';
  const pencere = ton === 'sabah' ? '#cfe0ff' : '#1b2450';
  return (
    <g transform={kamTransform(kam)}>
      <defs>
        <radialGradient id="b3o-lamba" cx="130" cy="640" r="760" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ffcf73" stopOpacity={(ton === 'sabah' ? 0.15 : 0.5) * titre} /><stop offset="0.45" stopColor="#ffb85a" stopOpacity="0.1" /><stop offset="1" stopColor="#ffb85a" stopOpacity="0" /></radialGradient>
        <radialGradient id="b3o-kar" cx="420" cy="820" r="980" gradientUnits="userSpaceOnUse"><stop offset="0.35" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#05030a" stopOpacity={ton === 'sabah' ? 0.45 : 0.88} /></radialGradient>
      </defs>
      <rect x={-400} y={250} width={1880} height={840} fill={duvar} />
      <rect x={-400} y={-300} width={1880} height={560} fill="#24180f" />
      {Array.from({ length: 15 }, (_, i) => <rect key={i} x={-300 + i * 130} y={250} width={34} height={32} fill="#3a2616" />)}
      <rect x={718} y={508} width={184} height={204} fill="#3a2616" />
      <rect x={730} y={520} width={160} height={180} fill={pencere} />
      {pencereAcik ? (
        <g>
          <path d={`M730 520 L ${790 + Math.sin(f / 6) * 20} 520 L ${770 + Math.sin(f / 5) * 26} 700 L 730 700 Z`} fill="#d8cfc0" opacity={0.85} />
          {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={760 + ((i * 47 + f * 2.2) % 300) - 80} cy={540 + ((i * 61 + f * 1.6) % 420)} r={3} fill="#fff" opacity={0.8} />)}
        </g>
      ) : (
        <g>
          <path d="M730 650 Q 810 640 890 655 L 890 700 L 730 700 Z" fill={ton === 'sabah' ? '#f4f7fc' : '#c6cfe8'} />
          <rect x={806} y={520} width={8} height={180} fill="#3a2616" /><rect x={730} y={606} width={160} height={8} fill="#3a2616" />
        </g>
      )}
      {ton === 'sabah' && <path d="M730 520 L 890 520 L 1000 1180 L 560 1180 Z" fill="#fff6dc" opacity={0.12} />}
      <path d="M70 724 L 70 604 Q 130 542 190 604 L 190 724 Z" fill="#2f2219" />
      <g transform="translate(130 720)"><Lamba titre={ton === 'sabah' ? 0.4 : titre} /></g>
      <rect x={-400} y={1080} width={1880} height={1400} fill="#2e211b" />
      <path d="M120 1124 L 980 1124 L 1060 1310 L 40 1310 Z" fill="#8c2a26" />
      {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${200 + i * 115} 1190 l 26 26 l -26 26 l -26 -26 Z`} fill="#f2cc8f" opacity={0.8} />)}
      <g transform="translate(600 1112)"><Dergus aci={aci} bos={bos} /></g>
      {children}
      <rect x={-400} y={-300} width={1880} height={2800} fill="url(#b3o-lamba)" />
      <rect x={-400} y={-300} width={1880} height={2800} fill="url(#b3o-kar)" />
    </g>
  );
};

// ------------------------------------------------------------------ 1 · ODA (açılış)
const Oda = ({ t, f }) => (
  <SVG bg="#120c0a">
    <OdaArka kam={kamera(t, [[0, { x: 560, y: 900, s: 1.15 }], [0.2, { x: 590, y: 930, s: 1.32 }, 3.0]])} aci={Math.sin(t * 2.4) * 5} titre={0.85 + 0.15 * Math.sin(f * 0.6) * Math.sin(f * 0.23)} />
  </SVG>
);

// ------------------------------------------------------------------ 2 · ÖNCEKİ BÖLÜM (2. bölümden iki kare)
const Onceki = ({ t }) => {
  const v = V.onceki;
  const gec = kelimeAni('onceki', 'û') - 0.1;
  const i = t < gec ? 0 : 1;
  const bas = i ? gec : v.bas, bit = i ? v.bit : gec;
  const r = (t - bas) / (bit - bas);
  const flas = interpolate(t - bas, [0, 0.14], [1, 0], KIS);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Img src={staticFile(`derzi/onceki3-${i + 1}.png`)} style={{ position: 'absolute', width: 1080, height: 1920, transform: `scale(${1.04 + 0.06 * r})`, filter: 'sepia(0.55) saturate(0.7) contrast(1.05) brightness(0.85)' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 45%, transparent 40%, rgba(0,0,0,0.78))' }} />
      <AbsoluteFill style={{ background: '#fff', opacity: flas * 0.45 }} />
      <div style={{ position: 'absolute', top: 370, left: 0, right: 0, textAlign: 'center' }}>
        <span style={{ fontFamily: F.fredoka, fontWeight: 700, fontSize: 30, letterSpacing: '0.3em', color: '#fff', border: '3px solid #d93a2b', padding: '6px 20px', background: 'rgba(0,0,0,0.45)' }}>BEŞA BERÊ</span>
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 3 · BAŞLIK
const Baslik = ({ t, f }) => {
  const t0 = V.baslik.bas + 0.15;
  const p = interpolate(t, [t0, t0 + 0.45], [0, 1], KIS);
  const olcek = 1.4 - 0.4 * Easing.out(Easing.back(1.6))(p);
  const alt = interpolate(t, [t0 + 0.5, t0 + 0.9], [0, 1], KIS);
  return (
    <>
      <SVG bg="#050407">
        <defs><radialGradient id="b3b-k" cx="540" cy="760" r="620" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#5a0d12" stopOpacity={0.55 * p} /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient></defs>
        <rect width={1080} height={1920} fill="url(#b3b-k)" />
        <g opacity={p}>
          <line x1={170} y1={1000} x2={910} y2={560} stroke="#cfd6df" strokeWidth={7} strokeLinecap="round" />
          <ellipse cx={878} cy={579} rx={5} ry={14} fill="#050407" transform="rotate(-59 878 579)" />
          <Parilti x={895} y={570} s={1.1 + 0.3 * Math.sin(f / 3)} op={0.9} />
        </g>
        <Kar f={f} seed="b3b" n={40} hiz={1} />
      </SVG>
      <div style={{ position: 'absolute', top: 560, left: 0, right: 0, textAlign: 'center', fontFamily: F.fredoka, fontWeight: 700, fontSize: 32, letterSpacing: '0.3em', color: '#ffd36b', opacity: alt }}>HEBÛ TUNE BÛ</div>
      <div style={{ position: 'absolute', top: 610, left: 0, right: 0, textAlign: 'center', fontFamily: F.baloo, fontWeight: 800, fontSize: 230, lineHeight: 1, color: '#fff', letterSpacing: '0.04em', opacity: p, transform: `scale(${olcek})`, WebkitTextStroke: '6px #0b0b22', paintOrder: 'stroke fill', textShadow: '0 0 40px rgba(217,58,43,0.55)' }}>DERZÎ</div>
      <div style={{ position: 'absolute', top: 880, left: 0, right: 0, textAlign: 'center', fontFamily: F.fredoka, fontWeight: 600, fontSize: 52, color: '#e9e2d0', opacity: alt }}>Beşa 3 · Lêpirsîn</div>
    </>
  );
};

// ------------------------------------------------------------------ 4 · KAÇIŞ (gece ahırı; lamba düşer, söner)
const Kacis = ({ t, f }) => {
  const v = V.revi;
  const p = interpolate(t, [v.bas, v.bit], [0, 1], KIS);
  const rx = lerp(780, -260, p);
  const dus = v.sesBas + 1.5;
  const dusX = lerp(780, -260, interpolate(dus, [v.bas, v.bit], [0, 1], KIS)) - 66;
  const d = interpolate(t, [dus, dus + 0.35], [0, 1], { ...KIS, easing: Easing.in(Easing.quad) });
  const sonuk = interpolate(t, [dus + 0.3, dus + 0.6], [1, 0], KIS);
  const elde = t < dus;
  const titre = 0.85 + 0.15 * Math.sin(f * 0.9);
  const lx = elde ? rx - 66 : dusX, ly = elde ? 1150 - 210 : lerp(940, 1130, d);
  const kam = kamera(t, [[v.bas, { x: 700, y: 840, s: 1.25 }], [v.bas + 0.2, { x: 300, y: 840, s: 1.15 }, v.bit - v.bas - 0.2]]);
  return (
    <SVG bg="#07060b">
      <defs>
        <radialGradient id="b3k-l" cx={lx} cy={ly} r="420" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ffb85a" stopOpacity={0.55 * titre * (elde ? 1 : sonuk)} /><stop offset="1" stopColor="#ffb85a" stopOpacity="0" /></radialGradient>
        <radialGradient id="b3k-k" cx={lx} cy={ly} r="900" gradientUnits="userSpaceOnUse"><stop offset="0.2" stopColor="#000" stopOpacity={elde ? 0 : 0.4 * (1 - sonuk)} /><stop offset="1" stopColor="#020205" stopOpacity="0.92" /></radialGradient>
      </defs>
      <g transform={kamTransform(kam)}>
        <Ahir gece>
          <rect x={40} y={640} width={210} height={460} fill="#120f18" />
          <g transform="translate(300 1050) scale(0.8)"><Hesp renk="#26232f" koyu="#1d1a24" yele="#0e0c12" orgu /></g>
          <g transform="translate(470 1110)"><Hesp renk="#2a2633" koyu="#211e2a" yele="#0e0c12" orgu /></g>
          <rect x={820} y={640} width={180} height={470} fill="#2a2230" />
          <rect x={903} y={650} width={4} height={450} fill="#9fb39a" opacity={0.5 + 0.3 * Math.abs(Math.sin(f * 0.3))} />
          <g transform={`translate(${rx} ${1150 + adimZip(t, v.bas, 0.24, 12)}) scale(-1 1)`}>
            <Rojin el={elde ? 'lamba' : null} titre={titre} yuz={{ kas: 'korku', agiz: 'fisilti', bakX: 5 }} />
          </g>
          {!elde && <g transform={`translate(${lx} ${ly}) rotate(${85 * d})`}><Lamba titre={sonuk} /></g>}
        </Ahir>
        <rect x={-400} y={-300} width={1880} height={2800} fill="url(#b3k-l)" />
        <rect x={-400} y={-300} width={1880} height={2800} fill="url(#b3k-k)" />
      </g>
    </SVG>
  );
};

// ------------------------------------------------------------------ 5–6 · GECE ve SABAH (oda)
const Gece = ({ t, f }) => (
  <SVG bg="#120c0a">
    <OdaArka kam={kamera(t, [[V.berdergus.bas, { x: 460, y: 860, s: 1.1 }], [V.berdergus.bas + 0.1, { x: 420, y: 820, s: 1.35 }, 3.2]])} titre={0.85 + 0.15 * Math.sin(f * 0.6)} aci={Math.sin(t * 1.3) * 1.2}>
      <g transform="translate(300 1152)"><Rojin yuz={{ kas: 'korku', agiz: 'duz', bakX: 6, kirp: kirp(f, 30) }} /></g>
    </OdaArka>
  </SVG>
);
const Sabah = ({ t, f }) => {
  const don = t > V.biryar.sesBas + 1.0;
  return (
    <SVG bg="#2a1d14">
      <OdaArka ton="sabah" kam={kamera(t, [[V.biryar.bas, { x: 520, y: 880, s: 1.05 }], [V.biryar.bas + 0.2, { x: 330, y: 800, s: 1.55 }, 3.2]])}>
        <g transform={`translate(300 1152) scale(${don ? -1 : 1} 1)`}><Rojin yuz={{ kas: don ? 'sert' : 'endise', agiz: 'duz', kirp: kirp(f, 30) }} /></g>
      </OdaArka>
    </SVG>
  );
};

// ------------------------------------------------------------------ 7 · KALO'NUN ODASI
const KaloOda = ({ t, f }) => {
  const beseOp = interpolate(t, [V.k5.bas - 0.3, V.k5.bas + 0.2], [0, 1], KIS);
  const el = interpolate(t, [V.k4.sesBas - 0.2, V.k4.sesBas + 0.6], [0, 1], KIS) * interpolate(t, [V.k5.bas, V.k5.bas + 0.6], [1, 0], KIS);
  const kam = kamera(t, [
    ['k1', { x: 480, y: 820, s: 1.1 }],
    ['k2', { x: 640, y: 780, s: 1.6 }, 0.8],
    ['k3', { x: 360, y: 800, s: 1.4 }, 0.7],
    ['k4', { x: 620, y: 790, s: 1.7 }, 0.7],
    ['k5', { x: 300, y: 820, s: 1.2 }, 0.7],
  ]);
  return (
    <SVG bg="#2a1d14">
      <defs><radialGradient id="b3ka-v" cx="560" cy="840" r="950" gradientUnits="userSpaceOnUse"><stop offset="0.4" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#05030a" stopOpacity="0.75" /></radialGradient></defs>
      <g transform={kamTransform(kam)}>
        <rect x={-400} y={250} width={1880} height={840} fill="#8a6e54" />
        <rect x={-400} y={-300} width={1880} height={560} fill="#2a1c12" />
        {Array.from({ length: 15 }, (_, i) => <rect key={i} x={-300 + i * 130} y={250} width={34} height={32} fill="#3e2a1a" />)}
        <rect x={60} y={620} width={190} height={480} fill="#1a110b" /><rect x={50} y={606} width={210} height={16} fill="#3e2a1a" />
        <rect x={780} y={480} width={120} height={100} fill="#3e2a1a" /><rect x={790} y={490} width={100} height={80} fill="#cfe0ff" />
        <path d="M790 490 L 890 490 L 1000 1120 L 700 1120 Z" fill="#fff6dc" opacity={0.1} />
        <rect x={-400} y={1080} width={1880} height={1400} fill="#3e2c20" />
        <g opacity={beseOp} transform="translate(155 1100) scale(0.98)"><Bese yuz={{ acik: konusma('bese', t), kirp: kirp(f, 57) }} /></g>
        <g transform="translate(660 1150) scale(-1 1)"><Kalo elKalk={el} titre={f * 0.9} yuz={{ acik: konusma('kalo', t), kirp: kirp(f, 13) }} /></g>
        <g transform="translate(330 1152)"><Rojin yuz={{ acik: konusma('rojin', t), kirp: kirp(f, 71), kas: 'endise', bakX: 5 }} /></g>
        <rect x={-400} y={-300} width={1880} height={2800} fill="url(#b3ka-v)" />
      </g>
    </SVG>
  );
};

// ------------------------------------------------------------------ 8 · AVLU (odun kıran Ferhat)
const VURUSLAR = () => [V.hews.bas + 0.4, V.hews.bas + 1.5, V.hews.bas + 2.6, V.f2.bas + 0.15];
const baltaDeger = (t) => {
  const vs = VURUSLAR();
  if (t >= V.f3.bas) return null;
  const once = vs.filter((x) => x <= t).pop(), sonra = vs.find((x) => x > t);
  if (sonra != null && sonra - t < 0.16) return (sonra - t) / 0.16;
  if (once != null && t - once < 0.55) return Easing.out(Easing.quad)((t - once) / 0.55);
  return once == null && t < vs[0] - 0.16 ? 1 : 1;
};
const Hews = ({ t, f }) => {
  const b = baltaDeger(t);
  const kutukte = t >= V.f3.bas;
  const hatira = interpolate(t, [V.f8.sesBas + 1.4, V.f8.sesBas + 1.7, V.f8.bit - 0.1, V.f8.bit + 0.1], [0, 1, 1, 0], KIS);
  const kam = kamera(t, [
    ['hews', { x: 470, y: 840, s: 1.1 }],
    ['f1', { x: 760, y: 800, s: 1.35 }, 0.7],
    ['f2', { x: 440, y: 790, s: 1.4 }, 0.7],
    ['f3', { x: 780, y: 800, s: 1.4 }, 0.7],
    ['f4', { x: 430, y: 790, s: 1.55 }, 0.8],
    ['f6', { x: 790, y: 790, s: 1.5 }, 0.5],
    ['f7', { x: 600, y: 820, s: 1.15 }, 0.8],
    ['f8', { x: 430, y: 790, s: 1.6 }, 1.5],
    ['f9', { x: 790, y: 780, s: 1.7 }, 0.5],
  ]);
  return (
    <SVG bg="#c9d3e3">
      <defs>
        <linearGradient id="b3h-g" x1="0" y1="0" x2="0" y2="900" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#8c9ab5" /><stop offset="1" stopColor="#d8dfe9" /></linearGradient>
        <linearGradient id="b3h-k" x1="0" y1="1000" x2="0" y2="1920" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#e9eef6" /><stop offset="1" stopColor="#aab6cf" /></linearGradient>
      </defs>
      <g transform={kamTransform(kam)}>
        <rect x={-400} y={-300} width={1880} height={1400} fill="url(#b3h-g)" />
        <rect x={-420} y={560} width={760} height={460} fill="#a87a5a" />
        <rect x={-430} y={530} width={780} height={34} fill="#5a3b28" /><KarDam x={-434} y={532} w={788} /><Kiris x0={-400} x1={330} y={576} renk="#4d2a17" />
        <rect x={120} y={700} width={110} height={100} fill="#3e2a1a" /><rect x={130} y={710} width={90} height={80} fill="#ffd36b" opacity={0.6} />
        <rect x={340} y={820} width={1140} height={200} fill="#8a8698" />
        <g stroke="#75718a" strokeWidth={3} fill="none"><path d="M340 870 L 1480 870 M340 920 L 1480 920 M340 970 L 1480 970 M420 820 L 420 870 M600 870 L 600 920 M800 820 L 800 870 M980 920 L 980 970" /></g>
        <KarDam x={336} y={820} w={1140} />
        <path d="M-400 1010 Q 300 990 600 1012 T 1480 1005 L1480 2400 L-400 2400 Z" fill="url(#b3h-k)" />
        {Array.from({ length: 12 }, (_, i) => {
          const x = 70 + (i % 4) * 52 + (Math.floor(i / 4) % 2) * 26, y = 1100 - Math.floor(i / 4) * 46;
          return <g key={i}><circle cx={x} cy={y} r={24} fill="#8a5a34" /><circle cx={x} cy={y} r={14} fill="#b98a5a" /><circle cx={x} cy={y} r={5} fill="#8a5a34" /></g>;
        })}
        <path d="M520 1150 L 520 1060 Q 575 1046 630 1060 L 630 1150 Z" fill="#7a4e2c" />
        <ellipse cx={575} cy={1060} rx={55} ry={14} fill="#b98a5a" />
        {[[480, 1170, -20], [680, 1160, 30], [700, 1185, 70]].map(([x, y, a], i) => <rect key={i} x={x} y={y} width={60} height={20} rx={6} fill="#a87a4c" transform={`rotate(${a} ${x} ${y})`} />)}
        {kutukte && (
          <g>
            <line x1={575} y1={1058} x2={600} y2={930} stroke="#8a5a34" strokeWidth={9} strokeLinecap="round" />
            <path d="M553 1068 L 597 1040 Q 610 1062 592 1080 Z" fill="#9aa0a8" stroke="#5f656e" strokeWidth={2} />
          </g>
        )}
        <g transform="translate(400 1160) scale(1.05)">
          <Ferhat balta={b} yuz={{ acik: konusma('ferhat', t), kirp: kirp(f, 33), kas: t >= V.f4.bas ? 'endise' : 'sert', bakY: t >= V.f4.bas ? 3 : 0 }} />
        </g>
        <g transform="translate(830 1160) scale(-1 1)"><Rojin yuz={{ acik: konusma('rojin', t), kirp: kirp(f, 11), kas: t >= V.f9.bas ? 'korku' : 'sert' }} /></g>
      </g>
      <Kar f={f} seed="b3h" n={50} hiz={0.9} />
      {hatira > 0 && (
        <g opacity={hatira}>
          <rect width={1080} height={1920} fill="#05040a" opacity={0.82} />
          <rect x={430} y={420} width={220} height={420} fill="#120d0a" stroke="#3a2a1c" strokeWidth={6} />
          <path d="M470 840 C 480 700, 520 620, 540 560 C 560 620, 600 700, 610 840 Z" fill="#000" />
          <Parilti x={590} y={680} s={1.2 + 0.3 * Math.sin(f / 2)} />
        </g>
      )}
    </SVG>
  );
};

// ------------------------------------------------------------------ 9 · ZELAL (akşam, pencere)
const ZelalSahne = ({ t, f }) => {
  const don = t >= V.z1.bas + 0.3;
  const yakin = interpolate(t, [V.z5.bas, V.z5.bas + 0.6], [0, 1], KIS);
  const iz = interpolate(t, [V.z3.sesBas + 0.6, V.z3.sesBas + 1.4], [0, 1], KIS);
  const kam = kamera(t, [
    ['zelal0', { x: 640, y: 880, s: 1.15 }],
    ['z1', { x: 400, y: 800, s: 1.3 }, 0.7],
    ['z2', { x: 660, y: 900, s: 1.6 }, 0.6],
    ['z3', { x: 760, y: 780, s: 1.35 }, 0.8],
    ['z4', { x: 660, y: 900, s: 1.7 }, 0.7],
    ['z5', { x: 540, y: 850, s: 1.3 }, 0.6],
  ]);
  return (
    <SVG bg="#141325">
      <defs>
        <radialGradient id="b3z-l" cx="130" cy="640" r="760" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ffcf73" stopOpacity="0.4" /><stop offset="1" stopColor="#ffb85a" stopOpacity="0" /></radialGradient>
        <radialGradient id="b3z-v" cx="560" cy="860" r="980" gradientUnits="userSpaceOnUse"><stop offset="0.35" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#05030a" stopOpacity="0.85" /></radialGradient>
      </defs>
      <g transform={kamTransform(kam)}>
        <rect x={-400} y={250} width={1880} height={840} fill="#4a4560" />
        <rect x={-400} y={-300} width={1880} height={560} fill="#1c1626" />
        <rect x={738} y={468} width={224} height={284} fill="#2a2234" />
        <rect x={750} y={480} width={200} height={260} fill="#101a3a" />
        <rect x={750} y={480} width={200} height={260} fill="#dfe8f5" opacity={0.18} />
        <g opacity={iz} stroke="#e9eef7" strokeWidth={4} strokeLinecap="round" fill="none">
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M${790 + i * 26} ${520 + i * 4} L ${770 + i * 30} ${700 - i * 6}`} />)}
        </g>
        <rect x={846} y={480} width={8} height={260} fill="#2a2234" /><rect x={750} y={604} width={200} height={8} fill="#2a2234" />
        <path d="M70 724 L 70 604 Q 130 542 190 604 L 190 724 Z" fill="#241c2c" />
        <g transform="translate(130 720)"><Lamba titre={0.9 + 0.1 * Math.sin(f * 0.6)} /></g>
        <rect x={-400} y={1080} width={1880} height={1400} fill="#24202e" />
        <path d="M200 1124 L 980 1124 L 1050 1300 L 130 1300 Z" fill="#6b2f63" />
        <g transform={`translate(680 1170) scale(${don ? -1.25 : 1.25} 1.25)`}>
          <Zelal orgu={don ? 0 : (t * 1.4) % 1} yuz={{ acik: konusma('zelal', t), kirp: kirp(f, 41), bakX: 3 }} />
        </g>
        <g transform={`translate(${lerp(330, 470, yakin)} 1160)`}><Rojin yuz={{ acik: konusma('rojin', t), kirp: kirp(f, 11), kas: t >= V.z4.bas ? 'korku' : 'endise' }} /></g>
        <rect x={-400} y={-300} width={1880} height={2800} fill="url(#b3z-l)" />
        <rect x={-400} y={-300} width={1880} height={2800} fill="url(#b3z-v)" />
      </g>
    </SVG>
  );
};

// ------------------------------------------------------------------ 10 · SANDIK (Besê'nin odası, gece)
const SindoqSahne = ({ t, f }) => {
  const gir = interpolate(t, [V.ode.bas, V.ode.bit - 0.5], [0, 1], KIS);
  const rx = lerp(-160, 300, Easing.out(Easing.quad)(gir));
  const ac = interpolate(t, [V.sindoq.bas + 0.2, V.sindoq.bas + 1.0], [0, 1], KIS);
  const yazma = interpolate(t, [V.lacik.sesBas + 0.1, V.lacik.sesBas + 1.1], [0, 1], KIS);
  const derziAn = kelimeAni('lacik', 'derzî');
  const parilti = interpolate(t, [derziAn - 0.1, derziAn + 0.25, derziAn + 1.5], [0, 1, 0.7], KIS);
  const bese = interpolate(t, [V.bese2.bas - 0.2, V.bese2.bas + 0.5], [0, 1], KIS);
  const titre = 0.85 + 0.15 * Math.sin(f * 0.8) * Math.sin(f * 0.27);
  const lx = rx + 66, ly = 1152 - 210;
  const kam = kamera(t, [
    ['ode', { x: 480, y: 860, s: 1.05 }],
    ['sindoq', { x: 520, y: 980, s: 1.6 }, 1.0],
    ['lacik', { x: 510, y: 990, s: 2.2 }, 1.2],
    ['rderzi', { x: 340, y: 780, s: 1.7 }, 0.5],
    ['bese2', { x: 230, y: 820, s: 1.2 }, 0.5],
  ]);
  return (
    <SVG bg="#07060b">
      <defs>
        <radialGradient id="b3s-l" cx={lx} cy={ly} r="480" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ffb85a" stopOpacity={0.55 * titre} /><stop offset="0.5" stopColor="#ffb85a" stopOpacity="0.12" /><stop offset="1" stopColor="#ffb85a" stopOpacity="0" /></radialGradient>
        <radialGradient id="b3s-k" cx={lx} cy={ly} r="950" gradientUnits="userSpaceOnUse"><stop offset="0.2" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#020205" stopOpacity="0.9" /></radialGradient>
      </defs>
      <g transform={kamTransform(kam)}>
        <rect x={-400} y={250} width={1880} height={840} fill="#2c2532" />
        <rect x={-400} y={-300} width={1880} height={560} fill="#14101a" />
        <rect x={860} y={500} width={110} height={100} fill="#1c1626" /><rect x={870} y={510} width={90} height={80} fill="#2a3a6a" />
        <path d="M870 510 L 960 510 L 1060 1100 L 820 1100 Z" fill="#9fb3e0" opacity={0.08} />
        <rect x={-400} y={1080} width={1880} height={1400} fill="#1e1814" />
        <path d="M720 1130 L 1080 1130 L 1080 1200 L 700 1200 Z" fill="#6b2f63" />
        <path d={bese > 0.5 ? 'M740 1130 Q 880 1120 1060 1132 L 1060 1160 L 740 1160 Z' : 'M740 1130 Q 820 1060 900 1080 Q 980 1060 1060 1110 L 1060 1160 L 740 1160 Z'} fill="#3b2a4a" />
        {bese <= 0.5 && <g><ellipse cx={760} cy={1092} rx={34} ry={26} fill="#221c26" />{[0, 1, 2, 3].map((i) => <circle key={i} cx={740 + i * 12} cy={1076 - Math.sin((Math.PI * i) / 3) * 4} r={4} fill="#f2c14e" />)}</g>}
        <g transform="translate(520 1150) scale(1.05)"><Sindoq ac={ac} yazma={yazma} parilti={parilti} /></g>
        <defs><filter id="b3s-golge"><feComponentTransfer><feFuncR type="linear" slope="0.5" /><feFuncG type="linear" slope="0.47" /><feFuncB type="linear" slope="0.58" /></feComponentTransfer></filter></defs>
        <g opacity={bese} transform="translate(80 1140) scale(0.95)" filter="url(#b3s-golge)"><Bese yuz={{ acik: konusma('bese', t), kirp: false }} /></g>
        <g transform={`translate(${rx} ${1152 + (gir < 1 ? adimZip(t, V.ode.bas, 0.55, 5) : 0)}) scale(${t > V.bese2.sesBas + 0.9 ? -1 : 1} 1)`}>
          <Rojin el="lamba" titre={titre} yuz={{ acik: konusma('rojin', t), kirp: kirp(f, 11), kas: t >= V.lacik.bas ? 'korku' : 'endise', bakX: 5, bakY: t >= V.sindoq.bas && t < V.rderzi.bas ? 6 : 0 }} />
        </g>
      </g>
      <rect width={1080} height={1920} fill="url(#b3s-l)" />
      <rect width={1080} height={1920} fill="url(#b3s-k)" />
    </SVG>
  );
};

// ------------------------------------------------------------------ 11 · BOŞ BEŞİK
const Vala = ({ t, f }) => {
  const vurus = V.vala.bit - 1.2;
  const karar = interpolate(t, [vurus + 0.05, vurus + 0.8], [0, 1], KIS);
  return (
    <SVG bg="#07060b">
      <OdaArka kam={kamera(t, [[V.vala.bas, { x: 600, y: 920, s: 1.1 }], [V.vala.bas + 0.1, { x: 600, y: 980, s: 1.7 }, V.vala.bit - V.vala.bas - 1.3]])} titre={0.25} aci={Math.sin(t * 2.2) * 6} bos pencereAcik f={f} />
      <rect width={1080} height={1920} fill="#05040a" opacity={0.35} />
      <rect width={1080} height={1920} fill="#000" opacity={karar} />
    </SVG>
  );
};

// ------------------------------------------------------------------ 12 · KAPANIŞ (kanca: kundak tutan meyreman)
const Kapanis = ({ t, f }) => {
  const k = SENARYO.kanca;
  return <KapanisKanca r={t - V.kapanis.bas} f={f} dbAn={V.kapanis.sesBas - V.kapanis.bas} soru={k.soru} soruTr={k.soruTr} bolum={k.bolum} sahne={k.sahne} />;
};

const SAHNE = { oda: Oda, onceki: Onceki, baslik: Baslik, kacis: Kacis, gece: Gece, sabah: Sabah, kalo: KaloOda, hews: Hews, zelal: ZelalSahne, sindoq: SindoqSahne, vala: Vala, kapanis: Kapanis };

export const Derzi3 = ({ yalin = false, sessiz = false }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const s = sahneAn(t);
  const Sahne = SAHNE[s.id];
  const op = Math.max(0, Math.min(1, (t - s.bas) / 0.3, (s.bit - t) / 0.3));
  const yazi = !yalin && s.id !== 'baslik' && s.id !== 'kapanis';
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <AbsoluteFill style={{ opacity: op }}><Sahne t={t} f={f} /></AbsoluteFill>
      <UstBaslik stil={2} op={yazi ? 1 : 0} bolum={3} />
      {yazi && <AltyaziSinema t={t} />}
      {!sessiz && <Sesler />}
    </AbsoluteFill>
  );
};
