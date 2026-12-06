import React from 'react';
// Derzî · Beşa 2 · "Por" · video. Motor: motor.jsx (zaman, kamera, ağız, sinema altyazısı, ses). Sahneler:
// oda (açılış) · onceki ("Beşa berê": 1. bölümden üç kare) · baslik · gom (gündüz ahır: saç teli, Ferhat, Besê) ·
// hece (Hecê'nin evi: ocak, teşi, kural) · gece (gece ahırı, kilitli kapı, aralıktan meyreman, Gulê'nin sesi) · kapanis (kanca: Ferhat).
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import sesVeri from '../veri/derzi-02-ses.json';
import { SENARYO, ISIM } from '../senaryo/derzi-02.js';
import { FPS } from '../zaman.js';
import { F } from '../stiller/ortak.jsx';
import { motor, KIS, lerp, kirp } from './motor.jsx';
import { Rojin, Bese, Hece, Ferhat } from './kisiler.jsx';
import { Dergus, Lamba, Hesp, Meyreman } from './esyalar.jsx';
import { Kar, Parilti, kamTransform } from './Bolum1Kareler.jsx';
import { UstBaslik, MONT } from './YaziKatmani.jsx';
import { KapanisKanca } from '../stiller/Kapanislar.jsx';

const M = motor(SENARYO, sesVeri, { ISIM, DIS: ['kapanis'] });
const { V, kamera, konusma, sahneAn, AltyaziSinema, Sesler, KELIME } = M;
export const DERZI2_SURE = M.SURE;
export const DERZI2_MUZIK = M.MUZIK;
const SVG = ({ children, bg = '#000' }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}><rect width={1080} height={1920} fill={bg} />{children}</svg>
);
const kelimeAni = (id, kelime) => (KELIME[id].find((k) => k.p.toLocaleLowerCase('tr').startsWith(kelime)) || KELIME[id][0]).z;

// ------------------------------------------------------------------ 1 · ODA (beşik kendi kendine sallanır)
const Oda = ({ t, f }) => {
  const titre = 0.85 + 0.15 * Math.sin(f * 0.6) * Math.sin(f * 0.23);
  const kam = kamera(t, [[0, { x: 560, y: 900, s: 1.15 }], [0.2, { x: 590, y: 930, s: 1.32 }, 3.0]]);
  return (
    <SVG bg="#120c0a">
      <defs>
        <radialGradient id="b2o-lamba" cx="130" cy="640" r="760" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ffcf73" stopOpacity={0.5 * titre} /><stop offset="0.45" stopColor="#ffb85a" stopOpacity="0.12" /><stop offset="1" stopColor="#ffb85a" stopOpacity="0" /></radialGradient>
        <radialGradient id="b2o-kar" cx="420" cy="820" r="980" gradientUnits="userSpaceOnUse"><stop offset="0.35" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#05030a" stopOpacity="0.88" /></radialGradient>
      </defs>
      <g transform={kamTransform(kam)}>
        <rect x={-400} y={250} width={1880} height={840} fill="#5a4032" />
        <rect x={-400} y={-300} width={1880} height={560} fill="#24180f" />
        {Array.from({ length: 15 }, (_, i) => <rect key={i} x={-300 + i * 130} y={250} width={34} height={32} fill="#3a2616" />)}
        <rect x={718} y={508} width={184} height={204} fill="#3a2616" /><rect x={730} y={520} width={160} height={180} fill="#1b2450" />
        <path d="M730 650 Q 810 640 890 655 L 890 700 L 730 700 Z" fill="#c6cfe8" />
        <rect x={806} y={520} width={8} height={180} fill="#3a2616" /><rect x={730} y={606} width={160} height={8} fill="#3a2616" />
        <path d="M70 724 L 70 604 Q 130 542 190 604 L 190 724 Z" fill="#2f2219" />
        <g transform="translate(130 720)"><Lamba titre={titre} /></g>
        <rect x={-400} y={1080} width={1880} height={1400} fill="#2e211b" />
        <path d="M120 1124 L 980 1124 L 1060 1310 L 40 1310 Z" fill="#8c2a26" />
        {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${200 + i * 115} 1190 l 26 26 l -26 26 l -26 -26 Z`} fill="#f2cc8f" opacity={0.8} />)}
        <g transform="translate(600 1112)"><Dergus aci={Math.sin(t * 2.4) * 5} /></g>
        <rect x={-400} y={-300} width={1880} height={2800} fill="url(#b2o-lamba)" />
        <rect x={-400} y={-300} width={1880} height={2800} fill="url(#b2o-kar)" />
      </g>
    </SVG>
  );
};

// ------------------------------------------------------------------ 2 · ÖNCEKİ BÖLÜM (cümle cümle üç kare)
const Onceki = ({ t }) => {
  const v = V.onceki;
  const sinir = [v.bas, kelimeAni('onceki', 'derzî') - 0.1, kelimeAni('onceki', 'û') - 0.1, v.bit];
  const i = t < sinir[1] ? 0 : t < sinir[2] ? 1 : 2;
  const r = (t - sinir[i]) / (sinir[i + 1] - sinir[i]);
  const flas = interpolate(t - sinir[i], [0, 0.14], [1, 0], KIS);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Img src={staticFile(`derzi/onceki-${i + 1}.png`)} style={{ position: 'absolute', width: 1080, height: 1920, transform: `scale(${1.04 + 0.06 * r})`, filter: 'sepia(0.55) saturate(0.7) contrast(1.05) brightness(0.8)' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 45%, transparent 40%, rgba(0,0,0,0.78))' }} />
      <AbsoluteFill style={{ background: '#fff', opacity: flas * 0.45 }} />
      <div style={{ position: 'absolute', top: 370, left: 0, right: 0, textAlign: 'center' }}>
        <span style={{ fontFamily: MONT, fontWeight: 800, fontSize: 30, letterSpacing: '0.3em', color: '#fff', border: '3px solid #d93a2b', padding: '6px 20px', background: 'rgba(0,0,0,0.45)' }}>BEŞA BERÊ</span>
        <div style={{ fontFamily: MONT, fontStyle: 'italic', fontWeight: 500, fontSize: 24, color: 'rgba(255,255,255,0.75)', marginTop: 14 }}>Önceki bölümde</div>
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
        <defs><radialGradient id="b2b-k" cx="540" cy="760" r="620" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#5a0d12" stopOpacity={0.55 * p} /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient></defs>
        <rect width={1080} height={1920} fill="url(#b2b-k)" />
        <g opacity={p}>
          <line x1={170} y1={1000} x2={910} y2={560} stroke="#cfd6df" strokeWidth={7} strokeLinecap="round" />
          <ellipse cx={878} cy={579} rx={5} ry={14} fill="#050407" transform="rotate(-59 878 579)" />
          <Parilti x={895} y={570} s={1.1 + 0.3 * Math.sin(f / 3)} op={0.9} />
        </g>
        <Kar f={f} seed="b2b" n={40} hiz={1} />
      </SVG>
      <div style={{ position: 'absolute', top: 560, left: 0, right: 0, textAlign: 'center', fontFamily: F.fredoka, fontWeight: 700, fontSize: 32, letterSpacing: '0.3em', color: '#ffd36b', opacity: alt }}>HEBÛ TUNE BÛ</div>
      <div style={{ position: 'absolute', top: 610, left: 0, right: 0, textAlign: 'center', fontFamily: F.baloo, fontWeight: 800, fontSize: 230, lineHeight: 1, color: '#fff', letterSpacing: '0.04em', opacity: p, transform: `scale(${olcek})`, WebkitTextStroke: '6px #0b0b22', paintOrder: 'stroke fill', textShadow: '0 0 40px rgba(217,58,43,0.55)' }}>DERZÎ</div>
      <div style={{ position: 'absolute', top: 880, left: 0, right: 0, textAlign: 'center', fontFamily: F.fredoka, fontWeight: 600, fontSize: 52, color: '#e9e2d0', opacity: alt }}>Beşa 2 · Por</div>
    </>
  );
};

// ------------------------------------------------------------------ Ortak: ahır (gündüz / gece)
export const Ahir = ({ gece, children, onde }) => (
  <g>
    <rect x={-400} y={-300} width={1880} height={1400} fill={gece ? '#1c1a26' : '#5a3f2c'} />
    {Array.from({ length: 28 }, (_, i) => <rect key={i} x={-400 + i * 70} y={-300} width={4} height={1400} fill={gece ? '#15131d' : '#4a3324'} />)}
    <rect x={-400} y={370} width={1880} height={30} fill={gece ? '#121019' : '#2e1f14'} />
    <rect x={560} y={440} width={90} height={60} fill={gece ? '#3a4a78' : '#cfe0ff'} />
    {!gece && <path d="M560 440 L 650 440 L 770 1100 L 530 1100 Z" fill="#cfe0ff" opacity={0.12} />}
    <rect x={-400} y={1090} width={1880} height={1400} fill={gece ? '#1d1712' : '#5b452f'} />
    {Array.from({ length: 40 }, (_, i) => <path key={i} d={`M${-200 + ((i * 97) % 1400)} ${1110 + ((i * 53) % 300)} l ${20 + (i % 3) * 8} -6`} stroke={gece ? '#2c241b' : '#7d6340'} strokeWidth={4} strokeLinecap="round" />)}
    {children}
    {onde}
  </g>
);

// ------------------------------------------------------------------ 4 · GOM (gündüz)
const Gom = ({ t, f }) => {
  const sibe = interpolate(t, [V.sibe.bas, V.sibe.bit - 0.2], [0, 1], KIS);
  const rojinX = lerp(330, 760, Easing.out(Easing.quad)(sibe));
  const yuruRojin = sibe < 1 ? -Math.abs(Math.sin(((t - V.sibe.bas) / 0.45) * Math.PI)) * 8 : 0;
  const telBoy = interpolate(t, [V.tel.sesBas, V.tel.sesBit], [0, 430], KIS);
  const uzan = t >= V.tel.bas && t < V.ferhat1.bas;
  const ferhatP = interpolate(t, [V.ferhat1.bas, V.ferhat1.bas + 1.0], [0, 1], KIS);
  const ferhatX = lerp(120, 300, Easing.out(Easing.quad)(ferhatP));
  const beseOp = interpolate(t, [V.gur.bas - 0.4, V.gur.bas + 0.2], [0, 1], KIS);
  const donuk = t >= V.ferhat1.bas;
  const kam = kamera(t, [
    ['sibe', { x: 560, y: 830, s: 1.0 }],
    ['tel', { x: 840, y: 780, s: 1.7 }, 1.3],
    ['ferhat1', { x: 430, y: 830, s: 1.12 }, 0.8],
    ['kehonand', { x: 720, y: 800, s: 1.35 }, 0.7],
    ['ferhat2', { x: 330, y: 800, s: 1.35 }, 0.7],
    ['gur', { x: 300, y: 830, s: 1.15 }, 0.8],
    ['nahonin', { x: 760, y: 770, s: 1.6 }, 0.6],
  ]);
  const elX = rojinX + 114, elY = 1150 - 428;
  return (
    <SVG bg="#2a1d14">
      <defs>
        <filter id="b2g-buhar" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="12" /></filter>
        <linearGradient id="b2g-isik" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#e8efff" stopOpacity="0.55" /><stop offset="1" stopColor="#e8efff" stopOpacity="0" /></linearGradient>
        <radialGradient id="b2g-vin" cx="560" cy="820" r="950" gradientUnits="userSpaceOnUse"><stop offset="0.45" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#05030a" stopOpacity="0.75" /></radialGradient>
      </defs>
      <g transform={kamTransform(kam)}>
        <Ahir>
          <rect x={40} y={640} width={210} height={460} fill="#e8efff" />
          <path d="M250 1100 L 40 1100 L 520 1260 L 900 1260 Z" fill="url(#b2g-isik)" opacity={0.6} />
          <rect x={30} y={628} width={230} height={14} fill="#2e1f14" />
          <path d="M880 1100 Q 920 930 1010 940 Q 1100 900 1180 960 L 1220 1100 Z" fill="#c9a24f" />
          <g transform="translate(560 1050) scale(0.8)"><Hesp renk="#8d8f98" koyu="#6e707a" yele="#2e2e36" orgu ter /></g>
          <g transform="translate(770 1110)"><Hesp orgu ter /></g>
          <g filter="url(#b2g-buhar)">
            {[0, 1, 2, 3].map((i) => { const r = ((t * 30 + i * 60) % 240) / 240; return <ellipse key={i} cx={640 + i * 70} cy={790 - r * 240} rx={34 + r * 30} ry={26 + r * 20} fill="#eef3ff" opacity={0.35 * (1 - r)} />; })}
          </g>
          <g opacity={beseOp} transform="translate(150 1112) scale(0.98)"><Bese yuz={{ acik: konusma('bese', t), kirp: kirp(f, 57) }} /></g>
          {t >= V.ferhat1.bas - 0.1 && (
            <g transform={`translate(${ferhatX} ${1150 - (ferhatP < 1 ? Math.abs(Math.sin(ferhatP * 4 * Math.PI)) * 7 : 0)}) scale(1.05)`}>
              <Ferhat yuz={{ acik: konusma('ferhat', t), kirp: kirp(f, 33), kas: t >= V.gur.sesBas + 0.5 ? 'endise' : 'sert' }} />
            </g>
          )}
          <g transform={`translate(${rojinX} ${1150 + yuruRojin}) scale(${donuk ? -1 : 1} 1)`}>
            <Rojin el={uzan ? 'uzan' : null} yuz={{ acik: konusma('rojin', t), kirp: kirp(f, 11), kas: t >= V.nahonin.bas ? 'sert' : 'endise', bakY: uzan ? -6 : 0 }} />
          </g>
          {uzan && telBoy > 2 && (
            <path d={`M${elX} ${elY} C ${elX - 14 + Math.sin(t * 3) * 6} ${elY + telBoy * 0.35}, ${elX + 18} ${elY + telBoy * 0.65}, ${elX + Math.sin(t * 2) * 10} ${elY + telBoy}`} stroke="#0b0809" strokeWidth={3} fill="none" strokeLinecap="round" />
          )}
        </Ahir>
        <rect x={-400} y={-300} width={1880} height={2800} fill="url(#b2g-vin)" />
      </g>
    </SVG>
  );
};

// ------------------------------------------------------------------ 5 · HECÊ'NİN EVİ
const HeceMal = ({ t, f }) => {
  const alev = 0.82 + 0.18 * Math.sin(f * 0.9) * Math.sin(f * 0.31);
  const dus = interpolate(t, [V.meyreman.bas + 0.2, V.meyreman.bas + 0.75], [0, 1], { ...KIS, easing: Easing.in(Easing.quad) });
  const zer = interpolate(t, [V.zer.bas, V.zer.bas + 0.25, V.zer.bit - 0.3, V.zer.bit], [0, 1, 1, 0], KIS);
  const kam = kamera(t, [
    ['mala', { x: 540, y: 860, s: 1.0 }],
    ['kidihone', { x: 720, y: 820, s: 1.3 }, 0.8],
    ['meyreman', { x: 380, y: 800, s: 1.55 }, 0.5],
    ['siwar', { x: 470, y: 830, s: 1.18 }, 1.0],
    ['qayde', { x: 400, y: 800, s: 1.45 }, 5],
    ['zer', { x: 700, y: 840, s: 1.22 }, 0.5],
    ['zarok', { x: 370, y: 790, s: 1.7 }, 4],
  ]);
  return (
    <>
      <SVG bg="#1a120c">
        <defs>
          <radialGradient id="b2h-ates" cx="540" cy="960" r="760" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ff9a3c" stopOpacity={0.55 * alev} /><stop offset="0.55" stopColor="#ff9a3c" stopOpacity="0.1" /><stop offset="1" stopColor="#ff9a3c" stopOpacity="0" /></radialGradient>
          <radialGradient id="b2h-vin" cx="540" cy="860" r="960" gradientUnits="userSpaceOnUse"><stop offset="0.4" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#05030a" stopOpacity="0.85" /></radialGradient>
        </defs>
        <g transform={kamTransform(kam)}>
          <rect x={-400} y={250} width={1880} height={840} fill="#7a5a40" />
          <rect x={-400} y={-300} width={1880} height={560} fill="#2a1c12" />
          {Array.from({ length: 15 }, (_, i) => <rect key={i} x={-300 + i * 130} y={250} width={34} height={32} fill="#3e2a1a" />)}
          <rect x={120} y={500} width={110} height={90} fill="#3e2a1a" /><rect x={130} y={510} width={90} height={70} fill="#cfe0ff" />
          <path d="M420 1080 L 420 860 Q 540 760 660 860 L 660 1080 Z" fill="#5c4a3c" />
          <path d="M450 1080 L 450 880 Q 540 800 630 880 L 630 1080 Z" fill="#1a0f0a" />
          {[0, 1, 2, 3, 4].map((i) => {
            const h = 70 + 40 * Math.abs(Math.sin(f * 0.37 + i * 1.7));
            return <path key={i} d={`M${480 + i * 20} 1070 Q ${490 + i * 20} ${1070 - h * 0.6}, ${496 + i * 20 + Math.sin(f * 0.5 + i) * 6} ${1070 - h} Q ${504 + i * 20} ${1070 - h * 0.5}, ${514 + i * 20} 1070 Z`} fill={i % 2 ? '#ffb347' : '#ff7a2a'} />;
          })}
          <path d="M500 960 Q 540 940 580 960 L 572 1000 Q 540 1012 508 1000 Z" fill="#2a2a2e" />
          <line x1={540} y1={860} x2={540} y2={950} stroke="#2a2a2e" strokeWidth={4} />
          <rect x={-400} y={1080} width={1880} height={1400} fill="#3e2c20" />
          <path d="M160 1130 L 920 1130 L 990 1290 L 90 1290 Z" fill="#6b2f63" />
          {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${230 + i * 120} 1190 l 24 24 l -24 24 l -24 -24 Z`} fill="#f2cc8f" opacity={0.75} />)}
          <g transform="translate(330 1140) scale(0.95)">
            <Hece tesi tesiDus={dus} igne={false} yuz={{ acik: konusma('hece', t), kirp: kirp(f, 23), bakX: 4 }} />
          </g>
          <g transform="translate(790 1140) scale(-1 1)">
            <Rojin yuz={{ acik: konusma('rojin', t), kirp: kirp(f, 71), kas: t >= V.meyreman.bas ? 'korku' : 'endise' }} />
          </g>
          <rect x={-400} y={-300} width={1880} height={2800} fill="url(#b2h-ates)" />
          <rect x={-400} y={-300} width={1880} height={2800} fill="url(#b2h-vin)" />
        </g>
        {zer > 0 && (
          <g opacity={zer}>
            <rect width={1080} height={1920} fill="#1e1400" opacity={0.45} />
            <g transform={`translate(300 600) scale(${0.9 + 0.1 * zer})`}>
              <circle r={190} fill="#241703" stroke="#f2c14e" strokeWidth={6} opacity={0.95} />
              <circle r={172} fill="none" stroke="#f2c14e" strokeWidth={2} opacity={0.5} />
              {[[-80, -30], [0, -50], [80, -30]].map(([x, y], i) => (
                <g key={i}>
                  <ellipse cx={x} cy={y} rx={50} ry={18} fill="none" stroke="#f2c14e" strokeWidth={11} />
                  <ellipse cx={x} cy={y - 3} rx={50} ry={18} fill="none" stroke="#ffe08a" strokeWidth={3} opacity={0.8} />
                </g>
              ))}
              {Array.from({ length: 7 }, (_, i) => <circle key={i} cx={-105 + i * 35} cy={60 - 22 * Math.sin((Math.PI * i) / 6)} r={12} fill="#f2c14e" stroke="#b8860b" strokeWidth={2.5} />)}
              <Parilti x={20} y={-60} s={1.1 + 0.3 * Math.sin(f / 2)} />
            </g>
          </g>
        )}
      </SVG>
    </>
  );
};

// ------------------------------------------------------------------ 6 · GECE AHIRI ve aralıktan görünen meyreman
const GomGece = ({ t, f }) => {
  const titre = 0.85 + 0.15 * Math.sin(f * 0.6) * Math.sin(f * 0.23);
  const yol = interpolate(t, [V.dizi.bas, V.qels.bas + 0.3], [0, 1], KIS);
  const rojinX = lerp(160, 760, yol);
  const yuru = yol > 0 && yol < 1 ? -Math.abs(Math.sin(((t - V.dizi.bas) / 0.5) * Math.PI)) * 7 : 0;
  const ici = t >= V.tevlihev.bas;
  if (!ici) {
    const kam = kamera(t, [
      ['dizi', { x: 420, y: 830, s: 1.1 }],
      ['derigirti', { x: 760, y: 820, s: 1.2 }, 1.4],
      ['qels', { x: 905, y: 850, s: 2.7 }, 2.2],
    ]);
    const lx = rojinX + 66, ly = 1150 - 150 - 60;
    const catlak = 0.35 + 0.25 * Math.abs(Math.sin(f * 0.13));
    return (
      <SVG bg="#07060b">
        <defs>
          <radialGradient id="b2n-lamba" cx={lx} cy={ly} r="420" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ffb85a" stopOpacity={0.55 * titre} /><stop offset="0.5" stopColor="#ffb85a" stopOpacity="0.12" /><stop offset="1" stopColor="#ffb85a" stopOpacity="0" /></radialGradient>
          <radialGradient id="b2n-kar" cx={lx} cy={ly} r="900" gradientUnits="userSpaceOnUse"><stop offset="0.2" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#020205" stopOpacity="0.9" /></radialGradient>
        </defs>
        <g transform={kamTransform(kam)}>
          <Ahir gece>
            <rect x={40} y={640} width={210} height={460} fill="#120f18" />
            <g transform="translate(300 1050) scale(0.8)"><Hesp renk="#26232f" koyu="#1d1a24" yele="#0e0c12" orgu /></g>
            <g transform="translate(470 1110)"><Hesp renk="#2a2633" koyu="#211e2a" yele="#0e0c12" orgu /></g>
            <rect x={820} y={640} width={180} height={470} fill="#2a2230" />
            {[860, 900, 940].map((x) => <rect key={x} x={x} y={640} width={3} height={470} fill="#1c1622" />)}
            <rect x={815} y={628} width={190} height={14} fill="#15111a" />
            <rect x={903} y={650} width={4} height={450} fill="#9fb39a" opacity={catlak} />
            <rect x={960} y={860} width={26} height={12} rx={3} fill="#4a4652" />
            <g transform={`translate(${rojinX} ${1150 + yuru})`}><Rojin el="lamba" titre={titre} yuz={{ kirp: kirp(f, 11), kas: 'korku', bakX: 5 }} /></g>
          </Ahir>
          <rect x={-400} y={-300} width={1880} height={2800} fill="url(#b2n-lamba)" />
          <rect x={-400} y={-300} width={1880} height={2800} fill="url(#b2n-kar)" />
        </g>
      </SVG>
    );
  }
  // Aralıktan görünen gizli bölme: dar yarık açılır, içeride sırtı dönük meyreman.
  const ac = interpolate(t, [V.tevlihev.bas, V.tevlihev.bas + 0.7], [200, 560], { ...KIS, easing: Easing.out(Easing.quad) });
  const s = interpolate(t, [V.tevlihev.bas, V.gule.bit], [1.0, 1.18], KIS);
  const igneAn = kelimeAni('tevlihev', 'derziyek');
  const parilti = interpolate(t, [igneAn - 0.1, igneAn + 0.25, igneAn + 1.2], [0.2, 1, 0.6], KIS);
  const don = interpolate(t, [V.gule.sesBas - 0.2, V.gule.sesBas + 1.2], [0, 1], { ...KIS, easing: Easing.inOut(Easing.cubic) });
  const vurus = V.gule.bit - 1.2;
  const karar = interpolate(t, [vurus + 0.05, vurus + 0.8], [0, 1], KIS);
  return (
    <SVG bg="#000">
      <defs>
        <clipPath id="b2n-yarik"><rect x={540 - ac / 2} y={0} width={ac} height={1920} /></clipPath>
        <linearGradient id="b2n-kenar" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="1" /><stop offset="0.2" stopColor="#000" stopOpacity="0" /><stop offset="0.8" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="1" />
        </linearGradient>
        <radialGradient id="b2n-ic" cx="540" cy="900" r="700" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#3b463f" /><stop offset="1" stopColor="#0d100e" /></radialGradient>
      </defs>
      <g clipPath="url(#b2n-yarik)">
        <g transform={`translate(540 900) scale(${s}) translate(-540 -900)`}>
          <rect width={1080} height={1920} fill="url(#b2n-ic)" />
          <path d="M0 1240 Q 540 1210 1080 1240 L 1080 1920 L 0 1920 Z" fill="#2c2a1e" />
          {Array.from({ length: 30 }, (_, i) => <path key={i} d={`M${(i * 71) % 1080} ${1250 + ((i * 37) % 200)} l ${24 + (i % 4) * 6} -8`} stroke="#4a4630" strokeWidth={4} strokeLinecap="round" />)}
          <g transform="translate(540 1260) scale(1.55)"><Meyreman don={don} parilti={parilti} f={f} /></g>
        </g>
        <rect x={540 - ac / 2} y={0} width={ac} height={1920} fill="url(#b2n-kenar)" />
      </g>
      <rect width={1080} height={1920} fill="#000" opacity={karar} />
    </SVG>
  );
};

// ------------------------------------------------------------------ 7 · KAPANIŞ (kanca: Ferhat o gece neredeydi?)
const Kapanis = ({ t, f }) => {
  const k = SENARYO.kanca;
  return <KapanisKanca r={t - V.kapanis.bas} f={f} dbAn={V.kapanis.sesBas - V.kapanis.bas} soru={k.soru} soruTr={k.soruTr} bolum={k.bolum} sahne={k.sahne} />;
};

const SAHNE = { oda: Oda, onceki: Onceki, baslik: Baslik, gom: Gom, hece: HeceMal, gece: GomGece, kapanis: Kapanis };

// yalin: yazısız kare (3. bölümün "önceki bölüm" görüntüleri için; Derzi-2-Yalin).
export const Derzi2 = ({ yalin = false, sessiz = false }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const s = sahneAn(t);
  const Sahne = SAHNE[s.id];
  const op = Math.max(0, Math.min(1, (t - s.bas) / 0.3, (s.bit - t) / 0.3));
  const yazi = !yalin && s.id !== 'baslik' && s.id !== 'kapanis';
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <AbsoluteFill style={{ opacity: op }}><Sahne t={t} f={f} /></AbsoluteFill>
      <UstBaslik stil={2} op={yazi ? 1 : 0} bolum={2} />
      {yazi && <AltyaziSinema t={t} />}
      {!sessiz && <Sesler />}
    </AbsoluteFill>
  );
};
