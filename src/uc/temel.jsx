import React, { useEffect, useRef, useState } from 'react';
// 3B motor temeli (three.js, Dengê Dayikê ve sonrası). Her sekmede sahne bir kez kurulur, her karede `guncelle` çağrılıp yeniden çizilir.
// Rastgelelik daima remotion `random` ile (sekmeler arası aynı sahne; titreme olmasın). Dokular tuvalden (CanvasTexture) üretilir.
import { AbsoluteFill, continueRender, delayRender, random, useCurrentFrame } from 'remotion';
import * as THREE from 'three';

export { THREE };
export const W = 1080, H = 1920, FPS3 = 30;

export const mat = (renk, ek = {}) => new THREE.MeshStandardMaterial({ color: renk, roughness: 0.85, metalness: 0, ...ek });
export const parca = (geo, m, pos = [0, 0, 0], rot = [0, 0, 0], s = null, golge = true) => {
  const o = new THREE.Mesh(geo, m);
  o.position.set(...pos); o.rotation.set(...rot);
  if (s) o.scale.set(...s);
  o.castShadow = golge; o.receiveShadow = true;
  return o;
};
export const grup = (...cocuklar) => { const g = new THREE.Group(); cocuklar.forEach((c) => c && g.add(c)); return g; };

export const tuval = (w, h, ciz, tekrar = [1, 1]) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  ciz(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...tekrar); t.anisotropy = 4;
  return t;
};
// Lekeli doku: taban renk + rastgele lekeler (sıva, toprak, kaya, keçe).
export const lekeli = (taban, renkler, { n = 900, seed = 'l', w = 256, h = 256, boy = [1, 5], alfa = [0.12, 0.4], tekrar = [1, 1], cizgi = 0 } = {}) =>
  tuval(w, h, (g) => {
    g.fillStyle = taban; g.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) {
      g.globalAlpha = alfa[0] + random(`${seed}a${i}`) * (alfa[1] - alfa[0]);
      g.fillStyle = renkler[i % renkler.length];
      const x = random(`${seed}x${i}`) * w, y = random(`${seed}y${i}`) * h, r = boy[0] + random(`${seed}r${i}`) * boy[1];
      g.beginPath(); g.ellipse(x, y, r, r * (0.5 + random(`${seed}e${i}`)), random(`${seed}o${i}`) * 3, 0, Math.PI * 2); g.fill();
    }
    for (let i = 0; i < cizgi; i++) {
      g.globalAlpha = 0.25; g.strokeStyle = renkler[0]; g.lineWidth = 1;
      const y = random(`${seed}c${i}`) * h; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + (random(`${seed}d${i}`) - 0.5) * 8); g.stroke();
    }
    g.globalAlpha = 1;
  }, tekrar);
export const gokDoku = (duraklar) => tuval(4, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  duraklar.forEach(([o, r]) => gr.addColorStop(o, r));
  g.fillStyle = gr; g.fillRect(0, 0, 4, 512);
});

// Uc3: kur() → { sahne, kamera, guncelle?(ctx, f) }. ust: üstüne binen HTML (yazı). pozlama: ton eşleme parlaklığı.
export const Uc3 = ({ kur, ust = null, pozlama = 1.05, arka = '#000' }) => {
  const ref = useRef(null);
  const ctx = useRef(null);
  const f = useCurrentFrame();
  const [hata, setHata] = useState(null);
  useEffect(() => {
    const tutamak = delayRender(`3B kare ${f}`);
    try {
      if (!ctx.current) {
        const r = new THREE.WebGLRenderer({ canvas: ref.current, antialias: true, preserveDrawingBuffer: true });
        r.setPixelRatio(1); r.setSize(W, H, false);
        r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
        r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = pozlama;
        r.outputColorSpace = THREE.SRGBColorSpace;
        ctx.current = { r, ...kur() };
      }
      const c = ctx.current;
      if (c.guncelle) c.guncelle(c, f);
      c.r.render(c.sahne, c.kamera);
    } catch (err) {
      setHata(String(err && err.stack ? err.stack : err));
    }
    continueRender(tutamak);
  }, [f]);
  return (
    <AbsoluteFill style={{ background: arka }}>
      <canvas ref={ref} width={W} height={H} style={{ position: 'absolute', width: W, height: H }} />
      {hata && <div style={{ position: 'absolute', top: 700, left: 30, right: 30, fontSize: 26, color: '#f66', whiteSpace: 'pre-wrap', background: '#000a' }}>{hata}</div>}
      {ust}
    </AbsoluteFill>
  );
};

// Işık düzenleri. gunes: [x,y,z] yön; golgeAlan: gölge kamerasının yarı genişliği.
export const isiklar = (sahne, { gok = '#c4dcf2', yer = '#9a7440', gokGuc = 1.1, gunesRenk = '#fff0cf', gunesGuc = 3, gunes = [7, 13, 4], golgeAlan = 6, hedef = [0, 0, 0] } = {}) => {
  sahne.add(new THREE.HemisphereLight(gok, yer, gokGuc));
  const g = new THREE.DirectionalLight(gunesRenk, gunesGuc);
  g.position.set(hedef[0] + gunes[0], hedef[1] + gunes[1], hedef[2] + gunes[2]);
  g.target.position.set(...hedef);
  g.castShadow = true; g.shadow.mapSize.set(2048, 2048);
  Object.assign(g.shadow.camera, { left: -golgeAlan, right: golgeAlan, top: golgeAlan, bottom: -golgeAlan, near: 0.5, far: 60 });
  g.shadow.bias = -0.0004; g.shadow.normalBias = 0.02;
  sahne.add(g, g.target);
  return g;
};
export const kameraYap = (pos, bak, fov = 36) => {
  const k = new THREE.PerspectiveCamera(fov, W / H, 0.05, 1200);
  k.position.set(...pos); k.lookAt(...bak);
  return k;
};
