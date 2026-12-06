import React from 'react';
// Derzî · Beşa 1 · ortak sahne parçaları ve iki onay karesi.
// KapiSahnesi / TandirSahnesi hem tek karelerde (D1-Kapi, D1-Tandir) hem videoda (Bolum1.jsx) kullanılır; video parametre verir
// (kamera, yürüyüş, ağız, kapı kapanması). Kullanıcı bu iki kareyi 2026-12-05'te onayladı.
import { AbsoluteFill, random, useCurrentFrame } from 'remotion';
import { F } from '../stiller/ortak.jsx';
import { DAG_UZAK, DAG_YAKIN, Yildizlar } from '../stiller/sahne.jsx';
import { Rojin, Bese, Hece } from './kisiler.jsx';

export const Etiket = ({ op = 1 }) => (
  <div style={{ position: 'absolute', top: 196, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, opacity: op }}>
    <div style={{ fontFamily: F.fredoka, fontWeight: 700, fontSize: 32, color: '#1b1b3a', background: '#ffd36b', borderRadius: 40, padding: '8px 28px', letterSpacing: '0.06em' }}>
      HEBÛ TUNE BÛ · DERZÎ · BEŞA 1
    </div>
    <div style={{ fontFamily: F.fredoka, fontWeight: 500, fontSize: 24, color: '#fff', opacity: 0.75 }}>@hebutunebuu</div>
  </div>
);

// Kürtçe büyük, altında küçük Türkçe çeviri. Konuşanın adı küçük renkli hap. 1500 altı boş kalır (Instagram arayüzü).
export const Altyazi = ({ kim, renk = '#444', ku, tr }) => (
  <div style={{ position: 'absolute', top: 1178, left: 80, width: 860, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
    {kim && <div style={{ fontFamily: F.fredoka, fontWeight: 700, fontSize: 26, letterSpacing: '0.1em', color: '#fff', background: renk, borderRadius: 30, padding: '4px 20px', marginBottom: 12, border: '3px solid #0b0b22' }}>{kim}</div>}
    <div style={{ fontFamily: F.baloo, fontWeight: 800, fontSize: ku.length > 30 ? 66 : 84, lineHeight: 1.18, color: '#fff', WebkitTextStroke: '7px #0b0b22', paintOrder: 'stroke fill', textShadow: '0 4px 0 #0b0b22, 0 6px 18px rgba(0,0,0,0.45)' }}>{ku}</div>
    <div style={{ fontFamily: F.baloo, fontWeight: 700, fontSize: 38, lineHeight: 1.2, marginTop: 12, color: '#ffe9a8', WebkitTextStroke: '5px #0b0b22', paintOrder: 'stroke fill', textShadow: '0 3px 0 #0b0b22' }}>{tr}</div>
  </div>
);

export const Kar = ({ f, n = 90, seed = 'k', hiz = 1.6 }) => (
  <g fill="#fff">
    {Array.from({ length: n }, (_, i) => {
      const r = 2 + random(`${seed}r${i}`) * 4.5;
      const x = (((random(`${seed}x${i}`) * 1080 + Math.sin((f + i * 20) / 30) * 14) % 1080) + 1080) % 1080;
      const y = (random(`${seed}y${i}`) * 1920 + f * hiz * (r / 3)) % 1920;
      return <circle key={i} cx={x} cy={y} r={r} opacity={0.55 + random(`${seed}o${i}`) * 0.4} />;
    })}
  </g>
);

export const Kiris = ({ x0, x1, y, renk }) => (
  <g fill={renk}>{Array.from({ length: Math.floor((x1 - x0) / 52) + 1 }, (_, i) => <circle key={i} cx={x0 + i * 52} cy={y} r={8} />)}</g>
);

export const KarDam = ({ x, y, w }) => (
  <path d={`M${x} ${y} Q ${x + 6} ${y - 22} ${x + 40} ${y - 24} L ${x + w - 40} ${y - 26} Q ${x + w - 4} ${y - 22} ${x + w} ${y} Q ${x + w - 30} ${y + 10} ${x + w - 60} ${y + 4} Q ${x + w * 0.6} ${y + 16} ${x + w * 0.45} ${y + 4} Q ${x + w * 0.3} ${y + 14} ${x + 70} ${y + 4} Q ${x + 30} ${y + 12} ${x} ${y} Z`} fill="#f4f7fc" />
);

export const Parilti = ({ x, y, s = 1, op = 1 }) => (
  <g opacity={op} transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={16} fill="#fff6c8" opacity={0.35} />
    <path d="M0 -18 L 2.8 -2.8 L 18 0 L 2.8 2.8 L 0 18 L -2.8 2.8 L -18 0 L -2.8 -2.8 Z" fill="#fffbe6" />
  </g>
);

// Kamera: odak (x, y) ekranda (540, 760)'a gelir, s ölçek. Varsayılan = olduğu gibi.
export const kamTransform = (k = { x: 540, y: 760, s: 1 }) => `translate(540 760) scale(${k.s}) translate(${-k.x} ${-k.y})`;

// KAPI SAHNESİ · rojinX: Rojîn'in yeri (yürüyüşte değişir), adim: yürüyüş evresi (0 = duruyor), kapiKapan 0–1, anahtar 0–1 parıltı.
export const KapiSahnesi = ({ f, kam, rojinX = 330, adim = 0, rojinYuz = {}, beseYuz = {}, kapiKapan = 0, anahtar = 0 }) => {
  const zip = adim ? -Math.abs(Math.sin(adim * Math.PI)) * 9 : 0;
  const egim = adim ? Math.sin(adim * Math.PI) * 1.5 : 0;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
      <defs>
        <linearGradient id="d1k-gok" x1="0" y1="0" x2="0" y2="1000" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#1e2752" /><stop offset="0.45" stopColor="#3b4a85" /><stop offset="0.75" stopColor="#8c86b8" /><stop offset="1" stopColor="#d9a7b8" />
        </linearGradient>
        <linearGradient id="d1k-kar" x1="0" y1="900" x2="0" y2="1920" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#e6ecf7" /><stop offset="1" stopColor="#9eabd0" />
        </linearGradient>
        <linearGradient id="d1k-ic" x1="0" y1="660" x2="0" y2="1150" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffbf5e" /><stop offset="1" stopColor="#ffdf9a" />
        </linearGradient>
        <filter id="d1k-parla" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18" /></filter>
      </defs>
      <rect width="1080" height="1920" fill="#1e2752" />
      <g transform={kamTransform(kam)}>
        <rect x={-600} y={-400} width={2280} height={1500} fill="url(#d1k-gok)" />
        <Yildizlar n={30} renk="#fff6d8" seed="d1k" maxY={420} kacin={[0, 0, 0]} />
        <g transform="translate(0 -235)">
          <path d={DAG_UZAK} fill="#7d8bbd" />
          <path d={DAG_YAKIN} fill="#6574a8" />
        </g>
        <path d="M-600 935 Q 300 915 600 930 T 1680 925 L1680 2400 L-600 2400 Z" fill="url(#d1k-kar)" />
        {[[40, 880, 150, 70], [220, 900, 120, 56], [380, 870, 140, 72]].map(([x, y, w, h], i) => (
          <g key={i}>
            <rect x={x} y={y} width={w} height={h} fill="#a87a5a" />
            <rect x={x - 8} y={y - 12} width={w + 16} height={14} fill="#5a3b28" />
            <KarDam x={x - 8} y={y - 10} w={w + 16} />
            {i === 1 && <rect x={x + 44} y={y + 18} width={22} height={20} fill="#ffd36b" />}
          </g>
        ))}
        {Array.from({ length: 9 }, (_, i) => (
          <ellipse key={i} cx={20 + i * 34} cy={1172 - i * 4 + (i % 2) * 14} rx={9} ry={5} fill="#aeb9d9" opacity={rojinX >= 20 + i * 34 ? 1 : 0} />
        ))}
        <rect x={560} y={600} width={540} height={550} fill="#c98d5b" />
        <g stroke="#b07646" strokeWidth={3} fill="none" opacity={0.7}>
          <path d="M560 700 L 640 700 M 900 760 L 1080 760 M 560 1000 L 650 1000 M 860 1060 L 1080 1060 M 600 860 L 650 860" />
        </g>
        <rect x={540} y={568} width={560} height={36} fill="#6b3f26" />
        <Kiris x0={580} x1={1080} y={616} renk="#4d2a17" />
        <KarDam x={536} y={570} w={568} />
        <rect x={900} y={720} width={110} height={100} fill="#6b3f26" />
        <rect x={910} y={730} width={90} height={80} fill="#ffd36b" />
        <rect x={953} y={730} width={4} height={80} fill="#6b3f26" />
        <rect x={660} y={660} width={170} height={490} fill="url(#d1k-ic)" />
        <rect x={772} y={700} width={52} height={170} fill="#c0392b" />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M798 ${714 + i * 40} l 14 16 l -14 16 l -14 -16 Z`} fill="#f2cc8f" />)}
        <path d="M640 1150 L 850 1150 L 940 1290 L 580 1290 Z" fill="#ffd98a" opacity={0.4 * (1 - kapiKapan)} />
        <circle cx={745} cy={900} r={200} fill="#ffcf73" opacity={0.25 * (1 - kapiKapan)} filter="url(#d1k-parla)" />
        <g opacity={Math.max(0, 1 - kapiKapan * 1.6)} transform={`translate(748 ${1150 - kapiKapan * 10}) scale(${-(1 - kapiKapan * 0.08)} ${1 - kapiKapan * 0.08})`}>
          <Bese yuz={beseYuz} />
        </g>
        <rect x={660} y={660} width={26 + 144 * kapiKapan} height={490} fill="#5a3420" />
        {kapiKapan > 0 && <path d={`M${686 + 144 * kapiKapan - 26} 700 L ${686 + 144 * kapiKapan - 26} 1110`} stroke="#3f2416" strokeWidth={4} />}
        <rect x={650} y={650} width={190} height={14} fill="#6b3f26" />
        <Parilti x={738} y={852} s={0.8 + 0.4 * anahtar} op={anahtar} />
        <g transform={`translate(${rojinX} ${1132 + zip}) rotate(${egim})`}><Rojin bohca yuz={rojinYuz} /></g>
      </g>
      <Kar f={f} seed="d1k" />
    </svg>
  );
};

// TANDIR SAHNESİ · alev 0–1 titreşim; beseGolge: penceredeki gölge görünürlüğü.
export const TandirSahnesi = ({ f, kam, alev = 1, heceYuz = {}, rojinYuz = {}, parilti = 1, beseGolge = 1 }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
    <defs>
      <linearGradient id="d1t-gok" x1="0" y1="0" x2="0" y2="900" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#0f1230" /><stop offset="1" stopColor="#26295e" />
      </linearGradient>
      <linearGradient id="d1t-kar" x1="0" y1="980" x2="0" y2="1920" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#c9d1ea" /><stop offset="1" stopColor="#6f7aa6" />
      </linearGradient>
      <radialGradient id="d1t-isik" cx="550" cy="960" r="520" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#ff9a3c" stopOpacity="0.55" /><stop offset="0.5" stopColor="#ff9a3c" stopOpacity="0.14" /><stop offset="1" stopColor="#ff9a3c" stopOpacity="0" />
      </radialGradient>
      <filter id="d1t-parla" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10" /></filter>
      <filter id="d1t-duman" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8" /></filter>
    </defs>
    <rect width="1080" height="1920" fill="#0f1230" />
    <g transform={kamTransform(kam)}>
      <rect x={-600} y={-400} width={2280} height={1500} fill="url(#d1t-gok)" />
      <Yildizlar n={45} renk="#fff6d8" seed="d1t" maxY={520} kacin={[0, 0, 0]} />
      <rect x={-620} y={560} width={1160} height={440} fill="#8a6247" />
      <rect x={-630} y={530} width={1180} height={34} fill="#4d2e1d" />
      <KarDam x={-634} y={532} w={1188} />
      <Kiris x0={-590} x1={520} y={576} renk="#3a2214" />
      <rect x={110} y={600} width={120} height={110} fill="#4d2e1d" />
      <rect x={120} y={610} width={100} height={90} fill="#ffd36b" />
      <g opacity={beseGolge}>
        <path d="M150 700 Q 151 668 160 660 Q 154 650 156 640 Q 159 622 172 621 Q 187 622 189 640 Q 191 650 185 660 Q 196 668 198 700 Z" fill="#2b1d2b" />
        {[0, 1, 2, 3].map((i) => <circle key={i} cx={162 + i * 7} cy={632 - Math.sin((Math.PI * i) / 3) * 3} r={1.8} fill="#f2c14e" />)}
      </g>
      <rect x={168} y={610} width={4} height={90} fill="#4d2e1d" />
      <rect x={300} y={720} width={90} height={280} fill="#3a2214" />
      <rect x={540} y={800} width={1140} height={200} fill="#6d6a7f" />
      <g stroke="#57546a" strokeWidth={3} fill="none">
        <path d="M540 850 L 1680 850 M540 900 L 1680 900 M540 950 L 1680 950 M600 800 L 600 850 M700 850 L 700 900 M820 800 L 820 850 M900 900 L 900 950 M1000 850 L 1000 900 M760 950 L 760 1000 M1150 800 L 1150 850 M1250 900 L 1250 950" />
      </g>
      <KarDam x={536} y={800} w={1140} />
      <path d="M-600 990 Q 300 975 600 992 T 1680 985 L1680 2400 L-600 2400 Z" fill="url(#d1t-kar)" />
      <rect x={-600} y={-400} width={2280} height={2800} fill="url(#d1t-isik)" opacity={alev} />
      <path d="M470 1062 Q 462 960 512 930 L 588 930 Q 638 960 630 1062 Z" fill="#b9774a" />
      <path d="M470 1062 Q 550 1080 630 1062 L 630 1050 Q 550 1066 470 1050 Z" fill="#8e5634" />
      <ellipse cx={550} cy={930} rx={40} ry={10} fill="#ff9a3c" opacity={alev} />
      <ellipse cx={550} cy={928} rx={46} ry={22} fill="#ffb45e" opacity={0.6 * alev} filter="url(#d1t-parla)" />
      <g filter="url(#d1t-duman)" opacity={0.35}>
        <ellipse cx={548 + Math.sin(f / 12) * 10} cy={870 - (f % 90) * 0.4} rx={26} ry={40} fill="#c9cbe0" />
        <ellipse cx={560 + Math.sin(f / 9) * 14} cy={790 - (f % 90) * 0.4} rx={34} ry={46} fill="#c9cbe0" />
      </g>
      <g transform="translate(330 1132) scale(0.92)"><Hece parilti={parilti} yuz={heceYuz} /></g>
      <g transform="translate(770 1132) scale(-1 1)"><Rojin yuz={{ kas: 'korku', agiz: 'duz', bakX: 3, bakY: -2, ...rojinYuz }} /></g>
    </g>
    <Kar f={f} seed="d1t" n={60} hiz={1.1} />
  </svg>
);

// KARE 1 · kapı (onaylı kare)
export const D1Kapi = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: '#1e2752' }}>
      <KapiSahnesi f={f} />
      <Etiket />
      <Altyazi kim="BESÊ" renk="#6b2f63" ku="Serê te sax be, Rojîn." tr="Başın sağ olsun, Rojîn." />
    </AbsoluteFill>
  );
};

// KARE 2 · tandır başı (onaylı kare)
export const D1Tandir = () => {
  const f = useCurrentFrame();
  const alev = 0.85 + 0.15 * Math.sin(f * 0.8) * Math.sin(f * 0.27);
  return (
    <AbsoluteFill style={{ background: '#121633' }}>
      <TandirSahnesi f={f} alev={alev} parilti={0.8 + 0.2 * Math.sin(f / 4)} />
      <Etiket />
      <Altyazi kim="HECÊ" renk="#46658a" ku="Min bi destê xwe derzî danî ser kirasê wê." tr="İğneyi kendi elimle onun elbisesine taktım." />
    </AbsoluteFill>
  );
};
