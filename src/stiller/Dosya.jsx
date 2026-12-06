// STİL 5 · Dosya / Lêpirsîn (true crime): lamba altında ahşap masa, dosya, polaroidler, kırmızı ip, damga ve daktilo
// sorgu tutanağı. Cinayet ve sorgu bölümleri için çerçeve; öteki stillerle birlikte de kullanılabilir.
import { AbsoluteFill, random } from 'remotion';
import { F, METIN } from './ortak.jsx';
import { DAG_UZAK, DAG_YAKIN, ZEMIN, Ev, Agac, Cin } from './sahne.jsx';

const Polaroid = ({ x, y, aci, alt, children, id }) => (
  <g transform={`translate(${x} ${y}) rotate(${aci} 190 220)`}>
    <rect x="6" y="10" width="380" height="440" fill="#000" opacity="0.45" filter="url(#s5-golge)" />
    <rect width="380" height="440" fill="#f4f1ea" />
    <svg x="20" y="20" width="340" height="320" viewBox="40 420 1000 940" preserveAspectRatio="xMidYMid slice">{children}</svg>
    <rect x="20" y="20" width="340" height="320" filter="url(#s5-gren)" opacity="0.28" />
    <text x="190" y="400" textAnchor="middle" fontFamily={F.kalam} fontWeight="700" fontSize="34" fill="#1f2a5a">{alt}</text>
  </g>
);

const Raptiye = ({ x, y }) => (
  <g><circle cx={x + 3} cy={y + 5} r="15" fill="#000" opacity="0.4" /><circle cx={x} cy={y} r="15" fill="#c62828" /><circle cx={x - 5} cy={y - 5} r="5" fill="#ff8a80" /></g>
);

export const Dosya = () => (
  <AbsoluteFill style={{ background: '#1d140d' }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
      <defs>
        <radialGradient id="s5-lamba" cx="540" cy="760" r="900" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.32" /><stop offset="0.6" stopColor="#ffd9a0" stopOpacity="0.06" /><stop offset="1" stopColor="#000" stopOpacity="0.5" />
        </radialGradient>
        <filter id="s5-golge" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="10" /></filter>
        <filter id="s5-gren" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" /><feColorMatrix type="saturate" values="0" /></filter>
        <filter id="s5-yipran" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="11" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -3 2.2" result="m" />
          <feComposite in="SourceGraphic" in2="m" operator="in" />
        </filter>
        <filter id="s5-parla" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="6" /></filter>
      </defs>
      <rect width="1080" height="1920" fill="#2a1c12" />
      {Array.from({ length: 46 }, (_, i) => {
        const y = i * 44 + random(`w${i}`) * 20;
        const a = (random(`a${i}`) - 0.5) * 30, b = (random(`b${i}`) - 0.5) * 30;
        return <path key={i} d={`M0 ${y} C 300 ${y + a}, 700 ${y + b}, 1080 ${y + a / 2}`} stroke={i % 3 ? '#1b120b' : '#3a2718'} strokeWidth={2 + random(`s${i}`) * 5} fill="none" opacity="0.6" />;
      })}
      <g transform="rotate(-1.5 540 660)">
        <rect x="70" y="336" width="950" height="690" fill="#000" opacity="0.5" filter="url(#s5-golge)" />
        <path d="M60 330 L90 330 L110 288 L390 288 L410 330 L1020 330 L1020 1010 L60 1010 Z" fill="#c9a46a" />
        <rect x="60" y="330" width="960" height="680" fill="none" stroke="#a9874f" strokeWidth="4" />
        <text x="250" y="320" textAnchor="middle" fontFamily={F.courier} fontWeight="700" fontSize="30" fill="#3b2a14" letterSpacing="2">DOSYE Nº 017</text>
      </g>
      <Polaroid x={105} y={370} aci={-6} alt="Mala Xelîl · 03:00">
        <rect x="0" y="0" width="1080" height="1920" fill="#1b1b1b" />
        <circle cx="730" cy="520" r="150" fill="#e8e4da" />
        <path d={DAG_UZAK} fill="#2b2b2b" /><path d={DAG_YAKIN} fill="#202020" />
        <Ev r={{ arka: '#2e2e2e', duvar: '#6a6660', yan: '#55524d', cati: '#262626', kiris: '#1a1a1a', cerceve: '#262626', pencere: '#f0e6c8', kadin: '#222', kapi: '#1a1a1a', kapiIsik: '#f0e6c8', merdiven: '#4a4744' }} parlaFiltre="url(#s5-parla)" />
        <Agac renk="#101010" />
        <Cin renk="#080808" goz="#ffffff" gozFiltre="url(#s5-parla)" />
        <path d={ZEMIN} fill="#151515" />
      </Polaroid>
      <Polaroid x={590} y={404} aci={5} alt="Şopên lingan">
        <rect x="0" y="0" width="1080" height="1920" fill="#5a5048" />
        {Array.from({ length: 60 }, (_, i) => (
          <ellipse key={i} cx={40 + random(`c${i}`) * 1000} cy={420 + random(`d${i}`) * 940} rx={30 + random(`e${i}`) * 90} ry={10 + random(`g${i}`) * 30} fill={i % 2 ? '#4a4139' : '#685d53'} opacity="0.6" />
        ))}
        {[[420, 1240, -8], [620, 1060, 6], [430, 860, -6], [630, 680, 8]].map(([x, y, a], i) => (
          <g key={i} transform={`rotate(${a} ${x} ${y})`} fill="#2b241f" opacity="0.85">
            <ellipse cx={x} cy={y} rx={46} ry={92} />
            {[[-34, 98, 14], [-12, 112, 15], [12, 114, 14], [32, 106, 12], [46, 92, 10]].map(([dx, dy, r], j) => <circle key={j} cx={x + dx} cy={y + dy} r={r} />)}
          </g>
        ))}
        <ellipse cx="620" cy="1080" rx="140" ry="190" fill="none" stroke="#c62828" strokeWidth="14" transform="rotate(8 620 1080)" />
        <text x="830" y="1000" fontFamily={F.kalam} fontWeight="700" fontSize="150" fill="#c62828">?</text>
      </Polaroid>
      <path d="M298 392 Q 540 470 782 418" stroke="#b3201b" strokeWidth="4" fill="none" />
      <Raptiye x={298} y={392} /><Raptiye x={782} y={418} />
      <g transform="rotate(-12 760 930)" filter="url(#s5-yipran)" opacity="0.88">
        <rect x="590" y="880" width="340" height="104" rx="10" fill="none" stroke="#b3201b" strokeWidth="7" />
        <text x="760" y="955" textAnchor="middle" fontFamily={F.elite} fontSize="64" fill="#b3201b" letterSpacing="6">NEPENÎ</text>
      </g>
      <rect width="1080" height="1920" fill="url(#s5-lamba)" />
    </svg>
    <div style={{ position: 'absolute', top: 205, left: 0, right: 0, textAlign: 'center', fontFamily: F.elite, fontSize: 40, color: '#e8dcc4', letterSpacing: '0.12em' }}>
      <span style={{ color: '#d32f2f' }}>■</span> {METIN.dizi} · {METIN.bolum}
    </div>
    <div style={{ position: 'absolute', top: 1040, left: 92, width: 896, padding: '34px 44px', background: '#f1ece1', boxShadow: '0 14px 30px rgba(0,0,0,0.6)', transform: 'rotate(0.8deg)', fontFamily: F.courier, color: '#1d1a16', fontSize: 34, lineHeight: 1.55 }}>
      <div style={{ fontWeight: 700, fontSize: 30, letterSpacing: '0.08em', marginBottom: 10 }}>LÊPIRSÎN · 12.11.1994 · 03:12</div>
      <div>— Tu wê şevê li ku bûyî?</div>
      <div>— Li malê bûm. Min dengek bihîst.</div>
      <div>— Çi deng?</div>
      <div>— <span style={{ background: 'linear-gradient(transparent 55%, rgba(211,47,47,0.45) 55%)' }}>Kesekî gazî min dikir.</span></div>
      <div style={{ position: 'absolute', top: -26, right: 70, width: 30, height: 90, border: '6px solid #9aa0a8', borderRadius: 16 }} />
    </div>
  </AbsoluteFill>
);
