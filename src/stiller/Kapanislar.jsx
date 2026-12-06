import React from 'react';
// Kapanış kartı denemeleri (2026-12-05). Hepsinde: "Dê bidome…" (devam edecek), Beşa 2, @hebutunebuu, takip çağrısı.
// Yazılar sinema stiliyle uyumlu (Montserrat). Önemli yazı 1500 px'in üstünde (altını Instagram arayüzü örter).
import { AbsoluteFill, interpolate } from 'remotion';
import { MONT } from '../derzi/YaziKatmani.jsx';
import { Kar, Parilti } from '../derzi/Bolum1Kareler.jsx';
import { Hesp, Lamba, MeyremanAyakta } from '../derzi/esyalar.jsx';
import { Ferhat } from '../derzi/kisiler.jsx';

const KIS = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const Hesap = ({ top = 1300, renk = '#fff', op = 1 }) => (
  <div style={{ position: 'absolute', top, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, opacity: op }}>
    <div style={{ fontWeight: 800, fontSize: 44, color: renk }}>@hebutunebuu</div>
    <div style={{ fontWeight: 500, fontSize: 28, color: 'rgba(255,255,255,0.7)', marginTop: 6 }}>Me bişopînin · <i>Takip edin</i></div>
  </div>
);

// 1 · SİNEMA JENERİĞİ: siyah, solda kırmızı çizgi, sade ve ağırbaşlı.
export const K1 = () => (
  <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 45%, #14141c, #050507 70%)' }}>
    <div style={{ position: 'absolute', top: 560, left: 120, borderLeft: '8px solid #d93a2b', paddingLeft: 36, fontFamily: MONT }}>
      <div style={{ fontWeight: 600, fontSize: 26, letterSpacing: '0.4em', color: 'rgba(255,255,255,0.6)' }}>HEBÛ TUNE BÛ</div>
      <div style={{ fontWeight: 800, fontSize: 78, color: '#fff', marginTop: 6 }}>Derzî</div>
      <div style={{ fontWeight: 500, fontSize: 32, color: 'rgba(255,255,255,0.65)' }}>Beşa 1 · <i>Çil</i></div>
      <div style={{ fontWeight: 800, fontStyle: 'italic', fontSize: 104, color: '#fff', marginTop: 90 }}>Dê bidome…</div>
      <div style={{ fontWeight: 500, fontStyle: 'italic', fontSize: 38, color: 'rgba(255,255,255,0.6)' }}>Devam edecek…</div>
      <div style={{ display: 'inline-block', marginTop: 40, border: '3px solid #d93a2b', color: '#ff8f84', fontWeight: 800, fontSize: 30, letterSpacing: '0.12em', padding: '8px 22px', borderRadius: 6 }}>BEŞA 2 ZÛ TÊ · <span style={{ fontWeight: 600 }}>YAKINDA</span></div>
    </div>
    <Hesap top={1360} />
  </AbsoluteFill>
);

// 2 · SONRAKİ BÖLÜMDEN KANCA: gece ahır kapısı, içeriden turuncu ışık, kapının kenarını kavrayan uzun tırnaklı el.
// SEÇİLEN KAPANIŞ (2026-12-05) + izleyiciden hikâye çağrısı. Videoda (Bolum1.jsx) r = kapanış başından saniye: soru, el (aralıktan
// uzanır), "Dê bidome…" (dbAn: ninenin söylediği an), hesap, hikâye çağrısı sırayla belirir. Durağan karede r = 99: hepsi görünür.
// Bölüm 2+ için: soru ve sahne bir sonraki bölümden seçilir (kanca), hikâye çağrısı sabit kalır.
// sahne: 'el' (ahır kapısını kavrayan el, Bölüm 1 → 2) · 'ferhat' (lamba ışığında kapıda duran Ferhat'ın gölgesi, Bölüm 2 → 3)
// · 'zarok' (ay ışığında kundak tutan meyreman, Bölüm 3 → 4).
export const KapanisKanca = ({ r = 99, f = 20, dbAn = 0.6, soru = 'Kî li gomê ye?', soruTr = 'Ahırda kim var?', bolum = 2, sahne = 'el' }) => {
  const o = (a, b) => interpolate(r, [a, b], [0, 1], KIS);
  const elX = interpolate(r, [0.4, 1.7], [64, 0], KIS);
  const golgeX = interpolate(r, [0.3, 1.8], [-70, 0], KIS);
  const titre = 0.85 + 0.15 * Math.sin(f * 0.7) * Math.sin(f * 0.23);
  return (
  <AbsoluteFill style={{ background: '#07060b' }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
      <defs><radialGradient id="k-vin" cx="540" cy="900" r="1000" gradientUnits="userSpaceOnUse"><stop offset="0.35" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.9" /></radialGradient></defs>
      {sahne === 'ferhat' && (
        <g>
          <defs>
            <radialGradient id="k3-lamba" cx="300" cy="1060" r="700" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ffb85a" stopOpacity={0.6 * titre} /><stop offset="1" stopColor="#ffb85a" stopOpacity="0" /></radialGradient>
            <filter id="k3-siluet"><feColorMatrix type="matrix" values="0 0 0 0 0.03  0 0 0 0 0.02  0 0 0 0 0.03  0 0 0 1 0" /></filter>
            <filter id="k3-golge" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.55 0" /><feGaussianBlur stdDeviation="6" /></filter>
          </defs>
          <rect width={1080} height={1920} fill="#3a2a20" />
          <rect x={600} y={560} width={300} height={640} fill="#0a0708" />
          <rect x={584} y={544} width={332} height={18} fill="#24180f" />
          <rect x={-10} y={1200} width={1100} height={720} fill="#1f1611" />
          <rect width={1080} height={1920} fill="url(#k3-lamba)" />
          <g transform={`translate(${880 + golgeX * 1.6} 1200) scale(1.9 1.7) skewX(-18)`} filter="url(#k3-golge)" opacity={o(0.2, 1)}><Ferhat /></g>
          <g transform={`translate(${750 + golgeX} 1196) scale(1.12)`} filter="url(#k3-siluet)" opacity={o(0.2, 1)}><Ferhat /></g>
          <rect x={240} y={1110} width={130} height={14} fill="#4a3324" />
          <rect x={260} y={1124} width={14} height={80} fill="#4a3324" /><rect x={336} y={1124} width={14} height={80} fill="#4a3324" />
          <g transform="translate(305 1110)"><Lamba titre={titre} /></g>
        </g>
      )}
      {sahne === 'zarok' && (
        <g>
          <defs>
            <linearGradient id="k4-ay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bcd0ff" stopOpacity="0.35" /><stop offset="1" stopColor="#bcd0ff" stopOpacity="0" /></linearGradient>
          </defs>
          <rect width={1080} height={1920} fill="#14121c" />
          {Array.from({ length: 16 }, (_, i) => <rect key={i} x={i * 70} y={0} width={4} height={1920} fill="#0e0c14" />)}
          <rect x={0} y={1180} width={1080} height={740} fill="#16120e" />
          <rect x={640} y={420} width={90} height={60} fill="#3a4a78" />
          <path d="M640 420 L 730 420 L 720 1200 L 380 1200 Z" fill="url(#k4-ay)" />
          <g transform="translate(140 1150) scale(0.75)"><Hesp renk="#26232f" koyu="#1d1a24" yele="#0e0c12" orgu /></g>
          <g transform={`translate(540 ${1190 + (1 - o(0.2, 1.6)) * 20}) scale(1.15)`} opacity={o(0.2, 1.4)}><MeyremanAyakta f={f} /></g>
        </g>
      )}
      {sahne === 'el' && (<g>
      <defs>
        <clipPath id="k2-el"><rect x={0} y={0} width={604} height={1920} /></clipPath>
        <radialGradient id="k2-isik" cx="560" cy="880" r="420" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ff9a3c" stopOpacity="0.55" /><stop offset="1" stopColor="#ff9a3c" stopOpacity="0" /></radialGradient>
        <radialGradient id="k2-vin" cx="540" cy="900" r="1000" gradientUnits="userSpaceOnUse"><stop offset="0.35" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.9" /></radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="#2a1d14" />
      {Array.from({ length: 16 }, (_, i) => <rect key={i} x={i * 70} y={0} width={4} height={1920} fill="#21160f" />)}
      <g transform="translate(0 -40)">
      <linearGradient id="k2-aralik" x1="0" y1="560" x2="0" y2="1200" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ff9a3c" /><stop offset="1" stopColor="#8a3d12" /></linearGradient>
      <rect x={330} y={550} width={440} height={660} fill="#140c08" />
      <rect x={548} y={570} width={56} height={630} fill="url(#k2-aralik)" opacity={0.85} />
      <rect width={1080} height={1920} fill="url(#k2-isik)" opacity={0.8} />
      <rect x={340} y={570} width={208} height={630} fill="#3b281b" />
      {[392, 444, 496].map((x) => <rect key={x} x={x} y={570} width={4} height={630} fill="#2a1c12" />)}
      <rect x={604} y={570} width={150} height={630} fill="#33231a" />
      <path d="M0 1195 Q 540 1175 1080 1200 L1080 1920 L0 1920 Z" fill="#7f89b0" />
      <path d="M548 1197 L 604 1197 L 760 1500 L 420 1500 Z" fill="#ff9a3c" opacity={0.18} />
      {/* kapının kenarını içeriden kavrayan el: avuç aralıkta, dört uzun parmak kapı kanadının önüne kıvrılır, sivri siyah tırnaklar */}
      <g clipPath="url(#k2-el)"><g transform={`translate(${elX} 0)`} opacity={o(0.3, 0.8)}>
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
      </g></g>
      </g>
      </g>)}
      <rect width={1080} height={1920} fill="url(#k-vin)" />
      <Kar f={f} seed="k2" n={40} hiz={1} />
    </svg>
    <div style={{ position: 'absolute', top: 230, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, opacity: o(0, 0.5) }}>
      <div style={{ display: 'inline-block', background: '#d93a2b', color: '#fff', fontWeight: 800, fontSize: 30, letterSpacing: '0.15em', padding: '6px 22px', borderRadius: 4 }}>BEŞA {bolum}</div>
      <div style={{ fontWeight: 800, fontSize: 92, color: '#fff', marginTop: 20, textShadow: '0 4px 20px #000' }}>{soru}</div>
      <div style={{ fontWeight: 500, fontStyle: 'italic', fontSize: 38, color: 'rgba(255,255,255,0.75)' }}>{soruTr}</div>
    </div>
    <div style={{ position: 'absolute', top: 1168, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, fontWeight: 800, fontStyle: 'italic', fontSize: 56, color: '#fff', textShadow: '0 3px 14px #000', opacity: o(dbAn - 0.1, dbAn + 0.3) }}>Dê bidome…</div>
    <Hesap top={1246} op={o(dbAn + 1.0, dbAn + 1.5)} />
    <div style={{ position: 'absolute', top: 1356, left: 60, right: 60, textAlign: 'center', fontFamily: MONT, opacity: o(dbAn + 1.8, dbAn + 2.4) }}>
      <div style={{ display: 'inline-block', background: 'rgba(0,0,0,0.55)', borderRadius: 12, padding: '10px 24px' }}>
        <div style={{ fontWeight: 700, fontSize: 36, color: '#ffd36b' }}>Çîrokeke te heye? Ji me re binivîse.</div>
        <div style={{ fontWeight: 500, fontStyle: 'italic', fontSize: 26, color: 'rgba(255,255,255,0.8)', marginTop: 2 }}>Senin de bir hikâyen mi var? Bize yaz.</div>
      </div>
    </div>
  </AbsoluteFill>
  );
};
export const K2 = () => <KapanisKanca />;

// 3 · DONAN SON KARE: yeleye yakın plan, eski film rengi ve kumlanma, üstünde kırmızı "DÊ BIDOME…" damgası.
export const K3 = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', filter: 'sepia(0.7) saturate(0.75) contrast(1.15) brightness(0.8)' }}>
      <defs>
        <filter id="k3-kum" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" /><feColorMatrix type="saturate" values="0" /></filter>
        <radialGradient id="k3-vin" cx="540" cy="900" r="1050" gradientUnits="userSpaceOnUse"><stop offset="0.4" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.85" /></radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="#4a3324" />
      {Array.from({ length: 16 }, (_, i) => <rect key={i} x={i * 70} y={0} width={5} height={1920} fill="#3b281b" />)}
      <g transform="translate(540 760) scale(2.4) translate(-748 -760)">
        <g transform="translate(600 1110)"><Hesp orgu ter kil /></g>
      </g>
      <rect width={1080} height={1920} filter="url(#k3-kum)" opacity={0.25} style={{ mixBlendMode: 'overlay' }} />
      <rect width={1080} height={1920} fill="url(#k3-vin)" />
    </svg>
    <div style={{ position: 'absolute', top: 960, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ transform: 'rotate(-8deg)', border: '8px solid #e0362a', borderRadius: 10, padding: '6px 30px', fontFamily: MONT, fontWeight: 900, fontSize: 92, color: '#e0362a', letterSpacing: '0.04em', background: 'rgba(0,0,0,0.25)', boxShadow: '0 0 30px rgba(0,0,0,0.6)' }}>DÊ BIDOME…</div>
    </div>
    <div style={{ position: 'absolute', top: 1180, left: 0, right: 0, textAlign: 'center', fontFamily: MONT }}>
      <div style={{ fontWeight: 800, fontSize: 40, color: '#fff' }}>Beşa 2 zû tê</div>
      <div style={{ fontWeight: 500, fontStyle: 'italic', fontSize: 30, color: 'rgba(255,255,255,0.75)' }}>Devam edecek · 2. bölüm yakında</div>
    </div>
    <Hesap top={1340} />
  </AbsoluteFill>
);

// 4 · TAKİP VE PAYLAŞ: kanal rozeti (iğne ve kırmızı iplik), takip / paylaş düğmeleri, izleyiciden hikâye çağrısı.
export const K4 = () => (
  <AbsoluteFill style={{ background: 'linear-gradient(#141633, #23265a)' }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
      <Kar f={30} seed="k4" n={70} hiz={1} />
      <circle cx={540} cy={640} r={150} fill="#b83a3a" stroke="#ffd36b" strokeWidth={10} />
      <line x1={455} y1={730} x2={630} y2={548} stroke="#f2f4f8" strokeWidth={12} strokeLinecap="round" />
      <ellipse cx={612} cy={567} rx={6} ry={16} fill="#b83a3a" transform="rotate(44 612 567)" />
      <path d="M612 567 C 700 600, 650 700, 560 690 S 440 640, 470 590" stroke="#ffd36b" strokeWidth={6} fill="none" strokeLinecap="round" />
      <Parilti x={455} y={730} s={0.9} />
    </svg>
    <div style={{ position: 'absolute', top: 260, left: 0, right: 0, textAlign: 'center' }}>
      <div style={{ display: 'inline-block', fontFamily: MONT, fontWeight: 800, fontSize: 28, letterSpacing: '0.12em', color: '#1b1b3a', background: '#ffd36b', padding: '6px 22px', borderRadius: 30 }}>BEŞA 2 ZÛ TÊ · YAKINDA</div>
    </div>
    <div style={{ position: 'absolute', top: 830, left: 0, right: 0, textAlign: 'center', fontFamily: MONT }}>
      <div style={{ fontWeight: 800, fontSize: 56, color: '#fff' }}>@hebutunebuu</div>
      <div style={{ fontWeight: 500, fontSize: 28, color: 'rgba(255,255,255,0.7)', marginTop: 4 }}>Hebû Tune Bû · Kürtçe Paranormal Hikayeler</div>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 30, marginTop: 44 }}>
        <div style={{ background: '#d93a2b', color: '#fff', fontWeight: 800, fontSize: 40, padding: '16px 40px', borderRadius: 50, lineHeight: 1.05 }}>Me bişopînin<div style={{ fontWeight: 500, fontSize: 22, opacity: 0.85 }}>Takip et</div></div>
        <div style={{ border: '4px solid #fff', color: '#fff', fontWeight: 800, fontSize: 40, padding: '12px 40px', borderRadius: 50, lineHeight: 1.05 }}>Parve bike<div style={{ fontWeight: 500, fontSize: 22, opacity: 0.85 }}>Paylaş</div></div>
      </div>
      <div style={{ fontWeight: 700, fontSize: 38, color: '#ffd36b', marginTop: 70 }}>Çîrokeke te heye? Ji me re binivîse.</div>
      <div style={{ fontWeight: 500, fontStyle: 'italic', fontSize: 28, color: 'rgba(255,255,255,0.75)', marginTop: 4 }}>Senin de bir hikâyen mi var? Bize yaz.</div>
    </div>
  </AbsoluteFill>
);

// 5 · İĞNE VE İPLİK: koyu kumaş; gümüş iğneden çıkan kırmızı iplik "Dê bidome…" yazısının altına dikiş atar.
export const K5 = () => (
  <AbsoluteFill style={{ background: '#1d1a22' }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
      <defs>
        <pattern id="k5-dokuma" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#1d1a22" /><rect width="4" height="4" fill="#231f29" /><rect x="4" y="4" width="4" height="4" fill="#231f29" /></pattern>
        <radialGradient id="k5-vin" cx="540" cy="860" r="1000" gradientUnits="userSpaceOnUse"><stop offset="0.4" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.8" /></radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#k5-dokuma)" />
      <line x1={110} y1={930} x2={330} y2={760} stroke="#dfe4ea" strokeWidth={8} strokeLinecap="round" />
      <ellipse cx={318} cy={770} rx={4.5} ry={13} fill="#1d1a22" transform="rotate(52 318 770)" />
      <Parilti x={330} y={760} s={1} />
      <path d="M318 770 C 380 760, 380 840, 300 900 S 230 1000, 320 1010" stroke="#d93a2b" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M320 1010 L 960 1010" stroke="#d93a2b" strokeWidth={6} strokeDasharray="28 16" strokeLinecap="round" />
      <path d="M960 1010 C 1010 1010, 1010 1080, 960 1090 S 880 1110, 900 1160" stroke="#d93a2b" strokeWidth={5} fill="none" strokeLinecap="round" />
      <rect width={1080} height={1920} fill="url(#k5-vin)" />
    </svg>
    <div style={{ position: 'absolute', top: 560, left: 0, right: 0, textAlign: 'center', fontFamily: MONT }}>
      <div style={{ fontWeight: 600, fontSize: 26, letterSpacing: '0.4em', color: 'rgba(255,255,255,0.6)' }}>HEBÛ TUNE BÛ · DERZÎ</div>
    </div>
    <div style={{ position: 'absolute', top: 860, left: 0, right: 0, textAlign: 'center', fontFamily: MONT }}>
      <div style={{ fontWeight: 800, fontStyle: 'italic', fontSize: 110, color: '#fff' }}>Dê bidome…</div>
      <div style={{ fontWeight: 500, fontStyle: 'italic', fontSize: 36, color: 'rgba(255,255,255,0.65)', marginTop: 40 }}>Devam edecek…</div>
      <div style={{ fontWeight: 800, fontSize: 32, letterSpacing: '0.1em', color: '#ff8f84', marginTop: 50 }}>BEŞA 2 ZÛ TÊ</div>
    </div>
    <Hesap top={1360} />
  </AbsoluteFill>
);

export const KAPANISLAR = [
  { no: 1, id: 'Kapanis-1', ad: 'Sinema jeneriği', Bilesen: K1 },
  { no: 2, id: 'Kapanis-2', ad: 'Sonraki bölüm kancası', Bilesen: K2 },
  { no: 3, id: 'Kapanis-3', ad: 'Donan son kare', Bilesen: K3 },
  { no: 4, id: 'Kapanis-4', ad: 'Takip ve paylaş', Bilesen: K4 },
  { no: 5, id: 'Kapanis-5', ad: 'İğne ve iplik', Bilesen: K5 },
];

// 5'li temas sayfası (3 + 2), her kare 1/3 boy
export const KapanisHepsi = () => (
  <AbsoluteFill style={{ background: '#111' }}>
    {KAPANISLAR.map(({ no, ad, Bilesen }, i) => (
      <div key={no} style={{ position: 'absolute', left: (i % 3) * 360 + (i >= 3 ? 180 : 0), top: Math.floor(i / 3) * 640, width: 360, height: 640, overflow: 'hidden', outline: '2px solid #000' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: 'scale(0.3333)', transformOrigin: '0 0' }}><Bilesen /></div>
        <div style={{ position: 'absolute', left: 8, bottom: 8, fontFamily: MONT, fontWeight: 800, fontSize: 22, color: '#fff', background: 'rgba(0,0,0,0.85)', padding: '2px 10px', borderRadius: 4 }}>{no} · {ad}</div>
      </div>
    ))}
  </AbsoluteFill>
);
