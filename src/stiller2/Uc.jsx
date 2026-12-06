import React, { useEffect, useRef, useState } from 'react';
// Stil denemesi 2 · 6 · GERÇEK 3D (three.js, Blender benzeri): güneş ve yumuşak gölgeler, gökyüzü ışığı, sis (hava perspektifi),
// on binlerce başak (instanced), kil figür gibi karakterler. Tarayıcı WebGL'i ile çizilir (ekran kartı gerekmez, yazılım çizer).
import { AbsoluteFill, continueRender, delayRender, random, useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import { Kanca } from './ortak2.jsx';

const mat = (renk, ek = {}) => new THREE.MeshStandardMaterial({ color: renk, roughness: 0.85, metalness: 0, ...ek });
const parca = (geo, m, [x, y, z], [rx = 0, ry = 0, rz = 0] = [], s = null) => {
  const o = new THREE.Mesh(geo, m);
  o.position.set(x, y, z); o.rotation.set(rx, ry, rz);
  if (s) o.scale.set(...s);
  o.castShadow = true; o.receiveShadow = true;
  return o;
};

const sahneKur = () => {
  const sahne = new THREE.Scene();
  const c = document.createElement('canvas'); c.width = 4; c.height = 512;
  const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#4b82bc'); gr.addColorStop(0.5, '#9fc0dc'); gr.addColorStop(0.62, '#efe2c4'); gr.addColorStop(1, '#efe2c4');
  g.fillStyle = gr; g.fillRect(0, 0, 4, 512);
  const arka = new THREE.CanvasTexture(c); arka.colorSpace = THREE.SRGBColorSpace;
  sahne.background = arka;
  sahne.fog = new THREE.Fog('#e9dcc0', 60, 900);

  sahne.add(new THREE.HemisphereLight('#c4dcf2', '#9a7440', 1.15));
  const gunes = new THREE.DirectionalLight('#fff0cf', 3.0);
  gunes.position.set(7, 13, 4); gunes.castShadow = true;
  gunes.shadow.mapSize.set(2048, 2048);
  Object.assign(gunes.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 40 });
  gunes.shadow.bias = -0.0004; gunes.shadow.radius = 4;
  sahne.add(gunes);

  const zemin = parca(new THREE.PlaneGeometry(400, 400), mat('#c59b52'), [0, 0, 0], [-Math.PI / 2]);
  sahne.add(zemin);
  const yol = parca(new THREE.PlaneGeometry(2.3, 140), mat('#bda07a'), [0, 0.004, -66], [-Math.PI / 2]);
  sahne.add(yol);

  // Başaklar: sap + başak (instanced), patika boş
  const N = 30000;
  const sap = new THREE.CylinderGeometry(0.006, 0.01, 1, 4); sap.translate(0, 0.5, 0);
  const bas = new THREE.SphereGeometry(0.03, 6, 5); bas.scale(1, 3.4, 1);
  const sapM = new THREE.InstancedMesh(sap, mat('#b88a3a'), N);
  const basM = new THREE.InstancedMesh(bas, mat('#e6c06a', { roughness: 0.7 }), N);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3();
  let k = 0;
  for (let i = 0; i < N * 2 && k < N; i++) {
    const x = (random(`3x${i}`) - 0.5) * 26, z = 9 - random(`3z${i}`) ** 0.8 * 62;
    if (Math.abs(x) < 1.2) continue;
    const h = 0.8 + random(`3h${i}`) * 0.3;
    e.set((random(`3a${i}`) - 0.5) * 0.25, 0, (random(`3b${i}`) - 0.5) * 0.25 - 0.06);
    q.setFromEuler(e);
    m4.compose(v.set(x, 0, z), q, s.set(1, h, 1)); sapM.setMatrixAt(k, m4);
    const uc = new THREE.Vector3(0, h, 0).applyQuaternion(q).add(v.set(x, 0, z));
    m4.compose(uc, q, s.set(1, 1, 1)); basM.setMatrixAt(k, m4);
    const t = random(`3c${i}`);
    basM.setColorAt(k, new THREE.Color().setHSL(0.11 + t * 0.02, 0.62, 0.55 + t * 0.12));
    k++;
  }
  sapM.count = k; basM.count = k;
  sapM.receiveShadow = true; basM.receiveShadow = true; basM.castShadow = true;
  sahne.add(sapM, basM);

  // Dağlar (yüzeyli, low-poly) ve köy tepesi
  [[-90, -360, 24, 60], [-30, -380, 32, 70], [30, -350, 26, 56], [85, -390, 30, 64], [-140, -380, 26, 60], [140, -370, 22, 50]].forEach(([x, z, h, r]) => {
    sahne.add(parca(new THREE.ConeGeometry(r, h, 7, 1), mat('#6f7f9e', { flatShading: true }), [x, h / 2 - 2, z]));
  });
  sahne.add(parca(new THREE.SphereGeometry(10, 24, 12), mat('#b08c5a', { flatShading: true }), [-11, -7.6, -72], [], [1.5, 0.85, 1]));
  [[-12.5, -68, 2.0, 1.1], [-9.2, -66.5, 2.6, 1.4], [-6.2, -69, 1.7, 0.95], [-15.5, -66, 1.5, 0.9]].forEach(([x, z, w, h]) => {
    sahne.add(parca(new THREE.BoxGeometry(w, h, w * 0.8), mat('#c9a476'), [x, 0.85 + h / 2, z]));
    sahne.add(parca(new THREE.BoxGeometry(w + 0.25, 0.14, w * 0.8 + 0.25), mat('#6e5034'), [x, 0.85 + h + 0.07, z]));
    sahne.add(parca(new THREE.BoxGeometry(0.3, 0.6, 0.05), mat('#3a2a1e'), [x - w * 0.2, 0.85 + 0.3, z + w * 0.4 + 0.01]));
  });

  // Baran (arkadan), kil figür
  const cocuk = new THREE.Group();
  const ten = mat('#e0a57c', { roughness: 0.6 }), gomlek = mat('#efe5d0'), yelek = mat('#46463a'), salvar = mat('#6e5034'), sac = mat('#22170f', { roughness: 0.5 });
  cocuk.add(parca(new THREE.CylinderGeometry(0.16, 0.11, 0.56, 16), salvar, [0, 0.31, 0]));
  cocuk.add(parca(new THREE.BoxGeometry(0.1, 0.06, 0.18), mat('#2c2018'), [-0.07, 0.03, -0.02]));
  cocuk.add(parca(new THREE.BoxGeometry(0.1, 0.06, 0.18), mat('#2c2018'), [0.07, 0.03, -0.02]));
  cocuk.add(parca(new THREE.CapsuleGeometry(0.15, 0.3, 6, 16), gomlek, [0, 0.8, 0], [], [1, 1, 0.68]));
  cocuk.add(parca(new THREE.CapsuleGeometry(0.17, 0.2, 6, 16), yelek, [0, 0.82, 0], [], [1, 1, 0.76]));
  cocuk.add(parca(new THREE.CylinderGeometry(0.165, 0.165, 0.06, 20), mat('#3c5a7a'), [0, 0.6, 0], [], [1, 1, 0.72]));
  cocuk.add(parca(new THREE.CapsuleGeometry(0.048, 0.36, 6, 12), gomlek, [-0.2, 0.75, 0], [0, 0, -0.12]));
  cocuk.add(parca(new THREE.CapsuleGeometry(0.048, 0.34, 6, 12), gomlek, [0.205, 0.77, -0.02], [0.2, 0, 0.16]));
  cocuk.add(parca(new THREE.SphereGeometry(0.05, 12, 10), ten, [-0.225, 0.52, 0]));
  cocuk.add(parca(new THREE.SphereGeometry(0.05, 12, 10), ten, [0.245, 0.55, -0.07]));
  cocuk.add(parca(new THREE.SphereGeometry(0.1, 16, 12), mat('#e8edf2'), [0.27, 0.45, -0.07], [], [1, 1.1, 0.9]));
  cocuk.add(parca(new THREE.CylinderGeometry(0.05, 0.055, 0.1, 12), ten, [0, 1.06, 0]));
  cocuk.add(parca(new THREE.SphereGeometry(0.115, 24, 18), ten, [0, 1.2, 0], [], [1, 1.08, 1]));
  cocuk.add(parca(new THREE.SphereGeometry(0.123, 24, 18), sac, [0, 1.222, 0.016], [], [1, 1.04, 1]));
  [-0.114, 0.114].forEach((x) => cocuk.add(parca(new THREE.SphereGeometry(0.026, 10, 8), ten, [x, 1.19, -0.01], [], [0.6, 1, 1])));
  cocuk.rotation.y = -0.25;
  sahne.add(cocuk);

  // Uzaktaki kadın (önden), kırmızı yazma
  const kadin = new THREE.Group();
  kadin.add(parca(new THREE.ConeGeometry(0.32, 1.35, 20), mat('#2a2230'), [0, 0.67, 0]));
  kadin.add(parca(new THREE.SphereGeometry(0.11, 18, 14), mat('#d9c4a8'), [0, 1.48, 0.01], [], [1, 1.15, 1]));
  kadin.add(parca(new THREE.SphereGeometry(0.135, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.75), mat('#b8221c'), [0, 1.5, -0.03], [-0.25, 0, 0], [1, 1.15, 1]));
  kadin.add(parca(new THREE.ConeGeometry(0.2, 0.5, 18, 1, true), mat('#b8221c', { side: THREE.DoubleSide }), [0, 1.22, -0.02]));
  [-0.035, 0.035].forEach((x) => kadin.add(parca(new THREE.SphereGeometry(0.014, 8, 6), mat('#140c0e'), [x, 1.49, 0.11])));
  kadin.position.set(2.0, 0, -16);
  sahne.add(kadin);

  const kamera = new THREE.PerspectiveCamera(36, 1080 / 1920, 0.1, 400);
  kamera.position.set(0.25, 1.65, 7.6);
  kamera.lookAt(0.3, 1.25, -20);
  return { sahne, kamera };
};

export const S6Uc = () => {
  const ref = useRef(null);
  const ctx = useRef(null);
  const frame = useCurrentFrame();
  const [hata, setHata] = useState(null);
  useEffect(() => {
    const tutamak = delayRender(`3B kare ${frame}`);
    try {
      if (!ctx.current) {
        const r = new THREE.WebGLRenderer({ canvas: ref.current, antialias: true, preserveDrawingBuffer: true });
        r.setPixelRatio(1); r.setSize(1080, 1920, false);
        r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
        r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
        r.outputColorSpace = THREE.SRGBColorSpace;
        ctx.current = { r, ...sahneKur() };
      }
      const { r, sahne, kamera } = ctx.current;
      kamera.position.set(0.25, 1.65, 7.6 - frame * 0.02);
      kamera.lookAt(0.3, 1.25, -20);
      r.render(sahne, kamera);
    } catch (err) {
      setHata(String(err && err.message ? err.message : err));
    }
    continueRender(tutamak);
  }, [frame]);
  return (
    <AbsoluteFill style={{ background: '#efe2c4' }}>
      <canvas ref={ref} width={1080} height={1920} style={{ position: 'absolute', width: 1080, height: 1920 }} />
      {hata && <div style={{ position: 'absolute', top: 900, left: 40, right: 40, fontSize: 40, color: '#900' }}>WebGL: {hata}</div>}
      <Kanca />
    </AbsoluteFill>
  );
};
