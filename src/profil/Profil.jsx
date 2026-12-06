import React from 'react';
// Instagram profil fotoğrafı önerileri (@hebutunebuu, 2026-12-05). Her öneri 1080×1080 kare; Instagram daireye kırpar,
// önemli her şey merkezdeki dairenin içinde. Profilde ~110 px, akışta/hikâyede ~32 px görünür: sade siluet, güçlü kontrast.
// Diziden bağımsız (antoloji): Derzî'ye özgü iğne gibi ayrıntılar kullanılmadı. Çizimler diziyle aynı (stil 3).
import { AbsoluteFill } from 'remotion';
import { MONT } from '../derzi/YaziKatmani.jsx';
import { Lamba, Meyreman } from '../derzi/esyalar.jsx';
import { Hece } from '../derzi/kisiler.jsx';

// s: piksel boyu (temas sayfasında küçük kopyalar için) · u: kimlik öneki (aynı sayfada aynı tasarım birden çok kez çizilir).
export const Kare = ({ s, children }) => (
  <svg width={s} height={s} viewBox="0 0 1080 1080" style={{ display: 'block' }}>{children}</svg>
);
// Siluet süzgeci: rengi sabitler, saydamlığı korur (a: koyuluk, blur: gölge yumuşaklığı). colorInterpolationFilters="sRGB" şart:
// yoksa süzgeç doğrusal uzayda hesaplar, 0.04 gibi koyu bir renk gri-mavi (#38…) çıkar, gölge duvarda kaybolur.
const Siluet = ({ id, r = 0.03, g = 0.02, b = 0.03, a = 1, blur = 0 }) => (
  <filter id={id} x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
    <feColorMatrix type="matrix" values={`0 0 0 0 ${r}  0 0 0 0 ${g}  0 0 0 0 ${b}  0 0 0 ${a} 0`} />
    {blur > 0 && <feGaussianBlur stdDeviation={blur} />}
  </filter>
);
const Vinyet = ({ id, ic = 0.55, op = 0.75 }) => (
  <radialGradient id={id} cx="540" cy="540" r="560" gradientUnits="userSpaceOnUse">
    <stop offset={ic} stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity={op} />
  </radialGradient>
);

// 1 · KAPI ARALIĞI: kapanış kartındaki uzun tırnaklı el, yakın plan. Her bölümün sonuyla aynı imza.
const P1 = ({ s = 1080, u = 'p1' }) => (
  <Kare s={s}>
    <defs>
      <linearGradient id={`${u}-ar`} x1="0" y1="0" x2="0" y2="1080" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ffb257" /><stop offset="1" stopColor="#a8481a" /></linearGradient>
      <radialGradient id={`${u}-isik`} cx="630" cy="540" r="520" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ff9a3c" stopOpacity="0.42" /><stop offset="1" stopColor="#ff9a3c" stopOpacity="0" /></radialGradient>
      <clipPath id={`${u}-el`}><rect x={0} y={0} width={605} height={1920} /></clipPath>
      <Vinyet id={`${u}-vin`} />
    </defs>
    <rect width={1080} height={1080} fill="#120b07" />
    <rect x={560} width={140} height={1080} fill={`url(#${u}-ar)`} />
    <rect width={560} height={1080} fill="#3b281b" />
    {[130, 270, 410].map((x) => <rect key={x} x={x} width={8} height={1080} fill="#2a1c12" />)}
    <rect x={700} width={380} height={1080} fill="#33231a" />
    {[850, 990].map((x) => <rect key={x} x={x} width={8} height={1080} fill="#261a12" />)}
    <rect width={1080} height={1080} fill={`url(#${u}-isik)`} />
    {/* el: kapanış kartındaki çizim, 2,4 kat; avuç aralıkta, parmaklar sol kanadın önüne kıvrılır */}
    <g transform="translate(630 540) scale(2.4) translate(-576 -912)">
      <g clipPath={`url(#${u}-el)`}>
        <ellipse cx={578} cy={880} rx={30} ry={78} fill="#c3bfae" />
        <ellipse cx={590} cy={890} rx={14} ry={60} fill="#9d9886" opacity={0.6} />
        {[[800, 1], [846, 0.96], [892, 0.9], [934, 0.78]].map(([y, k], i) => {
          const x = 470 + (1 - k) * 90;
          return (
            <g key={i}>
              <path d={`M572 ${y} C 548 ${y - 6}, ${x + 30} ${y - 4}, ${x + 10} ${y + 12}`} stroke="#c3bfae" strokeWidth={24 * k} strokeLinecap="round" fill="none" />
              <path d={`M${x + 10} ${y + 12} C ${x + 2} ${y + 20}, ${x - 2} ${y + 28}, ${x - 4} ${y + 38}`} stroke="#c3bfae" strokeWidth={20 * k} strokeLinecap="round" fill="none" />
              <path d={`M${x + 34} ${y - 8} q 4 8 0 16`} stroke="#9d9886" strokeWidth={3} fill="none" />
              <path d={`M${x - 13} ${y + 36} L ${x - 22} ${y + 98} L ${x + 5} ${y + 40} Z`} fill="#120c0e" />
            </g>
          );
        })}
      </g>
    </g>
    <rect width={1080} height={1080} fill={`url(#${u}-vin)`} />
  </Kare>
);

// 2 · SAÇIN ARASINDAN GÖZ: meyremanın siyah saç perdesi aralanmış; solgun yüzde tek parlayan göz, öteki saçın ardından sızar.
const P2 = ({ s = 1080, u = 'p2' }) => {
  const tel = (x, k = 1) => `M${x} -20 C ${x + 30 * k} 300, ${x - 20 * k} 700, ${x + 10 * k} 1100`;
  return (
    <Kare s={s}>
      <defs>
        <radialGradient id={`${u}-bg`} cx="560" cy="540" r="600" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#1d1620" /><stop offset="1" stopColor="#050406" /></radialGradient>
        <linearGradient id={`${u}-yuz`} x1="480" y1="0" x2="720" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#8f8a7a" /><stop offset="0.45" stopColor="#cdc8b6" /><stop offset="1" stopColor="#9d9886" /></linearGradient>
        <radialGradient id={`${u}-goz`} cx="650" cy="560" r="95" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#f6f0b0" stopOpacity="0.55" /><stop offset="1" stopColor="#f6f0b0" stopOpacity="0" /></radialGradient>
        <radialGradient id={`${u}-goz2`} cx="487" cy="560" r="70" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#f6f0b0" stopOpacity="0.3" /><stop offset="1" stopColor="#f6f0b0" stopOpacity="0" /></radialGradient>
        <Vinyet id={`${u}-vin`} ic={0.6} op={0.6} />
      </defs>
      <rect width={1080} height={1080} fill={`url(#${u}-bg)`} />
      <ellipse cx={590} cy={610} rx={250} ry={360} fill={`url(#${u}-yuz)`} />
      {/* göz çukuru gölgeleri, burun ve dudak izi */}
      <ellipse cx={650} cy={560} rx={78} ry={52} fill="#7d7768" opacity={0.55} />
      <ellipse cx={485} cy={556} rx={74} ry={50} fill="#7d7768" opacity={0.55} />
      <path d="M572 600 C 566 650, 560 690, 584 702" stroke="#8a8474" strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d="M538 800 Q 578 790 618 802" stroke="#4a3a3c" strokeWidth={7} fill="none" strokeLinecap="round" />
      <ellipse cx={650} cy={562} rx={46} ry={30} fill="#1c161b" />
      <circle cx={650} cy={560} r={95} fill={`url(#${u}-goz)`} />
      <circle cx={652} cy={562} r={15} fill="#f6f0b0" />
      <circle cx={647} cy={556} r={4.5} fill="#fffde8" />
      <ellipse cx={485} cy={558} rx={44} ry={28} fill="#1c161b" />
      <circle cx={487} cy={560} r={70} fill={`url(#${u}-goz2)`} />
      <circle cx={487} cy={560} r={13} fill="#f6f0b0" opacity={0.85} />
      <path d="M-50 -50 L 600 -50 C 470 250, 410 430, 425 600 C 440 770, 520 900, 560 1130 L -50 1130 Z" fill="#0d0a0c" />
      <path d="M1130 -50 L 580 -50 C 720 250, 768 430, 758 600 C 748 770, 662 900, 620 1130 L 1130 1130 Z" fill="#0d0a0c" />
      {[60, 130, 200, 270, 340].map((x) => <path key={x} d={tel(x)} stroke="#2a2027" strokeWidth={3.5} fill="none" />)}
      {[820, 890, 960, 1030].map((x) => <path key={x} d={tel(x, -1)} stroke="#2a2027" strokeWidth={3.5} fill="none" />)}
      {/* yüzün önüne düşen tutamlar: biri soldaki gözün üstünden geçer */}
      <path d="M520 -20 C 470 300, 520 450, 488 640 C 470 800, 520 950, 540 1100" stroke="#0d0a0c" strokeWidth={26} fill="none" />
      <path d="M548 -20 C 520 300, 545 470, 520 660 C 508 820, 548 960, 566 1100" stroke="#0d0a0c" strokeWidth={6} fill="none" />
      <path d="M700 -20 C 730 300, 700 600, 716 1100" stroke="#0d0a0c" strokeWidth={6} fill="none" />
      <rect width={1080} height={1080} fill={`url(#${u}-vin)`} />
    </Kare>
  );
};

// 3 · LAMBA VE GÖLGE: rafta yanan gaz lambası; arkasındaki duvarda odada olmayan birinin gölgesi (uzun saç, tırnaklı eller).
const P3 = ({ s = 1080, u = 'p3' }) => (
  <Kare s={s}>
    <defs>
      <radialGradient id={`${u}-isik`} cx="540" cy="640" r="650" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ffcf80" stopOpacity="0.75" /><stop offset="0.45" stopColor="#ff9a3c" stopOpacity="0.3" /><stop offset="1" stopColor="#ff9a3c" stopOpacity="0" /></radialGradient>
      <radialGradient id={`${u}-alev`} cx="540" cy="640" r="200" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ffe3a0" stopOpacity="0.6" /><stop offset="1" stopColor="#ffb85a" stopOpacity="0" /></radialGradient>
      <Siluet id={`${u}-golge`} r={0.06} g={0.035} b={0.03} a={0.85} blur={4} />
      <Vinyet id={`${u}-vin`} ic={0.5} op={0.8} />
    </defs>
    <rect width={1080} height={1080} fill="#4a3226" />
    <rect width={1080} height={1080} fill={`url(#${u}-isik)`} />
    <g transform="translate(540 905) scale(1.7)" filter={`url(#${u}-golge)`}><Meyreman parilti={0} /></g>
    <rect x={-10} y={870} width={1100} height={34} fill="#4a3324" />
    <rect x={-10} y={904} width={1100} height={200} fill="#1a110c" />
    <g transform="translate(540 872) scale(3)"><Lamba /></g>
    <rect width={1080} height={1080} fill={`url(#${u}-alev)`} />
    <rect width={1080} height={1080} fill={`url(#${u}-vin)`} />
  </Kare>
);

// 4 · NİNE VE GÖLGESİ: lamba ışığında fısıldayarak anlatan nine (Hecê çizimi); duvardaki gölgesi kendisinin değil, meyremanın.
const P4 = ({ s = 1080, u = 'p4' }) => (
  <Kare s={s}>
    <defs>
      <radialGradient id={`${u}-isik`} cx="780" cy="820" r="760" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ffc46e" stopOpacity="0.7" /><stop offset="0.5" stopColor="#ff9a3c" stopOpacity="0.25" /><stop offset="1" stopColor="#ff9a3c" stopOpacity="0" /></radialGradient>
      <radialGradient id={`${u}-alev`} cx="780" cy="830" r="160" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ffe3a0" stopOpacity="0.55" /><stop offset="1" stopColor="#ffb85a" stopOpacity="0" /></radialGradient>
      <Siluet id={`${u}-golge`} r={0.08} g={0.05} b={0.04} a={0.85} blur={6} />
      <Vinyet id={`${u}-vin`} ic={0.5} op={0.75} />
    </defs>
    <rect width={1080} height={1080} fill="#4a3226" />
    <rect width={1080} height={1080} fill={`url(#${u}-isik)`} />
    <g transform="translate(330 1150) scale(2.4)" filter={`url(#${u}-golge)`}><Meyreman parilti={0} /></g>
    <g transform="translate(500 1250) scale(1.75)"><Hece igne={false} yuz={{ kas: 'duz', agiz: 'fisilti', bakX: 5 }} /></g>
    <rect x={690} y={978} width={420} height={120} fill="#3d2a1e" />
    <rect x={690} y={978} width={420} height={12} fill="#5a3f2b" />
    <g transform="translate(780 982) scale(2)"><Lamba /></g>
    <rect width={1080} height={1080} fill={`url(#${u}-alev)`} />
    <rect width={1080} height={1080} fill={`url(#${u}-vin)`} />
  </Kare>
);

// 5 · DOLUNAY: kocaman ay, karlı düz damlı köy evleri, damda dikilen meyremanın kara silueti, tek parlayan göz.
const YILDIZ = [[120, 150, 3], [230, 70, 2], [880, 120, 3], [960, 260, 2], [80, 380, 2], [1000, 470, 3], [330, 40, 2], [760, 40, 2], [180, 600, 2], [930, 640, 2]];
const P5 = ({ s = 1080, u = 'p5' }) => (
  <Kare s={s}>
    <defs>
      <linearGradient id={`${u}-gok`} x1="0" y1="0" x2="0" y2="1080" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#0c0e26" /><stop offset="1" stopColor="#262d5c" /></linearGradient>
      <radialGradient id={`${u}-hale`} cx="540" cy="450" r="470" gradientUnits="userSpaceOnUse"><stop offset="0.65" stopColor="#f4ead0" stopOpacity="0.28" /><stop offset="1" stopColor="#f4ead0" stopOpacity="0" /></radialGradient>
      <radialGradient id={`${u}-pen`} cx="178" cy="915" r="150" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ffcf6a" stopOpacity="0.4" /><stop offset="1" stopColor="#ffcf6a" stopOpacity="0" /></radialGradient>
      <Siluet id={`${u}-sil`} r={0.04} g={0.045} b={0.09} />
      <Vinyet id={`${u}-vin`} ic={0.6} op={0.55} />
    </defs>
    <rect width={1080} height={1080} fill={`url(#${u}-gok)`} />
    {YILDIZ.map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} fill="#dfe4ff" opacity={0.8} />)}
    <circle cx={540} cy={450} r={470} fill={`url(#${u}-hale)`} />
    <circle cx={540} cy={450} r={330} fill="#f4ead0" />
    {[[430, 360, 46], [650, 330, 30], [620, 560, 54], [440, 590, 26], [720, 450, 20]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#e6d9b6" />)}
    <g transform="translate(520 802) scale(1.15)" filter={`url(#${u}-sil)`}><Meyreman parilti={0} /></g>
    <circle cx={497} cy={374} r={18} fill="#f6f0b0" opacity={0.35} />
    <circle cx={497} cy={374} r={6} fill="#f6f0b0" />
    <rect x={600} y={870} width={500} height={240} fill="#0a0b17" />
    <path d="M600 872 Q 850 858 1100 872 L 1100 882 L 600 882 Z" fill="#aeb6d8" />
    <rect x={-20} y={800} width={660} height={300} fill="#0b0c19" />
    <path d="M-20 802 Q 310 784 640 802 L 640 812 L -20 812 Z" fill="#b9c1e0" />
    <rect width={1080} height={1080} fill={`url(#${u}-pen)`} />
    <rect x={140} y={870} width={76} height={90} fill="#ffcf6a" />
    <path d="M178 870 L 178 960 M140 912 L 216 912" stroke="#0b0c19" strokeWidth={6} />
    <rect x={810} y={940} width={58} height={66} fill="#ffcf6a" opacity={0.85} />
    <path d="M839 940 L 839 1006" stroke="#0a0b17" strokeWidth={5} />
    <rect width={1080} height={1080} fill={`url(#${u}-vin)`} />
  </Kare>
);

// 6 · YAZI + KİLİM HALKASI: "HEBÛ TUNE BÛ" (Montserrat, videolardaki sinema yazısıyla aynı), hilal ay, kenarda kilim deseni.
export const P6 = ({ s = 1080, u = 'p6' }) => {
  const n = 32;
  return (
    <Kare s={s}>
      <defs>
        <radialGradient id={`${u}-bg`} cx="540" cy="520" r="560" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#1d1724" /><stop offset="1" stopColor="#08070b" /></radialGradient>
        <mask id={`${u}-hilal`}><rect width={1080} height={1080} fill="#fff" /><circle cx={566} cy={282} r={42} fill="#000" /></mask>
      </defs>
      <rect width={1080} height={1080} fill={`url(#${u}-bg)`} />
      <circle cx={540} cy={540} r={497} fill="none" stroke="#8c2a26" strokeWidth={46} />
      <circle cx={540} cy={540} r={471} fill="none" stroke="#f2cc8f" strokeWidth={5} />
      <circle cx={540} cy={540} r={523} fill="none" stroke="#f2cc8f" strokeWidth={5} />
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * 360, b = ((i + 0.5) / n) * 360;
        return (
          <g key={i}>
            <path d="M0 -15 L 13 0 L 0 15 L -13 0 Z" fill={i % 2 ? '#e07a5f' : '#f2cc8f'} transform={`rotate(${a} 540 540) translate(540 43)`} />
            <circle r={4} fill="#2f5d62" transform={`rotate(${b} 540 540) translate(540 43)`} />
          </g>
        );
      })}
      <circle cx={540} cy={300} r={48} fill="#f4ead0" mask={`url(#${u}-hilal)`} />
      <text x={540} y={530} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={150} fill="#fff">HEBÛ</text>
      <text x={540} y={668} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={116} fill="#fff">TUNE BÛ</text>
      <rect x={470} y={702} width={140} height={10} fill="#d93a2b" />
      <text x={540} y={784} textAnchor="middle" fontFamily={MONT} fontWeight={600} fontSize={32} letterSpacing="0.3em" fill="rgba(255,255,255,0.65)">ÇÎROKÊN KURDÎ</text>
    </Kare>
  );
};

export const PP = [
  { id: 'PP-1', C: P1, ad: '1 · Kapı aralığı', not: 'kapanış kartının eli' },
  { id: 'PP-2', C: P2, ad: '2 · Saçın arasından göz', not: 'en sade, küçükte en net' },
  { id: 'PP-3', C: P3, ad: '3 · Lamba ve gölge', not: 'odada kimse yok, gölge var' },
  { id: 'PP-4', C: P4, ad: '4 · Nine ve gölgesi', not: 'anlatıcı + anlattığı şey' },
  { id: 'PP-5', C: P5, ad: '5 · Dolunay', not: 'damdaki meyreman' },
  { id: 'PP-6', C: P6, ad: '6 · Yazı + kilim', not: 'logo gibi; küçükte yazı okunmaz' },
];

// Temas sayfası: her öneri büyük daire + Instagram boylarında (110 / 56 / 32 px) koyu ve açık zeminde.
const Daire = ({ C, s, u }) => (
  <div style={{ width: s, height: s, borderRadius: '50%', overflow: 'hidden', flex: 'none' }}><C s={s} u={u} /></div>
);
const Serit = ({ C, u, zemin }) => (
  <div style={{ background: zemin, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, width: 270, height: 140 }}>
    {[110, 56, 32].map((s) => <Daire key={s} C={C} s={s} u={`${u}-${zemin.slice(1)}-${s}`} />)}
  </div>
);
export const TemasSayfasi = ({ liste, baslik, alt }) => (
  <AbsoluteFill style={{ background: '#1c1c22', fontFamily: MONT, color: '#fff' }}>
    <div style={{ position: 'absolute', top: 36, left: 60 }}>
      <div style={{ fontWeight: 800, fontSize: 46 }}>{baslik} · <span style={{ color: '#ff8f84' }}>@hebutunebuu</span></div>
      <div style={{ fontWeight: 500, fontSize: 24, color: 'rgba(255,255,255,0.65)', marginTop: 6 }}>{alt}</div>
    </div>
    <div style={{ position: 'absolute', top: 150, left: 30, display: 'grid', gridTemplateColumns: 'repeat(3, 580px)', gridAutoRows: 580, columnGap: 0 }}>
      {liste.map(({ id, C, ad, not }) => (
        <div key={id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <Daire C={C} s={320} u={`${id}-b`} />
          <div style={{ fontWeight: 800, fontSize: 30, marginTop: 14 }}>{ad}</div>
          <div style={{ fontWeight: 500, fontStyle: 'italic', fontSize: 22, color: 'rgba(255,255,255,0.6)', marginBottom: 12 }}>{not}</div>
          <div style={{ display: 'flex' }}><Serit C={C} u={id} zemin="#000000" /><Serit C={C} u={id} zemin="#ffffff" /></div>
        </div>
      ))}
    </div>
  </AbsoluteFill>
);
export const PPHepsi = () => (
  <TemasSayfasi liste={PP} baslik="Profil fotoğrafı önerileri"
    alt="Instagram daireye kırpar. Altta: profilde (110 px), yorumda (56 px), akışta/hikâyede (32 px) nasıl göründüğü; koyu ve açık tema." />
);
