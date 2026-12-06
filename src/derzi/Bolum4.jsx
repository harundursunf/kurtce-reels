import React from 'react';
// Derzî · Beşa 4 · "Dawî" (son bölüm, SON 2 "Döngü") · video (motor.jsx). Sahneler: oda (boş beşik) · onceki · baslik · yuzlesme
// (Besê'nin odası, itiraf; y4'te kaynak başı hatırası) · avlu (gece, Zelal ahıra yürür) · gom (kundak tutan meyreman, Zelal iğneyi
// çeker) · bahoz (tipi, Rojîn iğneyi saplar, meyreman diz çöker, kapıda Besê) · bahar (yol, Hecê kapıda) · final (Rojîn'in odası,
// altınlar) · dawi (Rojîn'in ahırı, gece) · son (karanlık, "Hebû… tune bû.") · kapanis (DAWÎ, sonraki hikâye, hikâye çağrısı).
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import sesVeri from '../veri/derzi-04-ses.json';
import { SENARYO, ISIM } from '../senaryo/derzi-04.js';
import { FPS } from '../zaman.js';
import { F } from '../stiller/ortak.jsx';
import { motor, KIS, lerp, kirp } from './motor.jsx';
import { Rojin, Bese, Zelal, Hece } from './kisiler.jsx';
import { Dergus, Lamba, Hesp, Meyreman, MeyremanAyakta, Sindoq } from './esyalar.jsx';
import { Kar, KarDam, Parilti, kamTransform } from './Bolum1Kareler.jsx';
import { Ahir } from './Bolum2.jsx';
import { OdaArka } from './Bolum3.jsx';
import { UstBaslik, MONT } from './YaziKatmani.jsx';

const M = motor(SENARYO, sesVeri, { ISIM, DIS: ['avlu', 'bahoz', 'kapanis'] });
const { V, kamera, konusma, sahneAn, AltyaziSinema, Sesler, KELIME } = M;
export const DERZI4_SURE = M.SURE;
export const DERZI4_MUZIK = M.MUZIK;
const kelimeAni = (id, kelime) => (KELIME[id].find((k) => k.p.toLocaleLowerCase('tr').startsWith(kelime)) || KELIME[id][0]).z;
const SVG = ({ children, bg = '#000' }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}><rect width={1080} height={1920} fill={bg} />{children}</svg>
);
const adimZip = (t, t0, hiz = 0.45, boy = 8) => -Math.abs(Math.sin(((t - t0) / hiz) * Math.PI)) * boy;

// ------------------------------------------------------------------ 1 · ODA (açılış: boş beşik, açık pencere)
const Oda = ({ t, f }) => (
  <SVG bg="#07060b">
    <OdaArka kam={kamera(t, [[0, { x: 600, y: 940, s: 1.2 }], [0.2, { x: 600, y: 980, s: 1.45 }, 3.0]])} titre={0.3} aci={Math.sin(t * 2.2) * 5} bos pencereAcik f={f} />
    <rect width={1080} height={1920} fill="#05040a" opacity={0.3} />
  </SVG>
);

// ------------------------------------------------------------------ 2 · ÖNCEKİ BÖLÜM (3. bölümden iki kare)
const Onceki = ({ t }) => {
  const v = V.onceki;
  const gec = kelimeAni('onceki', 'û') - 0.1;
  const i = t < gec ? 0 : 1;
  const bas = i ? gec : v.bas, bit = i ? v.bit : gec;
  const r = (t - bas) / (bit - bas);
  const flas = interpolate(t - bas, [0, 0.14], [1, 0], KIS);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Img src={staticFile(`derzi/onceki4-${i + 1}.png`)} style={{ position: 'absolute', width: 1080, height: 1920, transform: `scale(${1.04 + 0.06 * r})`, filter: 'sepia(0.55) saturate(0.7) contrast(1.05) brightness(0.85)' }} />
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
        <defs><radialGradient id="b4b-k" cx="540" cy="760" r="620" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#5a0d12" stopOpacity={0.55 * p} /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient></defs>
        <rect width={1080} height={1920} fill="url(#b4b-k)" />
        <g opacity={p}>
          <line x1={170} y1={1000} x2={910} y2={560} stroke="#cfd6df" strokeWidth={7} strokeLinecap="round" />
          <ellipse cx={878} cy={579} rx={5} ry={14} fill="#050407" transform="rotate(-59 878 579)" />
          <Parilti x={895} y={570} s={1.1 + 0.3 * Math.sin(f / 3)} op={0.9} />
        </g>
        <Kar f={f} seed="b4b" n={40} hiz={1} />
      </SVG>
      <div style={{ position: 'absolute', top: 560, left: 0, right: 0, textAlign: 'center', fontFamily: F.fredoka, fontWeight: 700, fontSize: 32, letterSpacing: '0.3em', color: '#ffd36b', opacity: alt }}>HEBÛ TUNE BÛ</div>
      <div style={{ position: 'absolute', top: 610, left: 0, right: 0, textAlign: 'center', fontFamily: F.baloo, fontWeight: 800, fontSize: 230, lineHeight: 1, color: '#fff', letterSpacing: '0.04em', opacity: p, transform: `scale(${olcek})`, WebkitTextStroke: '6px #0b0b22', paintOrder: 'stroke fill', textShadow: '0 0 40px rgba(217,58,43,0.55)' }}>DERZÎ</div>
      <div style={{ position: 'absolute', top: 880, left: 0, right: 0, textAlign: 'center', fontFamily: F.fredoka, fontWeight: 600, fontSize: 52, color: '#e9e2d0', opacity: alt }}>Beşa 4 · Dawî</div>
    </>
  );
};

// ------------------------------------------------------------------ Ortak: Besê'nin (ve sonunda Rojîn'in) odası. Lamba duvar oyuğunda.
const BeseOda = ({ kam, f, children, sandik }) => {
  const titre = 0.85 + 0.15 * Math.sin(f * 0.8) * Math.sin(f * 0.27);
  return (
    <SVG bg="#07060b">
      <defs>
        <radialGradient id="b4o-l" cx="540" cy="640" r="720" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ffb85a" stopOpacity={0.5 * titre} /><stop offset="0.5" stopColor="#ffb85a" stopOpacity="0.12" /><stop offset="1" stopColor="#ffb85a" stopOpacity="0" /></radialGradient>
        <radialGradient id="b4o-k" cx="540" cy="760" r="1000" gradientUnits="userSpaceOnUse"><stop offset="0.3" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#020205" stopOpacity="0.88" /></radialGradient>
      </defs>
      <g transform={kamTransform(kam)}>
        <rect x={-400} y={250} width={1880} height={840} fill="#2c2532" />
        <rect x={-400} y={-300} width={1880} height={560} fill="#14101a" />
        {Array.from({ length: 15 }, (_, i) => <rect key={i} x={-300 + i * 130} y={250} width={34} height={32} fill="#1c1622" />)}
        <rect x={880} y={500} width={110} height={100} fill="#1c1626" /><rect x={890} y={510} width={90} height={80} fill="#2a3a6a" />
        <path d="M480 724 L 480 604 Q 540 542 600 604 L 600 724 Z" fill="#1a1420" />
        <g transform="translate(540 720)"><Lamba titre={titre} /></g>
        <rect x={-400} y={1080} width={1880} height={1400} fill="#1e1814" />
        <path d="M120 1130 L 980 1130 L 1050 1290 L 50 1290 Z" fill="#4a2545" />
        {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${200 + i * 115} 1190 l 24 24 l -24 24 l -24 -24 Z`} fill="#b8955a" opacity={0.6} />)}
        {sandik}
        {children}
        <rect x={-400} y={-300} width={1880} height={2800} fill="url(#b4o-l)" />
        <rect x={-400} y={-300} width={1880} height={2800} fill="url(#b4o-k)" />
      </g>
    </SVG>
  );
};

// ------------------------------------------------------------------ 4 · YÜZLEŞME (Besê'nin odası) + kaynak başı hatırası (y4)
const Yuzlesme = ({ t, f }) => {
  const v4 = V.y4;
  const hatira = interpolate(t, [v4.sesBas - 0.1, v4.sesBas + 0.25, v4.bit - 0.3, v4.bit], [0, 1, 1, 0], KIS);
  const ac = kelimeAni('y4', 'ji');
  const altin = interpolate(t, [ac, ac + 0.6], [0, 1], KIS);
  const saplar = interpolate(t, [kelimeAni('y4', 'girt') - 0.5, kelimeAni('y4', 'girt')], [0, 1], { ...KIS, easing: Easing.in(Easing.quad) });
  const korku = t >= V.y6.bas;
  const kam = kamera(t, [
    ['y1', { x: 540, y: 880, s: 1.0 }],
    [V.y1.bas + 0.2, { x: 720, y: 800, s: 1.5 }, 1.0],
    ['y2', { x: 340, y: 800, s: 1.5 }, 0.7],
    ['y3', { x: 350, y: 790, s: 1.75 }, 3],
    ['y5', { x: 335, y: 785, s: 2.1 }, 2.4],
    ['y6', { x: 730, y: 790, s: 1.8 }, 0.4],
    ['y7', { x: 420, y: 830, s: 1.3 }, 0.8],
  ]);
  return (
    <>
      <BeseOda kam={kam} f={f} sandik={<g transform="translate(860 1150) scale(0.8)"><Sindoq ac={1} yazma={1} parilti={0} /></g>}>
        <g transform="translate(330 1150)"><Bese yuz={{ acik: konusma('bese', t), kirp: kirp(f, 57), agiz: t >= V.y7.bas ? 'gulus' : 'ince' }} /></g>
        <g transform="translate(750 1152) scale(-1 1)">
          <Rojin el={t < V.y6.bas ? 'igne' : null} yuz={{ acik: konusma('rojin', t), kirp: kirp(f, 11), kas: korku ? 'korku' : 'sert', bakX: 5 }} />
        </g>
      </BeseOda>
      {hatira > 0 && (
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', opacity: hatira }}>
          <defs>
            <linearGradient id="b4h-gok" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#060914" /><stop offset="1" stopColor="#1a2238" /></linearGradient>
            <radialGradient id="b4h-v" cx="540" cy="860" r="900" gradientUnits="userSpaceOnUse"><stop offset="0.35" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.85" /></radialGradient>
            <filter id="b4h-siluet"><feColorMatrix type="matrix" values="0 0 0 0 0.05  0 0 0 0 0.05  0 0 0 0 0.09  0 0 0 1 0" /></filter>
            <filter id="b4h-eski"><feColorMatrix type="matrix" values="0.45 0.4 0.2 0 0.02  0.35 0.4 0.2 0 0.02  0.25 0.3 0.35 0 0.05  0 0 0 1 0" /></filter>
          </defs>
          <g filter="url(#b4h-eski)">
            <rect width={1080} height={1920} fill="url(#b4h-gok)" />
            <circle cx={760} cy={330} r={70} fill="#e9ecf5" opacity={0.85} />
            <path d="M-20 980 Q 300 900 560 960 T 1100 940 L 1100 1920 L -20 1920 Z" fill="#232a3e" />
            <ellipse cx={600} cy={1210} rx={330} ry={70} fill="#2c4a78" />
            {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${380 + i * 70 + Math.sin(f / 9 + i) * 12} ${1190 + (i % 3) * 14} l 50 0`} stroke="#bcd0ff" strokeWidth={3} opacity={0.5} />)}
            <path d="M250 1180 C 260 1120, 330 1110, 360 1160 L 380 1200 L 240 1210 Z" fill="#3a3a44" />
            <g transform="translate(640 1180) scale(0.95)"><Meyreman f={f} parilti={saplar} don={0} /></g>
            <g transform={`translate(${lerp(330, 470, saplar)} 1200) scale(0.95)`} filter="url(#b4h-siluet)"><Bese /></g>
          </g>
          <rect width={1080} height={1920} fill="url(#b4h-v)" />
          {altin > 0 && Array.from({ length: 30 }, (_, i) => {
            const h = (k) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
            const y = -80 - h(1) * 900 + (t - ac) * (420 + 260 * h(2));
            return <ellipse key={i} cx={60 + h(3) * 960} cy={y} rx={12 * (0.4 + 0.6 * Math.abs(Math.cos(t * 5 + i)))} ry={12} fill="#ffd36b" stroke="#b8860b" strokeWidth={2} opacity={altin} />;
          })}
          <rect width={1080} height={1920} fill="#fff" opacity={0.6 * interpolate(t, [kelimeAni('y4', 'girt'), kelimeAni('y4', 'girt') + 0.25], [1, 0], KIS) * (t > kelimeAni('y4', 'girt') ? 1 : 0)} />
          <text x={540} y={560} textAnchor="middle" fontFamily={MONT} fontWeight={700} fontSize={30} letterSpacing="0.3em" fill="#e9e2d0" opacity={0.75}>SÎ SAL BERÊ</text>
        </svg>
      )}
    </>
  );
};

// ------------------------------------------------------------------ Ortak: gece köy (solda ev, sağda ahır). isik: ahır kapı aralığı ışığı, cav: aralıkta gözler.
const Gund = ({ kam, f, isik = 0.5, cav = 0, children, kar = true }) => (
  <g transform={kamTransform(kam)}>
    <defs>
      <linearGradient id="b4g-gok" x1="0" y1="-300" x2="0" y2="1000" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#060916" /><stop offset="1" stopColor="#1c2448" /></linearGradient>
      <linearGradient id="b4g-kar" x1="0" y1="1000" x2="0" y2="1900" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#8e9ac0" /><stop offset="1" stopColor="#3f4766" /></linearGradient>
      <radialGradient id="b4g-kapi" cx="790" cy="920" r="340" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#bfe0b0" stopOpacity={0.4 * isik} /><stop offset="1" stopColor="#bfe0b0" stopOpacity="0" /></radialGradient>
      <radialGradient id="b4g-ev" cx="165" cy="900" r="420" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ffb85a" stopOpacity="0.35" /><stop offset="1" stopColor="#ffb85a" stopOpacity="0" /></radialGradient>
    </defs>
    <rect x={-500} y={-400} width={2080} height={1500} fill="url(#b4g-gok)" />
    {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={-400 + ((i * 263) % 1900)} cy={-260 + ((i * 151) % 860)} r={i % 5 ? 1.6 : 2.6} fill="#fff" opacity={0.35 + 0.3 * Math.abs(Math.sin(f / 20 + i))} />)}
    <circle cx={330} cy={250} r={58} fill="#e9ecf5" opacity={0.9} />
    <circle cx={330} cy={250} r={110} fill="#e9ecf5" opacity={0.08} />
    <path d="M-500 840 Q -100 700 300 800 T 1100 760 T 1580 800 L 1580 1020 L -500 1020 Z" fill="#121831" />
    <rect x={-340} y={620} width={620} height={400} fill="#3a3346" />
    <rect x={-350} y={592} width={640} height={30} fill="#231d2b" /><KarDam x={-354} y={594} w={648} />
    <rect x={110} y={800} width={110} height={220} fill="#ffcf73" opacity={0.8} />
    <rect x={-160} y={720} width={90} height={80} fill="#ffcf73" opacity={0.6} /><rect x={-119} y={720} width={8} height={80} fill="#3a3346" />
    <rect x={600} y={660} width={760} height={360} fill="#2e2520" />
    {Array.from({ length: 11 }, (_, i) => <rect key={i} x={600 + i * 70} y={660} width={4} height={360} fill="#241c18" />)}
    <path d="M570 672 L 980 540 L 1390 672 Z" fill="#231b16" />
    <path d="M570 672 L 980 540 L 1390 672 L 1360 662 L 980 556 L 600 662 Z" fill="#e9eef7" />
    <rect x={740} y={800} width={150} height={220} fill="#0a0708" />
    <rect x={740} y={800} width={44} height={220} fill="#9fb39a" opacity={0.3 * isik} />
    {cav > 0 && (
      <g opacity={cav}>
        <circle cx={757} cy={890} r={12} fill="#f6f0b0" opacity={0.3} /><ellipse cx={757} cy={890} rx={4.5} ry={3} fill="#f6f0b0" />
        <circle cx={771} cy={890} r={12} fill="#f6f0b0" opacity={0.3} /><ellipse cx={771} cy={890} rx={4.5} ry={3} fill="#f6f0b0" />
      </g>
    )}
    <rect x={784} y={800} width={106} height={220} fill="#4a3324" />
    {[808, 834, 860].map((x) => <rect key={x} x={x} y={800} width={3} height={220} fill="#3a2618" />)}
    <path d="M-500 1012 Q 300 994 600 1014 T 1580 1006 L 1580 2400 L -500 2400 Z" fill="url(#b4g-kar)" />
    <rect x={-500} y={-400} width={2080} height={2800} fill="url(#b4g-kapi)" />
    <rect x={-500} y={-400} width={2080} height={2800} fill="url(#b4g-ev)" />
    {children}
  </g>
);

// ------------------------------------------------------------------ 5 · AVLU (gece; ahırdan ses, Zelal yalınayak yürür, Rojîn koşar)
const Avlu = ({ t, f }) => {
  const isik = 0.55 + 0.2 * Math.sin(f / 7) + 0.5 * interpolate(t, [V.a2.sesBas, V.a2.sesBas + 0.3, V.a2.sesBit, V.a2.sesBit + 0.6], [0, 1, 1, 0], KIS);
  const cik = interpolate(t, [V.a2.sesBas + 0.6, V.a2.bit], [0, 1], KIS);
  const p = interpolate(t, [V.a3.bas, V.a4.bas + 1.0], [0, 1], KIS);
  const zx = lerp(165, 770, p);
  const zOp = cik * interpolate(t, [V.a4.bas + 0.9, V.a4.bas + 1.3], [1, 0], KIS);
  const rP = interpolate(t, [V.a4.bas, V.a4.bas + 1.8], [0, 1], { ...KIS, easing: Easing.out(Easing.quad) });
  const rx = lerp(165, 470, rP);
  const izler = [];
  for (let x = 200; x < zx - 20; x += 34) izler.push(x);
  const kam = kamera(t, [
    ['a1', { x: 800, y: 900, s: 1.6 }],
    ['a2', { x: 470, y: 900, s: 1.05 }, 1.2],
    ['a3', { x: 600, y: 930, s: 1.2 }, 3.5],
    ['a4', { x: 540, y: 900, s: 1.1 }, 0.8],
  ]);
  return (
    <SVG bg="#060916">
      <Gund kam={kam} f={f} isik={isik}>
        {izler.map((x, i) => <ellipse key={i} cx={x} cy={1138 + (i % 2 ? 8 : -4)} rx={8} ry={4} fill="#4d5679" opacity={0.85} />)}
        <g opacity={zOp} transform={`translate(${zx} ${1140 + (p > 0 && p < 1 ? adimZip(t, V.a3.bas, 0.45, 5) : 0)}) scale(1.15)`}>
          <Zelal yuz={{ acik: konusma('zelal', t), kirp: false, bakX: 4, agiz: 'duz' }} />
        </g>
        {t >= V.a4.bas && (
          <g transform={`translate(${rx} ${1150 + (rP < 1 ? adimZip(t, V.a4.bas, 0.2, 10) : 0)})`}>
            <Rojin yuz={{ acik: konusma('rojin', t), kirp: kirp(f, 11), kas: 'korku', bakX: 5 }} />
          </g>
        )}
      </Gund>
      <Kar f={f} seed="b4a" n={70} hiz={1.1} />
    </SVG>
  );
};

// ------------------------------------------------------------------ 6 · GOM (gece ahırı, meyreman kundak tutar; Zelal iğneyi çeker)
const MX = 700, MY = 1150, ZY = 1160, ZS = 1.25;
const igneDunya = (diz) => [MX + 48, MY - 446 * (1 - 0.38 * diz)];
const Gom = ({ t, f }) => {
  const kisand = kelimeAni('g7', 'kişand') + 0.15;
  const vurus = V.g7.bit - 1.0;
  const girP = interpolate(t, [V.g2.bas + 0.2, V.g2.bit - 0.4], [0, 1], { ...KIS, easing: Easing.inOut(Easing.quad) });
  const zx = lerp(150, 590, girP);
  const diz = lerp(0.12, 0.62, girP);
  const uz = interpolate(t, [V.g6.sesBas + 0.2, V.g6.sesBit + 0.2], [0, 1], { ...KIS, easing: Easing.inOut(Easing.quad) });
  const cekti = t >= kisand;
  const [nx, ny] = igneDunya(diz);
  const hedef = [(nx - zx) / ZS, (ny - ZY) / ZS + 14];
  const geri = interpolate(t, [kisand, kisand + 0.35], [0, 1], { ...KIS, easing: Easing.out(Easing.quad) });
  const el = uz > 0 ? (cekti ? [lerp(hedef[0], 40, geri), lerp(hedef[1], -250, geri)] : [lerp(12, hedef[0], uz), lerp(-122, hedef[1], uz)]) : null;
  const goz = cekti ? 1 : 0.35 + 0.25 * interpolate(t, [V.g4.sesBas, V.g4.sesBit], [0, 1], KIS);
  const rojinOp = interpolate(t, [V.g5.bas - 0.3, V.g5.bas + 0.1], [0, 1], KIS);
  const flas = cekti ? interpolate(t, [kisand, kisand + 0.08, kisand + 0.45], [0, 0.75, 0], KIS) : 0;
  const karar = interpolate(t, [vurus - 0.04, vurus], [0, 1], KIS);
  const titre = Math.sin(f * 1.7) * 2;
  const kam = kamera(t, [
    ['g1', { x: 260, y: 860, s: 1.2 }],
    [V.g1.bas + 0.6, { x: 690, y: 820, s: 1.45 }, 2.4],
    ['g2', { x: 520, y: 900, s: 1.1 }, 1.0],
    ['g3', { x: 600, y: 960, s: 1.7 }, 0.6],
    ['g4', { x: 700, y: 760, s: 1.7 }, 0.6],
    ['g5', { x: 250, y: 860, s: 1.5 }, 0.4],
    ['g6', { x: 680, y: 870, s: 1.8 }, 0.8],
    ['g7', { x: 690, y: 830, s: 2.1 }, 0.6],
  ]);
  return (
    <SVG bg="#07060b">
      <defs>
        <linearGradient id="b4m-ay" x1="0" y1="440" x2="0" y2="1150" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#bcd0ff" stopOpacity="0.32" /><stop offset="1" stopColor="#bcd0ff" stopOpacity="0.04" /></linearGradient>
        <radialGradient id="b4m-k" cx="640" cy="820" r="900" gradientUnits="userSpaceOnUse"><stop offset="0.3" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#020205" stopOpacity="0.88" /></radialGradient>
      </defs>
      <g transform={kamTransform(kam)}>
        <Ahir gece>
          <rect x={40} y={640} width={210} height={460} fill="#2a3456" />
          <path d="M40 1100 L 250 1100 L 300 1150 L 0 1150 Z" fill="#8e9ac0" opacity={0.35} />
          <path d="M560 440 L 650 440 L 860 1150 L 460 1150 Z" fill="url(#b4m-ay)" />
          <g transform={`translate(${1000 + titre} 1100) scale(-0.75 0.75)`}><Hesp renk="#26232f" koyu="#1d1a24" yele="#0e0c12" orgu /></g>
          <g transform={`translate(${MX} ${MY})`}><MeyremanAyakta f={f} kundak igne={!cekti} diz={diz} goz={goz} /></g>
          <g transform={`translate(${zx} ${ZY + (girP > 0 && girP < 1 ? adimZip(t, V.g2.bas, 0.5, 4) : 0)}) scale(${ZS})`}>
            <Zelal el={el} igne={cekti} buk={!el} yuz={{ acik: konusma('zelal', t), kirp: false, bakX: 4, bakY: -4, kas: cekti ? 'korku' : 'duz' }} />
          </g>
          <g opacity={rojinOp} transform="translate(170 1152)">
            <Rojin yuz={{ acik: konusma('rojin', t), kirp: kirp(f, 11), kas: 'korku', bakX: 5 }} />
          </g>
        </Ahir>
        <rect x={-400} y={-300} width={1880} height={2800} fill="url(#b4m-k)" />
      </g>
      <rect width={1080} height={1920} fill="#fff6dc" opacity={flas} />
      <rect width={1080} height={1920} fill="#000" opacity={karar} />
    </SVG>
  );
};

// ------------------------------------------------------------------ 7 · BAHOZ (tipi; Rojîn iğneyi saplar; meyreman diz çöker; kapıda Besê)
const BX = 680;
const Bahoz = ({ t, f }) => {
  const durAn = kelimeAni('b4', 'rawestiya');
  const bz = interpolate(t, [V.b1.bas, V.b1.bas + 0.5, durAn, durAn + 0.9], [0, 1, 1, 0], KIS);
  const stab = kelimeAni('b3', 'çikand') + 0.05;
  const saplandi = t >= stab;
  const uzan = interpolate(t, [V.b2.sesBas + 0.2, V.b2.sesBas + 2.0], [0, 1], KIS) * interpolate(t, [stab, stab + 0.6], [1, 0], KIS);
  const diz = interpolate(t, [kelimeAni('b4', 'meyreman'), kelimeAni('b4', 'meyreman') + 1.2], [0, 1], { ...KIS, easing: Easing.inOut(Easing.quad) });
  const goz = saplandi ? lerp(1, 0.15, interpolate(t, [stab + 0.3, stab + 2.5], [0, 1], KIS)) : 1;
  const ver = V.b6.sesBit + 0.15;
  const verildi = t >= ver;
  const lunge = interpolate(t, [kelimeAni('b3', 'derziya') - 0.3, stab], [0, 1], { ...KIS, easing: Easing.in(Easing.quad) });
  const rx = lerp(230, 520, lunge);
  const flas = saplandi ? interpolate(t, [stab, stab + 0.06, stab + 0.5], [0, 0.85, 0], KIS) : 0;
  const atP = interpolate(t, [V.b1.sesBas + 1.2, V.b1.sesBas + 2.8], [0, 1], { ...KIS, easing: Easing.in(Easing.quad) });
  const beseOp = interpolate(t, [V.s1.bas - 0.3, V.s1.bas + 0.3], [0, 1], KIS);
  const donuk = t >= V.s1.bas && t < V.s2.bas - 0.1 || t >= V.s3.bas;
  const sakin = 1 - bz;
  let kam = kamera(t, [
    ['b1', { x: 540, y: 860, s: 1.05 }],
    ['b2', { x: 640, y: 780, s: 1.15 }, 0.8],
    [V.b2.sesBas + 1.0, { x: 620, y: 770, s: 1.5 }, 6.5],
    ['b3', { x: 470, y: 860, s: 1.2 }, 0.6],
    [stab - 0.25, { x: 640, y: 790, s: 1.75 }, 0.35],
    ['b4', { x: 560, y: 900, s: 1.1 }, 1.0],
    ['b5', { x: 610, y: 960, s: 1.45 }, 1.0],
    ['b6', { x: 500, y: 800, s: 1.6 }, 0.6],
    ['s1', { x: 220, y: 840, s: 1.4 }, 0.8],
    ['s2', { x: 500, y: 800, s: 1.7 }, 0.6],
    ['s3', { x: 210, y: 820, s: 1.75 }, 0.8],
  ]);
  kam = { ...kam, x: kam.x + Math.sin(f * 1.3) * 7 * bz, y: kam.y + Math.cos(f * 1.7) * 5 * bz };
  return (
    <SVG bg="#05050a">
      <defs>
        <radialGradient id="b4z-k" cx="620" cy="820" r="900" gradientUnits="userSpaceOnUse"><stop offset="0.25" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#020205" stopOpacity="0.9" /></radialGradient>
        <linearGradient id="b4z-ay" x1="0" y1="440" x2="0" y2="1150" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#bcd0ff" stopOpacity="0.3" /><stop offset="1" stopColor="#bcd0ff" stopOpacity="0.04" /></linearGradient>
      </defs>
      <g transform={kamTransform(kam)}>
        <Ahir gece>
          <rect x={40} y={640} width={210} height={460} fill={bz > 0.5 ? '#1a1f30' : '#2a3456'} />
          <path d="M560 440 L 650 440 L 860 1150 L 460 1150 Z" fill="url(#b4z-ay)" opacity={sakin} />
          {atP < 1 && [[1000, 0.75, '#26232f'], [880, 0.65, '#2a2633']].map(([x0, s, renk], i) => (
            <g key={i} transform={`translate(${lerp(x0, -500 - i * 200, atP)} ${1100 - i * 30 + adimZip(t, V.b1.sesBas + i * 0.1, 0.18, atP > 0 ? 14 : 0)}) scale(${-s} ${s})`}>
              <Hesp renk={renk} koyu="#1d1a24" yele="#0e0c12" orgu />
            </g>
          ))}
          <g transform={`translate(${BX} 1150)`}>
            <MeyremanAyakta f={f * (1 + 2 * bz)} kundak={!verildi} igne={saplandi} uzan={uzan} goz={goz} diz={0.85 * diz} />
          </g>
          <g transform="translate(400 1160) scale(1.25)">
            <Zelal el={t < V.b4.bas ? [40, -250] : null} igne={t < V.b4.bas} buk={t >= V.b4.bas} yuz={{ acik: 0, kirp: kirp(f, 41), kas: 'korku', bakX: 4, bakY: -3 }} />
          </g>
          <g opacity={beseOp} transform="translate(140 1146) scale(0.98)"><Bese yuz={{ acik: konusma('bese', t), kirp: kirp(f, 57), agiz: 'gulus' }} /></g>
          <g transform={`translate(${rx} ${1152 + (lunge > 0 && lunge < 1 ? adimZip(t, kelimeAni('b3', 'derziya'), 0.22, 10) : 0)}) scale(${donuk ? -1 : 1} 1)`}>
            <Rojin el={verildi ? 'kundak' : t >= V.b3.bas && !saplandi ? 'igne' : null}
              yuz={{ acik: konusma('rojin', t), kirp: kirp(f, 11), kas: t >= V.b6.bas ? 'sert' : 'korku', bakX: 5, agiz: 'duz' }} />
          </g>
        </Ahir>
        {bz > 0 && Array.from({ length: 70 }, (_, i) => {
          const x = ((i * 137 + f * 34) % 1900) - 450, y = ((i * 89) % 1500) + 200;
          return <line key={i} x1={x} y1={y} x2={x + 46} y2={y + 6} stroke="#dfe6f3" strokeWidth={i % 3 ? 2.5 : 4} strokeLinecap="round" opacity={0.65 * bz} />;
        })}
        {bz > 0 && <rect x={-400} y={-300} width={1880} height={2800} fill="#0a0c18" opacity={0.35 * bz} />}
        <rect x={-400} y={-300} width={1880} height={2800} fill="url(#b4z-k)" />
      </g>
      {sakin > 0.05 && <g opacity={sakin}><Kar f={f} seed="b4z" n={45} hiz={0.5} /></g>}
      <rect width={1080} height={1920} fill="#fff6dc" opacity={flas} />
    </SVG>
  );
};

// ------------------------------------------------------------------ 8 · BAHAR (yol; Rojîn bebekle gider, Hecê kapıda bakar)
const Bahar = ({ t, f }) => {
  const p = interpolate(t, [V.bahar.bas, V.hece.bit], [0, 1], KIS);
  const rx = lerp(420, 980, p);
  const eri = interpolate(t, [V.bahar.bas, V.hece.bit], [1, 0.45], KIS);
  const kam = kamera(t, [
    ['bahar', { x: 560, y: 880, s: 1.0 }],
    [V.bahar.bas + 0.4, { x: 640, y: 890, s: 1.12 }, 3.8],
    ['hece', { x: 280, y: 800, s: 1.6 }, 1.1],
  ]);
  return (
    <SVG bg="#bcdcf5">
      <defs>
        <linearGradient id="b4y-gok" x1="0" y1="-300" x2="0" y2="1000" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#6fa9dc" /><stop offset="1" stopColor="#e2f0fa" /></linearGradient>
      </defs>
      <g transform={kamTransform(kam)}>
        <rect x={-500} y={-400} width={2080} height={1500} fill="url(#b4y-gok)" />
        <circle cx={880} cy={230} r={70} fill="#fff3c4" />
        <circle cx={880} cy={230} r={130} fill="#fff3c4" opacity={0.2} />
        {[[150, 210], [560, 300], [1200, 160]].map(([x, y], i) => <g key={i} fill="#fff" opacity={0.9}><ellipse cx={x} cy={y} rx={90} ry={28} /><ellipse cx={x + 40} cy={y - 18} rx={56} ry={30} /></g>)}
        <path d="M-500 860 Q -100 700 350 820 T 1100 760 T 1580 820 L 1580 1060 L -500 1060 Z" fill="#7fae6e" />
        {[[-200, 790, 120], [420, 800, 90], [980, 760, 140], [1300, 800, 100]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r * eri} ry={22 * eri} fill="#f4f8fc" />)}
        <path d="M-500 1000 Q 300 960 700 1000 T 1580 990 L 1580 2400 L -500 2400 Z" fill="#6c9e57" />
        <path d="M300 1240 C 500 1150, 700 1120, 1580 1100 L 1580 1170 C 800 1190, 600 1230, 420 1300 Z" fill="#c9a879" />
        {Array.from({ length: 34 }, (_, i) => <circle key={i} cx={-300 + ((i * 113) % 1800)} cy={1060 + ((i * 71) % 300)} r={6} fill={['#f2cc8f', '#e07a5f', '#ffffff'][i % 3]} />)}
        <rect x={-260} y={700} width={520} height={330} fill="#a87a5a" />
        <rect x={-270} y={676} width={540} height={28} fill="#5a3b28" />
        <rect x={130} y={820} width={100} height={210} fill="#4a3324" />
        <rect x={-150} y={760} width={90} height={80} fill="#3e2a1a" /><rect x={-142} y={768} width={74} height={64} fill="#cfe0ff" />
        <g transform="translate(250 1150) scale(0.95)"><Hece yuz={{ acik: konusma('hece', t), kirp: kirp(f, 23), kas: 'duz', agiz: 'uzgun', bakX: 5 }} parilti={Math.max(0.6 + 0.4 * Math.abs(Math.sin(f / 9)), 1.6 * interpolate(t, [V.hece.sesBas + 1.9, V.hece.sesBas + 2.05, V.hece.sesBas + 2.8], [0, 1, 0], KIS))} /></g>
        <g transform={`translate(${rx} ${1170 + adimZip(t, V.bahar.bas, 0.5, 5)}) scale(0.92)`}>
          <Rojin el="kundak" yuz={{ acik: 0, kirp: kirp(f, 11), kas: 'duz', agiz: 'duz', bakX: 5 }} />
        </g>
      </g>
    </SVG>
  );
};

// ------------------------------------------------------------------ 9 · FİNAL (Rojîn'in odası, yıllar sonra: altınlar, sandık, beşikte bebek)
const Final = ({ t, f }) => {
  const parilti = 0.6 + 0.4 * Math.abs(Math.sin(f / 8));
  const kam = kamera(t, [
    ['n1', { x: 760, y: 1010, s: 1.9 }],
    [kelimeAni('n1', 'rojînê') - 0.3, { x: 330, y: 810, s: 1.6 }, 1.4],
    [kelimeAni('n1', 'birçî') - 0.2, { x: 320, y: 840, s: 1.85 }, 1.4],
  ]);
  return (
    <BeseOda kam={kam} f={f} sandik={
      <g>
        <g transform="translate(560 1140) scale(0.72)"><Dergus aci={Math.sin(t * 1.4) * 2} /></g>
        <g transform="translate(800 1160) scale(0.9)"><Sindoq ac={1} yazma={1} parilti={parilti} /></g>
      </g>
    }>
      <g transform="translate(330 1150)">
        <Rojin altin yuz={{ acik: 0, kirp: kirp(f, 11), kas: 'sert', agiz: 'ince', kapak: true, allik: false, bakX: 5 }} />
      </g>
    </BeseOda>
  );
};

// ------------------------------------------------------------------ 10 · DAWÎ (Rojîn'in ahırı, gece: aralıkta gözler, at sesleri; geri çekilir)
const Dawi = ({ t, f }) => {
  const cav = interpolate(t, [kelimeAni('n2', 'hespan') - 0.2, kelimeAni('n2', 'hespan') + 0.5], [0, 1], KIS);
  const kam = kamera(t, [
    ['n2', { x: 790, y: 890, s: 1.6 }],
    [V.n2.bas + 0.1, { x: 785, y: 895, s: 2.0 }, 5],
    ['n3', { x: 540, y: 820, s: 0.85 }, 6.8],
  ]);
  return (
    <SVG bg="#060916">
      <Gund kam={kam} f={f} isik={0.45 + 0.15 * Math.sin(f / 6)} cav={cav} />
      <Kar f={f} seed="b4d" n={45} hiz={0.6} />
      <rect width={1080} height={1920} fill="#000" opacity={interpolate(t, [V.n3.bit - 0.8, V.n3.bit], [0, 0.6], KIS)} />
    </SVG>
  );
};

// ------------------------------------------------------------------ 11 · SON (karanlık; tek iğne parıltısı)
const Son = ({ t, f }) => {
  const op = interpolate(t, [V.n4.bas + 0.2, V.n4.bas + 0.9, V.n4.bit - 0.8, V.n4.bit - 0.1], [0, 1, 1, 0], KIS);
  return (
    <SVG bg="#000">
      <g opacity={op}>
        <line x1={420} y1={840} x2={640} y2={700} stroke="#9aa3ad" strokeWidth={4} strokeLinecap="round" />
        <ellipse cx={628} cy={708} rx={3} ry={8} fill="#000" transform="rotate(-57 628 708)" />
        <Parilti x={640} y={700} s={0.9 + 0.2 * Math.sin(f / 4)} op={0.9} />
      </g>
    </SVG>
  );
};

// ------------------------------------------------------------------ 12 · KAPANIŞ (hikâyenin sonu; kanal kartı)
const Kapanis = ({ t, f }) => {
  const r = t - V.kapanis.bas;
  const o = (a, b) => interpolate(r, [a, b], [0, 1], KIS);
  const igneX = interpolate(r, [0.3, 2.6], [-80, 1160], { ...KIS, easing: Easing.inOut(Easing.quad) });
  const dalga = (x) => 1060 + Math.sin(x / 38) * 16;
  const dikis = [];
  for (let x = 0; x < Math.min(1080, igneX - 30); x += 42) dikis.push(x);
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 42%, #1a1016, #050407 72%)' }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
        {dikis.map((x) => <line key={x} x1={x} y1={dalga(x)} x2={x + 26} y2={dalga(x + 26)} stroke="#d93a2b" strokeWidth={5} strokeLinecap="round" />)}
        {igneX < 1120 && (
          <g transform={`translate(${igneX} ${dalga(igneX)}) rotate(${Math.cos(igneX / 38) * 22})`}>
            <line x1={-56} y1={0} x2={30} y2={0} stroke="#dfe4ea" strokeWidth={4.5} strokeLinecap="round" />
            <ellipse cx={-46} cy={0} rx={7} ry={2.2} fill="#050407" />
            <Parilti x={30} y={0} s={0.7} op={0.9} />
          </g>
        )}
        <Kar f={f} seed="b4k" n={30} hiz={0.6} />
      </svg>
      <div style={{ position: 'absolute', top: 520, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, opacity: o(0, 0.6) }}>
        <div style={{ fontWeight: 600, fontSize: 28, letterSpacing: '0.4em', color: '#ffd36b' }}>HEBÛ TUNE BÛ</div>
        <div style={{ fontWeight: 800, fontSize: 64, color: 'rgba(255,255,255,0.85)', letterSpacing: '0.12em', marginTop: 14 }}>DERZÎ</div>
      </div>
      <div style={{ position: 'absolute', top: 700, left: 0, right: 0, textAlign: 'center', fontFamily: F.baloo, fontWeight: 800, fontSize: 210, lineHeight: 1, color: '#fff', opacity: o(0.2, 0.8), transform: `scale(${1.25 - 0.25 * Easing.out(Easing.back(1.4))(o(0.2, 0.8))})`, WebkitTextStroke: '5px #0b0b22', paintOrder: 'stroke fill', textShadow: '0 0 40px rgba(217,58,43,0.6)' }}>DAWÎ</div>
      <div style={{ position: 'absolute', top: 920, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, fontWeight: 500, fontStyle: 'italic', fontSize: 40, color: 'rgba(255,255,255,0.7)', opacity: o(0.6, 1.0) }}>Son</div>
      <div style={{ position: 'absolute', top: 1130, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, opacity: o(2.4, 2.9) }}>
        <div style={{ display: 'inline-block', border: '3px solid #d93a2b', color: '#ff8f84', fontWeight: 800, fontSize: 32, letterSpacing: '0.1em', padding: '8px 24px', borderRadius: 6 }}>ÇÎROKA DIN ZÛ TÊ · <span style={{ fontWeight: 600, fontStyle: 'italic' }}>Yeni hikâye yakında</span></div>
      </div>
      <div style={{ position: 'absolute', top: 1222, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, opacity: o(3.0, 3.5) }}>
        <div style={{ fontWeight: 800, fontSize: 44, color: '#fff' }}>@hebutunebuu</div>
        <div style={{ fontWeight: 500, fontSize: 28, color: 'rgba(255,255,255,0.7)', marginTop: 6 }}>Me bişopînin · <i>Takip edin</i></div>
      </div>
      <div style={{ position: 'absolute', top: 1356, left: 60, right: 60, textAlign: 'center', fontFamily: MONT, opacity: o(3.7, 4.3) }}>
        <div style={{ display: 'inline-block', background: 'rgba(0,0,0,0.55)', borderRadius: 12, padding: '10px 24px' }}>
          <div style={{ fontWeight: 700, fontSize: 36, color: '#ffd36b' }}>Çîrokeke te heye? Ji me re binivîse.</div>
          <div style={{ fontWeight: 500, fontStyle: 'italic', fontSize: 26, color: 'rgba(255,255,255,0.8)', marginTop: 2 }}>Senin de bir hikâyen mi var? Bize yaz.</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SAHNE = { oda: Oda, onceki: Onceki, baslik: Baslik, yuzlesme: Yuzlesme, avlu: Avlu, gom: Gom, bahoz: Bahoz, bahar: Bahar, final: Final, dawi: Dawi, son: Son, kapanis: Kapanis };

export const Derzi4 = ({ yalin = false, sessiz = false }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const s = sahneAn(t);
  const Sahne = SAHNE[s.id];
  const op = Math.max(0, Math.min(1, (t - s.bas) / 0.3, (s.bit - t) / 0.3));
  const yazi = !yalin && s.id !== 'baslik' && s.id !== 'kapanis';
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <AbsoluteFill style={{ opacity: op }}><Sahne t={t} f={f} /></AbsoluteFill>
      <UstBaslik stil={2} op={yazi ? 1 : 0} bolum={4} />
      {yazi && <AltyaziSinema t={t} />}
      {!sessiz && <Sesler />}
    </AbsoluteFill>
  );
};
