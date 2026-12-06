import React from 'react';
// Logo tarzı profil fotoğrafı önerileri (2026-12-05). Kullanıcı 6 numarayı (yazı + kilim halkası) seçti; sayfada genel hikâyeler
// de paylaşılacak (yalnızca korku değil). Hepsi o tarzdan türetildi: "HEBÛ TUNE BÛ", hilal, Kürt kilimi motifleri.
// Kilim dili: kök boya kırmızısı, çivit, aşı sarısı, krem; basamaklı elmas (göl), testere dişi kenar, zikzak (su yolu).
import { loadFont } from '@remotion/google-fonts/Cinzel';
import { MONT } from '../derzi/YaziKatmani.jsx';
import { Kare, P6, TemasSayfasi } from './Profil.jsx';

const CINZEL = loadFont('normal', { weights: ['700'], subsets: ['latin', 'latin-ext'] }).fontFamily;
const K = { kirmizi: '#9e2b25', koyuK: '#6e1f1b', civit: '#253a6b', sari: '#d9a441', krem: '#f2e4c4', koyu: '#1a1418', yesil: '#2f5d62', ay: '#f4ead0' };

const pol = (r, a) => [540 + r * Math.sin(a), 540 - r * Math.cos(a)]; // a radyan, 0 = tepe, saat yönü
// Testere dişi kenar: r çemberi boyunca n üçgen; ic: merkeze doğru, değilse dışa doğru.
const Testere = ({ r, h, n, renk, ic = true }) => {
  const d = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 2 * Math.PI, da = Math.PI / n;
    const [x1, y1] = pol(r, a - da), [x2, y2] = pol(r, a + da), [x3, y3] = pol(ic ? r - h : r + h, a);
    return `M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)} L${x3.toFixed(1)} ${y3.toFixed(1)} Z`;
  }).join(' ');
  return <path d={d} fill={renk} />;
};
// Basamaklı elmas (kilim gölü): s boyunda basamaklar, merkezden n basamak. İç içe koyarak çok renkli göl yapılır.
const Basamak = ({ n, s, renk, x = 0, y = 0 }) => (
  <g transform={`translate(${x} ${y})`} fill={renk}>
    {Array.from({ length: 2 * n + 1 }, (_, k) => {
      const j = k - n, w = (2 * (n - Math.abs(j)) + 1) * s;
      return <rect key={k} x={-w / 2} y={j * s - s / 2 - 0.5} width={w} height={s + 1} />;
    })}
  </g>
);
const Gol = ({ renkler, s, x = 0, y = 0 }) => (
  <g>{renkler.map((r, i) => <Basamak key={i} n={renkler.length - 1 - i} s={s} renk={r} x={x} y={y} />)}</g>
);
// Kilim halkası: zemin bandı, iki yanda testere dişi, ortada sıra sıra küçük göller ve aralarında nokta.
const KilimHalka = ({ r0 = 462, r1 = 528, zemin, kenar, motif, nokta, n = 28 }) => {
  const m = (r0 + r1) / 2;
  return (
    <g>
      <circle cx={540} cy={540} r={m} fill="none" stroke={zemin} strokeWidth={r1 - r0} />
      <Testere r={r0} h={11} n={90} renk={kenar} ic={false} />
      <Testere r={r1} h={11} n={100} renk={kenar} />
      <circle cx={540} cy={540} r={r0} fill="none" stroke={kenar} strokeWidth={5} />
      <circle cx={540} cy={540} r={r1} fill="none" stroke={kenar} strokeWidth={5} />
      {Array.from({ length: n }, (_, i) => (
        <g key={i}>
          <g transform={`rotate(${(i / n) * 360} 540 540) translate(540 ${540 - m})`}><Gol renkler={motif[i % motif.length]} s={7} /></g>
          <circle r={3.5} fill={nokta} transform={`rotate(${((i + 0.5) / n) * 360} 540 540) translate(540 ${540 - m})`} />
        </g>
      ))}
    </g>
  );
};
const Hilal = ({ u, x, y, r, renk }) => (
  <g>
    <mask id={`${u}-hm`}><rect width={1080} height={1080} fill="#fff" /><circle cx={x + r * 0.54} cy={y - r * 0.375} r={r * 0.875} fill="#000" /></mask>
    <circle cx={x} cy={y} r={r} fill={renk} mask={`url(#${u}-hm)`} />
  </g>
);
// Ad bloğu (6 numaradaki dizilişle aynı): HEBÛ / TUNE BÛ / çizgi / ÇÎROKÊN KURDÎ.
const Ad = ({ font = MONT, w = 900, renk = '#fff', cizgi = '#d93a2b', alt = 'rgba(255,255,255,0.65)', b1 = 150, b2 = 116, altFont = MONT }) => (
  <g>
    <text x={540} y={530} textAnchor="middle" fontFamily={font} fontWeight={w} fontSize={b1} fill={renk}>HEBÛ</text>
    <text x={540} y={668} textAnchor="middle" fontFamily={font} fontWeight={w} fontSize={b2} fill={renk}>TUNE BÛ</text>
    <rect x={470} y={702} width={140} height={10} fill={cizgi} />
    <text x={540} y={784} textAnchor="middle" fontFamily={altFont} fontWeight={600} fontSize={32} letterSpacing="0.3em" fill={alt}>ÇÎROKÊN KURDÎ</text>
  </g>
);

// 1 · KIRMIZI: kök boya kırmızısı zemin, krem yazı, koyu kilim halkası. Akışta en çok göze çarpan.
const L1 = ({ s = 1080, u = 'l1' }) => (
  <Kare s={s}>
    <defs><radialGradient id={`${u}-bg`} cx="540" cy="500" r="560" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#b3362e" /><stop offset="1" stopColor="#5e1915" /></radialGradient></defs>
    <rect width={1080} height={1080} fill={`url(#${u}-bg)`} />
    <KilimHalka zemin={K.koyu} kenar={K.krem} motif={[[K.sari, K.kirmizi, K.krem], [K.krem, K.civit, K.sari]]} nokta={K.sari} />
    <Hilal u={u} x={540} y={300} r={48} renk={K.ay} />
    <Ad renk="#f6ead0" cizgi={K.sari} alt="rgba(246,234,208,0.75)" />
  </Kare>
);

// 2 · KREM MASAL KİTABI: açık kâğıt zemin, çivit kilim halkası, tırnaklı (serif) büyük harf. Karanlık akışta açık leke olarak ayrılır.
const L2 = ({ s = 1080, u = 'l2' }) => (
  <Kare s={s}>
    <defs><radialGradient id={`${u}-bg`} cx="540" cy="520" r="560" gradientUnits="userSpaceOnUse"><stop offset="0.5" stopColor="#f1e4c6" /><stop offset="1" stopColor="#d6bf93" /></radialGradient></defs>
    <rect width={1080} height={1080} fill={`url(#${u}-bg)`} />
    <KilimHalka zemin={K.civit} kenar={K.kirmizi} motif={[[K.krem, K.kirmizi, K.sari], [K.sari, K.koyuK, K.krem]]} nokta={K.krem} />
    <Hilal u={u} x={540} y={300} r={48} renk={K.kirmizi} />
    <Ad font={CINZEL} w={700} b1={152} b2={112} renk="#3a2418" cizgi={K.kirmizi} alt="rgba(58,36,24,0.7)" />
  </Kare>
);

// 3 · KİLİM MADALYON: zemin baştan sona kilim (zikzak ve göl sıraları), ortada koyu madalyonun içinde ad.
const SIRA = [['serit', 14, K.koyu], ['zik', 64, K.kirmizi, K.sari], ['serit', 10, K.krem], ['gol', 120, K.civit], ['serit', 10, K.krem], ['zik', 64, K.kirmizi, K.sari]];
const KilimZemin = () => {
  const ogeler = [];
  let y = -60, i = 0, satir = 0;
  while (y < 1080) {
    const [tur, h, renk, renk2] = SIRA[i % SIRA.length];
    ogeler.push(<rect key={`z${i}`} x={0} y={y} width={1080} height={h} fill={renk} />);
    if (tur === 'zik') {
      const p = [];
      for (let x = -44, k = 0; x <= 1124; x += 44, k++) p.push(`${x},${k % 2 ? y + h - 14 : y + 14}`);
      ogeler.push(<polyline key={`k${i}`} points={p.join(' ')} fill="none" stroke={renk2} strokeWidth={11} />);
    }
    if (tur === 'gol') {
      const kay = satir++ % 2 ? 70 : 0;
      for (let x = -70 + kay; x <= 1150; x += 140) {
        ogeler.push(<Gol key={`g${i}-${x}`} renkler={[K.sari, K.kirmizi, K.krem, K.civit]} s={12} x={x} y={y + h / 2} />);
        ogeler.push(<circle key={`n${i}-${x}`} cx={x + 70} cy={y + h / 2} r={6} fill={K.krem} />);
      }
    }
    y += h; i++;
  }
  return <g>{ogeler}</g>;
};
const L3 = ({ s = 1080, u = 'l3' }) => (
  <Kare s={s}>
    <KilimZemin />
    <circle cx={540} cy={540} r={540} fill="none" stroke="#000" strokeOpacity={0.25} strokeWidth={60} />
    <Testere r={352} h={20} n={56} renk={K.krem} ic={false} />
    <circle cx={540} cy={540} r={352} fill="#15111a" stroke={K.krem} strokeWidth={8} />
    <circle cx={540} cy={540} r={332} fill="none" stroke={K.kirmizi} strokeWidth={4} />
    <g transform="translate(540 540) scale(0.82) translate(-540 -560)">
      <Hilal u={u} x={540} y={300} r={48} renk={K.ay} />
      <Ad cizgi={K.kirmizi} />
    </g>
  </Kare>
);

// 4 · HALKADA YAZI, ORTADA HİLAL: ad üst yayda, "ÇÎROKÊN KURDÎ" alt yayda (ikisi de düz okunur), ortada büyük hilal ve yıldız.
// Küçük boyda yazı okunmasa da hilal seçilir: simge gibi çalışır.
const L4 = ({ s = 1080, u = 'l4' }) => {
  const R = 452, R2 = 497;
  return (
    <Kare s={s}>
      <defs>
        <radialGradient id={`${u}-bg`} cx="540" cy="540" r="520" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#24306a" /><stop offset="1" stopColor="#0c1028" /></radialGradient>
        <path id={`${u}-ust`} d={`M ${540 - R} 540 A ${R} ${R} 0 0 1 ${540 + R} 540`} />
        <path id={`${u}-alt`} d={`M ${540 - R2} 540 A ${R2} ${R2} 0 0 0 ${540 + R2} 540`} />
      </defs>
      <rect width={1080} height={1080} fill={`url(#${u}-bg)`} />
      {[[300, 330, 3], [760, 300, 4], [700, 760, 3], [360, 740, 3], [800, 560, 2.5], [270, 520, 2.5]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#dfe4ff" opacity={0.8} />)}
      <circle cx={540} cy={540} r={470} fill="none" stroke={K.koyuK} strokeWidth={120} />
      <circle cx={540} cy={540} r={410} fill="none" stroke={K.sari} strokeWidth={5} />
      <circle cx={540} cy={540} r={530} fill="none" stroke={K.sari} strokeWidth={5} />
      <Testere r={410} h={14} n={80} renk={K.sari} />
      <text fontFamily={MONT} fontWeight={900} fontSize={66} letterSpacing="0.12em" fill={K.krem}>
        <textPath href={`#${u}-ust`} startOffset="50%" textAnchor="middle">HEBÛ TUNE BÛ</textPath>
      </text>
      <text fontFamily={MONT} fontWeight={700} fontSize={44} letterSpacing="0.22em" fill={K.sari}>
        <textPath href={`#${u}-alt`} startOffset="50%" textAnchor="middle">ÇÎROKÊN KURDÎ</textPath>
      </text>
      {[-1, 1].map((k) => <g key={k} transform={`translate(${540 + k * 470} 540)`}><Gol renkler={[K.sari, K.kirmizi]} s={9} /></g>)}
      <Hilal u={u} x={520} y={560} r={250} renk={K.ay} />
      <path d="M655 430 L 667 468 L 705 480 L 667 492 L 655 530 L 643 492 L 605 480 L 643 468 Z" fill={K.sari} />
    </Kare>
  );
};

// 5 · KİLİM GÖLÜ MONOGRAM: büyük basamaklı elmasın içinde "H", altında ad. Küçük boyda renkli elmas ve H seçilir.
const L5 = ({ s = 1080, u = 'l5' }) => (
  <Kare s={s}>
    <defs><radialGradient id={`${u}-bg`} cx="540" cy="500" r="560" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#1d1724" /><stop offset="1" stopColor="#08070b" /></radialGradient></defs>
    <rect width={1080} height={1080} fill={`url(#${u}-bg)`} />
    <KilimHalka zemin={K.koyuK} kenar={K.krem} motif={[[K.sari, K.civit, K.krem], [K.krem, K.kirmizi, K.sari]]} nokta={K.sari} />
    <Basamak n={7} s={36} renk={K.sari} x={540} y={430} />
    <Basamak n={6} s={36} renk={K.kirmizi} x={540} y={430} />
    <Basamak n={5} s={36} renk={K.koyu} x={540} y={430} />
    {[[540, 128], [540, 732], [238, 430], [842, 430]].map(([x, y]) => <Basamak key={`${x}${y}`} n={1} s={12} renk={K.krem} x={x} y={y} />)}
    <text x={540} y={507} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={220} fill={K.krem}>H</text>
    <text x={540} y={810} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={62} fill="#fff">HEBÛ TUNE BÛ</text>
    <text x={540} y={862} textAnchor="middle" fontFamily={MONT} fontWeight={600} fontSize={26} letterSpacing="0.3em" fill="rgba(255,255,255,0.65)">ÇÎROKÊN KURDÎ</text>
  </Kare>
);

export const LOGO = [
  { id: 'L-0', C: P6, ad: '0 · Seçtiğin (6)', not: 'karşılaştırma için' },
  { id: 'L-1', C: L1, ad: '1 · Kök boya kırmızısı', not: 'akışta en çok göze çarpan' },
  { id: 'L-2', C: L2, ad: '2 · Krem masal kitabı', not: 'açık zemin, tırnaklı harf' },
  { id: 'L-3', C: L3, ad: '3 · Kilim madalyon', not: 'zemin baştan sona kilim' },
  { id: 'L-4', C: L4, ad: '4 · Yazı halkada, ortada hilal', not: 'küçükte hilal seçilir' },
  { id: 'L-5', C: L5, ad: '5 · Kilim gölü + H', not: 'küçükte elmas ve H seçilir' },
];
export const LogoHepsi = () => (
  <TemasSayfasi liste={LOGO} baslik="Logo tarzı profil önerileri"
    alt="Seçtiğin 6 numaradan türetildi, genel hikâyelere uygun. Altta Instagram boyları: 110 / 56 / 32 px, koyu ve açık tema." />
);
