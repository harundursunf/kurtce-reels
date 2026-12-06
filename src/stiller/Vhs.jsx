// STİL 6 · Güvenlik kamerası / VHS: gece görüşü yeşili, kumlanma, tarama çizgileri, renk kayması, iz bozulması,
// REC ve saat damgası. Cin solgun ve bulanık; gözlerinde kamera ışığı parlar. "Bulunmuş kayıt" hissi.
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { F, METIN } from './ortak.jsx';
import { DAG_UZAK, DAG_YAKIN, ZEMIN, Ev, Agac, Cin } from './sahne.jsx';

const Manzara = () => (
  <g>
    <rect width="1080" height="1920" fill="url(#s6-gok)" />
    <circle cx="730" cy="520" r="230" fill="#d8f0d0" opacity="0.18" filter="url(#s6-bulan)" />
    <circle cx="730" cy="520" r="150" fill="#d8f0d0" />
    <path d={DAG_UZAK} fill="#1a261c" />
    <path d={DAG_YAKIN} fill="#152017" />
    <Ev r={{ arka: '#3a4c3b', arkaCati: '#223023', duvar: '#5f7a5f', yan: '#4a614a', cati: '#2f3f30', kiris: '#243224', cerceve: '#2f3f30', pencere: '#e6ffe0', kadin: '#3a4c3b', kapi: '#1c281d', kapiIsik: '#e6ffe0', merdiven: '#7d9a7b' }} parlaFiltre="url(#s6-parla)" />
    <Agac renk="#142016" />
    <path d={ZEMIN} fill="url(#s6-zemin)" />
    <Cin renk="#cfe6c8" goz="#ffffff" gozFiltre="url(#s6-parla)" op={0.62} filtre="url(#s6-hayalet)" />
  </g>
);

export const Vhs = () => {
  const f = useCurrentFrame();
  const bantY = 640 + ((f * 9) % 700);
  const sn = 42 + Math.floor(f / 30);
  return (
    <AbsoluteFill style={{ background: '#050805' }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
        <defs>
          <linearGradient id="s6-gok" x1="0" y1="0" x2="0" y2="1920" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#070c07" /><stop offset="0.5" stopColor="#152117" /><stop offset="0.6" stopColor="#1d2b1f" />
          </linearGradient>
          <linearGradient id="s6-zemin" x1="0" y1="1150" x2="0" y2="1920" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#1d2a1f" /><stop offset="1" stopColor="#3c5240" />
          </linearGradient>
          <radialGradient id="s6-vinyet" cx="540" cy="900" r="1150" gradientUnits="userSpaceOnUse">
            <stop offset="0.45" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.85" />
          </radialGradient>
          <pattern id="s6-tarama" width="4" height="6" patternUnits="userSpaceOnUse"><rect width="4" height="2" fill="#000" opacity="0.38" /></pattern>
          <filter id="s6-bulan" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="30" /></filter>
          <filter id="s6-parla" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="7" /></filter>
          <filter id="s6-hayalet" x="-30%" y="-10%" width="160%" height="120%"><feGaussianBlur stdDeviation="2.6" /></filter>
          <filter id="s6-kayma" x="0" y="0" width="100%" height="100%">
            <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
            <feOffset in="r" dx="5" result="r2" />
            <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" result="gm" />
            <feOffset in="gm" dx="-3" result="gm2" />
            <feBlend in="r2" in2="gm2" mode="screen" />
          </filter>
          <filter id="s6-kum" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves="2" seed={f % 37} />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <clipPath id="s6-bant"><rect x="0" y={bantY} width="1080" height="34" /></clipPath>
        </defs>
        <g filter="url(#s6-kayma)"><Manzara /></g>
        <g clipPath="url(#s6-bant)"><g transform="translate(18 0)" filter="url(#s6-kayma)"><Manzara /></g></g>
        <rect x="0" y={bantY} width="1080" height="34" fill="#e6ffe0" opacity="0.08" />
        <rect width="1080" height="1920" filter="url(#s6-kum)" opacity="0.2" style={{ mixBlendMode: 'screen' }} />
        <rect width="1080" height="1920" fill="url(#s6-tarama)" />
        <rect width="1080" height="1920" fill="url(#s6-vinyet)" />
        <g stroke="#e8ffe2" strokeWidth="5" fill="none" opacity="0.75">
          <path d="M70 380 L70 330 L120 330" /><path d="M1010 380 L1010 330 L960 330" />
          <path d="M70 1110 L70 1160 L120 1160" /><path d="M1010 1110 L1010 1160 L960 1160" />
          <path d="M520 745 L560 745 M540 725 L540 765" opacity="0.5" />
        </g>
      </svg>
      <div style={{ position: 'absolute', top: 196, left: 76, right: 76, display: 'flex', justifyContent: 'space-between', fontFamily: F.vt, fontSize: 56, color: '#e8ffe2', textShadow: '0 0 8px rgba(200,255,200,0.6)' }}>
        <div><span style={{ color: '#ff3b30', opacity: f % 30 < 18 ? 1 : 0.15 }}>●</span> REC</div>
        <div>KAM 2 · HEWŞ</div>
      </div>
      <div style={{ position: 'absolute', top: 256, left: 76, fontFamily: F.vt, fontSize: 44, color: '#e8ffe2', opacity: 0.9 }}>
        12.11.1994&nbsp;&nbsp;03:17:{String(sn).padStart(2, '0')}
      </div>
      <div style={{ position: 'absolute', top: 1262, left: 88, width: 842, textAlign: 'center', fontFamily: F.oswald, color: '#fff' }}>
        <div><span style={{ fontSize: 46, fontWeight: 500, background: 'rgba(0,0,0,0.78)', padding: '2px 16px', boxDecorationBreak: 'clone' }}>{METIN.satir1}</span></div>
        <div style={{ marginTop: 16 }}>
          <span style={{ fontSize: 92, fontWeight: 600, background: 'rgba(0,0,0,0.78)', padding: '0 20px', lineHeight: 1.25 }}>
            {METIN.satir2a}<span style={{ color: '#ff4b3e' }}>{METIN.satir2k}</span>{METIN.satir2b}
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
