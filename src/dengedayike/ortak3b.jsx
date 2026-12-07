import React, { useEffect, useRef, useState } from 'react';
// Dengê Dayikê 3B bölümlerinin ortak parçaları (2. bölümden itibaren; 1. bölüm kendi kopyasında):
// kam3 (kamera anahtarları), UcDunya (dünyaları tembel kurup her karede çizen tuval), ışık düzenleri, başlık/kanca/kapanış kartları.
import { AbsoluteFill, Easing, continueRender, delayRender, interpolate, useCurrentFrame } from 'remotion';
import { F } from '../stiller/ortak.jsx';
import { KIS, lerp } from '../derzi/motor.jsx';
import { MONT } from '../derzi/YaziKatmani.jsx';
import { THREE, W, H } from '../uc/temel.jsx';

const yum = Easing.inOut(Easing.cubic);
export const ara = (t, a, b) => interpolate(t, [a, b], [0, 1], KIS);
export const kirp = (t, o = 0) => ((t * 30 + o) % 113) < 4;
export const yonu = ([x1, z1], [x2, z2]) => Math.atan2(x2 - x1, z2 - z1);
export const yeniKamera = () => new THREE.PerspectiveCamera(38, W / H, 0.05, 1400);

// Kamera anahtarları: [an, { p, b, fov }, geçiş sn]; an = sayı ya da vuruş id (V ile çözülür).
export const kam3Yap = (V) => (kamera, t, A) => {
  const an = (x) => (typeof x === 'string' ? V[x].bas : x);
  let k = A[0][1];
  for (let i = 1; i < A.length; i++) {
    const [ta, h, g = 1.2] = A[i];
    if (t < an(ta)) break;
    const p = yum(Math.min(1, (t - an(ta)) / g)), o = A[i - 1][1];
    k = { p: o.p.map((v, j) => lerp(v, h.p[j], p)), b: o.b.map((v, j) => lerp(v, h.b[j], p)), fov: lerp(o.fov ?? 38, h.fov ?? 38, p) };
  }
  kamera.position.set(...k.p); kamera.lookAt(...k.b);
  if (kamera.fov !== (k.fov ?? 38)) { kamera.fov = k.fov ?? 38; kamera.updateProjectionMatrix(); }
};

// Işık düzenleri (grup döner; görünürlük açılıp kapatılır).
export const isikDuzeni = ({ gok, yer, gokGuc, renk, guc, yon, hedef = [0, 0, 0], alan = 10 }) => {
  const g = new THREE.Group();
  g.add(new THREE.HemisphereLight(gok, yer, gokGuc));
  const d = new THREE.DirectionalLight(renk, guc);
  d.position.set(hedef[0] + yon[0], hedef[1] + yon[1], hedef[2] + yon[2]); d.target.position.set(...hedef);
  d.castShadow = true; d.shadow.mapSize.set(2048, 2048);
  Object.assign(d.shadow.camera, { left: -alan, right: alan, top: alan, bottom: -alan, near: 0.5, far: 80 });
  d.shadow.bias = -0.0004; d.shadow.normalBias = 0.02;
  g.add(d, d.target);
  return g;
};
export const GOK = {
  gece: [[0, '#03050e'], [0.5, '#0c1530'], [0.62, '#1b2748'], [1, '#1b2748']],
  sabah: [[0, '#5f95c9'], [0.55, '#b9d2e4'], [1, '#f1e4c8']],
  ogle: [[0, '#4b82bc'], [0.5, '#9fc0dc'], [0.62, '#efe2c4'], [1, '#efe2c4']],
  aksam: [[0, '#2a3a66'], [0.45, '#b2766a'], [0.62, '#f0b77a'], [1, '#f0b77a']],
  safak: [[0, '#2a3a6a'], [0.45, '#c98a96'], [0.6, '#f6c08a'], [1, '#f6c08a']],
};

// UcDunya: DUNYA[sid] → dünya adı; KUR[ad]() → { sahne, kamera, guncelle(t, sid), pozlama? }.
export const UcDunya = ({ t, sid, DUNYA, KUR }) => {
  const ref = useRef(null);
  const ctx = useRef(null);
  const f = useCurrentFrame();
  const [hata, setHata] = useState(null);
  useEffect(() => {
    const h = delayRender(`3B ${f}`);
    try {
      if (!ctx.current) {
        const r = new THREE.WebGLRenderer({ canvas: ref.current, antialias: true, preserveDrawingBuffer: true });
        r.setPixelRatio(1); r.setSize(W, H, false);
        r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
        r.toneMapping = THREE.ACESFilmicToneMapping; r.outputColorSpace = THREE.SRGBColorSpace;
        ctx.current = { r, d: {} };
      }
      const c = ctx.current, ad = DUNYA[sid];
      if (!c.d[ad]) c.d[ad] = KUR[ad]();
      const d = c.d[ad];
      d.guncelle(t, sid);
      c.r.toneMappingExposure = d.pozlama ?? 1.05;
      c.r.render(d.sahne, d.kamera);
    } catch (e) { setHata(String(e && e.stack ? e.stack : e)); }
    continueRender(h);
  }, [f]);
  return (
    <>
      <canvas ref={ref} width={W} height={H} style={{ position: 'absolute', width: W, height: H }} />
      {hata && <div style={{ position: 'absolute', top: 600, left: 20, right: 20, fontSize: 22, color: '#f66', whiteSpace: 'pre-wrap', background: '#000c' }}>{hata}</div>}
    </>
  );
};

export const KancaYazi = ({ yazi, yaziTr, op = 1 }) => (
  <div style={{ position: 'absolute', top: 250, left: 50, right: 50, textAlign: 'center', fontFamily: MONT, opacity: op }}>
    <div style={{ fontWeight: 800, fontSize: 76, color: '#fff', lineHeight: 1.12, textShadow: '0 4px 26px rgba(0,0,0,0.85), 0 0 4px rgba(0,0,0,0.9)' }}>{yazi}</div>
    <div style={{ fontWeight: 500, fontStyle: 'italic', fontSize: 36, color: 'rgba(255,255,255,0.92)', marginTop: 12, textShadow: '0 2px 10px #000' }}>{yaziTr}</div>
  </div>
);

export const BaslikKart = ({ t, bas, bolum, ad }) => {
  const t0 = bas + 0.15;
  const p = interpolate(t, [t0, t0 + 0.45], [0, 1], KIS), alt = interpolate(t, [t0 + 0.5, t0 + 0.9], [0, 1], KIS);
  return (
    <AbsoluteFill style={{ background: 'rgba(5,4,7,0.55)' }}>
      <div style={{ position: 'absolute', top: 600, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, fontWeight: 700, fontSize: 32, letterSpacing: '0.3em', color: '#ffd36b', opacity: alt }}>HEBÛ TUNE BÛ</div>
      <div style={{ position: 'absolute', top: 650, left: 0, right: 0, textAlign: 'center', fontFamily: F.baloo, fontWeight: 800, fontSize: 150, lineHeight: 1.05, color: '#fff', opacity: p, transform: `scale(${1.3 - 0.3 * Easing.out(Easing.back(1.6))(p)})`, WebkitTextStroke: '5px #0b0b22', paintOrder: 'stroke fill', textShadow: '0 0 40px rgba(217,58,43,0.55)' }}>DENGÊ<br />DAYIKÊ</div>
      <div style={{ position: 'absolute', top: 990, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, fontWeight: 600, fontSize: 48, color: '#e9e2d0', opacity: alt }}>Beşa {bolum} · {ad}</div>
    </AbsoluteFill>
  );
};

export const KapanisKart = ({ t, bas, dbAn, soru, soruTr, sonraki }) => {
  const r = t - bas;
  const o = (a, b) => interpolate(r, [a, b], [0, 1], KIS);
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.6), rgba(0,0,0,0.15) 40%, rgba(0,0,0,0.7))' }}>
      <div style={{ position: 'absolute', top: 230, left: 40, right: 40, textAlign: 'center', fontFamily: MONT, opacity: o(0, 0.5) }}>
        <div style={{ display: 'inline-block', background: '#d93a2b', color: '#fff', fontWeight: 800, fontSize: 30, letterSpacing: '0.15em', padding: '6px 22px', borderRadius: 4 }}>{sonraki}</div>
        <div style={{ fontWeight: 800, fontSize: 80, lineHeight: 1.1, color: '#fff', marginTop: 20, textShadow: '0 4px 20px #000' }}>{soru}</div>
        <div style={{ fontWeight: 500, fontStyle: 'italic', fontSize: 38, color: 'rgba(255,255,255,0.8)', marginTop: 6 }}>{soruTr}</div>
      </div>
      <div style={{ position: 'absolute', top: 1168, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, fontWeight: 800, fontStyle: 'italic', fontSize: 56, color: '#fff', textShadow: '0 3px 14px #000', opacity: o(dbAn - 0.1, dbAn + 0.3) }}>Dê bidome…</div>
      <div style={{ position: 'absolute', top: 1246, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, opacity: o(dbAn + 1.0, dbAn + 1.5) }}>
        <div style={{ fontWeight: 800, fontSize: 44, color: '#fff' }}>@hebutunebuu</div>
        <div style={{ fontWeight: 500, fontSize: 28, color: 'rgba(255,255,255,0.75)', marginTop: 6 }}>Me bişopînin · <i>Takip edin</i></div>
      </div>
      <div style={{ position: 'absolute', top: 1356, left: 60, right: 60, textAlign: 'center', fontFamily: MONT, opacity: o(dbAn + 1.8, dbAn + 2.4) }}>
        <div style={{ display: 'inline-block', background: 'rgba(0,0,0,0.55)', borderRadius: 12, padding: '10px 24px' }}>
          <div style={{ fontWeight: 700, fontSize: 36, color: '#ffd36b' }}>Çîrokeke te heye? Ji me re binivîse.</div>
          <div style={{ fontWeight: 500, fontStyle: 'italic', fontSize: 26, color: 'rgba(255,255,255,0.8)', marginTop: 2 }}>Senin de bir hikâyen mi var? Bize yaz.</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Son bölümün kapanışı (Derzî 4'ün dili): HEBÛ TUNE BÛ · hikâye adı · DAWÎ · ninenin "Hebû… tune bû." sözü · sonraki hikâye ·
// hesap · hikâye çağrısı. Arkada 3B sahne görünür (üstte yarı saydam koyu degrade).
export const DawiKart = ({ t, bas, dbAn, hikaye = 'DENGÊ DAYIKÊ', soz = 'Hebû… tune bû.' }) => {
  const r = t - bas;
  const o = (a, b) => interpolate(r, [a, b], [0, 1], KIS);
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.55), rgba(0,0,0,0.25) 38%, rgba(0,0,0,0.45) 55%, rgba(0,0,0,0.8))' }}>
      <div style={{ position: 'absolute', top: 470, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, opacity: o(0, 0.6) }}>
        <div style={{ fontWeight: 600, fontSize: 28, letterSpacing: '0.4em', color: '#ffd36b' }}>HEBÛ TUNE BÛ</div>
        <div style={{ fontWeight: 800, fontSize: 60, color: 'rgba(255,255,255,0.88)', letterSpacing: '0.12em', marginTop: 14 }}>{hikaye}</div>
      </div>
      <div style={{ position: 'absolute', top: 650, left: 0, right: 0, textAlign: 'center', fontFamily: F.baloo, fontWeight: 800, fontSize: 210, lineHeight: 1, color: '#fff', opacity: o(0.2, 0.8), transform: `scale(${1.25 - 0.25 * Easing.out(Easing.back(1.4))(o(0.2, 0.8))})`, WebkitTextStroke: '5px #0b0b22', paintOrder: 'stroke fill', textShadow: '0 0 40px rgba(217,58,43,0.6)' }}>DAWÎ</div>
      <div style={{ position: 'absolute', top: 870, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, fontWeight: 500, fontStyle: 'italic', fontSize: 40, color: 'rgba(255,255,255,0.75)', opacity: o(0.6, 1.0) }}>Son</div>
      <div style={{ position: 'absolute', top: 990, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, fontWeight: 800, fontStyle: 'italic', fontSize: 54, color: '#fff', textShadow: '0 3px 14px #000', opacity: o(dbAn - 0.1, dbAn + 0.3) }}>{soz}</div>
      <div style={{ position: 'absolute', top: 1130, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, opacity: o(dbAn + 1.6, dbAn + 2.1) }}>
        <div style={{ display: 'inline-block', border: '3px solid #d93a2b', background: 'rgba(0,0,0,0.35)', color: '#ff8f84', fontWeight: 800, fontSize: 32, letterSpacing: '0.1em', padding: '8px 24px', borderRadius: 6 }}>ÇÎROKA DIN ZÛ TÊ · <span style={{ fontWeight: 600, fontStyle: 'italic' }}>Yeni hikâye yakında</span></div>
      </div>
      <div style={{ position: 'absolute', top: 1222, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, opacity: o(dbAn + 2.2, dbAn + 2.7) }}>
        <div style={{ fontWeight: 800, fontSize: 44, color: '#fff' }}>@hebutunebuu</div>
        <div style={{ fontWeight: 500, fontSize: 28, color: 'rgba(255,255,255,0.75)', marginTop: 6 }}>Me bişopînin · <i>Takip edin</i></div>
      </div>
      <div style={{ position: 'absolute', top: 1356, left: 60, right: 60, textAlign: 'center', fontFamily: MONT, opacity: o(dbAn + 2.9, dbAn + 3.5) }}>
        <div style={{ display: 'inline-block', background: 'rgba(0,0,0,0.55)', borderRadius: 12, padding: '10px 24px' }}>
          <div style={{ fontWeight: 700, fontSize: 36, color: '#ffd36b' }}>Çîrokeke te heye? Ji me re binivîse.</div>
          <div style={{ fontWeight: 500, fontStyle: 'italic', fontSize: 26, color: 'rgba(255,255,255,0.8)', marginTop: 2 }}>Senin de bir hikâyen mi var? Bize yaz.</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
