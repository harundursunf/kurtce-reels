import React from 'react';
// Reels kapakları (1080×1920). Önemli her şey ortadaki 3:4 alanda (y 240–1680): profil ızgarası kapağı oradan kırpar.
// Üstte kanal adı + hikâye başlığı + bölüm hapı, ortada sahne, altta kanca sorusu (Kürtçe büyük, Türkçe küçük).
// sahne: 'el' (ahır kapısını kavrayan tırnaklı el) · 'hece' (tandır başında iğneyi kaldıran Hecê) · 'meyreman' (sırtı dönük meyreman).
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { F } from '../stiller/ortak.jsx';
import { MONT } from '../derzi/YaziKatmani.jsx';
import { Kar, TandirSahnesi } from '../derzi/Bolum1Kareler.jsx';
import { Meyreman, Hesp } from '../derzi/esyalar.jsx';
import { Ahir } from '../derzi/Bolum2.jsx';

const ElKapi = () => (
  <g transform="translate(0 110)">
    <defs>
      <clipPath id="kp-el"><rect x={0} y={0} width={604} height={1920} /></clipPath>
      <radialGradient id="kp-isik" cx="560" cy="880" r="460" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ff9a3c" stopOpacity="0.6" /><stop offset="1" stopColor="#ff9a3c" stopOpacity="0" /></radialGradient>
      <linearGradient id="kp-aralik" x1="0" y1="560" x2="0" y2="1200" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ff9a3c" /><stop offset="1" stopColor="#8a3d12" /></linearGradient>
    </defs>
    <rect x={0} y={-200} width={1080} height={2200} fill="#2a1d14" />
    {Array.from({ length: 16 }, (_, i) => <rect key={i} x={i * 70} y={-200} width={4} height={2200} fill="#21160f" />)}
    <rect x={330} y={550} width={440} height={660} fill="#140c08" />
    <rect x={548} y={570} width={56} height={630} fill="url(#kp-aralik)" opacity={0.85} />
    <rect x={0} y={-200} width={1080} height={2200} fill="url(#kp-isik)" opacity={0.8} />
    <rect x={340} y={570} width={208} height={630} fill="#3b281b" />
    {[392, 444, 496].map((x) => <rect key={x} x={x} y={570} width={4} height={630} fill="#2a1c12" />)}
    <rect x={604} y={570} width={150} height={630} fill="#33231a" />
    <path d="M0 1195 Q 540 1175 1080 1200 L1080 2000 L0 2000 Z" fill="#7f89b0" />
    <path d="M548 1197 L 604 1197 L 760 1500 L 420 1500 Z" fill="#ff9a3c" opacity={0.18} />
    <g clipPath="url(#kp-el)">
      <ellipse cx={578} cy={880} rx={30} ry={78} fill="#c3bfae" />
      <ellipse cx={590} cy={890} rx={14} ry={60} fill="#9d9886" opacity={0.6} />
      {[[800, 1], [846, 0.96], [892, 0.9], [934, 0.78]].map(([y, k], i) => {
        const u = 470 + (1 - k) * 90;
        return (
          <g key={i}>
            <path d={`M572 ${y} C 548 ${y - 6}, ${u + 30} ${y - 4}, ${u + 10} ${y + 12}`} stroke="#c3bfae" strokeWidth={24 * k} strokeLinecap="round" fill="none" />
            <path d={`M${u + 10} ${y + 12} C ${u + 2} ${y + 20}, ${u - 2} ${y + 28}, ${u - 4} ${y + 38}`} stroke="#c3bfae" strokeWidth={20 * k} strokeLinecap="round" fill="none" />
            <path d={`M${u + 34} ${y - 8} q 4 8 0 16`} stroke="#9d9886" strokeWidth={3} fill="none" />
            <path d={`M${u - 13} ${y + 36} L ${u - 22} ${y + 98} L ${u + 5} ${y + 40} Z`} fill="#120c0e" />
          </g>
        );
      })}
    </g>
  </g>
);

const MeyremanAhir = ({ f }) => (
  <g>
    <defs>
      <linearGradient id="kp-ay" x1="0" y1="440" x2="0" y2="1400" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#bcd0ff" stopOpacity="0.4" /><stop offset="1" stopColor="#bcd0ff" stopOpacity="0.05" /></linearGradient>
    </defs>
    <g transform="translate(0 260)">
      <Ahir gece>
        <path d="M560 440 L 650 440 L 860 1100 L 380 1100 Z" fill="url(#kp-ay)" />
        <g transform="translate(150 1050) scale(0.62)"><Hesp renk="#26232f" koyu="#1d1a24" yele="#0e0c12" orgu /></g>
        <g transform="translate(930 1050) scale(-0.62 0.62)"><Hesp renk="#2a2633" koyu="#211e2a" yele="#0e0c12" orgu /></g>
      </Ahir>
    </g>
    <g transform="translate(540 1330) scale(1.32)"><Meyreman f={f} don={0.85} parilti={1} /></g>
  </g>
);

const Yazilar = ({ bolum, ad, soru, soruTr }) => (
  <>
    <div style={{ position: 'absolute', top: 290, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, fontWeight: 700, fontSize: 30, letterSpacing: '0.42em', color: '#ffd36b' }}>HEBÛ TUNE BÛ</div>
    <div style={{ position: 'absolute', top: 330, left: 0, right: 0, textAlign: 'center', fontFamily: F.baloo, fontWeight: 800, fontSize: 240, lineHeight: 1, color: '#fff', letterSpacing: '0.04em', WebkitTextStroke: '7px #0b0b22', paintOrder: 'stroke fill', textShadow: '0 0 46px rgba(217,58,43,0.7), 0 6px 24px #000' }}>DERZÎ</div>
    <div style={{ position: 'absolute', top: 590, left: 0, right: 0, textAlign: 'center', fontFamily: MONT }}>
      <span style={{ display: 'inline-block', background: '#d93a2b', color: '#fff', fontWeight: 800, fontSize: 40, letterSpacing: '0.12em', padding: '8px 28px', borderRadius: 6, boxShadow: '0 4px 18px rgba(0,0,0,0.6)' }}>BEŞA {bolum}<span style={{ fontWeight: 600, letterSpacing: '0.04em' }}> · {ad}</span></span>
    </div>
    <div style={{ position: 'absolute', top: 1400, left: 40, right: 40, textAlign: 'center', fontFamily: MONT }}>
      <div style={{ fontWeight: 800, fontSize: 96, color: '#fff', lineHeight: 1.05, textShadow: '0 4px 22px #000, 0 0 4px #000' }}>{soru}</div>
      <div style={{ fontWeight: 500, fontStyle: 'italic', fontSize: 42, color: 'rgba(255,255,255,0.85)', marginTop: 10, textShadow: '0 2px 10px #000' }}>{soruTr}</div>
    </div>
  </>
);

export const Kapak = ({ sahne = 'el', bolum = 1, ad = 'Çil', soru = 'Kî li gomê ye?', soruTr = 'Ahırda kim var?' }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: '#07060b' }}>
      {sahne === 'hece' ? (
        <TandirSahnesi f={f} kam={{ x: 390, y: 640, s: 1.35 }} parilti={1} alev={1} heceYuz={{ kas: 'korku', agiz: 'fisilti' }} />
      ) : (
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
          {sahne === 'el' ? <ElKapi /> : <MeyremanAhir f={f} />}
          <Kar f={f} seed="kp" n={45} hiz={1} />
        </svg>
      )}
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.55) 30%, rgba(0,0,0,0) 45%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.8) 80%, rgba(0,0,0,0.92) 100%)' }} />
      <Yazilar bolum={bolum} ad={ad} soru={soru} soruTr={soruTr} />
    </AbsoluteFill>
  );
};

export const KAPAKLAR = [
  { id: 'Kapak-1-El', props: { sahne: 'el' } },
  { id: 'Kapak-1-Hece', props: { sahne: 'hece' } },
  { id: 'Kapak-1-Meyreman', props: { sahne: 'meyreman' } },
];

// YouTube küçük resmi (1280×720): sağda ay ışığında sırtı dönük meyreman (ahır), solda büyük başlık ve Türkçe tür etiketi.
export const YTKucukresim = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: '#07060b' }}>
      <svg width={1280} height={720} viewBox="-560 600 1600 900" style={{ position: 'absolute' }}>
        <MeyremanAhir f={f} />
      </svg>
      <svg width={1280} height={720} viewBox="0 0 1080 1920" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute' }}><Kar f={f} seed="yt" n={40} hiz={1} /></svg>
      <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.75) 38%, rgba(0,0,0,0) 62%)' }} />
      <div style={{ position: 'absolute', left: 64, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ fontFamily: MONT, fontWeight: 700, fontSize: 26, letterSpacing: '0.42em', color: '#ffd36b' }}>HEBÛ TUNE BÛ</div>
        <div style={{ fontFamily: F.baloo, fontWeight: 800, fontSize: 210, lineHeight: 1, color: '#fff', WebkitTextStroke: '6px #0b0b22', paintOrder: 'stroke fill', textShadow: '0 0 40px rgba(217,58,43,0.75), 0 6px 24px #000' }}>DERZÎ</div>
        <div style={{ fontFamily: MONT, fontWeight: 600, fontStyle: 'italic', fontSize: 34, color: 'rgba(255,255,255,0.8)', marginTop: -4 }}>İğne</div>
        <div style={{ marginTop: 22 }}>
          <span style={{ display: 'inline-block', background: '#d93a2b', color: '#fff', fontFamily: MONT, fontWeight: 800, fontSize: 34, letterSpacing: '0.04em', padding: '8px 22px', borderRadius: 6, boxShadow: '0 4px 18px rgba(0,0,0,0.6)' }}>Kürtçe Korku Hikâyesi</span>
        </div>
        <div style={{ fontFamily: MONT, fontWeight: 600, fontSize: 26, color: 'rgba(255,255,255,0.75)', marginTop: 14 }}>Türkçe altyazılı · 4 bölüm tek parça</div>
      </div>
    </AbsoluteFill>
  );
};
