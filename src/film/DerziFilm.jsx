import React from 'react';
// Derzî · tek parça YouTube filmi (1920×1080, 16:9). Dört bölümün yazısız görüntüsü ortada 4:5 pano olarak (dikey karenin y 160–1510
// arası, ×0,8), altyazı ekranın altında tam genişlikte; solda başlık ve bölüm adı, sağda bölüm listesi; kenarlarda kilim şeridi.
// Kesimler: 1. bölüm baştan kapanış kartına kadar; 2–4. bölümler başlık kartından kapanış kartına kadar ("Hebû tune bû" açılışı,
// "Beşa berê" ve "Dê bidome" kartları çıkar). Sonda 10 sn YouTube kapanış kartı. Ses: yayın dosyalarından çıkarılmış karışım
// (public/film/derzi-0N.wav, ölçülmüş ve dinletilmiş); bölüm bileşenleri sessiz.
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { F } from '../stiller/ortak.jsx';
import { MONT } from '../derzi/YaziKatmani.jsx';
import { motor, KIS } from '../derzi/motor.jsx';
import { Kar, Parilti } from '../derzi/Bolum1Kareler.jsx';
import { Derzi1 } from '../derzi/Bolum1.jsx';
import { Derzi2 } from '../derzi/Bolum2.jsx';
import { Derzi3 } from '../derzi/Bolum3.jsx';
import { Derzi4 } from '../derzi/Bolum4.jsx';
import * as S1 from '../senaryo/derzi-01.js';
import * as S2 from '../senaryo/derzi-02.js';
import * as S3 from '../senaryo/derzi-03.js';
import * as S4 from '../senaryo/derzi-04.js';
import ses1 from '../veri/derzi-01-ses.json';
import ses2 from '../veri/derzi-02-ses.json';
import ses3 from '../veri/derzi-03-ses.json';
import ses4 from '../veri/derzi-04-ses.json';

const FPS = 30;
const SON_KART = 10 * FPS;
const PANO = { x: 528, w: 864, olcek: 0.8, kirp: 160 };

const KAYNAK = [
  { n: 1, ad: 'Çil', C: Derzi1, S: S1, ses: ses1 },
  { n: 2, ad: 'Por', C: Derzi2, S: S2, ses: ses2 },
  { n: 3, ad: 'Lêpirsîn', C: Derzi3, S: S3, ses: ses3 },
  { n: 4, ad: 'Dawî', C: Derzi4, S: S4, ses: ses4 },
];
let imlec = 0;
export const PARCALAR = KAYNAK.map((k) => {
  const M = motor(k.S.SENARYO, k.ses, { ISIM: k.S.ISIM });
  const a = k.n === 1 ? 0 : M.V.baslik.bas;
  const b = M.V.kapanis.bas;
  const aF = Math.round(a * FPS), bF = Math.round(b * FPS);
  const p = { ...k, M, a, aF, len: bF - aF, bas: imlec };
  imlec += p.len;
  return p;
});
const KART_BAS = imlec;
export const FILM_SURE = imlec + SON_KART;

// Altyazı (yatay): bölüm saatine çevrilmiş zamanla motorun kelimeleri; konuşan adı pembe, anlatıcı italik, kırmızı kelimeler.
const Altyazi = ({ p, te }) => {
  const { Z, KELIME } = p.M;
  const v = Z.vuruslar.find((x) => te >= x.bas && te < x.bit);
  if (!v || !v.klip || v.final) return null;
  const op = Math.min(interpolate(te, [v.sesBas - 0.1, v.sesBas + 0.08], [0, 1], KIS), interpolate(te, [v.bit - 0.18, v.bit], [1, 0], KIS));
  const kim = p.S.ISIM[v.kim];
  return (
    <div style={{ position: 'absolute', bottom: 46, left: 160, right: 160, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, textAlign: 'center', opacity: op }}>
      <div style={{ fontFamily: MONT, fontWeight: 600, fontStyle: kim ? 'normal' : 'italic', fontSize: 46, color: '#fff', background: 'rgba(8,8,14,0.78)', padding: '8px 26px', borderRadius: 8, lineHeight: 1.25, maxWidth: 1560 }}>
        {kim && <span style={{ color: '#ff9fc4', fontWeight: 800, fontStyle: 'normal', fontSize: 30, letterSpacing: '0.08em', marginRight: 14 }}>{kim}</span>}
        {KELIME[v.id].map(({ p: s, k }, i) => <span key={i} style={{ color: k ? '#ff6b5a' : undefined }}>{s}{' '}</span>)}
      </div>
      <div style={{ fontFamily: MONT, fontWeight: 500, fontStyle: 'italic', fontSize: 31, color: '#e6e6e6', background: 'rgba(8,8,14,0.6)', padding: '5px 16px', borderRadius: 6, maxWidth: 1500 }}>{v.tr}</div>
    </div>
  );
};

// Kenar süsü: panonun iki yanında kilim şeridi (kırmızı zemin, krem baklavalar).
const KilimSerit = ({ x }) => (
  <svg width={26} height={1080} style={{ position: 'absolute', left: x, top: 0 }}>
    <rect width={26} height={1080} fill="#5a1414" />
    <rect x={3} width={2} height={1080} fill="#c9a46a" opacity={0.6} /><rect x={21} width={2} height={1080} fill="#c9a46a" opacity={0.6} />
    {Array.from({ length: 28 }, (_, i) => <path key={i} d={`M13 ${i * 40 + 6} l 8 14 l -8 14 l -8 -14 Z`} fill={i % 2 ? '#e8d3a6' : '#c0392b'} opacity={0.85} />)}
  </svg>
);

const Yanlar = ({ n }) => (
  <>
    <div style={{ position: 'absolute', left: 0, top: 0, width: PANO.x - 26, height: 1080, display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingLeft: 70 }}>
      <div style={{ borderLeft: '6px solid #d93a2b', paddingLeft: 26 }}>
        <div style={{ fontFamily: MONT, fontWeight: 700, fontSize: 22, letterSpacing: '0.4em', color: '#ffd36b' }}>HEBÛ TUNE BÛ</div>
        <div style={{ fontFamily: F.baloo, fontWeight: 800, fontSize: 112, lineHeight: 1.05, color: '#fff', textShadow: '0 0 30px rgba(217,58,43,0.45)' }}>Derzî</div>
        <div style={{ fontFamily: MONT, fontWeight: 500, fontStyle: 'italic', fontSize: 26, color: 'rgba(255,255,255,0.6)' }}>İğne</div>
      </div>
    </div>
    <div style={{ position: 'absolute', left: PANO.x + PANO.w + 26, top: 0, right: 0, height: 1080, display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingLeft: 64, gap: 22 }}>
      {KAYNAK.map((k) => {
        const aktif = k.n === n;
        return (
          <div key={k.n} style={{ fontFamily: MONT, display: 'flex', alignItems: 'center', gap: 16, opacity: aktif ? 1 : 0.38 }}>
            <div style={{ width: 44, height: 44, borderRadius: 22, background: aktif ? '#d93a2b' : 'transparent', border: '2px solid #d93a2b', color: '#fff', fontWeight: 800, fontSize: 22, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{k.n}</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 18, letterSpacing: '0.25em', color: 'rgba(255,255,255,0.7)' }}>BEŞA {k.n}</div>
              <div style={{ fontWeight: aktif ? 800 : 600, fontSize: 32, color: '#fff' }}>{k.ad}</div>
            </div>
          </div>
        );
      })}
    </div>
  </>
);

// Son kart (16:9): DERZÎ · DAWÎ, iğne kırmızı ipliği diker; sonraki hikâye, abone çağrısı, hikâye çağrısı.
const SonKart = () => {
  const r = useCurrentFrame() / FPS;
  const f = useCurrentFrame();
  const o = (a, b) => interpolate(r, [a, b], [0, 1], KIS);
  const igneX = interpolate(r, [0.4, 3.0], [-100, 2020], { ...KIS, easing: Easing.inOut(Easing.quad) });
  const dalga = (x) => 560 + Math.sin(x / 46) * 14;
  const dikis = [];
  for (let x = 0; x < Math.min(1920, igneX - 30); x += 46) dikis.push(x);
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 40%, #1c1016, #050407 70%)', opacity: interpolate(r, [0, 0.4], [0, 1], KIS) }}>
      <svg width={1920} height={1080} style={{ position: 'absolute' }}>
        {dikis.map((x) => <line key={x} x1={x} y1={dalga(x)} x2={x + 28} y2={dalga(x + 28)} stroke="#d93a2b" strokeWidth={5} strokeLinecap="round" />)}
        {igneX < 1980 && (
          <g transform={`translate(${igneX} ${dalga(igneX)}) rotate(${Math.cos(igneX / 46) * 18})`}>
            <line x1={-60} y1={0} x2={32} y2={0} stroke="#dfe4ea" strokeWidth={5} strokeLinecap="round" />
            <ellipse cx={-50} cy={0} rx={8} ry={2.4} fill="#050407" />
            <Parilti x={32} y={0} s={0.8} op={0.9} />
          </g>
        )}
      </svg>
      <div style={{ position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, opacity: o(0, 0.6) }}>
        <div style={{ fontWeight: 700, fontSize: 28, letterSpacing: '0.45em', color: '#ffd36b' }}>HEBÛ TUNE BÛ</div>
        <div style={{ fontWeight: 800, fontSize: 56, letterSpacing: '0.14em', color: 'rgba(255,255,255,0.85)', marginTop: 10 }}>DERZÎ</div>
      </div>
      <div style={{ position: 'absolute', top: 300, left: 0, right: 0, textAlign: 'center', fontFamily: F.baloo, fontWeight: 800, fontSize: 200, lineHeight: 1, color: '#fff', opacity: o(0.2, 0.8), WebkitTextStroke: '5px #0b0b22', paintOrder: 'stroke fill', textShadow: '0 0 40px rgba(217,58,43,0.6)' }}>DAWÎ</div>
      <div style={{ position: 'absolute', top: 610, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, fontWeight: 500, fontStyle: 'italic', fontSize: 36, color: 'rgba(255,255,255,0.7)', opacity: o(0.6, 1.0) }}>Son</div>
      <div style={{ position: 'absolute', top: 700, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 28, fontFamily: MONT, opacity: o(2.6, 3.1) }}>
        <div style={{ border: '3px solid #d93a2b', color: '#ff8f84', fontWeight: 800, fontSize: 30, letterSpacing: '0.1em', padding: '10px 24px', borderRadius: 6 }}>ÇÎROKA DIN ZÛ TÊ · <span style={{ fontWeight: 600, fontStyle: 'italic' }}>Yeni hikâye yakında</span></div>
        <div style={{ background: '#d93a2b', color: '#fff', fontWeight: 800, fontSize: 30, letterSpacing: '0.08em', padding: '10px 26px', borderRadius: 6 }}>BIBE ABONE · <span style={{ fontWeight: 600, fontStyle: 'italic' }}>Abone ol</span></div>
      </div>
      <div style={{ position: 'absolute', top: 810, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, opacity: o(3.4, 4.0) }}>
        <div style={{ fontWeight: 700, fontSize: 36, color: '#ffd36b' }}>Çîrokeke te heye? Ji me re binivîse.</div>
        <div style={{ fontWeight: 500, fontStyle: 'italic', fontSize: 26, color: 'rgba(255,255,255,0.8)', marginTop: 4 }}>Senin de bir hikâyen mi var? Yorumlara yaz.</div>
      </div>
      <svg width={1920} height={1080} style={{ position: 'absolute' }} viewBox="0 0 1080 1920" preserveAspectRatio="xMidYMid slice"><Kar f={f} seed="film" n={40} hiz={0.6} /></svg>
    </AbsoluteFill>
  );
};

const Parca = ({ p }) => {
  const fr = useCurrentFrame();
  const te = p.a + fr / FPS;
  const C = p.C;
  return (
    <AbsoluteFill style={{ background: '#08070c' }}>
      <div style={{ position: 'absolute', left: PANO.x, top: 0, width: PANO.w, height: 1080, overflow: 'hidden', boxShadow: '0 0 60px rgba(0,0,0,0.9)' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', transform: `scale(${PANO.olcek}) translateY(${-PANO.kirp}px)` }}>
          <Sequence from={-p.aF}>
            <C yalin sessiz />
          </Sequence>
        </div>
      </div>
      <KilimSerit x={PANO.x - 26} />
      <KilimSerit x={PANO.x + PANO.w} />
      <Yanlar n={p.n} />
      <Altyazi p={p} te={te} />
    </AbsoluteFill>
  );
};

export const DerziFilm = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    {PARCALAR.map((p, i) => {
      const son = i === PARCALAR.length - 1;
      const sure = p.len + (son ? SON_KART : 0);
      return (
        <Sequence key={p.n} from={p.bas} durationInFrames={sure}>
          <Audio src={staticFile(`film/derzi-0${p.n}.wav`)} startFrom={p.aF}
            volume={(fr) => Math.min(1, i === 0 ? 1 : fr / 3, son ? (sure - fr) / 45 : (p.len - fr) / 12)} />
        </Sequence>
      );
    })}
    {PARCALAR.map((p) => (
      <Sequence key={`g${p.n}`} from={p.bas} durationInFrames={p.len}><Parca p={p} /></Sequence>
    ))}
    <Sequence from={KART_BAS} durationInFrames={SON_KART}>
      <SonKart />
      <Audio src={staticFile('efekt/ruzgar.wav')} volume={(fr) => 0.3 * Math.min(1, fr / 30, (SON_KART - fr) / 45)} />
    </Sequence>
  </AbsoluteFill>
);
