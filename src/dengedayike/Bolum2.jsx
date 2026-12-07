import React from 'react';
// Dengê Dayikê · Beşa 2 · "Du Deng" · 3B video. Dünyalar: EV (gece kancası, sabah tandır ve köpek, akşam yazma), TARLA (ay ışığında
// tarla, şafakta Apê Silo), ODA (ninni, pencere), GELÎ (şafak: kuru ağaç, ip, dikende yazma, karanlık dip).
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import sesVeri from '../veri/dengedayike-02-ses.json';
import { SENARYO, ISIM } from '../senaryo/dengedayike-02.js';
import { FPS } from '../zaman.js';
import { motor, KIS, lerp } from '../derzi/motor.jsx';
import { UstBaslik } from '../derzi/YaziKatmani.jsx';
import { THREE, gokDoku, mat, parca } from '../uc/temel.jsx';
import { Baran, Naze, Dilan, Silo, poz, yuru } from '../uc/kisiler3.jsx';
import { tarla, ufuk, ev, avlu, geli, oda } from '../uc/mekanlar3.jsx';
import { Kopek, KuruAgac, ip, DalganYazma, Diken, Ekmek } from '../uc/esyalar3.jsx';
import { ara, kirp, yonu, yeniKamera, kam3Yap, isikDuzeni, GOK, UcDunya, KancaYazi, BaslikKart, KapanisKart } from './ortak3b.jsx';

const M = motor(SENARYO, sesVeri, { ISIM, DIS: ['kanca', 'harman', 'baslik', 'tandir', 'kopek', 'berbang', 'geli', 'ev', 'kapanis'] });
const { V, konusma, sahneAn, AltyaziSinema, Sesler } = M;
export const DD2_SURE = M.SURE;
const kam3 = kam3Yap(V);
const v3 = new THREE.Vector3();

// ===================================================================================== EV
const evKur = () => {
  const sahne = new THREE.Scene();
  const gok = { gece: gokDoku(GOK.gece), sabah: gokDoku(GOK.sabah), aksam: gokDoku(GOK.aksam) };
  const isik = {
    gece: isikDuzeni({ gok: '#2a3560', yer: '#0a0806', gokGuc: 0.45, renk: '#9fb4ff', guc: 1.8, yon: [-6, 8, 7], hedef: [1, 0, 1] }),
    sabah: isikDuzeni({ gok: '#c4dcf2', yer: '#9a7440', gokGuc: 1.1, renk: '#fff0cf', guc: 2.8, yon: [7, 8, 9], hedef: [-1, 0, 1], alan: 12 }),
    aksam: isikDuzeni({ gok: '#8a96c8', yer: '#6a4a30', gokGuc: 0.75, renk: '#ffb36a', guc: 2.6, yon: [-10, 3.2, 7], hedef: [1, 0, 1] }),
  };
  Object.values(isik).forEach((g) => sahne.add(g));
  const geceDolgu = new THREE.PointLight('#8fa6e8', 2.2, 6, 1.4); sahne.add(geceDolgu);
  const evDolgu = new THREE.PointLight('#ffd0a0', 1.4, 5, 1.5); evDolgu.position.set(1.4, 1.7, 1.3); sahne.add(evDolgu);
  avlu(sahne); ev(sahne); ufuk(sahne, { koy: null });
  const naze = Naze(); sahne.add(naze.kok);
  const dilan = Dilan(); sahne.add(dilan.kok);
  const kopek = Kopek(); sahne.add(kopek.kok);
  const ekmek = Ekmek(); naze.kok.add(ekmek.kok); ekmek.kok.position.set(0, 0.98, 0.42);
  const yazma = DalganYazma(); dilan.e.kolSag.add(yazma.mesh); yazma.mesh.position.set(0.02, -0.78, 0.05); yazma.mesh.rotation.set(0, 0, Math.PI / 2);
  const kamera = yeniKamera();
  const d = { sahne, kamera, pozlama: 1.05 };
  d.guncelle = (t, sid) => {
    const mod = sid === 'kanca' ? 'gece' : sid === 'tandir' || sid === 'kopek' ? 'sabah' : 'aksam';
    Object.entries(isik).forEach(([k, g]) => { g.visible = k === mod; });
    sahne.background = gok[mod];
    sahne.fog = new THREE.Fog(mod === 'gece' ? '#0c1428' : mod === 'sabah' ? '#efe2c8' : '#d9a27a', 30, 400);
    d.pozlama = mod === 'gece' ? 1.3 : 1.05;
    geceDolgu.visible = mod === 'gece'; geceDolgu.position.set(2.6, 1.6, 2.4);
    evDolgu.visible = mod === 'aksam';
    naze.kok.visible = sid !== 'kanca'; dilan.kok.visible = true; kopek.kok.visible = sid === 'kopek';
    ekmek.kok.visible = sid === 'tandir'; yazma.mesh.visible = sid === 'ev' || sid === 'kapanis';
    if (sid === 'kanca') {
      dilan.kok.position.set(1.3, 0, 2.3); dilan.kok.rotation.y = Math.PI;
      const don = ara(t, V.k0b.sesBas - 0.2, V.k0b.sesBas + 0.5);
      poz(dilan, { basY: -1.1 * don, kirp: kirp(t, 13), kolSolX: 0.05 - 0.4 * don });
      kam3(kamera, t, [[0, { p: [2.1, 1.5, 6.2], b: [1.3, 1.3, 0] }], [0.1, { p: [1.9, 1.45, 4.8], b: [1.3, 1.3, 0] }, 2.6], ['k0b', { p: [3.2, 1.45, 2.0], b: [1.3, 1.42, 2.35], fov: 32 }, 0.5]]);
    } else if (sid === 'tandir') {
      naze.kok.position.set(-4.75, 0, 0.25); naze.kok.rotation.y = yonu([-4.75, 0.25], [-4.6, 1.0]) + 0.35;
      poz(naze, { kolSagX: -0.95, kolSolX: -0.95, kolSagZ: 0.22, kolSolZ: -0.22, basX: 0.3, kirp: kirp(t, 3) });
      ekmek.kir(ara(t, V.a5.sesBas + 1.0, V.a5.sesBas + 1.9));
      dilan.kok.position.set(-2.7, 0, 3.4); dilan.kok.rotation.y = yonu([-2.7, 3.4], [-4.75, 0.25]);
      poz(dilan, { kirp: kirp(t, 13), basX: 0.05 });
      ekmek.kok.getWorldPosition(v3);
      const ry = naze.kok.rotation.y, fx = Math.sin(ry), fz = Math.cos(ry);
      kam3(kamera, t, [
        ['a4', { p: [-1.9, 1.55, 5.6], b: [-4.6, 1.15, 0.6], fov: 38 }],
        [V.a4.bas + 0.1, { p: [-2.2, 1.5, 4.9], b: [-4.7, 1.2, 0.5], fov: 34 }, 4],
        ['a5', { p: [v3.x + fx * 1.15 + fz * 0.3, v3.y + 0.42, v3.z + fz * 1.15 - fx * 0.3], b: [v3.x, v3.y + 0.18, v3.z], fov: 36 }, 0.6],
      ]);
    } else if (sid === 'kopek') {
      naze.kok.position.set(1.3, 0.12, -0.15); naze.kok.rotation.y = yonu([1.3, -0.15], [1.0, 2.6]);
      poz(naze, { basX: 0.15 });
      kopek.kok.position.set(1.15, 0, 1.7); kopek.kok.rotation.y = yonu([1.15, 1.7], [1.3, -0.15]);
      const h1 = V.a6.bas + 0.1, h2 = V.a6.sesBas + 1.6;
      const darbe = (t0) => (t >= t0 && t < t0 + 0.9 ? Math.abs(Math.sin((t - t0) / 0.42 * Math.PI)) : 0);
      kopek.havla(Math.max(darbe(h1), darbe(h2)));
      dilan.kok.position.set(3.4, 0, 3.5); dilan.kok.rotation.y = yonu([3.4, 3.5], [1.3, -0.15]); poz(dilan, { kirp: kirp(t, 13) });
      kam3(kamera, t, [['a6', { p: [2.5, 1.0, 4.0], b: [1.2, 1.0, 0.5], fov: 44 }], [V.a6.bas + 0.1, { p: [2.25, 0.95, 3.6], b: [1.2, 1.0, 0.5], fov: 42 }, 3.4]]);
    } else {
      naze.kok.position.set(1.3, 0.12, -0.15); naze.kok.rotation.y = 0.1;
      poz(naze, { agiz: konusma('naze', t), kirp: sid === 'kapanis' ? false : kirp(t, 3), basX: 0.05 });
      const g = ara(t, V.a23.bas, V.a23.sesBit);
      const dx = lerp(3.6, 1.9, g), dz = lerp(5.6, 2.5, g);
      dilan.kok.position.set(dx, 0, dz); dilan.kok.rotation.y = yonu([dx, dz], [1.3, -0.15]);
      poz(dilan, { agiz: konusma('dilan', t), kirp: kirp(t, 13), kolSagX: t > V.d24.bas ? -0.55 : -0.1, basX: 0.04 });
      if (g > 0 && g < 1) yuru(dilan, (t - V.a23.bas) * 2 * Math.PI * 1.3, 0.8); else dilan.kok.position.y = 0;
      yazma.dalga(t, 0.6);
      if (sid === 'kapanis') kam3(kamera, t, [[0, { p: [2.2, 1.55, 3.2], b: [1.3, 1.55, -0.15], fov: 30 }], ['kapanis', { p: [1.7, 1.56, 1.6], b: [1.3, 1.58, -0.15], fov: 30 }, 6]]);
      else kam3(kamera, t, [
        ['a23', { p: [5.2, 1.6, 9.0], b: [1.4, 1.2, 0.0], fov: 40 }],
        [V.a23.bas + 0.1, { p: [4.0, 1.55, 7.2], b: [1.4, 1.25, 0.2], fov: 38 }, 4],
        ['d24', { p: [1.55, 1.42, 1.35], b: [1.9, 1.35, 2.5], fov: 34 }, 0.6],
        ['z25', { p: [2.0, 1.55, 1.9], b: [1.3, 1.55, -0.15], fov: 30 }, 0.5],
      ]);
    }
  };
  return d;
};

// ===================================================================================== TARLA (gece / şafak)
const tarlaKur = () => {
  const sahne = new THREE.Scene();
  const gok = { gece: gokDoku(GOK.gece), safak: gokDoku(GOK.safak) };
  const isik = {
    gece: isikDuzeni({ gok: '#2a3560', yer: '#0a0806', gokGuc: 0.45, renk: '#9fb4ff', guc: 1.6, yon: [-8, 10, -6], alan: 14 }),
    safak: isikDuzeni({ gok: '#d8b4b0', yer: '#4a3a30', gokGuc: 0.8, renk: '#ffb070', guc: 2.4, yon: [9, 2.6, -8], alan: 14 }),
  };
  Object.values(isik).forEach((g) => sahne.add(g));
  const t0 = tarla(sahne, { alan: [-16, 20, -70, 9] }); ufuk(sahne);
  const uzak = Naze(); sahne.add(uzak.kok);
  const dilan = Dilan(); sahne.add(dilan.kok);
  const silo = Silo(); sahne.add(silo.kok);
  const halka = parca(new THREE.TorusGeometry(0.16, 0.028, 8, 24), mat('#b09a72', { roughness: 0.95 }), [-0.05, 1.22, -0.02], [0.2, 0.3, 1.25]);
  dilan.e.govde.add(halka);
  const kamera = yeniKamera();
  const d = { sahne, kamera, pozlama: 1.05 };
  d.guncelle = (t, sid) => {
    t0.guncelle(t);
    const mod = sid === 'berbang' ? 'safak' : 'gece';
    Object.entries(isik).forEach(([k, g]) => { g.visible = k === mod; });
    sahne.background = gok[mod]; sahne.fog = new THREE.Fog(mod === 'gece' ? '#0c1428' : '#e8b89a', 50, 700);
    d.pozlama = mod === 'gece' ? 1.35 : 1.1;
    uzak.kok.visible = sid !== 'berbang'; dilan.kok.visible = silo.kok.visible = sid === 'berbang';
    if (sid !== 'berbang') {
      uzak.kok.position.set(6, -0.2, -24); uzak.kok.rotation.y = yonu([6, -24], [0, 6]); poz(uzak, { kolSagX: -0.6, kolSagZ: 0.3 });
      kam3(kamera, t, [['n1', { p: [-2, 2.6, 8], b: [4, 0.8, -24], fov: 40 }], [V.n1.bas + 0.1, { p: [-0.5, 2.0, 4], b: [5, 0.9, -24], fov: 36 }, 9]]);
    } else {
      const yur = ara(t, V.a14.bas, V.a14.bit - 0.2);
      const dz = lerp(7, 0.4, yur);
      dilan.kok.position.set(0.1, 0, dz);
      dilan.kok.rotation.y = yur < 1 ? Math.PI : yonu([0.1, 0.4], [1.4, -0.9]);
      poz(dilan, { agiz: konusma('dilan', t), kirp: kirp(t, 13), kolSagX: -0.15 });
      if (yur > 0 && yur < 1) yuru(dilan, (t - V.a14.bas) * 2 * Math.PI * 1.5); else dilan.kok.position.y = 0;
      silo.kok.position.set(1.4, 0, -0.9); silo.kok.rotation.y = yonu([1.4, -0.9], [0.1, 0.4]);
      poz(silo, { agiz: konusma('silo', t), kirp: kirp(t, 51), kolSolX: t > V.s15.sesBas ? -0.7 : -0.2, kolSolZ: -0.25, kolSagX: -0.15, basX: t > V.s17.bas ? 0.15 : 0.05 });
      kam3(kamera, t, [
        ['a14', { p: [-1.4, 1.4, 11], b: [0.1, 1.0, 4], fov: 40 }],
        [V.a14.bas + 0.1, { p: [-1.6, 1.5, 5.0], b: [0.6, 1.1, -1.0], fov: 40 }, 5],
        ['s15', { p: [0.3, 1.6, 0.4], b: [1.4, 1.62, -0.9], fov: 30 }, 0.6],
        ['d16', { p: [1.1, 1.5, -0.4], b: [0.1, 1.42, 0.4], fov: 30 }, 0.5],
        ['s17', { p: [0.35, 1.62, 0.1], b: [1.4, 1.62, -0.9], fov: 30 }, 0.5],
      ]);
    }
  };
  return d;
};

// ===================================================================================== ODA (gece: ninni, pencere)
const odaKur = () => {
  const sahne = new THREE.Scene();
  sahne.background = new THREE.Color('#05060a');
  sahne.add(new THREE.HemisphereLight('#3a4a7a', '#140f0c', 0.55));
  oda(sahne);
  const ay = new THREE.DirectionalLight('#a8bcff', 3.4);
  ay.position.set(-9, 4.2, 0.2); ay.target.position.set(0.5, 0, 0.6); ay.castShadow = true;
  ay.shadow.mapSize.set(2048, 2048); Object.assign(ay.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 0.5, far: 30 }); ay.shadow.bias = -0.0005;
  sahne.add(ay, ay.target);
  sahne.add(parca(new THREE.PlaneGeometry(60, 30), new THREE.MeshBasicMaterial({ map: gokDoku([[0, '#050a1c'], [0.55, '#14224a'], [0.62, '#24345e'], [1, '#24345e']]) }), [-20, 5, 0], [0, Math.PI / 2, 0], null, false));
  for (let i = 0; i < 60; i++) sahne.add(parca(new THREE.SphereGeometry(0.03, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffffff' }), [-19.8, 3 + (i * 0.37) % 10, -14 + (i * 2.31) % 28], [0, 0, 0], null, false));
  sahne.add(parca(new THREE.PlaneGeometry(60, 2.6), new THREE.MeshBasicMaterial({ color: '#2a2a1e' }), [-19.7, 0.2, 0], [0, Math.PI / 2, 0], null, false));
  for (let i = 0; i < 40; i++) sahne.add(parca(new THREE.ConeGeometry(0.06, 0.5, 4), new THREE.MeshBasicMaterial({ color: '#3a3828' }), [-19.6, 1.5 + (i % 3) * 0.05, -12 + i * 0.6], [0, 0, 0], null, false));
  sahne.add(parca(new THREE.SphereGeometry(0.7, 20, 14), new THREE.MeshBasicMaterial({ color: '#eef2fa' }), [-19.5, 5.5, -2.5], [0, 0, 0], null, false));
  const lamba = new THREE.PointLight('#ffb062', 6, 5, 1.6); lamba.position.set(0.5, 1.6, -4.0); sahne.add(lamba);
  const dolgu = new THREE.PointLight('#7f93d8', 1.2, 4, 1.5); dolgu.position.set(0.2, 1.8, 1.6); sahne.add(dolgu);
  const naze = Naze(); naze.kok.position.set(0.1, 0, -2.75); sahne.add(naze.kok);
  [-1, 1].forEach((k) => naze.e.bas.add(parca(new THREE.SphereGeometry(0.008, 8, 6), new THREE.MeshBasicMaterial({ color: '#f4e9c0' }), [k * 0.04, 0.012, 0.115], [0, 0, 0], null, false)));
  const baran = Baran({ bohca: false }); baran.kok.position.set(-0.4, 0.2, 1.45); baran.kok.rotation.x = -Math.PI / 2; sahne.add(baran.kok);
  const dilan = Dilan(); sahne.add(dilan.kok);
  const kamera = yeniKamera();
  const d = { sahne, kamera, pozlama: 1.25 };
  d.guncelle = (t, sid) => {
    if (sid === 'gece') {
      naze.kok.visible = true;
      poz(baran, { agiz: konusma('baran', t), kirp: kirp(t, 7) });
      poz(naze, { agiz: konusma('naze', t) });
      dilan.kok.position.set(1.05, -0.62, 0.85); dilan.kok.rotation.set(0, yonu([1.05, 0.85], [0.1, -2.75]), 0);
      poz(dilan, { agiz: konusma('dilan', t), kirp: kirp(t, 13), kolSolX: -0.4, kolSagX: -0.4 });
      kam3(kamera, t, [
        ['a7', { p: [2.4, 1.35, 3.1], b: [0.0, 1.0, -2.6], fov: 44 }],
        ['b8', { p: [0.35, 0.62, 0.1], b: [-0.4, 0.26, 0.22], fov: 34 }, 0.5],
        ['z9', { p: [0.9, 1.3, 1.5], b: [0.1, 1.45, -2.75], fov: 34 }, 0.5],
        ['d10', { p: [0.4, 0.95, -0.25], b: [1.0, 0.78, 0.8], fov: 34 }, 0.5],
      ]);
    } else {
      naze.kok.visible = false;
      poz(baran, { kirp: true });
      dilan.kok.rotation.set(0, -Math.PI / 2 + 0.1, 0); dilan.kok.position.set(-2.55, 0, -0.2);
      const egil = ara(t, V.d13.bas - 0.2, V.d13.sesBas + 0.3);
      poz(dilan, { agiz: konusma('dilan', t), kirp: kirp(t, 13), kolSagX: -0.6 * egil, kolSolX: -0.6 * egil, basX: -0.05 });
      kam3(kamera, t, [
        ['a11', { p: [-0.5, 1.6, -0.05], b: [-6, 1.4, -0.3], fov: 40 }],
        [V.a11.bas + 0.1, { p: [-0.95, 1.6, -0.1], b: [-6, 1.4, -0.3], fov: 38 }, 5],
        ['d13', { p: [-3.7, 1.5, 0.15], b: [-2.55, 1.45, -0.2], fov: 34 }, 0.3],
      ]);
    }
  };
  return d;
};

// ===================================================================================== GELÎ (şafak): kuru ağaç, ip, dikende yazma
const uzan0 = (t) => ara(t, V.d20.bas - 0.3, V.d20.bas + 0.4);
const geliKur = () => {
  const sahne = new THREE.Scene();
  sahne.background = gokDoku(GOK.safak);
  sahne.fog = new THREE.Fog('#e8b89a', 30, 300);
  sahne.add(isikDuzeni({ gok: '#d8b4b0', yer: '#4a3a30', gokGuc: 0.85, renk: '#ffb070', guc: 2.4, yon: [9, 3, -3], hedef: [0, -2, -2], alan: 14 }));
  geli(sahne);
  const t0 = tarla(sahne, { alan: [-12, 12, 2.2, 26], yol: 0.9, zemin: false, yolUzun: 26, N: 16000 });
  ufuk(sahne, { koy: null });
  const agac = KuruAgac(); agac.position.set(1.3, 0, 1.5); agac.rotation.y = 0.6; sahne.add(agac);
  const halat = ip(); sahne.add(halat.mesh);
  const diken = Diken(); diken.position.set(0.8, -2.65, -0.75); diken.rotation.x = -0.6; sahne.add(diken);
  const yazma = DalganYazma(); sahne.add(yazma.mesh);
  const dilan = Dilan(); sahne.add(dilan.kok);
  const elde = new THREE.Group(); dilan.e.kolSag.add(elde); elde.position.set(0.02, -0.75, 0.05);
  const kamera = yeniKamera();
  const d = { sahne, kamera, pozlama: 1.1 };
  d.guncelle = (t) => {
    t0.guncelle(t);
    const in1 = ara(t, V.a18.sesBas + 0.6, V.a19.bas);
    const cik = ara(t, V.a22.sesBas + 1.6, V.a22.bit);
    const y = lerp(0, -1.95, in1) + lerp(0, 1.95, cik);
    const kenar = in1 < 0.05 && cik === 0;
    dilan.kok.position.set(0.0, y, kenar ? 0.55 : -0.6);
    dilan.kok.rotation.y = kenar ? Math.PI : t > V.d20.bas && t < V.a22.bas ? 1.25 * uzan0(t) : 0;
    const uzan = ara(t, V.d20.bas, V.d20.sesBas + 0.6);
    poz(dilan, { agiz: konusma('dilan', t), kirp: kirp(t, 13), kolSolX: kenar ? -0.6 : -2.7, kolSagX: kenar ? -0.6 : t > V.d20.bas && t < V.a22.bas ? lerp(-2.7, -1.3, uzan) : -2.7, kolSagZ: t > V.d20.bas && t < V.a22.bas ? 0.5 * uzan : 0.1, basX: t > V.z21.bas && t < V.a22.bas ? 0.55 : -0.2 });
    // yazma: önce dikende, sonra Dilan'ın elinde
    const aldi = t > V.d20.sesBas + 0.7;
    if (aldi) { if (yazma.mesh.parent !== elde) { elde.add(yazma.mesh); yazma.mesh.position.set(0, 0, 0); yazma.mesh.rotation.set(0, 0, Math.PI / 2); } }
    else { if (yazma.mesh.parent !== sahne) sahne.add(yazma.mesh); yazma.mesh.position.set(0.85, -2.45, -0.8); yazma.mesh.rotation.set(-0.3, 0.4, -0.5); }
    yazma.dalga(t, aldi ? 0.5 : 1.2);
    // ip: ağaç dibi → kenar → Dilan'ın elleri → ipin ucu (az aşağıda biter)
    const el = kenar ? [0.15, 0.95, 0.75] : [0, y + 1.45, -0.6];
    halat.kur([[1.3, 0.35, 1.5], [0.6, 0.06, 0.6], [0.1, 0.02, 0.1], [0.02, Math.min(-0.3, el[1] + 0.6), -0.45], el, [0.02, el[1] - 0.9, el[2] + 0.02], [0.03, y - 0.15, el[2] + 0.04]]);
    kam3(kamera, t, [
      ['a18', { p: [3.0, 1.6, 3.6], b: [0.6, 0.2, 0.8], fov: 44 }],
      [V.a18.sesBas + 0.6, { p: [2.6, -0.8, -4.2], b: [0.2, -1.0, 0.0], fov: 44 }, 1.4],
      ['a19', { p: [1.6, -2.2, -1.9], b: [0.85, -2.45, -0.8], fov: 34 }, 0.8],
      ['d20', { p: [1.35, -0.45, -1.55], b: [0.1, -0.6, -0.6], fov: 34 }, 0.6],
      ['z21', { p: [0.5, 0.9, -1.9], b: [0.0, -7, -1.6], fov: 44 }, 0.6],
      ['a22', { p: [2.8, -1.0, -4.8], b: [0.1, -1.2, 0.0], fov: 44 }, 0.8],
    ]);
  };
  return d;
};

const DUNYA = { kanca: 'ev', harman: 'tarla', baslik: 'tarla', tandir: 'ev', kopek: 'ev', gece: 'oda', pencere: 'oda', berbang: 'tarla', geli: 'geli', ev: 'ev', kapanis: 'ev' };
const KUR = { ev: evKur, tarla: tarlaKur, oda: odaKur, geli: geliKur };

// yalnizSes: 3B çizmeden yalnızca ses (bulutta ses ayrıca çıkarılır).
export const DengeDayike2 = ({ yalin = false, sessiz = false, yalnizSes = false }) => {
  if (yalnizSes) return <AbsoluteFill style={{ background: '#000' }}><Sesler /></AbsoluteFill>;
  return <Goruntu yalin={yalin} sessiz={sessiz} />;
};
const Goruntu = ({ yalin, sessiz }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const s = sahneAn(t);
  const op = Math.max(0, Math.min(1, (t - s.bas) / 0.3, (s.bit - t) / 0.3));
  const yazi = !yalin && !['baslik', 'kapanis', 'kanca'].includes(s.id);
  const karar = interpolate(t, [V.z25.bit - 1.0, V.z25.bit - 0.96], [0, 1], KIS) * (t < V.kapanis.bas ? 1 : 0);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <AbsoluteFill style={{ opacity: op }}><UcDunya t={t} sid={s.id} DUNYA={DUNYA} KUR={KUR} /></AbsoluteFill>
      <AbsoluteFill style={{ background: '#000', opacity: karar }} />
      {s.id === 'kanca' && !yalin && <KancaYazi yazi={SENARYO.kanca.yazi} yaziTr={SENARYO.kanca.yaziTr} op={interpolate(t, [0.1, 0.4], [0, 1], KIS)} />}
      {s.id === 'baslik' && <BaslikKart t={t} bas={V.baslik.bas} bolum={2} ad="Du Deng" />}
      {s.id === 'kapanis' && <KapanisKart t={t} bas={V.kapanis.bas} dbAn={V.kapanis.sesBas - V.kapanis.bas} soru={SENARYO.kanca.soru} soruTr={SENARYO.kanca.soruTr} sonraki="BEŞA 3 · DAWÎ" />}
      <UstBaslik stil={2} op={yazi ? 1 : 0} bolum={2} hikaye="Dengê Dayikê" />
      {!yalin && s.id !== 'kapanis' && <AltyaziSinema t={t} />}
      {!sessiz && <Sesler />}
    </AbsoluteFill>
  );
};
