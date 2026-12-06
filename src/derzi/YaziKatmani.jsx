import React from 'react';
// Video yazı katmanı seçenekleri (üst başlık). Altyazı türleri Bolum1.jsx içinde (zamanlama ve kamera oradan gelir).
// stil: 1 şimdiki (Etiket) · 2 sinema · 3 masal kitabı · 4 konuşma balonu. Ayrıntılı tarif: src/stiller/YaziStilleri.jsx.
import { loadFont as lMont } from '@remotion/google-fonts/Montserrat';
import { loadFont as lAnton } from '@remotion/google-fonts/Anton';
import { F } from '../stiller/ortak.jsx';
import { Etiket } from './Bolum1Kareler.jsx';

const alt = ['latin', 'latin-ext'];
export const MONT = lMont('normal', { weights: ['500', '600', '800', '900'], subsets: alt }).fontFamily;
export const ANTON = lAnton('normal', { weights: ['400'], subsets: alt }).fontFamily;
lMont('italic', { weights: ['500', '600'], subsets: alt });

const Sus = ({ ters }) => (
  <svg width={120} height={20} viewBox="0 0 120 20" style={{ transform: ters ? 'scaleX(-1)' : undefined }}>
    <line x1={0} y1={10} x2={96} y2={10} stroke="#e8c77a" strokeWidth={2} />
    <path d="M100 10 l 8 -7 l 8 7 l -8 7 Z" fill="#e8c77a" />
  </svg>
);

export const UstBaslik = ({ stil = 1, op = 1, bolum = 1, hikaye = 'Derzî' }) => {
  if (stil === 2) return (
    <div style={{ position: 'absolute', top: 200, left: 64, borderLeft: '6px solid #d93a2b', paddingLeft: 18, opacity: op }}>
      <div style={{ fontFamily: MONT, fontWeight: 600, fontSize: 22, letterSpacing: '0.4em', color: 'rgba(255,255,255,0.85)', textShadow: '0 2px 8px rgba(0,0,0,0.6)' }}>HEBÛ TUNE BÛ</div>
      <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 40, color: '#fff', marginTop: 4, textShadow: '0 2px 10px rgba(0,0,0,0.6)' }}>{hikaye} <span style={{ fontWeight: 500, opacity: 0.85 }}>— Beşa {bolum}</span></div>
      <div style={{ fontFamily: MONT, fontWeight: 500, fontSize: 20, color: 'rgba(255,255,255,0.7)', marginTop: 6 }}>@hebutunebuu</div>
    </div>
  );
  if (stil === 3) return (
    <div style={{ position: 'absolute', top: 196, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: op }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <Sus /><div style={{ fontFamily: F.cinzel, fontWeight: 700, fontSize: 30, letterSpacing: '0.25em', color: '#e8c77a', textShadow: '0 2px 10px #000' }}>HEBÛ TUNE BÛ</div><Sus ters />
      </div>
      <div style={{ fontFamily: F.cormorant, fontWeight: 700, fontStyle: 'italic', fontSize: 50, color: '#fff4dc', textShadow: '0 2px 12px #000' }}>Derzî · Beşa Yekem</div>
      <div style={{ fontFamily: F.cormorant, fontWeight: 600, fontSize: 24, color: '#fff4dc', opacity: 0.75 }}>@hebutunebuu</div>
    </div>
  );
  if (stil === 4) return (
    <div style={{ position: 'absolute', top: 196, left: 40, transform: 'rotate(-3deg)', background: '#111', padding: '10px 26px 8px', boxShadow: '6px 6px 0 #d93a2b', opacity: op }}>
      <div style={{ fontFamily: F.bangers, fontSize: 46, letterSpacing: '0.05em', color: '#ffd36b', lineHeight: 1 }}>HEBÛ TUNE BÛ</div>
      <div style={{ fontFamily: F.bangers, fontSize: 30, letterSpacing: '0.08em', color: '#fff', lineHeight: 1.1 }}>DERZÎ · BEŞA 1 · @hebutunebuu</div>
    </div>
  );
  if (stil === 5) return (
    <div style={{ position: 'absolute', top: 186, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: op }}>
      <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 24, letterSpacing: '0.3em', color: '#ffd36b', textShadow: '0 2px 8px #000', marginBottom: 14 }}>HEBÛ TUNE BÛ · BEŞA 1</div>
      <div style={{ fontFamily: ANTON, fontSize: 110, lineHeight: 1, letterSpacing: '0.06em', color: '#fff', WebkitTextStroke: '5px #0b0b22', paintOrder: 'stroke fill', textShadow: '0 6px 0 #d93a2b' }}>DERZÎ</div>
      <div style={{ fontFamily: MONT, fontWeight: 600, fontSize: 22, color: '#fff', opacity: 0.75, marginTop: 10, textShadow: '0 2px 6px #000' }}>@hebutunebuu</div>
    </div>
  );
  return <Etiket op={op} />;
};
