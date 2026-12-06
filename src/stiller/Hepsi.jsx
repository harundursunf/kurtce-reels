// Altı stil yan yana (temas sayfası): 3 × 2, her kare 1/3 boy. Seçimi kolaylaştırmak için.
import { AbsoluteFill } from 'remotion';
import { F } from './ortak.jsx';
import { STILLER } from './liste.jsx';

export const Hepsi = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    {STILLER.map(({ no, ad, Bilesen }, i) => (
      <div key={no} style={{ position: 'absolute', left: (i % 3) * 360, top: Math.floor(i / 3) * 640, width: 360, height: 640, overflow: 'hidden', outline: '2px solid #000' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: 'scale(0.3333)', transformOrigin: '0 0' }}>
          <Bilesen />
        </div>
        <div style={{ position: 'absolute', left: 10, bottom: 10, fontFamily: F.oswald, fontWeight: 600, fontSize: 26, color: '#fff', background: 'rgba(0,0,0,0.8)', padding: '2px 12px', borderRadius: 4 }}>
          {no} · {ad}
        </div>
      </div>
    ))}
  </AbsoluteFill>
);
