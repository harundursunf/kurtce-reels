// STİL 4 · Kâğıt kesik (diorama): her katman ayrı kesilmiş renkli kâğıt; katman altında gölge, kenarlarda el kesimi
// pürüzü, bütün resmin üstünde kâğıt dokusu. Masal / dengbêj anlatısı havası; hareket stop-motion gibi.
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { F, METIN } from './ortak.jsx';
import { DAG_UZAK, DAG_YAKIN, Yildizlar, Ev, Agac, Cin } from './sahne.jsx';

const cim = (y0, adim, yuk, kay = 0) => {
  let d = `M0 1920 L0 ${y0}`;
  for (let x = 0; x <= 1080 + adim; x += adim) d += ` L${x + kay} ${y0 - yuk} L${x + adim / 2 + kay} ${y0}`;
  return `${d} L1080 1920 Z`;
};

export const Kagit = () => {
  const f = useCurrentFrame();
  const adim = Math.floor(f / 4); // stop-motion: hareket 4 karede bir
  const salla = Math.sin(adim * 0.9) * 3;
  return (
    <AbsoluteFill style={{ background: '#232c55' }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
        <defs>
          <filter id="s4-katman" x="-10%" y="-10%" width="120%" height="130%">
            <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="3" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G" result="d" />
            <feDropShadow in="d" dx="0" dy="9" stdDeviation="9" floodColor="#05060f" floodOpacity="0.6" />
          </filter>
          <filter id="s4-doku" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="3" seed="9" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <filter id="s4-parla" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="9" /></filter>
        </defs>
        <rect width="1080" height="1920" fill="#232c55" />
        <Yildizlar n={55} renk="#efe3c5" seed="s4" maxY={740} />
        <g filter="url(#s4-katman)">
          <circle cx="730" cy="520" r="150" fill="#f1e3c3" />
        </g>
        <g filter="url(#s4-katman)" fill="#d6c9ad" transform={`translate(${salla * 2} 0)`}>
          <path d="M520 640 q 20 -50 70 -40 q 20 -40 70 -20 q 40 -30 80 10 q 50 0 50 50 Z" />
          <path d="M790 560 q 15 -40 60 -30 q 25 -35 65 -10 q 45 -5 45 40 Z" />
        </g>
        <path d={DAG_UZAK} fill="#3b4b7d" filter="url(#s4-katman)" />
        <path d={DAG_YAKIN} fill="#2b3866" filter="url(#s4-katman)" />
        <path d={cim(1150, 70, 14)} fill="#1c2b3a" filter="url(#s4-katman)" />
        <Ev r={{ arka: '#8a4b2e', arkaCati: '#5a2f1b', duvar: '#b86a42', yan: '#9a5434', cati: '#6d3a22', kiris: '#4f2814', cerceve: '#5a2f1b', pencere: '#f5c04a', kadin: '#3a2014', kapi: '#3f2217', kapiIsik: '#f5c04a', merdiven: '#d9a25e' }} parlaFiltre="url(#s4-parla)" golge="url(#s4-katman)" />
        <Agac renk="#15172a" golge="url(#s4-katman)" />
        <g transform={`rotate(${salla * 0.4} 770 1168)`}>
          <Cin renk="#0b0b14" goz="#f6ead0" gozFiltre="url(#s4-parla)" golge="url(#s4-katman)" />
        </g>
        <path d={cim(1176, 54, 22, -10)} fill="#132029" filter="url(#s4-katman)" />
        <path d="M0 1120 Q 200 1090 420 1118 T 860 1110 T 1080 1112 L1080 1140 Q 820 1130 600 1145 T 0 1150 Z" fill="#efe3c5" opacity="0.22" filter="url(#s4-katman)" transform={`translate(${-salla * 3} 0)`} />
        <g filter="url(#s4-katman)" transform="rotate(-1.4 540 1330)">
          <path d="M84 1214 L130 1206 L190 1216 L260 1204 L340 1214 L430 1205 L520 1215 L610 1204 L700 1214 L790 1206 L880 1216 L960 1206 L1000 1212 L994 1300 L1004 1390 L996 1452 L930 1460 L850 1450 L760 1462 L670 1450 L580 1461 L490 1451 L400 1462 L310 1450 L220 1461 L140 1450 L86 1458 L92 1380 L80 1300 Z" fill="#efe3c8" />
        </g>
        <rect width="1080" height="1920" filter="url(#s4-doku)" opacity="0.22" style={{ mixBlendMode: 'multiply' }} />
      </svg>
      <div style={{ position: 'absolute', top: 196, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
        <div style={{ fontFamily: F.amatic, fontWeight: 700, fontSize: 64, color: '#2a1d14', background: '#efe3c8', padding: '0 34px', transform: 'rotate(1.2deg)', boxShadow: '0 8px 18px rgba(0,0,0,0.55)', letterSpacing: '0.08em' }}>
          {METIN.dizi} · {METIN.bolum}
        </div>
      </div>
      <div style={{ position: 'absolute', top: 1236, left: 100, width: 890, textAlign: 'center', fontFamily: F.patrick, color: '#2a1d14', transform: 'rotate(-1.4deg)' }}>
        <div style={{ fontSize: 50, color: '#5a4230' }}>{METIN.satir1}</div>
        <div style={{ fontSize: 104, lineHeight: 1.05, marginTop: 4 }}>
          {METIN.satir2a}<span style={{ color: '#a8321e' }}>{METIN.satir2k}</span>{METIN.satir2b}
        </div>
      </div>
    </AbsoluteFill>
  );
};
