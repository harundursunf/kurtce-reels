import React, { useEffect, useRef, useState } from 'react';
// Dengê Dayikê · Beşa 1 · "Bang" · 3B video. Dört dünya: TARLA (kanca, harman, başlık, yol, ses, dilan) · EV (sabah ve akşam) ·
// GELÎ (vadi) · ODA (gece ve kapanış). Her karede sahneye göre dünya seçilir, karakterler ve kamera zamana göre yerleşir, çizilir.
// Zaman, altyazı, ses: motor.jsx (Derzî ile ortak). Ağız: konusma(kim, t); göz kırpma; yürüme yuru().
import { AbsoluteFill, Easing, continueRender, delayRender, interpolate, useCurrentFrame } from 'remotion';
import sesVeri from '../veri/dengedayike-01-ses.json';
import { SENARYO, ISIM } from '../senaryo/dengedayike-01.js';
import { FPS } from '../zaman.js';
import { F } from '../stiller/ortak.jsx';
import { motor, KIS, lerp } from '../derzi/motor.jsx';
import { UstBaslik, MONT } from '../derzi/YaziKatmani.jsx';
import { THREE, W, H, isiklar, gokDoku, mat, parca } from '../uc/temel.jsx';
import { Baran, Naze, Dilan, Silo, poz, yuru } from '../uc/kisiler3.jsx';
import { tarla, ufuk, ev, avlu, geli, oda } from '../uc/mekanlar3.jsx';
import { Kanca } from '../stiller2/ortak2.jsx';

const M = motor(SENARYO, sesVeri, { ISIM, DIS: ['kanca', 'harman', 'baslik', 'yol', 'ses', 'dilan', 'geli', 'kapanis', 'ev', 'aksam'] });
const { V, konusma, sahneAn, AltyaziSinema, Sesler, KELIME } = M;
export const DD1_SURE = M.SURE;
export const DD1_MUZIK = M.MUZIK;
const kelimeAni = (id, kelime) => (KELIME[id].find((k) => k.p.toLocaleLowerCase('tr').startsWith(kelime)) || KELIME[id][0]).z;
const an = (x) => (typeof x === 'string' ? V[x].bas : x);
const yum = Easing.inOut(Easing.cubic);
const ara = (t, a, b) => interpolate(t, [a, b], [0, 1], KIS);
const kirp = (t, o = 0) => ((t * 30 + o) % 113) < 4;

// Kamera anahtarları: [an, { p: [x,y,z], b: [x,y,z], fov }, geçiş sn]; önceki anahtardan yumuşak geçiş.
const kam3 = (kamera, t, A) => {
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
const yonu = ([x1, z1], [x2, z2]) => Math.atan2(x2 - x1, z2 - z1);
const yeniKamera = () => new THREE.PerspectiveCamera(38, W / H, 0.05, 1400);

// ===================================================================================== TARLA dünyası
const tarlaKur = () => {
  const sahne = new THREE.Scene();
  sahne.background = gokDoku([[0, '#4b82bc'], [0.5, '#9fc0dc'], [0.62, '#efe2c4'], [1, '#efe2c4']]);
  sahne.fog = new THREE.Fog('#e9dcc0', 60, 900);
  const gunes = isiklar(sahne, { golgeAlan: 12 });
  const t = tarla(sahne, { alan: [-16, 20, -70, 9] }); ufuk(sahne);
  const baran = Baran(); sahne.add(baran.kok);
  const dilan = Dilan(); sahne.add(dilan.kok);
  const uzak = Naze(); sahne.add(uzak.kok);
  const bohca = parca(new THREE.SphereGeometry(0.1, 16, 12), mat('#e6ebf0'), [0, 0.08, 0], [0, 0, 0], [1, 0.7, 0.9]); sahne.add(bohca);
  const kamera = yeniKamera();
  const DUS = V.a13.bas + 0.4; // bohça düşer
  const yolZ = (s) => 7 - s;   // patikada ilerleme
  const guncelle = (tt, sid) => {
    t.guncelle(tt);
    gunes.intensity = sid === 'harman' && tt > V.a3.sesBas ? lerp(3, 1.6, ara(tt, V.a3.sesBas, V.a3.sesBas + 0.8)) : sid === 'baslik' ? 1.2 : 3;
    // Baran: kanca'da patikada durur; yol'da yürür; ses'te durur, döner, başakların içine dalar
    let bx = 0, bz = 0, bry = Math.PI, yur = 0, faz = 0;
    if (sid === 'kanca') { bz = 0; bry = Math.PI - 0.15; }
    else if (sid === 'yol') { const s = (tt - V.a8.bas) * 0.85; bz = yolZ(s); yur = 1; faz = (tt - V.a8.bas) * 2 * Math.PI * 1.55; }
    else if (sid === 'ses' || sid === 'dilan') {
      const z0 = yolZ((V.z10.bas - V.a8.bas) * 0.85);
      const git = ara(tt, V.a13.bas + 0.3, V.a14.bit);
      bx = lerp(0, 9, git); bz = z0 - lerp(0, 14, git);
      const don = ara(tt, V.z10.sesBas + 0.5, V.z10.sesBas + 1.4);
      bry = git > 0 ? yonu([bx, bz], [12, z0 - 22]) : lerp(Math.PI, Math.PI - 1.15, don);
      yur = git > 0 && git < 1 ? 1 : 0; faz = (tt - V.a13.bas) * 2 * Math.PI * 1.5;
    }
    baran.kok.visible = sid !== 'harman' && sid !== 'baslik' && sid !== 'dilan';
    baran.kok.position.set(bx, 0, bz); baran.kok.rotation.y = bry;
    poz(baran, { agiz: konusma('baran', tt), kirp: kirp(tt, 7), basY: sid === 'kanca' ? -0.3 * ara(tt, V.k0.sesBas, V.k0.sesBas + 1) : 0, basX: sid === 'ses' && tt < V.a13.bas ? -0.05 : 0 });
    if (yur) yuru(baran, faz, 1); else { baran.kok.position.y = 0; }
    if (baran.e.bohca) baran.e.bohca.visible = !(sid === 'ses' && tt > DUS);
    // bohça patikada
    const z0 = yolZ((V.z10.bas - V.a8.bas) * 0.85);
    bohca.visible = (sid === 'ses' && tt > DUS) || sid === 'dilan';
    bohca.position.set(0.5, 0.08, z0 - 1.2);
    // uzaktaki kırmızı yazmalı kadın: kancada uzakta; ses'te çok uzakta geri çekilir
    uzak.kok.visible = sid === 'kanca' || sid === 'ses';
    if (sid === 'kanca') { uzak.kok.position.set(2.0, 0, -16); uzak.kok.rotation.y = yonu([2, -16], [0, 0]); }
    else { const g = ara(tt, V.z10.bas, V.a14.bit); uzak.kok.position.set(lerp(13, 19, g), -0.25, z0 - lerp(26, 40, g)); uzak.kok.rotation.y = yonu([13, z0 - 26], [0, z0]); }
    poz(uzak, { kolSagX: sid === 'ses' ? -0.7 : 0, kolSagZ: 0.25 });
    // Dilan: dilan sahnesinde patikada, bohça elinde, bağırır
    dilan.kok.visible = sid === 'dilan';
    dilan.kok.position.set(0.3, 0, z0 - 0.4); dilan.kok.rotation.y = 0.5;
    poz(dilan, { agiz: konusma('dilan', tt), kolSagX: -0.6, kolSolX: -0.3, basY: Math.sin(tt * 2.5) * 0.35, kirp: kirp(tt, 31) });
    // kamera
    if (sid === 'kanca') kam3(kamera, tt, [[0, { p: [0.25, 1.65, 7.6], b: [0.3, 1.25, -20] }], [0.1, { p: [0.2, 1.6, 6.6], b: [0.6, 1.2, -20] }, 4.2]]);
    else if (sid === 'harman' || sid === 'baslik') kam3(kamera, tt, [['n1', { p: [-7, 5.5, 14], b: [1, 0.5, -30], fov: 42 }], [V.n1.bas + 0.1, { p: [-3.5, 4.5, 10], b: [2, 0.6, -30], fov: 42 }, 15.5], ['a3', { p: [-2, 2.2, 6], b: [3, 0.4, -6], fov: 38 }, 3]]);
    else if (sid === 'yol') {
      const f = baran.kok.position;
      if (tt < V.a9.bas) kam3(kamera, tt, [[0, { p: [f.x + 0.9, 1.25, f.z + 3.2], b: [f.x, 0.95, f.z - 4] }]]);
      else kam3(kamera, tt, [['a9', { p: [f.x + 0.9, 1.25, f.z + 3.2], b: [f.x, 0.95, f.z - 4] }], [V.a9.bas + 0.05, { p: [f.x + 4, 9, f.z + 9], b: [f.x, 0, f.z - 6], fov: 40 }, 3.6]]);
    } else if (sid === 'ses') {
      const f = baran.kok.position;
      kam3(kamera, tt, [
        ['z10', { p: [1.6, 1.15, z0 + 2.3], b: [0, 1.1, z0 - 0.5], fov: 36 }],
        ['b11', { p: [2.0, 1.12, z0 - 1.4], b: [0, 1.12, z0 - 0.1], fov: 30 }, 0.5],
        ['z12', { p: [-0.6, 1.4, z0 + 1.6], b: [8, 1.0, z0 - 20], fov: 36 }, 0.6],
        ['a13', { p: [f.x - 1.2, 1.5, f.z + 3.2], b: [f.x + 2, 0.9, f.z - 6], fov: 40 }, 0.8],
        ['a14', { p: [-3, 7, z0 + 6], b: [12, 0, z0 - 30], fov: 40 }, 1.0],
      ]);
      if (tt >= V.a13.bas && tt < V.a14.bas) { kamera.position.set(f.x - 1.2, 1.5, f.z + 3.2); kamera.lookAt(f.x + 2, 0.9, f.z - 6); }
    } else if (sid === 'dilan') kam3(kamera, tt, [[0, { p: [1.6, 1.4, z0 + 2.6], b: [0.3, 1.35, z0 - 0.4], fov: 34 }], ['d15', { p: [1.2, 1.4, z0 + 2.0], b: [0.3, 1.38, z0 - 0.4], fov: 32 }, 2.5]]);
  };
  return { sahne, kamera, guncelle };
};

// ===================================================================================== EV dünyası (sabah / akşam)
const evKur = () => {
  const sahne = new THREE.Scene();
  const gokSabah = gokDoku([[0, '#5f95c9'], [0.55, '#b9d2e4'], [1, '#f1e4c8']]);
  const gokAksam = gokDoku([[0, '#2a3a66'], [0.45, '#b2766a'], [0.62, '#f0b77a'], [1, '#f0b77a']]);
  const sabah = new THREE.Group(), aksam = new THREE.Group(); sahne.add(sabah, aksam);
  const gs = isiklar(sabah, { gunes: [7, 8, 9], gunesGuc: 2.8, golgeAlan: 9, hedef: [1, 0, 1] });
  const ga = isiklar(aksam, { gok: '#8a96c8', yer: '#6a4a30', gokGuc: 0.75, gunesRenk: '#ffb36a', gunesGuc: 2.6, gunes: [-10, 3.2, 7], golgeAlan: 10, hedef: [1, 0, 1] });
  avlu(sahne); ev(sahne); ufuk(sahne, { koy: null });
  const naze = Naze(); naze.kok.position.set(1.3, 0.12, -0.15); sahne.add(naze.kok);
  const baran = Baran(); sahne.add(baran.kok);
  const dilan = Dilan(); sahne.add(dilan.kok);
  const silo = Silo(); sahne.add(silo.kok);
  const yas = [-1, 1].map(() => parca(new THREE.SphereGeometry(0.008, 8, 6), new THREE.MeshStandardMaterial({ color: '#cfe6ff', roughness: 0.05, metalness: 0.2 }), [0, 0, 0], [0, 0, 0], null, false));
  yas.forEach((y, i) => { y.position.set((i ? 1 : -1) * 0.05, -0.02, 0.11); baran.e.bas.add(y); });
  const kamera = yeniKamera();
  const guncelle = (tt, sid) => {
    const ak = sid === 'aksam';
    sabah.visible = !ak; aksam.visible = ak;
    sahne.background = ak ? gokAksam : gokSabah;
    sahne.fog = new THREE.Fog(ak ? '#d9a27a' : '#efe2c8', 40, 400);
    poz(naze, { agiz: konusma('naze', tt), kirp: kirp(tt, 3), kolSagX: !ak && tt > V.z7.sesBas ? -0.5 : 0, kolSagZ: 0.25, basY: ak ? 0.25 : 0.2 });
    naze.kok.rotation.y = ak ? 0.3 : 0;
    // Baran
    if (!ak) {
      const git = ara(tt, V.z7.sesBit - 0.2, V.z7.bit + 0.4);
      const bx = lerp(2.5, 5.5, git), bz = lerp(3.4, 6.5, git);
      baran.kok.position.set(bx, 0, bz);
      baran.kok.rotation.y = git > 0 ? yonu([2.5, 3.4], [6, 8]) : yonu([2.5, 3.4], [1.3, -0.15]);
      poz(baran, { basX: -0.18, kirp: kirp(tt, 9) });
      if (git > 0 && git < 1) yuru(baran, (tt - V.z7.sesBit) * 2 * Math.PI * 1.6); else baran.kok.position.y = 0;
      yas.forEach((y) => { y.visible = false; });
    } else {
      baran.kok.position.set(2.0, 0, 3.5); baran.kok.rotation.y = tt < V.z20.bas ? yonu([2.0, 3.5], [3.4, 5.6]) : tt < V.s21.bas ? yonu([2.0, 3.5], [1.3, -0.15]) : yonu([2.0, 3.5], [3.0, 2.4]);
      poz(baran, { agiz: konusma('baran', tt), basX: tt < V.s21.bas ? 0.15 : -0.2, kirp: kirp(tt, 9), kolSagX: tt < V.z20.bas ? -0.4 : 0 });
      yas.forEach((y) => { y.visible = tt < V.s21.bas; y.position.y = -0.02 - ((tt * 0.05) % 0.04); });
      baran.kok.position.y = 0;
    }
    if (baran.e.bohca) baran.e.bohca.visible = !ak;
    dilan.kok.visible = ak; silo.kok.visible = ak && tt > V.s21.bas - 0.2;
    dilan.kok.position.set(1.3, 0, 3.2); dilan.kok.rotation.y = tt < V.s21.bas ? yonu([1.3, 3.2], [2.0, 3.5]) : yonu([1.3, 3.2], [3.0, 2.4]);
    poz(dilan, { kirp: kirp(tt, 21), kolSolX: -0.5, kolSolZ: 0.3, basX: 0.05 });
    const sg = ara(tt, V.s21.bas - 0.2, V.s21.sesBas + 1.2);
    silo.kok.position.set(lerp(6.5, 3.0, sg), 0, lerp(4.2, 2.4, sg)); silo.kok.rotation.y = sg < 1 ? yonu([6.5, 4.2], [3, 2.4]) : yonu([3.0, 2.4], [1.6, 4.4]);
    poz(silo, { agiz: konusma('silo', tt), kirp: kirp(tt, 51), kolSolX: tt > V.s22.bas ? -0.9 : -0.3, kolSolZ: -0.25, kolSagX: -0.15, basX: 0.06 });
    if (sg > 0 && sg < 1) yuru(silo, (tt - V.s21.bas) * 2 * Math.PI * 1.2, 0.8); else silo.kok.position.y = 0;
    if (!ak) kam3(kamera, tt, [
      ['a5', { p: [9, 3.6, 16], b: [0.5, 1.2, -1], fov: 40 }],
      [V.a5.bas + 0.1, { p: [7, 2.4, 12], b: [1, 1.2, -0.5], fov: 40 }, 5.5],
      ['a6', { p: [5.0, 1.35, 9.6], b: [1.3, 1.25, -0.3], fov: 40 }, 1.2],
      ['z7', { p: [2.6, 1.45, 3.2], b: [1.3, 1.5, -0.15], fov: 30 }, 0.8],
      [V.z7.sesBit - 0.2, { p: [4.2, 1.4, 8.5], b: [3.5, 1.0, 3.5], fov: 40 }, 1.2],
    ]);
    else kam3(kamera, tt, [
      ['b19', { p: [2.9, 1.12, 4.7], b: [2.0, 1.12, 3.5], fov: 30 }],
      ['z20', { p: [2.4, 1.5, 3.0], b: [1.3, 1.5, -0.15], fov: 30 }, 0.5],
      ['s21', { p: [-0.4, 1.5, 9.2], b: [2.0, 1.15, 1.5], fov: 50 }, 0.6],
      ['s22', { p: [2.1, 1.6, 4.0], b: [3.0, 1.55, 2.4], fov: 30 }, 0.6],
      [V.s22.sesBas + 3.0, { p: [-0.6, 1.55, 9.0], b: [1.9, 1.2, 1.3], fov: 52 }, 2.2],
    ]);
  };
  return { sahne, kamera, guncelle };
};

// ===================================================================================== GELÎ dünyası
const geliKur = () => {
  const sahne = new THREE.Scene();
  sahne.background = gokDoku([[0, '#4b82bc'], [0.55, '#a5c4de'], [1, '#efe2c4']]);
  sahne.fog = new THREE.Fog('#e6dcc4', 30, 300);
  isiklar(sahne, { gunes: [-6, 10, 3], gunesGuc: 2.6, yer: '#6a5e50', golgeAlan: 14, hedef: [0, -4, -5] });
  geli(sahne);
  const t = tarla(sahne, { alan: [-12, 12, 2.2, 26], yol: 0.9, zemin: false, yolUzun: 26, N: 16000 });
  ufuk(sahne, { koy: null });
  const baran = Baran({ bohca: false }); sahne.add(baran.kok);
  const dilan = Dilan(); sahne.add(dilan.kok);
  const kamera = yeniKamera();
  const guncelle = (tt) => {
    t.guncelle(tt);
    const cek = ara(tt, V.d18.sesBas + 0.6, V.d18.sesBit + 0.2);
    baran.kok.position.set(-0.2, 0, 0.5 + cek * 0.9); baran.kok.rotation.y = Math.PI - cek * 0.5;
    poz(baran, { basX: 0.5 * (1 - cek), kolSolZ: -0.3, kolSagZ: 0.3, kolSolX: -0.2, kolSagX: -0.2 - cek * 0.6, kirp: kirp(tt, 5) });
    const k = ara(tt, V.d18.bas - 0.6, V.d18.sesBas + 0.7);
    dilan.kok.visible = tt > V.d18.bas - 0.8;
    dilan.kok.position.set(lerp(1.4, 0.15, k), 0, lerp(6.5, 1.25 + cek * 0.9, k)); dilan.kok.rotation.y = Math.PI + 0.25;
    poz(dilan, { agiz: konusma('dilan', tt), kolSolX: -1.25, kolSagX: -1.05, kirp: kirp(tt, 17) });
    if (k > 0 && k < 1) yuru(dilan, (tt - V.d18.bas) * 2 * Math.PI * 2.4, 1.3); else dilan.kok.position.y = 0;
    kam3(kamera, tt, [
      ['a16', { p: [0.7, 3.4, 3.8], b: [-0.5, -5.2, -10], fov: 46 }],
      [V.a16.bas + 0.1, { p: [0.6, 3.0, 3.0], b: [-0.4, -5.5, -10], fov: 46 }, 3],
      ['z17', { p: [-0.25, 0.55, -1.5], b: [-0.2, 1.05, 0.5], fov: 40 }, 0.6],
      ['d18', { p: [2.6, 2.6, 5.5], b: [-0.2, 0.4, 0.2], fov: 46 }, 0.4],
    ]);
  };
  return { sahne, kamera, guncelle };
};

// ===================================================================================== ODA dünyası (gece, kapanış)
const odaKur = () => {
  const sahne = new THREE.Scene();
  sahne.background = new THREE.Color('#05060a');
  sahne.add(new THREE.HemisphereLight('#3a4a7a', '#140f0c', 0.55));
  oda(sahne);
  const ay = new THREE.DirectionalLight('#a8bcff', 3.4);
  ay.position.set(-9, 4.2, 0.2); ay.target.position.set(0.5, 0, 0.6); ay.castShadow = true;
  ay.shadow.mapSize.set(2048, 2048); Object.assign(ay.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 0.5, far: 30 }); ay.shadow.bias = -0.0005;
  sahne.add(ay, ay.target);
  // pencerenin dışı: ay ışığında tarla ve gök
  sahne.add(parca(new THREE.PlaneGeometry(60, 30), new THREE.MeshBasicMaterial({ map: gokDoku([[0, '#050a1c'], [0.55, '#14224a'], [0.62, '#24345e'], [1, '#24345e']]) }), [-20, 5, 0], [0, Math.PI / 2, 0], null, false));
  for (let i = 0; i < 60; i++) sahne.add(parca(new THREE.SphereGeometry(0.03, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffffff' }), [-19.8, 3 + (i * 0.37) % 10, -14 + (i * 2.31) % 28], [0, 0, 0], null, false));
  sahne.add(parca(new THREE.PlaneGeometry(60, 2.6), new THREE.MeshBasicMaterial({ color: '#2a2a1e' }), [-19.7, 0.2, 0], [0, Math.PI / 2, 0], null, false));
  for (let i = 0; i < 40; i++) sahne.add(parca(new THREE.ConeGeometry(0.06, 0.5, 4), new THREE.MeshBasicMaterial({ color: '#3a3828' }), [-19.6, 1.5 + (i % 3) * 0.05, -12 + i * 0.6], [0, 0, 0], null, false));
  sahne.add(parca(new THREE.SphereGeometry(0.7, 20, 14), new THREE.MeshBasicMaterial({ color: '#eef2fa' }), [-19.5, 5.5, -2.5], [0, 0, 0], null, false));
  sahne.add(parca(new THREE.SphereGeometry(1.6, 20, 14), new THREE.MeshBasicMaterial({ color: '#8ea4d8', transparent: true, opacity: 0.18 }), [-19.6, 5.5, -2.5], [0, 0, 0], null, false));
  const lamba = new THREE.PointLight('#ffb062', 6, 5, 1.6); lamba.position.set(0.5, 1.6, -4.0); sahne.add(lamba);
  const dolgu = new THREE.PointLight('#7f93d8', 1.2, 4, 1.5); dolgu.position.set(0.2, 1.8, 1.6); sahne.add(dolgu);
  const naze = Naze(); naze.kok.position.set(0.1, 0, -2.75); sahne.add(naze.kok);
  const gozler = [-1, 1].map((k) => parca(new THREE.SphereGeometry(0.008, 8, 6), new THREE.MeshBasicMaterial({ color: '#f4e9c0' }), [k * 0.04, 0.012, 0.115], [0, 0, 0], null, false));
  gozler.forEach((g) => naze.e.bas.add(g));
  const dilan = Dilan(); sahne.add(dilan.kok);
  const baran = Baran({ bohca: false }); baran.kok.position.set(-0.4, 0.2, 1.45); baran.kok.rotation.x = -Math.PI / 2; sahne.add(baran.kok);
  const kamera = yeniKamera();
  const guncelle = (tt, sid) => {
    poz(baran, { kirp: true });
    const kalk = ara(tt, V.a23.sesBas + 0.6, V.a23.sesBas + 1.8);
    dilan.kok.position.set(1.05, lerp(-0.95, -0.62, kalk), 0.85);
    dilan.kok.rotation.y = tt < V.z24.bas + 1.5 ? lerp(yonu([1.05, 0.85], [-3, 0.0]), yonu([1.05, 0.85], [-3, 0.0]), 0) : lerp(yonu([1.05, 0.85], [-3, 0]), yonu([1.05, 0.85], [0.1, -2.75]), ara(tt, V.a25.bas, V.a25.bas + 1.2));
    poz(dilan, { kirp: kalk < 0.2, kolSolX: -0.4, kolSagX: -0.4, basX: -0.05 });
    poz(naze, {});
    const goster = tt > V.a25.bas - 0.2 || sid === 'kapanis';
    naze.kok.visible = goster;
    gozler.forEach((g) => { g.visible = goster; });
    if (sid === 'kapanis') kam3(kamera, tt, [[0, { p: [0.6, 1.45, 0.6], b: [0.1, 1.45, -2.75], fov: 34 }], ['kapanis', { p: [0.4, 1.45, -0.2], b: [0.1, 1.5, -2.75], fov: 34 }, 6]]);
    else kam3(kamera, tt, [
      ['a23', { p: [-0.5, 0.95, 1.7], b: [1.05, 0.72, 0.85], fov: 36 }],
      ['z24', { p: [2.3, 1.2, 1.6], b: [-3.2, 1.3, -0.1], fov: 40 }, 1.0],
      ['a25', { p: [2.4, 1.35, 3.1], b: [0.0, 1.0, -2.6], fov: 44 }, 1.2],
      [V.a25.bas + 1.4, { p: [1.6, 1.4, 1.4], b: [0.1, 1.4, -2.75], fov: 38 }, 3],
    ]);
  };
  return { sahne, kamera, guncelle };
};

const DUNYA = { kanca: 'tarla', harman: 'tarla', baslik: 'tarla', yol: 'tarla', ses: 'tarla', dilan: 'tarla', ev: 'ev', aksam: 'ev', geli: 'geli', gece: 'oda', kapanis: 'oda' };
const KUR = { tarla: tarlaKur, ev: evKur, geli: geliKur, oda: odaKur };

const Uc = ({ t, sid }) => {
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
      const c = ctx.current;
      const ad = DUNYA[sid];
      if (!c.d[ad]) c.d[ad] = KUR[ad]();
      const d = c.d[ad];
      c.r.toneMappingExposure = ad === 'oda' ? 1.25 : 1.05;
      d.guncelle(t, sid);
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

const BaslikKart = ({ t }) => {
  const t0 = V.baslik.bas + 0.15;
  const p = interpolate(t, [t0, t0 + 0.45], [0, 1], KIS), alt = interpolate(t, [t0 + 0.5, t0 + 0.9], [0, 1], KIS);
  return (
    <AbsoluteFill style={{ background: 'rgba(5,4,7,0.55)' }}>
      <div style={{ position: 'absolute', top: 600, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, fontWeight: 700, fontSize: 32, letterSpacing: '0.3em', color: '#ffd36b', opacity: alt }}>HEBÛ TUNE BÛ</div>
      <div style={{ position: 'absolute', top: 650, left: 0, right: 0, textAlign: 'center', fontFamily: F.baloo, fontWeight: 800, fontSize: 150, lineHeight: 1.05, color: '#fff', opacity: p, transform: `scale(${1.3 - 0.3 * Easing.out(Easing.back(1.6))(p)})`, WebkitTextStroke: '5px #0b0b22', paintOrder: 'stroke fill', textShadow: '0 0 40px rgba(217,58,43,0.55)' }}>DENGÊ<br />DAYIKÊ</div>
      <div style={{ position: 'absolute', top: 990, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, fontWeight: 600, fontSize: 48, color: '#e9e2d0', opacity: alt }}>Beşa 1 · Bang</div>
    </AbsoluteFill>
  );
};

const KapanisKart = ({ t }) => {
  const r = t - V.kapanis.bas;
  const o = (a, b) => interpolate(r, [a, b], [0, 1], KIS);
  const db = V.kapanis.sesBas - V.kapanis.bas;
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.55), rgba(0,0,0,0.15) 40%, rgba(0,0,0,0.7))' }}>
      <div style={{ position: 'absolute', top: 230, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, opacity: o(0, 0.5) }}>
        <div style={{ display: 'inline-block', background: '#d93a2b', color: '#fff', fontWeight: 800, fontSize: 30, letterSpacing: '0.15em', padding: '6px 22px', borderRadius: 4 }}>BEŞA 2</div>
        <div style={{ fontWeight: 800, fontSize: 92, color: '#fff', marginTop: 20, textShadow: '0 4px 20px #000' }}>{SENARYO.kanca.soru}</div>
        <div style={{ fontWeight: 500, fontStyle: 'italic', fontSize: 38, color: 'rgba(255,255,255,0.8)' }}>{SENARYO.kanca.soruTr}</div>
      </div>
      <div style={{ position: 'absolute', top: 1168, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, fontWeight: 800, fontStyle: 'italic', fontSize: 56, color: '#fff', textShadow: '0 3px 14px #000', opacity: o(db - 0.1, db + 0.3) }}>Dê bidome…</div>
      <div style={{ position: 'absolute', top: 1246, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, opacity: o(db + 1.0, db + 1.5) }}>
        <div style={{ fontWeight: 800, fontSize: 44, color: '#fff' }}>@hebutunebuu</div>
        <div style={{ fontWeight: 500, fontSize: 28, color: 'rgba(255,255,255,0.75)', marginTop: 6 }}>Me bişopînin · <i>Takip edin</i></div>
      </div>
      <div style={{ position: 'absolute', top: 1356, left: 60, right: 60, textAlign: 'center', fontFamily: MONT, opacity: o(db + 1.8, db + 2.4) }}>
        <div style={{ display: 'inline-block', background: 'rgba(0,0,0,0.55)', borderRadius: 12, padding: '10px 24px' }}>
          <div style={{ fontWeight: 700, fontSize: 36, color: '#ffd36b' }}>Çîrokeke te heye? Ji me re binivîse.</div>
          <div style={{ fontWeight: 500, fontStyle: 'italic', fontSize: 26, color: 'rgba(255,255,255,0.8)', marginTop: 2 }}>Senin de bir hikâyen mi var? Bize yaz.</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// yalnizSes: 3B çizmeden yalnızca sesi verir (parçalı/bulut render'da ses ayrıca çıkarılır).
export const DengeDayike1 = ({ yalin = false, sessiz = false, yalnizSes = false }) => {
  if (yalnizSes) return <AbsoluteFill style={{ background: '#000' }}><Sesler /></AbsoluteFill>;
  return <DengeDayike1Goruntu yalin={yalin} sessiz={sessiz} />;
};
const DengeDayike1Goruntu = ({ yalin, sessiz }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const s = sahneAn(t);
  const op = Math.max(0, Math.min(1, (t - s.bas) / 0.3, (s.bit - t) / 0.3));
  const yazi = !yalin && !['baslik', 'kapanis', 'kanca'].includes(s.id);
  const vurusKarar = interpolate(t, [V.a25.bit - 1.0, V.a25.bit - 0.96], [0, 1], KIS) * (t < V.kapanis.bas ? 1 : 0);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <AbsoluteFill style={{ opacity: op }}><Uc t={t} sid={s.id} /></AbsoluteFill>
      <AbsoluteFill style={{ background: '#000', opacity: vurusKarar }} />
      {s.id === 'kanca' && !yalin && <div style={{ opacity: interpolate(t, [0.1, 0.4], [0, 1], KIS) }}><Kanca /></div>}
      {s.id === 'baslik' && <BaslikKart t={t} />}
      {s.id === 'kapanis' && <KapanisKart t={t} />}
      <UstBaslik stil={2} op={yazi ? 1 : 0} bolum={1} hikaye="Dengê Dayikê" />
      {!yalin && s.id !== 'kapanis' && <AltyaziSinema t={t} />}
      {!sessiz && <Sesler />}
    </AbsoluteFill>
  );
};
