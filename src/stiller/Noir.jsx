// STİL 2 · Noir çizgi roman: kâğıt sayfa, kalın siyah panel çerçeveleri, mürekkep tarama ve yarım ton noktalar,
// sarı anlatı kutusu, konuşma balonları. Tek renk vurgu kırmızı (cinin gözleri). Üst panel olay, alt panel sorgu.
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { F, METIN } from './ortak.jsx';
import { Ev, Agac, Cin } from './sahne.jsx';

const S = '#0c0c0c';
const K = '#f1ebdc';

export const Noir = () => {
  const f = useCurrentFrame();
  const duman = Math.sin(f / 10) * 6;
  return (
    <AbsoluteFill style={{ background: K }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
        <defs>
          <pattern id="s2-nokta" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="3.4" fill={K} /></pattern>
          <pattern id="s2-tarama" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="12" height="12" fill={K} /><rect width="3.2" height="12" fill={S} />
          </pattern>
          <linearGradient id="s2-asagi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" /><stop offset="1" stopColor="#fff" /></linearGradient>
          <mask id="s2-ufukMaske"><rect x="40" y="290" width="1000" height="560" fill="url(#s2-asagi)" /></mask>
          <linearGradient id="s2-koni" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={K} stopOpacity="0.5" /><stop offset="1" stopColor={K} stopOpacity="0.06" />
          </linearGradient>
          <clipPath id="s2-p1"><rect x="40" y="290" width="1000" height="670" /></clipPath>
          <clipPath id="s2-p2"><rect x="40" y="985" width="1000" height="495" /></clipPath>
          <filter id="s2-parla" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="6" /></filter>
        </defs>

        {/* PANEL 1 · olay */}
        <g clipPath="url(#s2-p1)">
          <rect x="40" y="290" width="1000" height="670" fill={S} />
          <rect x="40" y="290" width="1000" height="560" fill="url(#s2-nokta)" mask="url(#s2-ufukMaske)" opacity="0.55" />
          <circle cx="790" cy="560" r="190" fill={K} />
          <g stroke={S} strokeWidth="3" fill="none" opacity="0.6">
            <circle cx="905" cy="455" r="24" /><path d="M668 470 q 22 -14 44 0" /><path d="M900 668 q 26 -14 52 0" />
          </g>
          <rect x="560" y="420" width="190" height="14" rx="7" fill={S} />
          <rect x="850" y="700" width="230" height="12" rx="6" fill={S} />
          <g transform="translate(120 -360)"><Agac renk={S} /></g>
          <g transform="translate(20 -356)">
            <Cin renk={S} goz="#e3261d" gozFiltre="url(#s2-parla)" />
          </g>
          <g transform="translate(72 -104) scale(0.8)">
            <Ev r={{ arka: S, duvar: 'url(#s2-tarama)', cati: S, kiris: S, cerceve: S, pencere: K, kadin: S, kapi: S, kapiIsik: K, merdiven: S }} />
          </g>
          <path d="M40 832 Q 400 792 700 815 T 1040 800 L1040 960 L40 960 Z" fill={S} />
          <g stroke={K} strokeWidth="3" strokeLinecap="round" opacity="0.8">
            {[[90, 880], [160, 905], [330, 870], [520, 900], [640, 875], [905, 890], [980, 915]].map(([x, y], i) => (
              <path key={i} d={`M${x} ${y} l -8 -26 M${x + 8} ${y} l 2 -30 M${x + 16} ${y} l 10 -24`} />
            ))}
          </g>
        </g>
        <rect x="40" y="290" width="1000" height="670" fill="none" stroke={S} strokeWidth="10" />
        <rect x="68" y="316" width="500" height="66" fill="#f2cf5b" stroke={S} strokeWidth="4" />

        {/* PANEL 2 · sorgu */}
        <g clipPath="url(#s2-p2)">
          <rect x="40" y="985" width="1000" height="495" fill={S} />
          <polygon points="555,1092 685,1092 960,1480 280,1480" fill="url(#s2-koni)" />
          <line x1="620" y1="985" x2="620" y2="1046" stroke="#555" strokeWidth="4" />
          <path d="M580 1046 L660 1046 L700 1090 L540 1090 Z" fill={S} stroke={K} strokeWidth="3" />
          <ellipse cx="620" cy="1094" rx="24" ry="8" fill={K} />
          {/* ışık kenarı: beyaz kopya, üstüne lambadan uzağa kaydırılmış siyah kopya */}
          {[[K, 0, 0, 0, 0], [S, -8, 3, 8, 3]].map(([renk, ax, ay, bx, by], i) => (
            <g key={i} fill={renk}>
              <g transform={`translate(${ax} ${ay})`}>
                <circle cx="300" cy="1258" r="46" />
                <path d="M190 1400 Q 196 1314 300 1306 Q 372 1310 398 1350 L 470 1380 Q 480 1392 470 1400 Z" />
              </g>
              <g transform={`translate(${bx} ${by})`}>
                <ellipse cx="808" cy="1300" rx="42" ry="44" />
                <path d="M690 1400 Q 700 1336 808 1334 Q 912 1336 924 1400 Z" />
              </g>
            </g>
          ))}
          <path d={`M468 1384 c 10 -30, ${18 + duman} -50, 6 -80 s ${-6 - duman} -50, 10 -80`} stroke={K} strokeWidth="3" fill="none" opacity="0.55" strokeLinecap="round" />
          <rect x="120" y="1392" width="840" height="100" fill={S} />
          <line x1="120" y1="1392" x2="960" y2="1392" stroke={K} strokeWidth="5" />
          <g fill={S} stroke={K} strokeWidth="3"><ellipse cx="758" cy="1394" rx="26" ry="11" /><ellipse cx="852" cy="1394" rx="26" ry="11" /></g>
        </g>
        <rect x="40" y="985" width="1000" height="495" fill="none" stroke={S} strokeWidth="10" />
        <path d="M90 1016 Q 90 1006 100 1006 L 470 1006 Q 482 1006 482 1018 L 482 1132 Q 482 1144 470 1144 L 330 1144 L 300 1206 L 290 1144 L 100 1144 Q 90 1144 90 1134 Z" fill="#fbf8f1" stroke={S} strokeWidth="4" />
        <path d="M880 1150 Q 880 1138 892 1138 L 990 1138 Q 1002 1138 1002 1150 L 1002 1186 Q 1002 1198 990 1198 L 905 1198 L 860 1240 L 880 1198 Q 880 1198 880 1186 Z" fill="#fbf8f1" stroke={S} strokeWidth="4" />
      </svg>

      <div style={{ position: 'absolute', top: 186, left: 44, right: 44, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ fontFamily: F.bangers, fontSize: 84, color: S, letterSpacing: '0.04em', lineHeight: 1 }}>{METIN.dizi}</div>
        <div style={{ fontFamily: F.bangers, fontSize: 44, color: K, background: S, padding: '6px 18px 2px', letterSpacing: '0.06em' }}>{METIN.bolum}</div>
      </div>
      <div style={{ position: 'absolute', top: 326, left: 68, width: 500, textAlign: 'center', fontFamily: F.patrick, fontSize: 36, color: S }}>
        GUNDEKÎ LI BER ÇIYÊ, 1994
      </div>
      <div style={{ position: 'absolute', top: 1022, left: 90, width: 392, textAlign: 'center', fontFamily: F.patrick, fontSize: 52, lineHeight: 1.08, color: S }}>
        TU WÊ ŞEVÊ<br />LI KU BÛYÎ?
      </div>
      <div style={{ position: 'absolute', top: 1140, left: 880, width: 122, textAlign: 'center', fontFamily: F.patrick, fontSize: 48, color: S }}>…</div>
    </AbsoluteFill>
  );
};
