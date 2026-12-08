import React, { useEffect, useRef, useState } from 'react';
// "Ez ji te natirsim" için 6 render stili (2026-12-07). Aynı sahne (sahneAs.js), farklı ışık/sis ve görüntü işleme (three.js EffectComposer):
// 1 Sinema (ışık yayılması, alan derinliği, turkuaz-turuncu renk, gren) · 2 Ay ışığı ve sis (yoğun sis, meşaleden ışık huzmeleri) ·
// 3 Siyah-beyaz film · 4 Yağlı boya (Kuwahara süzgeci + tuval) · 5 Gravür (mürekkep çizgi + tarama) · 6 Gece kamerası (belgesel).
// İki çekim: genis (meşaleli Miro, kayanın dibinde Reşê Şevê, değirmen) ve yakin (Miro'nun yüzü).
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from 'remotion';
import { THREE, W, H } from '../uc/temel.jsx';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js';
import { MONT } from '../derzi/YaziKatmani.jsx';
import { asSahnesi } from './sahneAs.js';

const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const HASH = 'float hs(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }';
const pass = (frag, uniforms = {}) => new ShaderPass({ uniforms: { tDiffuse: { value: null }, ...uniforms }, vertexShader: VS, fragmentShader: frag });

// Renk düzeni + gren + vinyet (+ siyah-beyaz, titreme). Görüntü uzayında (OutputPass'ten sonra).
export const renkPass = (o) => pass(`uniform sampler2D tDiffuse; uniform float uZ, uGren, uVin, uKon, uDoy, uMono, uTitre; uniform vec3 uGolge, uIsik; varying vec2 vUv; ${HASH}
void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb; float l = dot(c, vec3(0.299, 0.587, 0.114));
  c = mix(vec3(l), c, uDoy); c += uGolge * (1.0 - smoothstep(0.0, 0.5, l)) * 0.09 + uIsik * smoothstep(0.35, 1.0, l) * 0.08;
  c = (c - 0.5) * uKon + 0.5;
  if (uMono > 0.5) { float m = dot(c, vec3(0.299, 0.587, 0.114)); m = pow(smoothstep(0.0, 0.9, m), 0.85); c = vec3(m); }
  float d = distance(vUv, vec2(0.5)); c *= mix(1.0, smoothstep(0.92, 0.28, d), uVin);
  c += (hs(vUv * vec2(${W}.0, ${H}.0) + uZ) - 0.5) * uGren; c *= 1.0 + (hs(vec2(uZ, 3.1)) - 0.5) * uTitre;
  gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0); }`, {
  uZ: { value: 0 }, uGren: { value: o.gren ?? 0.05 }, uVin: { value: o.vin ?? 0.6 }, uKon: { value: o.kon ?? 1.08 }, uDoy: { value: o.doy ?? 1 },
  uMono: { value: o.mono ? 1 : 0 }, uTitre: { value: o.titre ?? 0 }, uGolge: { value: new THREE.Color(o.golge ?? '#000000') }, uIsik: { value: new THREE.Color(o.isik ?? '#000000') },
});

// Işık huzmesi: parlak yerleri kaynağa doğru ışınsal bulanıklaştırıp ekler (doğrusal HDR uzayında).
const huzmePass = () => pass(`uniform sampler2D tDiffuse; uniform vec2 uK; uniform float uGuc; varying vec2 vUv;
float hs2(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){ vec4 c = texture2D(tDiffuse, vUv); vec2 d = (vUv - uK) / 64.0; vec2 uv = vUv - d * hs2(vUv * 911.0); vec3 t = vec3(0.0); float w = 1.0;
  for (int i = 0; i < 64; i++) { uv -= d; vec3 s = texture2D(tDiffuse, uv).rgb; float b = max(0.0, dot(s, vec3(0.333)) - 0.8); t += s * b * w; w *= 0.965; }
  gl_FragColor = vec4(c.rgb + t * uGuc / 64.0, c.a); }`, { uK: { value: new THREE.Vector2(0.5, 0.5) }, uGuc: { value: 0.9 } });

// Kuwahara (4 bölgeli, yarıçap 6): fırça vuruşu gibi düz renk lekeleri; üstüne tuval dokusu.
const kuwaharaPass = () => {
  const bolge = (x0, x1, y0, y1, k) => `for (int j = ${y0}; j <= ${y1}; j++) for (int i = ${x0}; i <= ${x1}; i++) { vec3 c = texture2D(tDiffuse, vUv + vec2(float(i), float(j)) / uR).rgb; m${k} += c; s${k} += c * c; }`;
  return pass(`uniform sampler2D tDiffuse; uniform vec2 uR; varying vec2 vUv; ${HASH}
void main(){ vec3 m0 = vec3(0.0), m1 = vec3(0.0), m2 = vec3(0.0), m3 = vec3(0.0), s0 = vec3(0.0), s1 = vec3(0.0), s2 = vec3(0.0), s3 = vec3(0.0);
  ${bolge(-6, 0, -6, 0, 0)} ${bolge(0, 6, -6, 0, 1)} ${bolge(-6, 0, 0, 6, 2)} ${bolge(0, 6, 0, 6, 3)}
  float n = 49.0; vec3 r = vec3(0.0); float en = 1e9; vec3 v;
  m0 /= n; v = abs(s0 / n - m0 * m0); if (v.r + v.g + v.b < en) { en = v.r + v.g + v.b; r = m0; }
  m1 /= n; v = abs(s1 / n - m1 * m1); if (v.r + v.g + v.b < en) { en = v.r + v.g + v.b; r = m1; }
  m2 /= n; v = abs(s2 / n - m2 * m2); if (v.r + v.g + v.b < en) { en = v.r + v.g + v.b; r = m2; }
  m3 /= n; v = abs(s3 / n - m3 * m3); if (v.r + v.g + v.b < en) { en = v.r + v.g + v.b; r = m3; }
  vec2 p = vUv * uR; float tuval = 0.94 + 0.04 * sin(p.x * 1.9) * sin(p.y * 1.9) + (hs(floor(p / 2.0)) - 0.5) * 0.05;
  r = pow(r, vec3(0.95)) * tuval; float l = dot(r, vec3(0.299, 0.587, 0.114)); r = mix(vec3(l), r, 1.15);
  gl_FragColor = vec4(r, 1.0); }`, { uR: { value: new THREE.Vector2(W / 2.2, H / 2.2) } });
};

// Gravür: Sobel kenarları mürekkep, parlaklığa göre çapraz tarama, eski kâğıt zemin.
const gravurPass = () => pass(`uniform sampler2D tDiffuse; uniform vec2 uR; varying vec2 vUv; ${HASH}
float L(vec2 o){ return dot(texture2D(tDiffuse, vUv + o / uR).rgb, vec3(0.299, 0.587, 0.114)); }
float cizgi(float t, float k){ return 1.0 - smoothstep(k * 0.5, k, abs(fract(t) - 0.5) * 2.0 * 0.5 + 0.0) ; }
void main(){ float l = L(vec2(0.0));
  float gx = -L(vec2(-1.0, -1.0)) - 2.0 * L(vec2(-1.0, 0.0)) - L(vec2(-1.0, 1.0)) + L(vec2(1.0, -1.0)) + 2.0 * L(vec2(1.0, 0.0)) + L(vec2(1.0, 1.0));
  float gy = -L(vec2(-1.0, -1.0)) - 2.0 * L(vec2(0.0, -1.0)) - L(vec2(1.0, -1.0)) + L(vec2(-1.0, 1.0)) + 2.0 * L(vec2(0.0, 1.0)) + L(vec2(1.0, 1.0));
  float e = smoothstep(0.06, 0.2, length(vec2(gx, gy)));
  vec2 p = vUv * uR; float lp = pow(l, 0.7) * 1.25;
  float m = 0.0;
  if (lp < 0.85) m = max(m, step(abs(fract((p.x + p.y) / 9.0) - 0.5), 0.13));
  if (lp < 0.6) m = max(m, step(abs(fract((p.x - p.y) / 9.0) - 0.5), 0.13));
  if (lp < 0.38) m = max(m, step(abs(fract(p.y / 6.0) - 0.5), 0.17));
  if (lp < 0.18) m = max(m, step(abs(fract(p.x / 5.0) - 0.5), 0.22));
  float ink = max(m, e);
  vec3 kagit = vec3(0.93, 0.88, 0.78) * (0.95 + (hs(floor(p / 3.0)) - 0.5) * 0.06);
  vec3 c = mix(kagit, vec3(0.13, 0.1, 0.08), ink);
  float d = distance(vUv, vec2(0.5)); c *= smoothstep(1.05, 0.45, d) * 0.25 + 0.75;
  gl_FragColor = vec4(c, 1.0); }`, { uR: { value: new THREE.Vector2(W, H) } });

// Gece kamerası: parlaklığı yükselten yeşil tek renk, yoğun gren, tarama çizgileri, yuvarlak vinyet.
const geceKamPass = () => pass(`uniform sampler2D tDiffuse; uniform float uZ; varying vec2 vUv; ${HASH}
void main(){ vec3 s = texture2D(tDiffuse, vUv).rgb; float l = dot(s, vec3(0.299, 0.587, 0.114)); l = pow(clamp(l * 2.6, 0.0, 1.0), 0.75);
  l += (hs(vUv * vec2(${W}.0, ${H}.0) + uZ) - 0.5) * 0.28; l *= 0.9 + 0.1 * sin(vUv.y * ${H}.0 * 1.6);
  vec3 c = vec3(0.16, 1.0, 0.36) * l + vec3(0.0, 0.04, 0.01);
  float d = distance((vUv - 0.5) * vec2(1.0, 1.78), vec2(0.0)); c *= smoothstep(1.02, 0.55, d);
  gl_FragColor = vec4(c, 1.0); }`, { uZ: { value: 0 } });

const STIL = {
  1: { ad: 'Sinema', pozlama: 1.15 },
  2: { ad: 'Ay ışığı ve sis', pozlama: 1.25 },
  3: { ad: 'Siyah-beyaz film', pozlama: 2.0 },
  4: { ad: 'Yağlı boya', pozlama: 1.2 },
  5: { ad: 'Gravür', pozlama: 1.35 },
  6: { ad: 'Gece kamerası', pozlama: 1.0 },
};

const kompozitor = (r, d, stil, cekim) => {
  const kam = d.kameralar[cekim];
  const c = new EffectComposer(r); c.setPixelRatio(1); c.setSize(W, H);
  c.addPass(new RenderPass(d.sahne, kam));
  const g = {};
  // (huzme geçişi meşalede noktalı iz bıraktı; 2. stil yoğun sis ve ay ışığıyla kalır)
  const bloom = { 1: [0.55, 0.45, 0.97], 2: [0.5, 0.6, 0.85], 3: [0.55, 0.5, 0.85], 4: [0.4, 0.5, 0.9], 5: [0, 0, 1], 6: [0.3, 0.4, 0.9] }[stil];
  if (bloom[0] > 0) c.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), bloom[0] * (cekim === 'yakin' ? 0.5 : 1), bloom[1], bloom[2]));
  if (cekim === 'yakin' && stil <= 3) c.addPass(new BokehPass(d.sahne, kam, { focus: d.yakinOdak, aperture: 0.012, maxblur: 0.012 }));
  c.addPass(new OutputPass());
  if (stil === 1) g.renk = renkPass({ gren: 0.045, vin: 0.7, kon: 1.1, doy: 0.95, golge: '#1f6f7a', isik: '#ff9a40' });
  if (stil === 2) g.renk = renkPass({ gren: 0.05, vin: 0.75, kon: 1.05, doy: 0.6, golge: '#2a4a8a', isik: '#d0c8b0' });
  if (stil === 3) g.renk = renkPass({ gren: 0.1, vin: 0.85, kon: 1.3, doy: 1, mono: true, titre: 0.05 });
  if (stil === 4) { c.addPass(kuwaharaPass()); g.renk = renkPass({ gren: 0.0, vin: 0.45, kon: 1.05, doy: 1.05, golge: '#18304a', isik: '#ffb060' }); }
  if (stil === 5) c.addPass(gravurPass());
  if (stil === 6) { g.gk = geceKamPass(); c.addPass(g.gk); }
  if (g.renk) c.addPass(g.renk);
  return {
    c,
    guncelle: (t) => {
      if (g.renk) g.renk.uniforms.uZ.value = t * 7.13;
      if (g.gk) g.gk.uniforms.uZ.value = t * 7.13;
      if (g.huzme) g.huzme.uniforms.uK.value.copy(d.mesaleEkran(kam));
    },
  };
};

export const RenderStili = ({ stil = 1, cekim = 'genis', kam = null, varlik = 'duman' }) => {
  const ref = useRef(null);
  const ctx = useRef(null);
  const f = useCurrentFrame();
  const [hata, setHata] = useState(null);
  const [sure, setSure] = useState(null);
  useEffect(() => {
    const h = delayRender(`stil ${stil}`);
    try {
      if (!ctx.current) {
        const r = new THREE.WebGLRenderer({ canvas: ref.current, antialias: true, preserveDrawingBuffer: true });
        r.setPixelRatio(1); r.setSize(W, H, false);
        r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
        r.toneMapping = THREE.ACESFilmicToneMapping; r.outputColorSpace = THREE.SRGBColorSpace;
        ctx.current = { r, d: asSahnesi(r, { varlik }), k: {} };
      }
      const { r, d, k } = ctx.current, t = f / 30;
      d.ayarla(stil, t, cekim); d.kameraAyarla(kam);
      r.toneMappingExposure = STIL[stil].pozlama * (cekim === 'yakin' ? 0.3 : 1); // yakında meşale yüze çok yakın
      const anah = `${stil}-${cekim}`;
      const yeni = !k[anah];
      if (yeni) k[anah] = kompozitor(r, d, stil, cekim);
      k[anah].guncelle(t);
      if (yeni) k[anah].c.render(); // ilk çizim: gölgelendiriciler derlenir (gölge/ışık durumu oturur)
      k[anah].c.render();
    } catch (e) { setHata(String(e && e.stack ? e.stack : e)); }
    continueRender(h);
  }, [f]);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <canvas ref={ref} width={W} height={H} style={{ position: 'absolute', width: W, height: H }} />
      {stil === 6 && (
        <div style={{ position: 'absolute', top: 70, left: 60, right: 60, display: 'flex', justifyContent: 'space-between', fontFamily: 'monospace', fontSize: 40, color: '#9dff9d', textShadow: '0 0 8px #3f3' }}>
          <span>● REC</span><span>02:47:13</span>
        </div>
      )}
      <div style={{ position: 'absolute', bottom: 40, left: 40, fontFamily: MONT, fontWeight: 800, fontSize: 40, color: '#fff', background: 'rgba(0,0,0,0.55)', padding: '6px 16px', borderRadius: 8 }}>
        {stil} · {STIL[stil].ad}
      </div>
      {hata && <div style={{ position: 'absolute', top: 300, left: 20, right: 20, fontSize: 22, color: '#f66', whiteSpace: 'pre-wrap', background: '#000c' }}>{hata}</div>}
    </AbsoluteFill>
  );
};
