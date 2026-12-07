// 3B mekânlar (Dengê Dayikê): buğday tarlası (rüzgârda dalgalanır), kerpiç ev ve avlu, vadi (gelî), gece odası.
// Her biri sahneye ekler ve { guncelle(t) } döndürür (t saniye; rüzgâr vb.).
import { random } from 'remotion';
import { THREE, mat, parca, lekeli, tuval } from './temel.jsx';

// Rüzgâr: başak sapları ve başaklar örnek konumuna göre dalgalanır (köşe gölgelendiricisine ek).
const ruzgarli = (m, zaman, tepe) => {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uZaman = zaman;
    sh.vertexShader = `uniform float uZaman;\n${sh.vertexShader}`.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec2 ip = vec2(instanceMatrix[3][0], instanceMatrix[3][2]);
      float dal = sin(uZaman * 1.6 + ip.x * 0.5 + ip.y * 0.33) * 0.6 + sin(uZaman * 2.9 + ip.x * 1.4 - ip.y * 0.6) * 0.25;
      float k = ${tepe ? '1.0' : 'max(position.y, 0.0)'};
      transformed.x += dal * 0.07 * k;
      transformed.z += dal * 0.025 * k;`);
  };
  return m;
};

const hash3 = (x, y, z) => { const v = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return v - Math.floor(v); };
export const gurultu = (x, y) => 0.5 * Math.sin(x * 0.7 + 1.3) * Math.cos(y * 0.9 + 0.4) + 0.27 * Math.sin(x * 1.9 + y * 1.3 + 2.1) + 0.15 * Math.sin(x * 4.1 - y * 3.3 + 0.7) + 0.08 * Math.sin(x * 9.7 + y * 7.1);
const kayaM = (seed, taban = '#8f8578') => mat(taban, { map: lekeli(taban, ['#6e665c', '#a69c8e', '#5a5248', '#b4aa98'], { seed, n: 1400, boy: [1, 6], tekrar: [3, 3] }), flatShading: true, roughness: 1 });
const kayaGeo = (r, seed) => {
  const g = new THREE.DodecahedronGeometry(r, 1);
  const p = g.attributes.position;
  const sd = random(seed) * 100;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = 0.78 + 0.45 * hash3(Math.round(x * 997) + sd, Math.round(y * 991), Math.round(z * 983));
    p.setXYZ(i, x * k, y * (0.6 + 0.4 * k), z * k);
  }
  g.computeVertexNormals();
  return g;
};
export const kaya = (r, seed, m) => parca(kayaGeo(r, seed), m);

// ------------------------------------------------------------------ TARLA
// alan: [xMin, xMax, zMin, zMax]; yol: patika yarı genişliği (0 = yok, x=0 boyunca).
export const tarla = (sahne, { alan = [-13, 13, -55, 9], yol = 1.15, N = 30000, zemin = true, yolUzun = 140 } = {}) => {
  const zaman = { value: 0 };
  if (zemin) {
    sahne.add(parca(new THREE.PlaneGeometry(600, 600), mat('#b09670', { map: lekeli('#b09670', ['#9c8058', '#c8ae84', '#8a7050'], { seed: 'zt', n: 1500, tekrar: [80, 80] }) }), [0, 0, 0], [-Math.PI / 2, 0, 0]));
  }
  if (yol) sahne.add(parca(new THREE.PlaneGeometry(yol * 2, yolUzun), mat('#b6a588', { map: lekeli('#b6a588', ['#9f8e70', '#cdbd9e', '#8c7b60'], { seed: 'yl', n: 1200, boy: [1, 3], tekrar: [2, 40] }) }), [0, 0.004, alan[3] - yolUzun / 2], [-Math.PI / 2, 0, 0]));
  const sap = new THREE.CylinderGeometry(0.006, 0.01, 1, 4); sap.translate(0, 0.5, 0);
  const bas = new THREE.SphereGeometry(0.03, 6, 5); bas.scale(1, 3.4, 1);
  const sapM = new THREE.InstancedMesh(sap, ruzgarli(mat('#b88a3a'), zaman, false), N);
  const basM = new THREE.InstancedMesh(bas, ruzgarli(mat('#e6c06a', { roughness: 0.7 }), zaman, true), N);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3();
  let k = 0;
  for (let i = 0; i < N * 3 && k < N; i++) {
    const x = alan[0] + random(`3x${i}`) * (alan[1] - alan[0]);
    const z = alan[3] - random(`3z${i}`) ** 0.8 * (alan[3] - alan[2]);
    if (yol && Math.abs(x) < yol + 0.05) continue;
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
  return { guncelle: (t) => { zaman.value = t; } };
};

// Uzak dağlar ve köy tepesi (her dış sahnede arka plan).
export const ufuk = (sahne, { koy = [-10, -72], dag = '#6f7f9e' } = {}) => {
  [[-90, -360, 24, 60], [-30, -380, 32, 70], [30, -350, 26, 56], [85, -390, 30, 64], [-140, -380, 26, 60], [140, -370, 22, 50]].forEach(([x, z, h, r]) => {
    sahne.add(parca(new THREE.ConeGeometry(r, h, 7, 1), mat(dag, { flatShading: true }), [x, h / 2 - 2, z], [0, 0, 0], null, false));
  });
  if (koy) {
    const [kx, kz] = koy;
    sahne.add(parca(new THREE.SphereGeometry(10, 24, 12), mat('#b08c5a', { flatShading: true }), [kx - 1, -7.6, kz], [0, 0, 0], [1.5, 0.85, 1], false));
    [[-2.5, 4, 2.0, 1.1], [0.8, 5.5, 2.6, 1.4], [3.8, 3, 1.7, 0.95], [-5.5, 6, 1.5, 0.9]].forEach(([dx, dz, w, h]) => {
      const x = kx + dx, z = kz + dz;
      sahne.add(parca(new THREE.BoxGeometry(w, h, w * 0.8), mat('#c9a476'), [x, 0.85 + h / 2, z]));
      sahne.add(parca(new THREE.BoxGeometry(w + 0.25, 0.14, w * 0.8 + 0.25), mat('#6e5034'), [x, 0.85 + h + 0.07, z]));
      sahne.add(parca(new THREE.BoxGeometry(0.3, 0.6, 0.05), mat('#3a2a1e'), [x - w * 0.2, 0.85 + 0.3, z + w * 0.4 + 0.01]));
    });
  }
};

// ------------------------------------------------------------------ KERPİÇ EV (ön yüz +z, z=0'da; kapı x 0.8–1.8)
export const ev = (sahne, { x = 0, z = 0, ry = 0 } = {}) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; sahne.add(g);
  const kerpic = mat('#a58d6e', { map: lekeli('#a58d6e', ['#927c60', '#bba385', '#857058', '#c6af8e'], { seed: 'kp', n: 1800, boy: [1, 5], tekrar: [3, 2] }), roughness: 1 });
  const tahta = mat('#5e4128', { map: lekeli('#5e4128', ['#4a321e', '#6e5034'], { seed: 'th', n: 300, boy: [1, 2], tekrar: [1, 2], cizgi: 30 }) });
  const D = 0.4, Y = 2.8;
  g.add(parca(new THREE.BoxGeometry(4.3, Y, D), kerpic, [-1.35, Y / 2, -D / 2]));
  g.add(parca(new THREE.BoxGeometry(1.7, Y, D), kerpic, [2.65, Y / 2, -D / 2]));
  g.add(parca(new THREE.BoxGeometry(1.0, Y - 1.95, D), kerpic, [1.3, 1.95 + (Y - 1.95) / 2, -D / 2]));
  g.add(parca(new THREE.BoxGeometry(D, Y, 5), kerpic, [-3.5 + D / 2, Y / 2, -2.5]));
  g.add(parca(new THREE.BoxGeometry(D, Y, 5), kerpic, [3.5 - D / 2, Y / 2, -2.5]));
  g.add(parca(new THREE.BoxGeometry(7, Y, D), kerpic, [0, Y / 2, -5 + D / 2]));
  g.add(parca(new THREE.BoxGeometry(7.6, 0.3, 5.6), mat('#9c7650', { map: lekeli('#9c7650', ['#866444', '#b38c62'], { seed: 'dm', n: 900, tekrar: [3, 3] }) }), [0, Y + 0.15, -2.5]));
  for (let i = 0; i < 12; i++) g.add(parca(new THREE.CylinderGeometry(0.07, 0.08, 0.45, 8), tahta, [-3.3 + i * 0.6, Y - 0.08, 0.12], [Math.PI / 2, 0, 0]));
  // kapı: koyu iç, ahşap kasa, aralık kanat
  g.add(parca(new THREE.PlaneGeometry(1.0, 1.95), new THREE.MeshBasicMaterial({ color: '#0e0a08' }), [1.3, 0.975, -D + 0.02], [0, 0, 0], null, false));
  g.add(parca(new THREE.BoxGeometry(1.2, 0.14, 0.5), tahta, [1.3, 2.0, -0.18]));
  [0.75, 1.85].forEach((kx) => g.add(parca(new THREE.BoxGeometry(0.1, 1.95, 0.46), tahta, [kx, 0.975, -0.2])));
  const kanat = parca(new THREE.BoxGeometry(0.95, 1.9, 0.06), tahta, [0.47, 0.95, 0]); const mente = new THREE.Group(); mente.position.set(0.82, 0, -D + 0.05); mente.rotation.y = -1.3; mente.add(kanat); g.add(mente);
  g.add(parca(new THREE.BoxGeometry(1.6, 0.12, 0.7), mat('#8d8478', { map: lekeli('#8d8478', ['#6e665c', '#a69c8e'], { seed: 'es', n: 400 }) }), [1.3, 0.06, 0.2]));
  // pencereler
  [[-2.3, 1.55], [-0.6, 1.55]].forEach(([px, py]) => {
    g.add(parca(new THREE.PlaneGeometry(0.55, 0.55), new THREE.MeshBasicMaterial({ color: '#16100c' }), [px, py, 0.012], [0, 0, 0], null, false));
    g.add(parca(new THREE.BoxGeometry(0.7, 0.08, 0.1), tahta, [px, py - 0.31, 0.04]));
    g.add(parca(new THREE.BoxGeometry(0.7, 0.08, 0.1), tahta, [px, py + 0.31, 0.04]));
    g.add(parca(new THREE.BoxGeometry(0.06, 0.6, 0.06), tahta, [px, py, 0.03]));
  });
  // tandır, merdiven, odun yığını
  const tandir = parca(new THREE.SphereGeometry(0.6, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), kerpic, [-4.6, 0, 1.0], [0, 0, 0], [1, 0.9, 1]); g.add(tandir);
  g.add(parca(new THREE.CircleGeometry(0.16, 16), new THREE.MeshBasicMaterial({ color: '#120a06' }), [-4.6, 0.55, 1.0], [-Math.PI / 2, 0, 0], null, false));
  [3.05, 3.45].forEach((mx) => g.add(parca(new THREE.CylinderGeometry(0.04, 0.04, 3.4, 8), tahta, [mx, 1.6, 0.55], [-0.3, 0, 0])));
  for (let i = 0; i < 8; i++) g.add(parca(new THREE.CylinderGeometry(0.025, 0.025, 0.44, 6), tahta, [3.25, 0.25 + i * 0.38, 0.62 - i * 0.115], [0, 0, Math.PI / 2]));
  for (let i = 0; i < 14; i++) g.add(parca(new THREE.CylinderGeometry(0.07, 0.07, 0.9, 8), tahta, [-2.6 + (i % 5) * 0.16, 0.08 + Math.floor(i / 5) * 0.14, 0.45], [0, 0, Math.PI / 2]));
  return g;
};
export const avlu = (sahne) => {
  sahne.add(parca(new THREE.PlaneGeometry(600, 600), mat('#a28e72', { map: lekeli('#a28e72', ['#8c785e', '#b9a586', '#7a6852'], { seed: 'av', n: 1600, tekrar: [90, 90] }) }), [0, 0, 0], [-Math.PI / 2, 0, 0]));
};

// ------------------------------------------------------------------ VADİ (GELÎ): kenar z=0'da, ön taraf (z>0) düzlük, aşağısı uçurum
export const geli = (sahne) => {
  const km = kayaM('gk');
  const kayaDoku = lekeli('#8f8578', ['#6e665c', '#a69c8e', '#5a5248', '#b4aa98'], { seed: 'kd', n: 1600, boy: [1, 6], tekrar: [6, 4] });
  // duvar: düzlem + gürültüyle girinti; derinlere indikçe kararır (köşe rengi)
  const duvar = (w, h, sx, sy, oy, ofs, ustDuz = false) => {
    const g = new THREE.PlaneGeometry(w, h, sx, sy);
    const p = g.attributes.position, renk = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i) + oy;
      const k = ustDuz ? Math.min(1, Math.max(0, (h / 2 - p.getY(i)) / 5)) : 1;
      p.setZ(i, k * (gurultu(x * 0.35 + ofs, y * 0.35) * 1.8 + gurultu(x * 1.3, y * 1.1 + ofs) * 0.35) - (ustDuz ? 1.2 * k : 0));
      const d = Math.max(0.02, Math.min(1, Math.exp(y / 5.5)));
      renk.push(0.62 * d + 0.05, 0.58 * d + 0.04, 0.52 * d + 0.04);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(renk, 3));
    g.computeVertexNormals();
    return parca(g, mat('#ffffff', { map: kayaDoku, vertexColors: true, flatShading: true, roughness: 1 }), [0, 0, 0], [0, 0, 0], null, false);
  };
  const uzak = duvar(60, 30, 120, 60, -15, 3, true); uzak.position.set(0, -15, -15); sahne.add(uzak);
  for (let i = 1; i <= 5; i++) sahne.add(parca(new THREE.PlaneGeometry(40, 18), new THREE.MeshBasicMaterial({ color: '#050406', transparent: true, opacity: 0.2, depthWrite: false }), [0, -i * 3.2, -7.5], [-Math.PI / 2, 0, 0], null, false));
  const yakin = duvar(60, 30, 120, 60, -15, 5, true); yakin.position.set(0, -15, 0.2); yakin.rotation.y = Math.PI; sahne.add(yakin);
  const sol = duvar(16, 30, 32, 60, -15, 7, true); sol.position.set(-9, -15, -7.5); sol.rotation.y = Math.PI / 2; sahne.add(sol);
  const sag = duvar(16, 30, 32, 60, -15, 11, true); sag.position.set(9, -15, -7.5); sag.rotation.y = -Math.PI / 2; sahne.add(sag);
  sahne.add(parca(new THREE.PlaneGeometry(40, 30), new THREE.MeshBasicMaterial({ color: '#08070a' }), [0, -25, -5], [-Math.PI / 2, 0, 0], null, false));
  const zemin = mat('#a68e6e', { map: lekeli('#a68e6e', ['#8f7a5c', '#bba586', '#7a6650'], { seed: 'gz', n: 1500, tekrar: [40, 12] }) });
  sahne.add(parca(new THREE.PlaneGeometry(200, 60), zemin, [0, 0, 30], [-Math.PI / 2, 0, 0]));
  sahne.add(parca(new THREE.PlaneGeometry(200, 80), zemin, [0, 0, -55], [-Math.PI / 2, 0, 0], null, false));
  for (let i = 0; i < 34; i++) {
    const r = 0.12 + random(`gk${i}`) * 0.3;
    const o = kaya(r, `gk${i}`, km); o.position.set(-9 + i * 0.55 + (random(`gx${i}`) - 0.5) * 0.4, -r * 0.3, -0.05 + (random(`gz${i}`) - 0.5) * 0.35); sahne.add(o);
  }
  for (let i = 0; i < 12; i++) {
    const r = 0.25 + random(`gs${i}`) * 0.4;
    const o = kaya(r, `gs${i}`, km); o.position.set(-6 + random(`gsx${i}`) * 12, -2 - random(`gsy${i}`) * 6, -1.5 - random(`gsz${i}`) * 12); sahne.add(o);
  }
  const diken = mat('#4a4a2e', { roughness: 1 });
  [[-3.2, 0.6], [2.6, 0.4], [-6.5, 1.2], [5.2, 0.9], [1.4, 0.15]].forEach(([dx, dz], j) => {
    for (let i = 0; i < 22; i++) {
      const a = random(`dk${j}${i}`) * Math.PI * 2, h = 0.3 + random(`dh${j}${i}`) * 0.4;
      sahne.add(parca(new THREE.ConeGeometry(0.012, h, 4), diken, [dx + Math.cos(a) * 0.12, h / 2 - 0.05, dz + Math.sin(a) * 0.12], [Math.sin(a) * 0.6, 0, Math.cos(a) * 0.6]));
    }
  });
};

// ------------------------------------------------------------------ GECE ODASI: zemin 6×5, sol duvarda pencere (ay ışığı), arka duvarda kapı (z=-2.5, x 0)
export const oda = (sahne) => {
  const siva = mat('#b9a58c', { map: lekeli('#b9a58c', ['#a8937a', '#c9b69c', '#9a8670'], { seed: 'sv', n: 1500, tekrar: [3, 2] }), roughness: 1 });
  const kilim = tuval(256, 256, (g, w, h) => {
    g.fillStyle = '#7c2420'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#d9b46a';
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.beginPath(); g.moveTo(x * 64 + 32, y * 64 + 8); g.lineTo(x * 64 + 56, y * 64 + 32); g.lineTo(x * 64 + 32, y * 64 + 56); g.lineTo(x * 64 + 8, y * 64 + 32); g.fill(); }
    g.fillStyle = '#2f3b5a'; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) g.fillRect(x * 64 + 27, y * 64 + 27, 10, 10);
  }, [2, 2]);
  sahne.add(parca(new THREE.PlaneGeometry(6, 5), mat('#5a4636'), [0, 0, 0], [-Math.PI / 2, 0, 0]));
  sahne.add(parca(new THREE.PlaneGeometry(4.2, 3.2), mat('#7c2420', { map: kilim }), [0.2, 0.006, 0.4], [-Math.PI / 2, 0, 0]));
  const Y = 2.7;
  sahne.add(parca(new THREE.BoxGeometry(2.6, Y, 0.3), siva, [-1.7, Y / 2, -2.65]));
  sahne.add(parca(new THREE.BoxGeometry(2.4, Y, 0.3), siva, [1.8, Y / 2, -2.65]));
  sahne.add(parca(new THREE.BoxGeometry(1.0, Y - 1.95, 0.3), siva, [0.1, 1.95 + (Y - 1.95) / 2, -2.65]));
  sahne.add(parca(new THREE.BoxGeometry(0.3, Y, 5.6), siva, [3.15, Y / 2, 0]));
  sahne.add(parca(new THREE.BoxGeometry(0.3, 0.9, 5.6), siva, [-3.15, 0.45, 0]));
  sahne.add(parca(new THREE.BoxGeometry(0.3, 0.7, 5.6), siva, [-3.15, Y - 0.35, 0]));
  sahne.add(parca(new THREE.BoxGeometry(0.3, 1.1, 2.0), siva, [-3.15, 1.45, -1.8]));
  sahne.add(parca(new THREE.BoxGeometry(0.3, 1.1, 2.4), siva, [-3.15, 1.45, 1.6]));
  sahne.add(parca(new THREE.BoxGeometry(6.6, 0.2, 5.6), mat('#3a2a1e'), [0, Y + 0.1, 0]));
  for (let i = 0; i < 7; i++) sahne.add(parca(new THREE.CylinderGeometry(0.08, 0.08, 6.4, 8), mat('#4a3222'), [0, Y - 0.06, -2.4 + i * 0.8], [0, 0, Math.PI / 2]));
  // koridor (kapının ardı) ve oradaki lamba
  sahne.add(parca(new THREE.BoxGeometry(3, Y, 0.2), siva, [0, Y / 2, -4.6]));
  sahne.add(parca(new THREE.PlaneGeometry(3, 2), mat('#4a3a2c'), [0, 0.002, -3.6], [-Math.PI / 2, 0, 0]));
  // döşekler ve yorganlar
  const yorgan = (renk, nokta, seed) => mat(renk, { map: tuval(128, 128, (g, w, h) => { g.fillStyle = renk; g.fillRect(0, 0, w, h); g.strokeStyle = nokta; g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(64, 64, 10 + i * 12, 0, Math.PI * 2); g.stroke(); } }, [1, 2]) });
  sahne.add(parca(new THREE.BoxGeometry(1.1, 0.14, 2.1), mat('#d8cdb8'), [1.2, 0.07, 0.6]));
  sahne.add(parca(new THREE.BoxGeometry(1.1, 0.14, 2.1), mat('#d8cdb8'), [-0.4, 0.07, 0.8]));
  sahne.add(parca(new THREE.BoxGeometry(1.15, 0.22, 1.5), yorgan('#7a3a5e', '#e6b85a', 'y1'), [1.2, 0.22, 0.95], [0.02, 0, 0]));
  sahne.add(parca(new THREE.BoxGeometry(1.15, 0.26, 1.6), yorgan('#2f5a6a', '#e6d6a6', 'y2'), [-0.4, 0.24, 1.05], [0.02, 0, 0]));
  sahne.add(parca(new THREE.BoxGeometry(0.6, 0.14, 0.32), mat('#efe6d4'), [-0.4, 0.21, 0.05]));
  // duvar oyuğunda gaz lambası (sönük)
  sahne.add(parca(new THREE.BoxGeometry(0.5, 0.55, 0.1), mat('#2a1e16'), [2.2, 1.6, -2.48]));
  sahne.add(parca(new THREE.CylinderGeometry(0.06, 0.08, 0.2, 12), mat('#9c7f4c'), [2.2, 1.45, -2.42]));
};

// ------------------------------------------------------------------ VADİNİN DİBİ (Dengê Dayikê 3): z boyunca uzanan dar kanyon tabanı.
// Taban y=0 (x -2.4…2.6), duvarlar 26 m yükselir; yukarıda dar bir gök şeridi (akşam). Işık sahneden gelir (fener + tepeden soluk gök).
export const geliDibi = (sahne, { gokRenk = '#a8786a' } = {}) => {
  const km = kayaM('db', '#7d7468');
  const kayaDoku = lekeli('#8f8578', ['#6e665c', '#a69c8e', '#5a5248', '#b4aa98'], { seed: 'dd', n: 1600, boy: [1, 6], tekrar: [5, 6] });
  const Y = 26;
  const duvar = (uz, ofs) => {
    const g = new THREE.PlaneGeometry(uz, Y, Math.round(uz * 2.2), 70);
    const p = g.attributes.position, renk = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i) + Y / 2;
      p.setZ(i, gurultu(x * 0.45 + ofs, y * 0.4) * 1.1 + gurultu(x * 1.6, y * 1.4 + ofs) * 0.28 + Math.max(0, 1.2 - y) * 0.35);
      const d = 0.2 + 0.75 * Math.pow(Math.min(1, y / Y), 0.8);
      renk.push(0.62 * d + 0.04, 0.58 * d + 0.035, 0.53 * d + 0.03);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(renk, 3));
    g.computeVertexNormals();
    return parca(g, mat('#ffffff', { map: kayaDoku, vertexColors: true, flatShading: true, roughness: 1 }), [0, 0, 0], [0, 0, 0], null, false);
  };
  const sol = duvar(40, 2); sol.position.set(-2.4, Y / 2, -8); sol.rotation.y = Math.PI / 2; sol.receiveShadow = true; sahne.add(sol);
  const sag = duvar(40, 9); sag.position.set(2.6, Y / 2, -8); sag.rotation.y = -Math.PI / 2; sag.receiveShadow = true; sahne.add(sag);
  const arka = duvar(6, 4); arka.position.set(0.1, Y / 2, -27); sahne.add(arka);
  const on = duvar(6, 6); on.position.set(0.1, Y / 2, 11); on.rotation.y = Math.PI; sahne.add(on);
  sahne.add(parca(new THREE.PlaneGeometry(6, 40), mat('#7a6a56', { map: lekeli('#7a6a56', ['#5e5242', '#8f7e66', '#4a4034'], { seed: 'dz', n: 1400, tekrar: [4, 24] }) }), [0.1, 0, -8], [-Math.PI / 2, 0, 0]));
  sahne.add(parca(new THREE.PlaneGeometry(6, 40), new THREE.MeshBasicMaterial({ color: gokRenk, fog: false }), [0.1, Y + 0.5, -8], [Math.PI / 2, 0, 0], null, false));
  // taşlar: tabanda irili ufaklı, kenarlarda büyük kayalar
  for (let i = 0; i < 70; i++) {
    const r = 0.06 + random(`dt${i}`) ** 2 * 0.3;
    const o = kaya(r, `dt${i}`, km); o.position.set(-2.1 + random(`dx${i}`) * 4.4, r * 0.25, -16 + random(`dzz${i}`) * 22); sahne.add(o);
  }
  [[-1.9, -4.6, 0.7], [2.1, -3.5, 0.9], [-1.8, -7, 1.0], [1.9, 1.6, 0.6], [-1.7, 3.2, 0.8], [2.0, -9.5, 1.1]].forEach(([x, z, r], i) => {
    const o = kaya(r, `db${i}`, km); o.position.set(x, r * 0.35, z); sahne.add(o);
  });
};
