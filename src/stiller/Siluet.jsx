// STİL 1 · Siluet (gölge tiyatrosu): her şey kapkara, arkada kan turuncusu ufuk ve dolunay; tek ışık pencere ve cinin gözleri.
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { F, METIN } from './ortak.jsx';
import { DAG_UZAK, DAG_YAKIN, ZEMIN, Yildizlar, Ev, Agac, Cin } from './sahne.jsx';

const K = '#050304';

export const Siluet = () => {
  const f = useCurrentFrame();
  const kay = (f * 1.2) % 1080;
  const titre = 0.85 + 0.15 * Math.sin(f * 0.9) * Math.sin(f * 0.31);
  return (
    <AbsoluteFill style={{ background: K }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
        <defs>
          <linearGradient id="s1-gok" x1="0" y1="0" x2="0" y2="1920" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#05050b" />
            <stop offset="0.2" stopColor="#100812" />
            <stop offset="0.36" stopColor="#3a0f15" />
            <stop offset="0.46" stopColor="#962f18" />
            <stop offset="0.53" stopColor="#d6642a" />
            <stop offset="0.6" stopColor="#f09a48" />
          </linearGradient>
          <radialGradient id="s1-hale" cx="730" cy="520" r="380" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#f6e6c4" stopOpacity="0.55" />
            <stop offset="0.42" stopColor="#e9b98a" stopOpacity="0.14" />
            <stop offset="1" stopColor="#e9b98a" stopOpacity="0" />
          </radialGradient>
          <filter id="s1-bulan" x="-50%" y="-200%" width="200%" height="500%"><feGaussianBlur stdDeviation="26" /></filter>
          <filter id="s1-parla" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="7" /></filter>
        </defs>
        <rect width="1080" height="1920" fill="url(#s1-gok)" />
        <Yildizlar n={80} renk="#f3e3c8" seed="s1" maxY={720} />
        <circle cx="730" cy="520" r="380" fill="url(#s1-hale)" />
        <circle cx="730" cy="520" r="150" fill="#f2e2c2" />
        <circle cx="688" cy="478" r="30" fill="#d8c19a" opacity="0.4" />
        <circle cx="770" cy="560" r="44" fill="#d8c19a" opacity="0.3" />
        <circle cx="760" cy="455" r="16" fill="#d8c19a" opacity="0.35" />
        {[[555, 470, 1], [615, 425, 0.8], [905, 640, 0.7], [960, 600, 0.55]].map(([x, y, s], i) => (
          <path key={i} d="M0 0 Q 12 -11 24 0 Q 36 -11 48 0" transform={`translate(${x} ${y}) scale(${s})`} stroke={K} strokeWidth={5} fill="none" strokeLinecap="round" />
        ))}
        <path d={DAG_UZAK} fill="#2b0c0f" />
        <g filter="url(#s1-bulan)" opacity="0.5">
          {[0, 1080].map((o) => <ellipse key={o} cx={300 + o - kay} cy={1005} rx={420} ry={46} fill="#e08a5a" />)}
        </g>
        <path d={DAG_YAKIN} fill="#160608" />
        <Ev r={{ arka: K, duvar: K, cati: K, kiris: K, cerceve: K, pencere: '#ffc766', kadin: K, kapi: K, kapiIsik: '#ffb04a', merdiven: K }} parlak={titre} parlaFiltre="url(#s1-parla)" />
        <Agac renk={K} />
        <Cin renk={K} goz="#fff0c8" gozFiltre="url(#s1-parla)" />
        <path d={ZEMIN} fill={K} />
        <g filter="url(#s1-bulan)" opacity="0.32">
          {[0, 1080].map((o) => <ellipse key={o} cx={700 + o - ((kay * 1.6) % 1080)} cy={1168} rx={520} ry={36} fill="#c9775a" />)}
        </g>
      </svg>
      <div style={{ position: 'absolute', top: 205, left: 0, right: 0, textAlign: 'center', fontFamily: F.cinzel, fontWeight: 700, fontSize: 34, letterSpacing: '0.32em', color: '#d9b58c', textShadow: '0 2px 14px #000' }}>
        {METIN.dizi} · {METIN.bolum}
      </div>
      <div style={{ position: 'absolute', top: 1222, left: 88, width: 842, textAlign: 'center', fontFamily: F.cormorant, color: '#efe2cc', textShadow: '0 3px 18px #000' }}>
        <div style={{ fontSize: 54, fontWeight: 600, fontStyle: 'italic', opacity: 0.92 }}>{METIN.satir1}</div>
        <div style={{ fontSize: 112, fontWeight: 700, lineHeight: 1.05, marginTop: 18 }}>
          {METIN.satir2a}<span style={{ color: '#e0402a' }}>{METIN.satir2k}</span>{METIN.satir2b}
        </div>
      </div>
    </AbsoluteFill>
  );
};
