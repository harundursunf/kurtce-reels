import React from 'react';
import { Lamba } from './esyalar.jsx';
// Derzî karakterleri · stil 3 (düz renkli çizgi film). Yerel koordinat: ayak ortası (0,0), boy ~480, yüz sağa (3/4) bakar.
// Sola baktırmak için dışarıdan scale(-1 1). Yüz sade tutulur (Türkçe projedeki ders: gerçekçi yüz çizilmez, kimse çirkin olmaz).

const KAS = {
  duz: ['M-10 -420 Q 2 -426 14 -421', 'M24 -423 Q 34 -428 44 -422'],
  endise: ['M-10 -418 Q 2 -422 14 -428', 'M24 -429 Q 34 -425 44 -420'],
  sert: ['M-12 -429 Q 2 -425 16 -416', 'M22 -416 Q 34 -425 46 -429'],
  korku: ['M-10 -428 Q 2 -437 14 -431', 'M24 -432 Q 34 -438 44 -431'],
};
const AGIZ = {
  duz: <path d="M18 -362 Q 28 -360 38 -363" stroke="#7a3b34" strokeWidth={4} strokeLinecap="round" fill="none" />,
  uzgun: <path d="M18 -359 Q 28 -366 38 -359" stroke="#7a3b34" strokeWidth={4} strokeLinecap="round" fill="none" />,
  ince: <path d="M15 -362 L 41 -362" stroke="#6a3530" strokeWidth={4} strokeLinecap="round" />,
  fisilti: <ellipse cx={28} cy={-361} rx={6} ry={5} fill="#6b2c2c" />,
  gulus: <path d="M15 -364 Q 30 -357 43 -370" stroke="#6a3530" strokeWidth={4} strokeLinecap="round" fill="none" />,
};

// acik: 0–1 konuşurken ağız açıklığı (sese göre); kirp: göz kırpma karesi.
const Yuz = ({ r, kas = 'duz', agiz = 'duz', kapak = false, kirisik = false, allik = true, bakX = 3, bakY = 0, acik = 0, kirp = false }) => (
  <g>
    {allik && <ellipse cx={-14} cy={-376} rx={11} ry={7} fill="#e98a7a" opacity={0.35} />}
    {allik && <ellipse cx={48} cy={-378} rx={6} ry={5} fill="#e98a7a" opacity={0.3} />}
    {kirp ? (
      <path d="M-8 -399 Q 2 -394 12 -399 M25 -401 Q 34 -396 43 -401" stroke="#3a2a2a" strokeWidth={3.5} fill="none" strokeLinecap="round" />
    ) : (
      <g>
        <ellipse cx={2} cy={-400} rx={10.5} ry={12.5} fill="#fff" />
        <ellipse cx={34} cy={-402} rx={9} ry={11.5} fill="#fff" />
        <circle cx={2 + bakX} cy={-399 + bakY} r={5.6} fill="#1d1d28" />
        <circle cx={34 + bakX} cy={-401 + bakY} r={5} fill="#1d1d28" />
        <circle cx={4 + bakX} cy={-402 + bakY} r={1.8} fill="#fff" />
        <circle cx={36 + bakX} cy={-404 + bakY} r={1.6} fill="#fff" />
      </g>
    )}
    {kapak && !kirp && (
      <g>
        <path d="M-10 -403 Q 2 -407 14 -403 L 14 -416 L -10 -416 Z" fill={r.ten} />
        <path d="M24 -405 Q 34 -409 44 -405 L 44 -417 L 24 -417 Z" fill={r.ten} />
        <path d="M-10 -403 Q 2 -407 14 -403 M24 -405 Q 34 -409 44 -405" stroke="#3a2a2a" strokeWidth={3} fill="none" strokeLinecap="round" />
      </g>
    )}
    {KAS[kas].map((d, i) => <path key={i} d={d} stroke={r.kas ?? '#2b1d16'} strokeWidth={5} strokeLinecap="round" fill="none" />)}
    <path d="M46 -392 Q 53 -381 43 -376" stroke={r.tenK} strokeWidth={3.5} strokeLinecap="round" fill="none" />
    {acik > 0.05 ? <ellipse cx={28} cy={-361} rx={8.5} ry={2.5 + 9 * acik} fill="#6b2c2c" /> : AGIZ[agiz]}
    {kirisik && (
      <g stroke={r.tenK} strokeWidth={2.5} strokeLinecap="round" fill="none">
        <path d="M-14 -402 l -9 -4 M-14 -397 l -9 1" />
        <path d="M-6 -385 q 8 4 16 0 M26 -387 q 7 3 14 0" />
        <path d="M44 -370 q -3 9 -12 13 M10 -370 q -2 7 3 11" />
      </g>
    )}
  </g>
);

// Ortak kadın gövdesi: eşarp (arka), elbise (fistan), yelek (êlek), kuşak (pişt), boyun, yüz, eşarp ön bandı.
const Kadin = ({ r, yuz, arkaKol, onKol, basEk, govdeEk, enUst }) => (
  <g>
    <path d="M-72 -392 C -78 -472, -40 -482, 2 -482 C 44 -482, 80 -472, 74 -392 L 84 -318 C 30 -304, -30 -304, -84 -318 Z" fill={r.esarp} stroke={r.esarpKenar} strokeWidth={r.esarpKenar ? 7 : 0} />
    {arkaKol}
    <path d="M-62 -328 Q 0 -342 62 -328 L 92 -14 Q 0 -2 -92 -14 Z" fill={r.fistan} />
    <path d="M-89 -54 Q 0 -42 89 -54 L 92 -14 Q 0 -2 -92 -14 Z" fill={r.bant} />
    <path d="M-62 -328 Q -36 -336 -16 -334 L -12 -214 L -62 -214 Z" fill={r.elek} />
    <path d="M62 -328 Q 36 -336 16 -334 L 12 -214 L 62 -214 Z" fill={r.elek} />
    <rect x={-66} y={-232} width={132} height={26} rx={6} fill={r.pist} />
    <rect x={-66} y={-223} width={132} height={6} fill={r.pist2} />
    <ellipse cx={-30} cy={-6} rx={24} ry={10} fill="#2a2228" />
    <ellipse cx={34} cy={-6} rx={24} ry={10} fill="#2a2228" />
    {govdeEk}
    <rect x={-10} y={-352} width={30} height={30} fill={r.tenK} />
    <ellipse cx={6} cy={-398} rx={52} ry={56} fill={r.ten} />
    <path d="M-52 -414 C -44 -466, 54 -470, 64 -414 C 48 -446, -28 -448, -52 -414 Z" fill={r.esarpOn ?? r.esarp} />
    {r.esarpKenar && <path d="M-52 -414 C -28 -448, 48 -446, 64 -414" stroke={r.esarpKenar} strokeWidth={6} fill="none" strokeLinecap="round" />}
    {basEk}
    <Yuz r={r} {...yuz} />
    {onKol}
    {enUst}
  </g>
);

const kol = (d, renk, el, ten) => (
  <g>
    <path d={d} stroke={renk} strokeWidth={28} strokeLinecap="round" fill="none" />
    <circle cx={el[0]} cy={el[1]} r={13} fill={ten} />
  </g>
);

// ROJÎN · ~22 yaş, ölen gelinin kız kardeşi. Kırmızı eşarp, örgülü saç, mor elbise; elinde bohça (bohca) ya da boş.
const ROJIN = { ten: '#edb98f', tenK: '#cf9670', esarp: '#b83a3a', esarpOn: '#c94545', fistan: '#7b5ea7', bant: '#5b4382', elek: '#2f5d62', pist: '#e07a5f', pist2: '#f2cc8f', kol: '#7b5ea7' };
// el: 'uzan' (ön kol yukarı-sağa uzanır, el (114,-428)'de; tel ya da yele tutar) · 'lamba' (göğüs hizasında gaz lambası, el (66,-262)).
// el: 'kundak' (kucağında bebek) · 'igne' (ön kol yukarıda, elinde iğne) da var. altin: Besê gibi alında sikke dizisi + bilezikler (final).
export const Rojin = ({ yuz: yuzEk = {}, bohca = false, el = null, titre = 1, altin = false }) => {
  const yuz = { kas: 'endise', agiz: 'uzgun', ...yuzEk };
  const r = ROJIN;
  const sac = '#2b1d16';
  return (
    <Kadin
      r={r}
      yuz={yuz}
      arkaKol={kol('M-58 -318 C -72 -280, -78 -240, -76 -196', r.kol, [-76, -188], r.ten)}
      govdeEk={
        <g>
          {Array.from({ length: 7 }, (_, i) => <ellipse key={i} cx={-50 - i * 0.8} cy={-362 + i * 19} rx={10} ry={12} fill={sac} />)}
          <rect x={-60} y={-236} width={18} height={8} rx={3} fill="#e07a5f" />
        </g>
      }
      basEk={altin ? (
        <g>{Array.from({ length: 7 }, (_, i) => <circle key={i} cx={-40 + i * 16} cy={-419 - 17 * Math.sin((Math.PI * i) / 6)} r={6.5} fill="#f2c14e" stroke="#b8860b" strokeWidth={1.5} />)}</g>
      ) : null}
      enUst={altin ? (
        <g stroke="#f2c14e" strokeWidth={6} strokeLinecap="round">
          <path d="M-84 -200 L -66 -196 M-84 -190 L -66 -186" />
          <path d="M64 -200 L 82 -196 M64 -190 L 82 -186" />
        </g>
      ) : null}
      onKol={
        el === 'kundak' ? (
          <g>
            <path d="M58 -318 C 76 -290, 60 -262, 20 -258" stroke={r.kol} strokeWidth={28} strokeLinecap="round" fill="none" />
            <ellipse cx={4} cy={-262} rx={56} ry={32} fill="#efe6d6" />
            {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${-36 + i * 15} -262 l 6 6 l -6 6 l -6 -6 Z`} fill="#b83a3a" />)}
            <circle cx={-30} cy={-272} r={13} fill="#e8c4a4" />
            <circle cx={30} cy={-258} r={13} fill={r.ten} />
          </g>
        )
        : el === 'igne' ? (
          <g>
            {kol('M58 -318 C 84 -344, 100 -390, 112 -420', r.kol, [114, -428], r.ten)}
            <line x1={110} y1={-420} x2={128} y2={-492} stroke="#dfe4ea" strokeWidth={4} strokeLinecap="round" />
            <g transform="translate(128 -492)"><circle r={14} fill="#fff6c8" opacity={0.35} /><path d="M0 -15 L 2.4 -2.4 L 15 0 L 2.4 2.4 L 0 15 L -2.4 2.4 L -15 0 L -2.4 -2.4 Z" fill="#fffbe6" /></g>
          </g>
        )
        : el === 'uzan' ? kol('M58 -318 C 84 -344, 100 -390, 112 -420', r.kol, [114, -428], r.ten)
        : el === 'lamba' ? (
          <g>
            {kol('M58 -318 C 80 -300, 84 -280, 70 -264', r.kol, [66, -262], r.ten)}
            <g transform="translate(66 -150) scale(0.9)"><Lamba titre={titre} /></g>
            <path d="M66 -262 L 66 -246" stroke="#6d5a3a" strokeWidth={3} />
          </g>
        )
        : bohca ? (
          <g>
            {kol('M58 -318 C 76 -286, 78 -252, 60 -228', r.kol, [56, -222], r.ten)}
            <path d="M22 -214 Q 62 -228 104 -212 L 112 -138 Q 66 -122 16 -138 Z" fill="#d9a441" />
            <path d="M40 -222 L 56 -238 L 66 -222 Z M58 -224 L 76 -240 L 80 -220 Z" fill="#c48a2c" />
            {[[40, -190], [66, -182], [92, -188], [52, -160], [80, -156]].map(([x, y], i) => (
              <path key={i} d={`M${x} ${y - 8} L ${x + 7} ${y} L ${x} ${y + 8} L ${x - 7} ${y} Z`} fill="#9c4a24" />
            ))}
          </g>
        ) : kol('M58 -318 C 74 -280, 78 -240, 74 -196', r.kol, [74, -188], r.ten)
      }
    />
  );
};

// BESÊ · ~55 yaş, kaynana. Siyah (yas) eşarp ama alnında altın sikke dizisi, bileklerde altın bilezik, boynunda anahtar. Kollar kavuşturulmuş.
const BESE = { ten: '#d39b74', tenK: '#b27b58', esarp: '#221c26', esarpOn: '#2c2431', esarpKenar: '#5a3d5f', fistan: '#4a2545', bant: '#36193a', elek: '#1b1b24', pist: '#8c6d3f', pist2: '#b8955a', kol: '#4a2545' };
export const Bese = ({ yuz: yuzEk = {} }) => {
  const yuz = { kas: 'sert', agiz: 'ince', kapak: true, allik: false, ...yuzEk };
  const r = BESE;
  const altin = '#f2c14e';
  return (
    <Kadin
      r={r}
      yuz={yuz}
      basEk={
        <g>
          {Array.from({ length: 7 }, (_, i) => {
            const x = -40 + i * 16, y = -419 - 17 * Math.sin((Math.PI * i) / 6);
            return <circle key={i} cx={x} cy={y} r={6.5} fill={altin} stroke="#b8860b" strokeWidth={1.5} />;
          })}
        </g>
      }
      govdeEk={
        <g>
          <path d="M-14 -334 L 10 -306 L 30 -334" stroke="#6b5a45" strokeWidth={2.5} fill="none" />
          <circle cx={10} cy={-298} r={7} stroke="#b0b8c2" strokeWidth={4} fill="none" />
          <rect x={8} y={-292} width={4} height={20} fill="#b0b8c2" />
          <rect x={12} y={-278} width={7} height={4} fill="#b0b8c2" />
        </g>
      }
      onKol={
        <g>
          <path d="M-62 -306 C -70 -262, -20 -248, 46 -262" stroke={r.kol} strokeWidth={30} strokeLinecap="round" fill="none" />
          <circle cx={52} cy={-262} r={13} fill={r.ten} />
          <path d="M62 -306 C 72 -256, 20 -244, -44 -250" stroke="#55294f" strokeWidth={30} strokeLinecap="round" fill="none" />
          <circle cx={-50} cy={-250} r={13} fill={r.ten} />
          <g stroke={altin} strokeWidth={6} strokeLinecap="round">
            <path d="M30 -276 L 34 -250 M40 -277 L 43 -250" />
            <path d="M-30 -262 L -27 -237 M-20 -262 L -18 -237" />
          </g>
        </g>
      }
    />
  );
};

// HECÊ · ~75 yaş, ebe. Beyaz yazma çenenin altından sarılı, mavi elbise, kırışıklar. İğneyi parmakları arasında havaya kaldırır.
const HECE = { ten: '#d6a27c', tenK: '#b5805c', esarp: '#efe9dd', esarpOn: '#f7f2e8', fistan: '#5d7fa3', bant: '#46658a', elek: '#6b4f3a', pist: '#c9a46a', pist2: '#e3c58e', kol: '#5d7fa3', kas: '#cfc6b8' };
// tesi: elinde teşi (yün eğirme iği); tesiDus 0–1: teşi elden düşer, yerde yana yatar (yerel y 0 = zemin).
export const Hece = ({ yuz: yuzEk = {}, igne = true, parilti = 1, tesi = false, tesiDus = 0 }) => {
  const yuz = { kas: 'korku', agiz: 'fisilti', kirisik: true, allik: false, bakX: 4, ...yuzEk };
  const r = HECE;
  const dx = 40 * tesiDus, dy = 214 * Math.min(1, tesiDus * 1.25), don = 78 * tesiDus;
  return (
    <Kadin
      r={r}
      yuz={yuz}
      arkaKol={kol('M-58 -318 C -70 -280, -74 -240, -70 -200', r.kol, [-70, -192], r.ten)}
      basEk={<path d="M-46 -378 C -26 -334, 44 -330, 62 -374 L 70 -340 C 34 -312, -24 -314, -54 -344 Z" fill={r.esarpOn} />}
      onKol={
        tesi ? (
          <g>
            {kol('M56 -318 C 84 -300, 96 -276, 90 -254', r.kol, [90, -248], r.ten)}
            <g transform={`translate(${dx} ${dy}) rotate(${don} 90 -200)`}>
              <line x1={90} y1={-300} x2={90} y2={-150} stroke="#8a5a34" strokeWidth={5} strokeLinecap="round" />
              <ellipse cx={90} cy={-168} rx={18} ry={6} fill="#6b4428" />
              <ellipse cx={90} cy={-296} rx={13} ry={10} fill="#efe6d6" />
              <path d="M90 -296 C 120 -310, 140 -330, 150 -360" stroke="#efe6d6" strokeWidth={4} fill="none" opacity={1 - tesiDus} />
            </g>
          </g>
        ) : igne ? (
          <g>
            {kol('M56 -318 C 84 -302, 98 -338, 92 -370', r.kol, [92, -380], r.ten)}
            <line x1={95} y1={-388} x2={106} y2={-452} stroke="#dfe4ea" strokeWidth={3.2} strokeLinecap="round" />
            <ellipse cx={105} cy={-446} rx={1.6} ry={3.5} fill="#5d7fa3" />
            <g opacity={parilti}>
              <circle cx={106} cy={-452} r={14} fill="#fff6c8" opacity={0.35} />
              <path d="M106 -468 L 108.5 -454.5 L 122 -452 L 108.5 -449.5 L 106 -436 L 103.5 -449.5 L 90 -452 L 103.5 -454.5 Z" fill="#fffbe6" />
            </g>
          </g>
        ) : kol('M58 -318 C 72 -280, 76 -240, 72 -200', r.kol, [72, -192], r.ten)
      }
    />
  );
};

// FERHAT · ~28 yaş, Gulê'nin kocası, Besê'nin oğlu. Geleneksel şal û şapik (aynı yün kumaştan ceket ve bol pantolon), kırmızı kuşak,
// beyaz gömlek yakası, kısa siyah saç, bıyık, sakal gölgesi. Varsayılan yüz: sert kaşlar.
const FERHAT = { ten: '#d9a47c', tenK: '#b98560', sac: '#1f1612', sal: '#6b5a48', salK: '#55473a', gomlek: '#e9e4d8', pist: '#8c2a26', pist2: '#d9a441', kas: '#1f1612' };
// balta: null (eller yanda) ya da 0–1 (1 = balta başın üstünde, 0 = kütüğe inmiş). El ve balta başı yerel koordinatta hesaplanır.
export const Ferhat = ({ yuz: yuzEk = {}, balta = null }) => {
  const r = FERHAT;
  const yuz = { kas: 'sert', agiz: 'duz', allik: false, ...yuzEk };
  return (
    <g>
      {kol('M-60 -318 C -74 -280, -80 -240, -76 -196', r.salK, [-76, -188], r.ten)}
      <path d="M-58 -226 L 58 -226 L 68 -16 L 12 -16 L 4 -150 L -6 -16 L -64 -16 Z" fill={r.sal} />
      <path d="M-64 -38 L -6 -38 M 12 -38 L 68 -38" stroke={r.salK} strokeWidth={6} />
      <ellipse cx={-34} cy={-8} rx={28} ry={11} fill="#2a2228" />
      <ellipse cx={40} cy={-8} rx={28} ry={11} fill="#2a2228" />
      <path d="M-64 -330 Q 0 -346 64 -330 L 66 -214 L -66 -214 Z" fill={r.sal} />
      <path d="M-16 -336 L 0 -276 L 16 -336 Z" fill={r.gomlek} />
      <path d="M-16 -336 L 0 -276 L -6 -214 L -30 -214 Z" fill={r.salK} />
      <path d="M16 -336 L 0 -276 L 6 -214 L 30 -214 Z" fill={r.salK} />
      <rect x={-68} y={-232} width={136} height={24} rx={6} fill={r.pist} />
      <rect x={-68} y={-224} width={136} height={6} fill={r.pist2} />
      <rect x={-10} y={-352} width={30} height={30} fill={r.tenK} />
      <ellipse cx={-38} cy={-396} rx={9} ry={14} fill={r.tenK} />
      <ellipse cx={6} cy={-398} rx={50} ry={56} fill={r.ten} />
      <path d="M-46 -404 C -50 -456, 0 -470, 40 -458 C 60 -450, 62 -430, 58 -418 C 40 -436, 0 -440, -30 -426 L -34 -392 Z" fill={r.sac} />
      <path d="M-34 -380 C -30 -346, 10 -334, 40 -344 C 52 -352, 56 -366, 56 -380 C 40 -360, -10 -356, -34 -380 Z" fill={r.sac} opacity={0.18} />
      <Yuz r={r} {...yuz} />
      <path d="M12 -373 Q 28 -383 46 -373 Q 30 -367 12 -373 Z" fill={r.sac} />
      {balta == null ? kol('M58 -318 C 74 -280, 78 -240, 74 -196', r.sal, [74, -188], r.ten) : (() => {
        const ex = 60 + 96 * (1 - balta), ey = -476 + 236 * (1 - balta);
        const a = (-100 + 150 * (1 - balta)) * Math.PI / 180;
        const bx = ex + Math.cos(a) * 150, by = ey + Math.sin(a) * 150;
        return (
          <g>
            <path d={`M56 -318 Q ${(56 + ex) / 2 + 26} ${(-318 + ey) / 2} ${ex} ${ey}`} stroke={r.sal} strokeWidth={28} strokeLinecap="round" fill="none" />
            <line x1={ex} y1={ey} x2={bx} y2={by} stroke="#8a5a34" strokeWidth={9} strokeLinecap="round" />
            <g transform={`translate(${bx} ${by}) rotate(${(a * 180) / Math.PI})`}>
              <path d="M-8 -6 L 30 -28 Q 40 0 30 28 L -8 6 Z" fill="#9aa0a8" stroke="#5f656e" strokeWidth={2} />
            </g>
            <circle cx={ex} cy={ey} r={14} fill={r.ten} />
          </g>
        );
      })()}
    </g>
  );
};

// KALO · ~85 yaş, Ferhat'ın dedesi; yer yatağında yastıklara yaslanmış, yorgan bacaklarında. Ak sakal ve bıyık, kahverengi keçe kasket,
// beyaz gömlek, koyu yelek. elKalk 0–1: sağ el titreyerek kalkar. Yerel (0,0) = yatağın önü, zemin.
export const Kalo = ({ yuz: yuzEk = {}, elKalk = 0, titre = 0 }) => {
  const r = { ten: '#c9946e', tenK: '#a87650', kas: '#e8e4dc' };
  const yuz = { kas: 'endise', agiz: 'duz', kirisik: true, allik: false, kapak: true, bakX: 2, bakY: -3, ...yuzEk };
  return (
    <g>
      <rect x={-160} y={-340} width={300} height={200} rx={44} fill="#7a3b2e" />
      <rect x={-140} y={-312} width={260} height={160} rx={36} fill="#9c4a38" />
      <path d="M-62 -328 Q 0 -342 62 -328 L 70 -180 L -70 -180 Z" fill="#d9d4c7" />
      <path d="M-62 -328 Q -36 -336 -16 -334 L -12 -180 L -66 -180 Z" fill="#3b3530" />
      <path d="M62 -328 Q 36 -336 16 -334 L 12 -180 L 66 -180 Z" fill="#3b3530" />
      <rect x={-10} y={-352} width={30} height={30} fill={r.tenK} />
      <ellipse cx={-38} cy={-396} rx={9} ry={14} fill={r.tenK} />
      <ellipse cx={6} cy={-398} rx={50} ry={56} fill={r.ten} />
      <Yuz r={r} {...yuz} />
      <path d="M-40 -372 C -40 -330, -10 -298, 20 -294 C 50 -298, 62 -330, 58 -372 C 50 -352, 40 -346, 28 -346 C 14 -346, 0 -352, -40 -372 Z" fill="#e8e4dc" />
      <path d="M10 -371 Q 28 -381 48 -371 Q 30 -363 10 -371 Z" fill="#f2efe8" />
      <path d="M-48 -414 C -46 -464, 58 -468, 60 -414 Q 6 -426 -48 -414 Z" fill="#4a3426" />
      <path d="M-130 -200 Q 0 -246 170 -196 Q 240 -120 220 0 L -150 0 Q -160 -120 -130 -200 Z" fill="#5b3f7a" />
      {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${-80 + i * 60} -120 l 18 18 l -18 18 l -18 -18 Z`} fill="#d9a441" opacity={0.85} />)}
      <path d="M-170 -10 L 250 -10 L 250 0 L -170 0 Z" fill="#c9b79a" />
      <path d="M-56 -260 C -66 -226, -36 -206, 6 -210" stroke="#3b3530" strokeWidth={26} strokeLinecap="round" fill="none" />
      <circle cx={12} cy={-210} r={12} fill={r.ten} />
      <g transform={`rotate(${-55 * elKalk + Math.sin(titre) * 3 * elKalk} 58 -318)`}>
        <path d="M58 -318 C 86 -290, 98 -262, 108 -232" stroke="#3b3530" strokeWidth={26} strokeLinecap="round" fill="none" />
        <circle cx={110} cy={-226} r={12} fill={r.ten} />
      </g>
    </g>
  );
};

// ZELAL · 7 yaş; çocuk oranları (gövde küçük, baş büyükçe), iki örgü, sarı elbise, kırmızı etek bandı; elinde bez bebek.
// orgu 0–1: elleri bebeğin saçında küçük gidip gelme. Boy ~285. Yerel (0,0) = ayak ortası.
// el: [x, y] verilirse sağ kol o noktaya uzanır (yerel koordinat; iğneye uzanma), igne: o elde iğne.
export const Zelal = ({ yuz: yuzEk = {}, orgu = 0, buk = true, el = null, igne = false }) => {
  const r = { ten: '#efbd94', tenK: '#d39a72', kas: '#3a2416' };
  const yuz = { kas: 'duz', agiz: 'duz', bakX: 3, ...yuzEk };
  const sac = '#3a2416';
  const g = Math.sin(orgu * Math.PI * 2) * 6;
  return (
    <g>
      <g transform="scale(0.62)">
        <path d="M-58 -300 Q 0 -312 58 -300 L 92 -14 Q 0 -2 -92 -14 Z" fill="#e0a84a" />
        <path d="M-89 -54 Q 0 -42 89 -54 L 92 -14 Q 0 -2 -92 -14 Z" fill="#c0392b" />
        <rect x={-62} y={-232} width={124} height={20} rx={6} fill="#3f6e8c" />
        <ellipse cx={-30} cy={-6} rx={24} ry={10} fill="#2a2228" /><ellipse cx={34} cy={-6} rx={24} ry={10} fill="#2a2228" />
      </g>
      <g transform="translate(0 -224) scale(0.78) translate(-6 398)">
        {[-1, 1].map((k) => Array.from({ length: 6 }, (_, i) => <ellipse key={`${k}${i}`} cx={6 + k * 52 + k * i * 1.5} cy={-372 + i * 20} rx={11} ry={13} fill={sac} />))}
        <rect x={-58} y={-260} width={16} height={8} rx={3} fill="#c0392b" /><rect x={66} y={-260} width={16} height={8} rx={3} fill="#c0392b" />
        <rect x={-6} y={-352} width={26} height={26} fill={r.tenK} />
        <ellipse cx={6} cy={-398} rx={52} ry={56} fill={r.ten} />
        <path d="M-54 -388 C -64 -476, 76 -480, 64 -388 C 60 -412, 40 -430, 12 -428 L 6 -440 L 0 -428 C -28 -430, -48 -414, -54 -388 Z" fill={sac} />
        <Yuz r={r} {...yuz} />
      </g>
      <path d={`M-30 -178 C -40 -150, -30 -128, ${-10 + g} -118`} stroke="#e0a84a" strokeWidth={16} strokeLinecap="round" fill="none" />
      {el ? (
        <g>
          <path d={`M30 -178 Q ${(30 + el[0]) / 2 + 24} ${(-178 + el[1]) / 2 + 10}, ${el[0]} ${el[1]}`} stroke="#e0a84a" strokeWidth={16} strokeLinecap="round" fill="none" />
          {igne && <line x1={el[0] - 4} y1={el[1] + 18} x2={el[0] + 8} y2={el[1] - 46} stroke="#dfe4ea" strokeWidth={4} strokeLinecap="round" />}
        </g>
      ) : <path d={`M30 -178 C 40 -150, 30 -128, ${12 - g} -122`} stroke="#e0a84a" strokeWidth={16} strokeLinecap="round" fill="none" />}
      {buk && (
        <g transform="translate(0 -96)">
          <path d="M-16 -18 L 16 -18 L 24 22 L -24 22 Z" fill="#b83a3a" />
          <circle cx={0} cy={-30} r={14} fill="#e9d7bd" />
          <path d="M-14 -34 Q 0 -50 14 -34" stroke="#2b1d16" strokeWidth={6} fill="none" />
          <path d="M-12 -30 C -18 -14, -16 0, -20 10 M12 -30 C 18 -14, 16 0, 20 10" stroke="#2b1d16" strokeWidth={4} fill="none" />
          <circle cx={-5} cy={-30} r={1.8} fill="#2b1d16" /><circle cx={5} cy={-30} r={1.8} fill="#2b1d16" />
        </g>
      )}
      <circle cx={-10 + g} cy={-118} r={8} fill={r.ten} /><circle cx={el ? el[0] : 12 - g} cy={el ? el[1] : -122} r={8} fill={r.ten} />
    </g>
  );
};
