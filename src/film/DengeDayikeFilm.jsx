import React from 'react';
// Dengê Dayikê · tek parça YouTube filmi (1920×1080). 3B bölümler yeniden çizilmez (bulut kotası): yayın videoları (altyazılı, dikey)
// ffmpeg ile ortaya 608×1080 konur, arkada aynı görüntünün bulanık, karartılmış hâli; üstüne bu dosyadaki saydam yan katman (solda
// hikâye adı, sağda bölüm listesi, kilim şeritleri) bindirilir. Sonda 10 sn 16:9 kapanış kartı. Birleştirme: araclar/dd-film.mjs.
import { AbsoluteFill, Freeze, interpolate, useCurrentFrame } from 'remotion';
import { DengeDayike3 } from '../dengedayike/Bolum3.jsx';
import { F } from '../stiller/ortak.jsx';
import { MONT } from '../derzi/YaziKatmani.jsx';
import { KIS } from '../derzi/motor.jsx';

export const DD_FILM = { x: 656, w: 608 };
export const DD_BOLUMLER = [{ n: 1, ad: 'Bang', tr: 'Çağrı' }, { n: 2, ad: 'Du Deng', tr: 'İki Ses' }, { n: 3, ad: 'Lorî', tr: 'Ninni' }];
const ALTIN = '#e6b450', KIZIL = '#b8231c';

// Kenar süsü: videonun iki yanında kilim şeridi (kızıl zemin, buğday sarısı ve krem baklavalar).
const KilimSerit = ({ x }) => (
  <svg width={26} height={1080} style={{ position: 'absolute', left: x, top: 0 }}>
    <rect width={26} height={1080} fill="#4a1010" />
    <rect x={3} width={2} height={1080} fill={ALTIN} opacity={0.6} /><rect x={21} width={2} height={1080} fill={ALTIN} opacity={0.6} />
    {Array.from({ length: 28 }, (_, i) => <path key={i} d={`M13 ${i * 40 + 6} l 8 14 l -8 14 l -8 -14 Z`} fill={i % 2 ? '#f0dfb8' : KIZIL} opacity={0.9} />)}
  </svg>
);

// Yan katman (saydam): props n = geçerli bölüm.
export const DDFilmYan = ({ n = 1 }) => {
  const { x, w } = DD_FILM;
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 0, top: 0, width: x - 26, height: 1080, background: 'linear-gradient(90deg, rgba(0,0,0,0.62), rgba(0,0,0,0.3))' }} />
      <div style={{ position: 'absolute', left: x + w + 26, top: 0, right: 0, height: 1080, background: 'linear-gradient(270deg, rgba(0,0,0,0.62), rgba(0,0,0,0.3))' }} />
      <KilimSerit x={x - 26} />
      <KilimSerit x={x + w} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: x - 26, height: 1080, display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingLeft: 70 }}>
        <div style={{ borderLeft: `6px solid ${KIZIL}`, paddingLeft: 26 }}>
          <div style={{ fontFamily: MONT, fontWeight: 700, fontSize: 22, letterSpacing: '0.4em', color: ALTIN }}>HEBÛ TUNE BÛ</div>
          <div style={{ fontFamily: F.baloo, fontWeight: 800, fontSize: 96, lineHeight: 1.0, color: '#fff', marginTop: 8, textShadow: '0 0 30px rgba(184,35,28,0.6), 0 3px 12px #000' }}>Dengê<br />Dayikê</div>
          <div style={{ fontFamily: MONT, fontWeight: 500, fontStyle: 'italic', fontSize: 28, color: 'rgba(255,255,255,0.75)', marginTop: 10, textShadow: '0 2px 8px #000' }}>Annenin Sesi</div>
        </div>
      </div>
      <div style={{ position: 'absolute', left: x + w + 26, top: 0, right: 0, height: 1080, display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingLeft: 64, gap: 26 }}>
        {DD_BOLUMLER.map((k) => {
          const aktif = k.n === n;
          return (
            <div key={k.n} style={{ fontFamily: MONT, display: 'flex', alignItems: 'center', gap: 18, opacity: aktif ? 1 : 0.45, textShadow: '0 2px 8px #000' }}>
              <div style={{ width: 48, height: 48, borderRadius: 24, background: aktif ? KIZIL : 'rgba(0,0,0,0.35)', border: `2px solid ${aktif ? ALTIN : KIZIL}`, color: '#fff', fontWeight: 800, fontSize: 24, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{k.n}</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 18, letterSpacing: '0.25em', color: aktif ? ALTIN : 'rgba(255,255,255,0.75)' }}>BEŞA {k.n}</div>
                <div style={{ fontWeight: aktif ? 800 : 600, fontSize: 34, color: '#fff' }}>{k.ad} <span style={{ fontWeight: 500, fontStyle: 'italic', fontSize: 22, color: 'rgba(255,255,255,0.65)' }}>· {k.tr}</span></div>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// Son kart (16:9, 10 sn): DENGÊ DAYIKÊ · DAWÎ; ninenin "Hebû… tune bû." sözü; sonraki hikâye, abone, hikâye çağrısı. Altta rüzgârda
// sallanan buğday siluetleri.
export const DDFilmSon = () => {
  const f = useCurrentFrame();
  const r = f / 30;
  const o = (a, b) => interpolate(r, [a, b], [0, 1], KIS);
  const basaklar = Array.from({ length: 70 }, (_, i) => {
    const x = (i * 1931) % 1960 - 20, h = 120 + ((i * 37) % 90), egil = Math.sin(r * 1.3 + i * 0.7) * 6;
    return <g key={i} transform={`translate(${x} 1080) rotate(${egil})`}><line x1={0} y1={0} x2={0} y2={-h} stroke="#3a2a14" strokeWidth={3} /><ellipse cx={0} cy={-h - 16} rx={6} ry={20} fill="#4a3518" /></g>;
  });
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 38%, #2a1a14, #07060a 70%)', opacity: interpolate(r, [0, 0.5], [0, 1], KIS) }}>
      <svg width={1920} height={1080} style={{ position: 'absolute' }}>{basaklar}</svg>
      <div style={{ position: 'absolute', top: 130, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, opacity: o(0, 0.6) }}>
        <div style={{ fontWeight: 700, fontSize: 28, letterSpacing: '0.45em', color: ALTIN }}>HEBÛ TUNE BÛ</div>
        <div style={{ fontWeight: 800, fontSize: 54, letterSpacing: '0.14em', color: 'rgba(255,255,255,0.88)', marginTop: 10 }}>DENGÊ DAYIKÊ</div>
      </div>
      <div style={{ position: 'absolute', top: 270, left: 0, right: 0, textAlign: 'center', fontFamily: F.baloo, fontWeight: 800, fontSize: 200, lineHeight: 1, color: '#fff', opacity: o(0.2, 0.8), WebkitTextStroke: '5px #0b0b22', paintOrder: 'stroke fill', textShadow: '0 0 40px rgba(184,35,28,0.7)' }}>DAWÎ</div>
      <div style={{ position: 'absolute', top: 490, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, fontWeight: 800, fontStyle: 'italic', fontSize: 46, color: '#fff', textShadow: '0 3px 14px #000', opacity: o(0.6, 1.1) }}>Hebû… tune bû. <span style={{ fontWeight: 500, fontSize: 30, color: 'rgba(255,255,255,0.7)' }}>· Bir varmış… bir yokmuş.</span></div>
      <div style={{ position: 'absolute', top: 610, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 28, fontFamily: MONT, opacity: o(2.6, 3.1) }}>
        <div style={{ border: `3px solid ${KIZIL}`, background: 'rgba(0,0,0,0.35)', color: '#ff9f8f', fontWeight: 800, fontSize: 30, letterSpacing: '0.1em', padding: '10px 24px', borderRadius: 6 }}>ÇÎROKA DIN ZÛ TÊ · <span style={{ fontWeight: 600, fontStyle: 'italic' }}>Yeni hikâye yakında</span></div>
        <div style={{ background: KIZIL, color: '#fff', fontWeight: 800, fontSize: 30, letterSpacing: '0.08em', padding: '10px 26px', borderRadius: 6 }}>BIBE ABONE · <span style={{ fontWeight: 600, fontStyle: 'italic' }}>Abone ol</span></div>
      </div>
      <div style={{ position: 'absolute', top: 720, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, opacity: o(3.4, 4.0) }}>
        <div style={{ fontWeight: 700, fontSize: 36, color: ALTIN }}>Çîrokeke te heye? Ji me re binivîse.</div>
        <div style={{ fontWeight: 500, fontStyle: 'italic', fontSize: 26, color: 'rgba(255,255,255,0.8)', marginTop: 4 }}>Senin de bir hikâyen mi var? Yorumlara yaz.</div>
      </div>
    </AbsoluteFill>
  );
};

// YouTube küçük resmi (1280×720): solda başlık bloğu (Derzî küçük resminin dili), sağda 3. bölümün kanca karesi (yan yana iki aynı
// anne, yazısız, Freeze), aralarında kırmızı soru işareti, altta sarı Türkçe merak cümlesi.
export const DDKucukresim = ({ kare = 100 }) => (
  <AbsoluteFill style={{ background: '#07060b', overflow: 'hidden' }}>
    <div style={{ position: 'absolute', left: 470, top: 330 - 800 * 0.8, width: 1080, height: 1920, transform: 'scale(0.8)', transformOrigin: '0 0', filter: 'brightness(1.05) contrast(1.06)' }}>
      <Freeze frame={kare}><DengeDayike3 yalin sessiz /></Freeze>
    </div>
    <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.82) 36%, rgba(0,0,0,0) 58%)' }} />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0) 70%, rgba(0,0,0,0.75) 100%)' }} />
    <div style={{ position: 'absolute', left: 902, top: 250, transform: 'translateX(-50%)', fontFamily: MONT, fontWeight: 900, fontSize: 190, lineHeight: 1, color: KIZIL, WebkitTextStroke: '5px #fff', paintOrder: 'stroke fill', textShadow: '0 6px 26px rgba(0,0,0,0.9)' }}>?</div>
    <div style={{ position: 'absolute', left: 64, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <div style={{ fontFamily: MONT, fontWeight: 700, fontSize: 26, letterSpacing: '0.42em', color: ALTIN }}>HEBÛ TUNE BÛ</div>
      <div style={{ fontFamily: F.baloo, fontWeight: 800, fontSize: 150, lineHeight: 0.95, color: '#fff', marginTop: 6, WebkitTextStroke: '6px #0b0b22', paintOrder: 'stroke fill', textShadow: '0 0 40px rgba(184,35,28,0.8), 0 6px 24px #000' }}>DENGÊ<br />DAYIKÊ</div>
      <div style={{ fontFamily: MONT, fontWeight: 600, fontStyle: 'italic', fontSize: 34, color: 'rgba(255,255,255,0.85)', marginTop: 4 }}>Annenin Sesi</div>
      <div style={{ marginTop: 20 }}>
        <span style={{ display: 'inline-block', background: KIZIL, color: '#fff', fontFamily: MONT, fontWeight: 800, fontSize: 32, letterSpacing: '0.04em', padding: '8px 22px', borderRadius: 6, boxShadow: '0 4px 18px rgba(0,0,0,0.6)' }}>Kürtçe Korku Hikâyesi</span>
      </div>
      <div style={{ fontFamily: MONT, fontWeight: 600, fontSize: 25, color: 'rgba(255,255,255,0.78)', marginTop: 14 }}>Türkçe altyazılı · 3 bölüm tek parça</div>
    </div>
    <div style={{ position: 'absolute', left: 520, right: 30, bottom: 34, textAlign: 'center', fontFamily: MONT, fontWeight: 900, fontSize: 54, color: '#ffd36b', WebkitTextStroke: '3px #0b0b0b', paintOrder: 'stroke fill', textShadow: '0 4px 16px #000' }}>HANGİSİ GERÇEK ANNE?</div>
  </AbsoluteFill>
);
