import React from 'react';
// Yazı katmanı denemeleri (2026-12-05): aynı sahne (Derzî 1, kapı, Besê konuşuyor), altı farklı yazı dili.
// Değişen: üstteki dizi/bölüm başlığı, konuşanın adı, Kürtçe satır, Türkçe çeviri; font, renk, yerleşim.
import { AbsoluteFill } from 'remotion';
import { loadFont as lAnton } from '@remotion/google-fonts/Anton';
import { loadFont as lMont } from '@remotion/google-fonts/Montserrat';
import { F } from './ortak.jsx';
import { KapiSahnesi, Etiket, Altyazi } from '../derzi/Bolum1Kareler.jsx';

const alt = ['latin', 'latin-ext'];
const ANTON = lAnton('normal', { weights: ['400'], subsets: alt }).fontFamily;
const MONT = lMont('normal', { weights: ['500', '600', '800', '900'], subsets: alt }).fontFamily;
lMont('italic', { weights: ['500'], subsets: alt });

const KIM = 'BESÊ';
const KU = 'Serê te sax be, Rojîn.';
const KELIME = ['Serê', 'te', 'sax', 'be,', 'Rojîn.'];
const TR = 'Başın sağ olsun, Rojîn.';
const KAM = { x: 600, y: 860, s: 1.12 };

const Sahne = ({ children }) => (
  <AbsoluteFill style={{ background: '#1e2752' }}>
    <KapiSahnesi f={40} kam={KAM} beseYuz={{ acik: 0.6 }} rojinYuz={{ bakX: 4 }} />
    {children}
  </AbsoluteFill>
);

// 1 · ŞİMDİKİ: sarı hap başlık, yuvarlak kalın Kürtçe (kontur), sarı küçük Türkçe, renkli isim hapı.
export const Y1 = () => (
  <Sahne>
    <Etiket />
    <Altyazi kim={KIM} renk="#6b2f63" ku={KU} tr={TR} />
  </Sahne>
);

// 2 · SİNEMA: sol üstte ince başlık ve kırmızı çizgi; altta yarı saydam kutuda sade altyazı, isim satır başında.
export const Y2 = () => (
  <Sahne>
    <div style={{ position: 'absolute', top: 200, left: 64, borderLeft: '6px solid #d93a2b', paddingLeft: 18 }}>
      <div style={{ fontFamily: MONT, fontWeight: 600, fontSize: 22, letterSpacing: '0.4em', color: 'rgba(255,255,255,0.8)' }}>HEBÛ TUNE BÛ</div>
      <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 40, color: '#fff', marginTop: 4 }}>Derzî <span style={{ fontWeight: 500, opacity: 0.8 }}>— Beşa 1</span></div>
      <div style={{ fontFamily: MONT, fontWeight: 500, fontSize: 20, color: 'rgba(255,255,255,0.6)', marginTop: 6 }}>@hebutunebuu</div>
    </div>
    <div style={{ position: 'absolute', top: 1250, left: 80, width: 860, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, textAlign: 'center' }}>
      <div style={{ fontFamily: MONT, fontWeight: 600, fontSize: 52, color: '#fff', background: 'rgba(8,8,14,0.72)', padding: '10px 22px', borderRadius: 8, lineHeight: 1.25 }}>
        <span style={{ color: '#ff9fc4', fontWeight: 800, fontSize: 34, letterSpacing: '0.08em', marginRight: 14 }}>{KIM}</span>{KU}
      </div>
      <div style={{ fontFamily: MONT, fontWeight: 500, fontStyle: 'italic', fontSize: 34, color: '#e6e6e6', background: 'rgba(8,8,14,0.5)', padding: '6px 16px', borderRadius: 6 }}>{TR}</div>
    </div>
  </Sahne>
);

// 3 · MASAL KİTABI: süslü serif başlık (altın), zarif serif altyazı, isim "— BESÊ —" küçük büyük harf; altta yumuşak karartma.
const Sus = ({ ters }) => (
  <svg width={120} height={20} viewBox="0 0 120 20" style={{ transform: ters ? 'scaleX(-1)' : undefined }}>
    <line x1={0} y1={10} x2={96} y2={10} stroke="#e8c77a" strokeWidth={2} />
    <path d="M100 10 l 8 -7 l 8 7 l -8 7 Z" fill="#e8c77a" />
  </svg>
);
export const Y3 = () => (
  <Sahne>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1100, height: 820, background: 'linear-gradient(transparent, rgba(10,8,20,0.75) 30%)' }} />
    <div style={{ position: 'absolute', top: 196, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <Sus /><div style={{ fontFamily: F.cinzel, fontWeight: 700, fontSize: 30, letterSpacing: '0.25em', color: '#e8c77a', textShadow: '0 2px 10px #000' }}>HEBÛ TUNE BÛ</div><Sus ters />
      </div>
      <div style={{ fontFamily: F.cormorant, fontWeight: 700, fontStyle: 'italic', fontSize: 50, color: '#fff4dc', textShadow: '0 2px 12px #000' }}>Derzî · Beşa Yekem</div>
    </div>
    <div style={{ position: 'absolute', top: 1200, left: 80, width: 860, textAlign: 'center' }}>
      <div style={{ fontFamily: F.cinzel, fontWeight: 700, fontSize: 26, letterSpacing: '0.3em', color: '#e8c77a' }}>— {KIM} —</div>
      <div style={{ fontFamily: F.cormorant, fontWeight: 700, fontSize: 88, lineHeight: 1.1, color: '#fff4dc', marginTop: 8, textShadow: '0 3px 16px #000, 0 0 4px #000' }}>{KU}</div>
      <div style={{ fontFamily: F.cormorant, fontWeight: 600, fontStyle: 'italic', fontSize: 44, color: '#e8c77a', marginTop: 10, textShadow: '0 2px 10px #000' }}>{TR}</div>
    </div>
  </Sahne>
);

// 4 · KONUŞMA BALONU: çizgi roman; sol üstte eğik siyah şerit başlık; replik konuşanın başının üstünde balonda, Türkçe balonun içinde altta.
// (Anlatıcı cümleleri balon yerine sarı anlatı kutusunda olur.)
export const Y4 = () => (
  <Sahne>
    <div style={{ position: 'absolute', top: 196, left: 40, transform: 'rotate(-3deg)', background: '#111', padding: '10px 26px 8px', boxShadow: '6px 6px 0 #d93a2b' }}>
      <div style={{ fontFamily: F.bangers, fontSize: 46, letterSpacing: '0.05em', color: '#ffd36b', lineHeight: 1 }}>HEBÛ TUNE BÛ</div>
      <div style={{ fontFamily: F.bangers, fontSize: 30, letterSpacing: '0.08em', color: '#fff', lineHeight: 1.1 }}>DERZÎ · BEŞA 1 · @hebutunebuu</div>
    </div>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
      <path d="M150 360 Q 150 336 174 336 L 676 336 Q 700 336 700 360 L 700 518 Q 700 542 676 542 L 640 542 L 690 612 L 586 542 L 174 542 Q 150 542 150 518 Z" fill="#fffdf6" stroke="#111" strokeWidth={6} />
    </svg>
    <div style={{ position: 'absolute', top: 350, left: 170, width: 510, textAlign: 'center' }}>
      <div style={{ fontFamily: F.bangers, fontSize: 28, letterSpacing: '0.1em', color: '#b83a3a' }}>{KIM}</div>
      <div style={{ fontFamily: F.patrick, fontSize: 58, lineHeight: 1.05, color: '#111' }}>{KU}</div>
      <div style={{ borderTop: '2px solid #ccc', margin: '8px 40px 0', paddingTop: 4, fontFamily: F.patrick, fontSize: 32, color: '#666' }}>{TR}</div>
    </div>
  </Sahne>
);

// 5 · KARAOKE (Reels tarzı): üstte büyük "DERZÎ" başlık; altyazı kalın büyük harf, o an söylenen kelime sarı kutuda vurgulu.
export const Y5 = () => (
  <Sahne>
    <div style={{ position: 'absolute', top: 186, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 24, letterSpacing: '0.3em', color: '#ffd36b', textShadow: '0 2px 8px #000', marginBottom: 14 }}>HEBÛ TUNE BÛ · BEŞA 1</div>
      <div style={{ fontFamily: ANTON, fontSize: 110, lineHeight: 1, letterSpacing: '0.06em', color: '#fff', WebkitTextStroke: '5px #0b0b22', paintOrder: 'stroke fill', textShadow: '0 6px 0 #d93a2b' }}>DERZÎ</div>
      <div style={{ fontFamily: MONT, fontWeight: 600, fontSize: 22, color: '#fff', opacity: 0.75, marginTop: 10 }}>@hebutunebuu</div>
    </div>
    <div style={{ position: 'absolute', top: 1190, left: 70, width: 880, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
      <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 26, color: '#fff', background: '#6b2f63', padding: '4px 16px', borderRadius: 6, marginBottom: 14, letterSpacing: '0.12em' }}>{KIM}</div>
      <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 70, lineHeight: 1.25, textTransform: 'none', color: '#fff', WebkitTextStroke: '6px #000', paintOrder: 'stroke fill' }}>
        {KELIME.map((k, i) => (
          <span key={i} style={i === 2 ? { background: '#ffd400', color: '#111', WebkitTextStroke: '0', padding: '0 12px', borderRadius: 10, margin: '0 14px', display: 'inline-block', transform: 'scale(1.08) rotate(-2deg)' } : { margin: '0 8px' }}>{k.toLocaleUpperCase('ku')}</span>
        ))}
      </div>
      <div style={{ fontFamily: MONT, fontWeight: 600, fontSize: 32, color: 'rgba(255,255,255,0.92)', marginTop: 12, WebkitTextStroke: '4px #000', paintOrder: 'stroke fill' }}>{TR}</div>
    </div>
  </Sahne>
);

// 6 · KİLİM: üstte kilim desenli kırmızı bant başlık; altyazı krem kâğıt kartta koyu yazı, köşede kırmızı isim etiketi.
export const Y6 = () => (
  <Sahne>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
      <defs>
        <pattern id="y6-kilim" width="44" height="22" patternUnits="userSpaceOnUse">
          <rect width="44" height="22" fill="#8c2a26" />
          <path d="M0 11 L 11 0 L 22 11 L 11 22 Z" fill="#f2cc8f" /><path d="M22 11 L 33 0 L 44 11 L 33 22 Z" fill="#2b1d2b" />
          <circle cx="11" cy="11" r="3" fill="#8c2a26" /><circle cx="33" cy="11" r="3" fill="#f2cc8f" />
        </pattern>
      </defs>
      <rect x={0} y={190} width={1080} height={22} fill="url(#y6-kilim)" />
      <rect x={0} y={212} width={1080} height={72} fill="#8c2a26" />
      <rect x={0} y={284} width={1080} height={22} fill="url(#y6-kilim)" />
      <g transform="rotate(-1.2 510 1330)">
        <rect x={96} y={1196} width={840} height={268} rx={18} fill="#000" opacity={0.35} transform="translate(8 10)" />
        <rect x={96} y={1196} width={840} height={268} rx={18} fill="#f4ead6" />
        <rect x={96} y={1196} width={840} height={16} fill="url(#y6-kilim)" />
      </g>
    </svg>
    <div style={{ position: 'absolute', top: 214, left: 0, right: 0, textAlign: 'center', fontFamily: F.amatic, fontWeight: 700, fontSize: 60, color: '#f8ecd2', letterSpacing: '0.08em', lineHeight: 1.1 }}>
      HEBÛ TUNE BÛ · DERZÎ · BEŞA 1
    </div>
    <div style={{ position: 'absolute', top: 314, left: 0, right: 0, textAlign: 'center', fontFamily: F.fredoka, fontWeight: 500, fontSize: 22, color: '#fff', opacity: 0.75 }}>@hebutunebuu</div>
    <div style={{ position: 'absolute', top: 1172, left: 120, transform: 'rotate(-4deg)', background: '#b83a3a', color: '#fff', fontFamily: F.fredoka, fontWeight: 700, fontSize: 28, letterSpacing: '0.1em', padding: '4px 18px', borderRadius: 6, boxShadow: '0 4px 0 #6b1f1c' }}>{KIM}</div>
    <div style={{ position: 'absolute', top: 1250, left: 110, width: 800, textAlign: 'center', transform: 'rotate(-1.2deg)' }}>
      <div style={{ fontFamily: F.fredoka, fontWeight: 600, fontSize: 70, lineHeight: 1.12, color: '#2a1d14' }}>{KU}</div>
      <div style={{ fontFamily: F.fredoka, fontWeight: 500, fontSize: 34, color: '#7a5a3a', marginTop: 10 }}>{TR}</div>
    </div>
  </Sahne>
);

export const YAZI_STILLERI = [
  { no: 1, id: 'Yazi-1', ad: 'Şimdiki (yuvarlak)', Bilesen: Y1 },
  { no: 2, id: 'Yazi-2', ad: 'Sinema', Bilesen: Y2 },
  { no: 3, id: 'Yazi-3', ad: 'Masal kitabı', Bilesen: Y3 },
  { no: 4, id: 'Yazi-4', ad: 'Konuşma balonu', Bilesen: Y4 },
  { no: 5, id: 'Yazi-5', ad: 'Karaoke (Reels)', Bilesen: Y5 },
  { no: 6, id: 'Yazi-6', ad: 'Kilim', Bilesen: Y6 },
];

// 3 × 2 temas sayfası (her kare 1/3 boy)
export const YaziHepsi = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    {YAZI_STILLERI.map(({ no, ad, Bilesen }, i) => (
      <div key={no} style={{ position: 'absolute', left: (i % 3) * 360, top: Math.floor(i / 3) * 640, width: 360, height: 640, overflow: 'hidden', outline: '2px solid #000' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: 'scale(0.3333)', transformOrigin: '0 0' }}><Bilesen /></div>
        <div style={{ position: 'absolute', left: 8, bottom: 8, fontFamily: MONT, fontWeight: 800, fontSize: 24, color: '#fff', background: 'rgba(0,0,0,0.85)', padding: '2px 12px', borderRadius: 4 }}>{no} · {ad}</div>
      </div>
    ))}
  </AbsoluteFill>
);
