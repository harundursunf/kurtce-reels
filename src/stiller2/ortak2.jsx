import React from 'react';
// Stil denemeleri 2 (2026-12-05): "daha gerçekçi" kod stilleri. Altı stilde aynı sahne: Dengê Dayikê'nin kanca anı.
// Öğle, buğday tarlası, ortada uzaklaşan patika; patikada arkası dönük Baran (8 yaş), uzakta başakların arasında kırmızı yazmalı kadın,
// solda tepede toprak damlı köy, arkada dağlar. Üstte kanca yazısı. Stil yalnızca çizim tekniğini değiştirir.
import { random } from 'remotion';
import { MONT } from '../derzi/YaziKatmani.jsx';

export const UFUK = 990;
export const YOL_X = 560;
export const zDen = (y) => Math.pow(Math.max(0, (y - UFUK) / (1920 - UFUK)), 1 / 1.35); // 0 uzak, 1 yakın
export const yolYari = (y) => 6 + ((y - UFUK) / (1920 - UFUK)) * 330;
export const COCUK = { x: 560, y: 1690 };
export const KADIN = { x: 805, y: 1072, s: 0.2 };

// Başaklar: y'ye göre düzgün dağılım (perspektif), patika boş; y'ye göre sıralı (önce uzak).
export const BASAKLAR = (() => {
  const a = [];
  for (let i = 0; i < 2300; i++) {
    const y = UFUK + 4 + random(`by${i}`) * (1960 - UFUK);
    const x = -60 + random(`bx${i}`) * 1200;
    if (Math.abs(x - YOL_X) < yolYari(y) + 4) continue;
    const z = zDen(y);
    const h = 9 + 250 * Math.pow(z, 1.6);
    const egim = (random(`be${i}`) - 0.5) * 0.3 + 0.07;
    a.push({ i, x, y, z, h, egim, t: random(`bt${i}`) });
  }
  return a.sort((p, q) => p.y - q.y);
})();
export const basakUc = (b) => [b.x + b.egim * b.h, b.y - b.h];
export const basakAci = (b) => Math.atan(b.egim) * 57.3;

export const DAG_UZAK = 'M-20 920 L 70 870 L 150 900 L 290 790 L 410 875 L 520 835 L 640 900 L 770 812 L 890 880 L 1000 830 L 1100 865 L 1100 1000 L -20 1000 Z';
export const DAG_ORTA = 'M-20 968 Q 120 918 270 945 T 570 955 Q 730 930 870 952 T 1100 940 L 1100 1000 L -20 1000 Z';
export const TEPE = 'M-30 992 Q 70 920 220 922 Q 360 926 450 994 Z';
export const EVLER = [
  { x: 40, y: 930, w: 74, h: 38 }, { x: 128, y: 918, w: 96, h: 46 }, { x: 236, y: 932, w: 64, h: 34 }, { x: 312, y: 948, w: 58, h: 28 },
];

// Baran (arkadan, başı hafif sağa dönük). Yerel (0,0) = ayak ortası, boy ~560.
export const P = {
  ayakSol: 'M-60 -2 Q -62 -22 -32 -24 Q -8 -24 -8 -2 Z',
  ayakSag: 'M8 -2 Q 8 -24 32 -24 Q 62 -22 60 -2 Z',
  salvar: 'M-74 -262 C -88 -170, -78 -70, -60 -20 L -10 -20 L 0 -150 L 10 -20 L 60 -20 C 78 -70, 88 -170, 74 -262 Z',
  gomlek: 'M-80 -424 Q 0 -446 80 -424 L 88 -250 Q 0 -234 -88 -250 Z',
  yelek: 'M-76 -420 Q 0 -438 76 -420 L 80 -282 Q 0 -268 -80 -282 Z',
  kemer: 'M-84 -276 Q 0 -262 84 -276 L 86 -254 Q 0 -240 -86 -254 Z',
  kolSol: 'M-78 -414 C -98 -380, -104 -320, -98 -272',
  kolSag: 'M78 -414 C 98 -380, 108 -334, 104 -292',
  bas: 'M-54 -500 C -54 -540, -30 -560, 0 -560 C 32 -560, 56 -540, 56 -500 C 56 -468, 34 -446, 0 -446 C -32 -446, -54 -468, -54 -500 Z',
  sac: 'M-55 -500 C -58 -548, -26 -566, 2 -566 C 36 -566, 60 -546, 56 -508 C 54 -486, 44 -470, 30 -462 Q 0 -456 -32 -462 C -46 -470, -55 -484, -55 -500 Z',
  bohca: 'M86 -286 Q 66 -252 80 -214 Q 104 -194 130 -214 Q 144 -252 120 -286 Z',
};
export const EL_SOL = [-98, -266], EL_SAG = [104, -286];

// f: { salvar, gomlek, yelek, kemer, kol, ten, sac, ayak, bohca, bohcaDugum }, cizgi: { renk, en } | null, ek: üst katman (yerel)
export const Cocuk = ({ f, cizgi = null, ek = null, alt = null, filtre }) => {
  const c = cizgi ? { stroke: cizgi.renk, strokeWidth: cizgi.en, strokeLinejoin: 'round' } : {};
  return (
    <g filter={filtre}>
      {alt}
      <path d={P.ayakSol} fill={f.ayak} {...c} /><path d={P.ayakSag} fill={f.ayak} {...c} />
      <path d={P.salvar} fill={f.salvar} {...c} />
      <path d={P.kolSol} stroke={cizgi ? cizgi.renk : 'none'} strokeWidth={cizgi ? 30 + cizgi.en * 2 : 0} strokeLinecap="round" fill="none" />
      <path d={P.kolSol} stroke={f.kol} strokeWidth={30} strokeLinecap="round" fill="none" />
      <circle cx={EL_SOL[0]} cy={EL_SOL[1]} r={13} fill={f.ten} {...c} />
      <path d={P.gomlek} fill={f.gomlek} {...c} />
      <path d={P.yelek} fill={f.yelek} {...c} />
      <path d={P.kemer} fill={f.kemer} {...c} />
      <rect x={-15} y={-462} width={30} height={30} fill={f.ten} {...c} />
      <path d={P.bas} fill={f.ten} {...c} />
      <ellipse cx={55} cy={-500} rx={8} ry={14} fill={f.ten} {...c} />
      <path d={P.sac} fill={f.sac} {...c} />
      <path d={P.kolSag} stroke={cizgi ? cizgi.renk : 'none'} strokeWidth={cizgi ? 30 + cizgi.en * 2 : 0} strokeLinecap="round" fill="none" />
      <path d={P.kolSag} stroke={f.kol} strokeWidth={30} strokeLinecap="round" fill="none" />
      <path d={P.bohca} fill={f.bohca} {...c} />
      <path d="M92 -288 Q 103 -306 114 -288" stroke={f.bohcaDugum ?? f.bohca} strokeWidth={9} fill="none" strokeLinecap="round" />
      <circle cx={EL_SAG[0]} cy={EL_SAG[1]} r={13} fill={f.ten} {...c} />
      {ek}
    </g>
  );
};

// Uzaktaki kadın (önden; yüz solgun, gözler karanlık). Yerel boy ~560; KADIN.s ile küçültülür.
export const Kadin = ({ f, filtre }) => (
  <g filter={filtre}>
    <path d="M-62 -400 Q 0 -420 62 -400 L 92 0 L -92 0 Z" fill={f.elbise} />
    <path d="M-50 -470 C -54 -548, 54 -548, 50 -470 L 64 -398 Q 0 -380 -64 -398 Z" fill={f.yazma} />
    <ellipse cx={0} cy={-468} rx={27} ry={34} fill={f.yuz} />
    <ellipse cx={-10} cy={-474} rx={5} ry={6} fill="#1a1012" /><ellipse cx={10} cy={-474} rx={5} ry={6} fill="#1a1012" />
  </g>
);

// Kanca yazısı (altı stilde aynı): Kürtçe büyük, Türkçe küçük.
export const Kanca = () => (
  <div style={{ position: 'absolute', top: 250, left: 50, right: 50, textAlign: 'center', fontFamily: MONT }}>
    <div style={{ fontWeight: 800, fontSize: 70, color: '#fff', lineHeight: 1.12, textShadow: '0 4px 26px rgba(0,0,0,0.8), 0 0 4px rgba(0,0,0,0.9)' }}>Diya te li malê ye.<br />Kî gazî te dike?</div>
    <div style={{ fontWeight: 500, fontStyle: 'italic', fontSize: 34, color: 'rgba(255,255,255,0.92)', marginTop: 12, textShadow: '0 2px 10px #000' }}>Annen evde. Seni kim çağırıyor?</div>
  </div>
);

// Sahneyi katman sırasıyla kurar: uzak başaklar → kadın → orta başaklar → çocuk → ön başaklar.
export const Tarla = ({ basak, kadin, cocuk, on = null }) => {
  const a = BASAKLAR.filter((b) => b.y < KADIN.y + 4);
  const m = BASAKLAR.filter((b) => b.y >= KADIN.y + 4 && b.y < COCUK.y);
  const o = BASAKLAR.filter((b) => b.y >= COCUK.y);
  return (
    <g>
      {a.map(basak)}
      <g transform={`translate(${KADIN.x} ${KADIN.y}) scale(${KADIN.s})`}>{kadin}</g>
      {m.map(basak)}
      <g transform={`translate(${COCUK.x} ${COCUK.y})`}>{cocuk}</g>
      {on ? <g>{on(o)}</g> : o.map(basak)}
    </g>
  );
};
