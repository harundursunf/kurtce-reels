import React from 'react';
// Ez ji te natirsim · Beşa 1 · "Aş" · sinema stili 3B. Dünyalar (dunyalar.js): BOĞAZ (kesit/efsane/başlık gece, as/cok akşam, der gece,
// sibe şafak, kapanış gece), HUNDIR (değirmenin içi: gece, sabah), GUND (güz akşamı köy). Sahneleme burada: kim nerede, kamera, ağız.
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import sesVeri from '../veri/natirsim-01-ses.json';
import { SENARYO, ISIM } from '../senaryo/natirsim-01.js';
import { FPS } from '../zaman.js';
import { motor, KIS, lerp } from '../derzi/motor.jsx';
import { UstBaslik, MONT } from '../derzi/YaziKatmani.jsx';
import { F } from '../stiller/ortak.jsx';
import { THREE } from '../uc/temel.jsx';
import { ara, kirp, yonu, kam3Yap, KancaYazi, KapanisKart } from '../dengedayike/ortak3b.jsx';
import { bogazKur, hundirKur, gundKur, noktaDoku } from './dunyalar.js';
import { UcSinema } from './UcSinema.jsx';

const M = motor(SENARYO, sesVeri, { ISIM, DIS: ['kesit', 'efsane', 'baslik', 'kapanis'] });
const { V, konusma, sahneAn, AltyaziSinema, AltyaziYatay, Sesler } = M;
export const NS1_SURE = M.SURE;
const kam3 = kam3Yap(V);
const an = (id, o) => V[id].sesBas + (V[id].klip ? V[id].klip.sure : V[id].sesBit - V[id].sesBas) * o;
const v3 = new THREE.Vector3();

// Yüz çekimi: kişinin baktığı yönden, biraz yandan; döner: odak uzaklığı.
const yuzKamera = (kam, k, uzak = 0.9, yan = 0.3, yDus = -0.04, fov = 32) => {
  k.kok.updateMatrixWorld(true); k.e.bas.getWorldPosition(v3);
  const ry = k.kok.rotation.y, yon = new THREE.Vector3(Math.sin(ry), 0, Math.cos(ry)), sag = new THREE.Vector3(yon.z, 0, -yon.x);
  kam.position.copy(v3).addScaledVector(yon, uzak).addScaledVector(sag, yan).add(new THREE.Vector3(0, yDus, 0));
  kam.lookAt(v3.x, v3.y - 0.02, v3.z); if (kam.fov !== fov) { kam.fov = fov; kam.updateProjectionMatrix(); }
  return kam.position.distanceTo(v3);
};
const yer = (k, x, z, ry, y = 0) => { k.kok.visible = true; k.kok.position.set(x, y, z); k.kok.rotation.set(0, ry, 0); };
const bakis = (x1, z1, x2, z2) => yonu([x1, z1], [x2, z2]);

// ===================================================================================================== BOĞAZ
const bogaz = (r) => {
  const d = bogazKur(r);
  const dolgu = new THREE.PointLight('#7f95d8', 0, 3, 2); d.sahne.add(dolgu);
  const RS = [-2.55, -5.4];
  const HESEN_TAS = [0.05, -7.95], FENER = [0.5, 0.45, -7.72];
  d.guncelle = (t, sid) => {
    d.temel(t); dolgu.intensity = 0;
    const { miro, hesen, mesale, fener, rs, kamera: kam } = d;
    const mAgiz = konusma('miro', t), hAgiz = konusma('hesen', t);
    if (sid === 'kesit') {
      d.mod('gece'); rs.kok.visible = true; rs.opak(1);
      yer(miro, 0.55, 0.7, bakis(0.55, 0.7, ...RS));
      miro.poz({ solX: -1.35, solZ: -0.42, solDirsek: -0.45, sagX: 0.18, sagZ: 0.12, sagDirsek: -0.35, basX: -0.22, basY: 0.1, agiz: mAgiz, kirp: kirp(t, 3) });
      const sondu = t > V.k0.bit - 0.55;
      mesale.kok.visible = true; mesale.isik.visible = !sondu; mesale.kok.children.forEach((c) => { if (c.isSprite) c.visible = !sondu; });
      if (t < V.k0.sesBas + 0.3) kam3(kam, t, [[0, { p: [1.9, 1.5, 4.6], b: [-1.0, 2.1, -4.5], fov: 50 }], [0.05, { p: [1.6, 1.45, 3.9], b: [-1.0, 2.2, -4.5], fov: 50 }, 2]]);
      else {
        const odak = yuzKamera(kam, miro, 0.85, 0.45, -0.06, 30);
        miro.e.bas.getWorldPosition(v3); const ry = miro.kok.rotation.y;
        dolgu.position.set(v3.x + Math.cos(ry) * 0.9 + Math.sin(ry) * 0.5, v3.y + 0.25, v3.z - Math.sin(ry) * 0.9 + Math.cos(ry) * 0.5); dolgu.intensity = sondu ? 0.3 : 1.2;
        d.pozlama = 0.36; d.odak = odak;
      }
    } else if (sid === 'efsane' || sid === 'baslik') {
      d.mod('gece'); d.pozlama = 1.15;
      const gor = sid === 'efsane' && t > V.n3.bas;
      rs.kok.visible = gor;
      if (gor) rs.opak(Math.min(ara(t, V.n3.bas, V.n3.bas + 1.6), 1 - ara(t, an('n5', 0.2), V.n5.bit)));
      kam3(kam, t, [
        ['n1', { p: [5.5, 6.0, 6.0], b: [0.5, 1.0, -10], fov: 50 }],
        [V.n1.bas + 0.1, { p: [4.8, 5.2, 3.6], b: [0.5, 1.0, -10], fov: 50 }, 2.5],
        ['n2', { p: [-0.4, 0.7, -1.4], b: [-3.8, 0.4, -6.5], fov: 44 }, 0.6],
        [V.n2.bas + 0.7, { p: [-0.6, 0.6, -2.2], b: [-3.8, 0.5, -6.6], fov: 44 }, 6],
        ['n3', { p: [-0.4, 0.3, -1.2], b: [-2.55, 2.6, -5.4], fov: 46 }, 0.6],
        [V.n3.bas + 0.7, { p: [-0.4, 0.3, -1.2], b: [-2.55, 5.4, -5.4], fov: 46 }, 6],
        ['n4', { p: [2.2, 1.7, 0.6], b: [-2.3, 2.9, -5.5], fov: 50 }, 0.6],
        ['n5', { p: [1.6, 1.8, -0.6], b: [-2.4, 3.2, -5.5], fov: 46 }, 4],
        ['baslik', { p: [5.5, 6.0, 6.0], b: [0.5, 1.0, -10], fov: 50 }, 0.3],
      ]);
    } else if (sid === 'as' || sid === 'cok') {
      d.mod('aksam'); d.pozlama = sid === 'cok' ? 0.95 : 1.0;
      d.un.visible = d.unTozu.visible = t > an('a26', 0.25);
      // Hesen kapıda
      if (t >= V.a13.bas) {
        const konus = t >= V.h18.bas;
        yer(hesen, konus ? 1.15 : 1.1, konus ? -8.2 : -8.75, konus ? bakis(1.15, -8.2, 0.35, -6.85) : 0);
        hesen.poz({ agiz: hAgiz, kirp: kirp(t, 11), basX: konus ? 0.08 : 0.02, sagX: 0.05, solX: 0.05 });
      }
      // Miro gelir, kapıda durur, taşa un koyar
      if (t >= V.a17.bas) {
        const g = ara(t, V.a17.bas + 0.2, an('a17', 0.95));
        const varis = t >= an('a26', 0);
        const x = varis ? 0.55 : lerp(-0.3, 0.35, g), z = varis ? -7.85 : lerp(3.0, -6.85, g);
        yer(miro, x, z, varis ? bakis(0.55, -7.85, 0.15, -8.45) : g < 1 ? Math.PI : bakis(0.35, -6.85, 1.15, -8.2));
        const egil = varis ? ara(t, an('a26', 0.05), an('a26', 0.25)) : 0;
        miro.poz({ agiz: mAgiz, kirp: kirp(t, 3), govdeX: 0.45 * egil, sagX: lerp(0.08, -1.0, egil), sagDirsek: -0.3, basX: 0.25 * egil });
        if (g > 0 && g < 1) miro.yuru((t - V.a17.bas) * 2 * Math.PI * 1.2, 0.9);
      }
      if (sid === 'cok') kam3(kam, t, [['a15', { p: [6.4, 1.5, -6.6], b: [4.2, 0.4, -11.2], fov: 44 }], [V.a15.bas + 0.1, { p: [5.9, 1.0, -8.0], b: [4.2, 0.1, -11.3], fov: 42 }, 9]]);
      else if (t < V.h18.bas) kam3(kam, t, [
        ['a8', { p: [9.0, 6.5, 2.5], b: [1.8, 1.0, -10.5], fov: 44 }],
        [V.a8.bas + 0.1, { p: [8.2, 5.8, 0.5], b: [1.8, 1.0, -10.5], fov: 44 }, 6],
        ['a13', { p: [0.6, 1.6, -5.6], b: [1.1, 1.3, -8.75], fov: 36 }, 0.4],
        [V.a13.bas + 0.1, { p: [0.75, 1.65, -6.2], b: [1.1, 1.45, -8.75], fov: 34 }, 6],
        ['a17', { p: [2.2, 2.4, 5.0], b: [0.4, 1.2, -6], fov: 48 }, 0.4],
        [V.a17.bas + 0.1, { p: [1.8, 2.1, 1.0], b: [0.6, 1.2, -8], fov: 46 }, 6],
      ]);
      if (sid === 'as' && t >= V.a14.bas && t < V.a15.bas) { d.odak = yuzKamera(kam, hesen, 1.0, 0.3, -0.08, 30); }
      if (t >= V.h18.bas && t < V.a26.bas) {
        const hesenCekim = ['h18', 'h20', 'h21', 'h22', 'h23', 'h25'].some((id) => t >= V[id].bas && t < V[id].bit);
        if (t < V.m19.bas) { kam.position.set(0.0, 1.55, -5.95); kam.lookAt(1.15, 1.7, -8.2); kam.fov = 38; kam.updateProjectionMatrix(); } // Miro'nun omzunun üstünden
        else if (t < V.h20.bas) { d.odak = yuzKamera(kam, miro, 1.0, -0.35, 0.05, 32); }
        else if (t < V.h21.bas) { hesen.e.bas.getWorldPosition(v3); kam.position.set(1.45, 1.65, -6.85); kam.lookAt(v3.x, v3.y - 0.15, v3.z); kam.fov = 34; kam.updateProjectionMatrix(); }
        else if (hesenCekim) { const s = t < V.h22.bas ? 1.05 : t < V.h23.bas ? 0.95 : t < V.m24.bas ? 0.85 : 0.9; d.odak = yuzKamera(kam, hesen, s, -0.28, t >= V.h25.bas ? -0.2 : -0.08, 30); }
        else d.odak = yuzKamera(kam, miro, 0.85, -0.3, 0.04, 30);
      }
      if (t >= V.a26.bas && sid === 'as') kam3(kam, t, [['a26', { p: [-0.6, 1.05, -7.35], b: [0.2, 0.4, -8.45], fov: 40 }], [V.a26.bas + 0.1, { p: [-0.45, 0.85, -7.6], b: [0.15, 0.34, -8.45], fov: 38 }, 6]]);
    } else if (sid === 'der' || sid === 'kapanis') {
      d.mod('gece');
      yer(hesen, ...HESEN_TAS, bakis(...HESEN_TAS, -4.0, -7.0));
      const konus = sid === 'der' && t >= V.a31.bas && t < V.a33.bas;
      if (sid === 'der' && t < V.a31.bas) { yer(miro, 1.3, -9.35, 0); miro.poz({ kirp: kirp(t, 3), basY: 0.25, basX: -0.05 }); d.kanatG.rotation.y = -0.35; }
      if (sid === 'der' && t >= V.a31.bas && t < V.a32.bas) d.kanatG.visible = false; else d.kanatG.visible = true;
      hesen.poz({ agiz: konus ? 0.35 * Math.abs(Math.sin(t * 7.3)) * (Math.sin(t * 1.7) > -0.3 ? 1 : 0) : 0, kirp: kirp(t, 11), basX: 0.05 });
      fener.kok.visible = true; fener.kok.position.set(...FENER); fener.kok.rotation.set(0, 0, 0); d.lamba(0.15);
      const o = sid === 'kapanis' ? 1 : ara(t, V.a33.sesBas, V.a33.bit - 0.3);
      if (sid === 'kapanis' || t >= V.a33.bas) d.buyuyenGolge([FENER[0], 0.35, FENER[2]], [-4.3, 2.6, -7.6], o);
      if (sid === 'kapanis') kam3(kam, t, [[0, { p: [1.6, 1.55, -8.0], b: [-3.6, 2.4, -7.4], fov: 46 }], ['kapanis', { p: [1.9, 1.6, -8.2], b: [-3.6, 2.6, -7.4], fov: 50 }, 6]]);
      else kam3(kam, t, [
        ['a30', { p: [1.75, 1.5, -8.2], b: [1.3, 1.45, -9.3], fov: 34 }],
        ['a31', { p: [1.35, 1.5, -8.95], b: [0.05, 1.3, -7.95], fov: 52 }, 0.01],
        ['a32', { p: [3.2, 2.0, -4.5], b: [-0.5, 1.0, -8.2], fov: 46 }, 0.4],
        ['a33', { p: [1.6, 1.55, -8.0], b: [-3.6, 2.4, -7.4], fov: 46 }, 0.4],
        [V.a33.bas + 0.1, { p: [1.4, 1.5, -7.6], b: [-3.6, 2.6, -7.4], fov: 44 }, 4.5],
      ]);
    } else if (sid === 'sibe') {
      d.mod('safak');
      d.un.visible = d.unTozu.visible = false; d.izler.visible = d.izler2.visible = true;
      if (t >= V.m36.bas) {
        yer(miro, 0.6, -7.55, bakis(0.6, -7.55, 0.15, -8.45));
        miro.poz({ agiz: mAgiz, kirp: kirp(t, 3), basX: 0.4 });
        d.odak = yuzKamera(kam, miro, 0.8, 0.3, -0.18, 32);
      } else kam3(kam, t, [['a35', { p: [0.55, 1.5, -7.6], b: [0.15, 0.3, -8.45], fov: 36 }], [V.a35.bas + 0.1, { p: [0.45, 1.25, -7.85], b: [0.15, 0.32, -8.45], fov: 34 }, 6]]);
    }
  };
  return d;
};

// ===================================================================================================== DEĞİRMENİN İÇİ
const hundir = (r) => {
  const d = hundirKur(r);
  const parilti = new THREE.Sprite(new THREE.SpriteMaterial({ map: noktaDoku(), color: '#ffffff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); parilti.scale.set(0.03, 0.03, 1); parilti.position.set(1.98, 0.06, -1.62); d.sahne.add(parilti);
  d.guncelle = (t, sid) => {
    d.temel(t); parilti.material.opacity = 0;
    const { miro, hesen, kamera: kam } = d, mAgiz = konusma('miro', t), hAgiz = konusma('hesen', t);
    const sabah = t >= V.h37.bas; d.mod(sabah ? 'sabah' : 'gece');
    const yatiyor = (t < V.a30.bas) || (t >= V.a34.bas && t < V.h37.bas);
    if (yatiyor) {
      miro.kok.visible = true; miro.kok.position.set(-1.55, 0.42, 2.05); miro.kok.rotation.set(-Math.PI / 2, 0, 0);
      miro.poz({ agiz: mAgiz, kirp: t >= V.a34.bas ? true : kirp(t, 5), basY: t >= V.a34.bas ? 0.1 : 0.55, solX: 0.1, sagX: 0.1 });
    }
    if (t < V.a34.bas) {
      d.kapiAc(t < V.a30.bas ? ara(t, an('a28', 0.1), an('a28', 0.45)) * (1 - 0.75 * ara(t, V.m29.bas, V.m29.bit)) : 0.22);
      if (t >= V.a28.bas && t < V.m29.bas) {
        const g = ara(t, an('a28', 0.3), an('a28', 0.95));
        if (g < 0.92) { yer(hesen, lerp(1.0, 1.1, g), lerp(0.4, 2.9, g), 0); hesen.poz({ kirp: false }); if (g > 0) hesen.yuru(g * 18, 0.8); }
      }
    }
    if (t >= V.a30.bas && t < V.a34.bas) { yer(miro, 1.0, 1.7, 0); miro.poz({ kirp: kirp(t, 5), basY: -0.15, govdeX: 0.12, sagX: -0.9, sagZ: 0.3, sagDirsek: -0.6 }); }
    if (sabah) {
      yer(hesen, 1.25, -0.45, bakis(1.25, -0.45, -0.6, 0.9)); hesen.poz({ agiz: hAgiz, kirp: kirp(t, 11), solX: -0.2, sagX: 0.1 });
      const kaldir = ara(t, an('a38', 0.1), an('a38', 0.5));
      if (t < V.a38.bas) { yer(miro, -0.6, 0.9, bakis(-0.6, 0.9, 1.25, -0.45)); miro.poz({ kirp: kirp(t, 5) }); }
      else { yer(miro, 1.4, -0.95, bakis(1.4, -0.95, 1.9, -1.6)); miro.poz({ agiz: mAgiz, kirp: kirp(t, 5), govdeX: t < V.a39.bas ? 0.45 * (1 - kaldir * 0.4) : 0.2, solX: -1.1, sagX: -1.1, solDirsek: -0.4, sagDirsek: -0.4, basX: 0.35 }); }
      d.kalkanCuval.visible = t < V.a39.bas; d.kalkanCuval.position.y = 0.35 * kaldir; d.kalkanCuval.rotation.z = -0.5 * kaldir;
      if (t >= an('a38', 0.55) && t < V.a39.bas) parilti.material.opacity = 0.35 + 0.35 * Math.abs(Math.sin(t * 4));
      if (t >= V.a38.bas) hesen.kok.visible = false;
    }
    // kameralar
    if (t < V.a28.bas) kam3(kam, t, [['a27', { p: [-0.4, 1.7, 0.2], b: [-1.55, 0.45, 0.9], fov: 46 }], [V.a27.bas + 0.1, { p: [-0.85, 1.35, 0.45], b: [-1.55, 0.5, 0.55], fov: 38 }, 5]]);
    else if (t < V.m29.bas) { kam.position.set(-1.4, 0.75, 0.3); kam.lookAt(1.1, 1.1, 2.4); kam.fov = 44; kam.updateProjectionMatrix(); }
    else if (t < V.a30.bas) { kam.position.set(-1.15, 1.2, 0.8); kam.lookAt(-1.55, 0.5, 0.5); kam.fov = 34; kam.updateProjectionMatrix(); d.odak = kam.position.distanceTo(new THREE.Vector3(-1.55, 0.5, 0.5)); }
    else if (t < V.a34.bas) { kam.position.set(0.15, 1.5, 1.35); kam.lookAt(1.25, 1.3, 2.4); kam.fov = 42; kam.updateProjectionMatrix(); }
    else if (t < V.h37.bas) { kam.position.set(-1.2, 1.15, 0.7); kam.lookAt(-1.55, 0.5, 0.5); kam.fov = 32; kam.updateProjectionMatrix(); }
    else if (t < V.a38.bas) { kam.position.set(-0.35, 1.65, 0.55); kam.lookAt(1.25, 1.75, -0.45); kam.fov = 34; kam.updateProjectionMatrix(); }
    else if (t < V.a39.bas) { kam.position.set(2.55, 1.25, -0.35); kam.lookAt(1.85, 0.3, -1.6); kam.fov = 44; kam.updateProjectionMatrix(); }
    else if (t < V.m40.bas) kam3(kam, t, [['a39', { p: [2.05, 0.6, -1.05], b: [1.84, 0.03, -1.55], fov: 36 }], [V.a39.bas + 0.1, { p: [1.98, 0.46, -1.2], b: [1.84, 0.03, -1.55], fov: 32 }, 3.5]]);
    else d.odak = yuzKamera(kam, miro, 0.8, 0.3, -0.05, 30);
  };
  return d;
};

// ===================================================================================================== KÖY
const gund = (r) => {
  const d = gundKur(r);
  d.guncelle = (t) => {
    d.temel(t);
    const { miro, meteG, kamera: kam } = d;
    meteG.position.set(-3.4, 0, -5.6); meteG.rotation.y = 0.4;
    const yur = ara(t, an('a12', 0.15), V.a12.bit);
    yer(miro, 1.5, t >= V.a12.bas ? lerp(-3.5, 3.0, yur) : -3.5, t >= V.a12.bas ? 0 : t >= V.a10.bas && t < V.a11.bas ? Math.PI : 0.3);
    miro.poz({ kirp: kirp(t, 3), basX: t >= V.a11.bas && t < V.a12.bas ? 0.28 * (1 - ara(t, an('a11', 0.5), an('a11', 0.9))) : 0, sagX: 0.05 });
    if (yur > 0 && yur < 1) miro.yuru((t - V.a12.bas) * 2 * Math.PI * 1.1, 0.9);
    kam3(kam, t, [
      ['a7', { p: [6, 3.2, 6], b: [-1, 1.2, -8], fov: 50 }],
      [V.a7.bas + 0.1, { p: [5.2, 2.8, 4.2], b: [-1, 1.2, -8], fov: 50 }, 6],
      ['a9', { p: [1.25, 1.45, -1.3], b: [1.5, 1.32, -3.5], fov: 36 }, 0.4],
      [V.a9.bas + 0.1, { p: [1.3, 1.45, -1.9], b: [1.5, 1.35, -3.5], fov: 34 }, 6],
      ['a10', { p: [2.1, 1.5, -2.2], b: [10, 14, -180], fov: 40 }, 0.5],
      ['a12', { p: [4.0, 1.7, 6.0], b: [0.5, 1.2, -4], fov: 44 }, 0.5],
    ]);
    if (t >= V.a11.bas && t < V.a12.bas) d.odak = yuzKamera(kam, miro, 0.9, 0.3, -0.04, 32);
  };
  return d;
};

const DUNYA = { kesit: 'bogaz', efsane: 'bogaz', baslik: 'bogaz', gund: 'gund', as: 'bogaz', cok: 'bogaz', hundir: 'hundir', der: 'bogaz', sibe: 'bogaz', kapanis: 'bogaz' };
const KUR = { bogaz, hundir, gund };

// ---------------------------------------------------------------------------------------------------- yazılar
const IsimEtiketi = ({ ad, tr, op, yatay }) => (
  <div style={{ position: 'absolute', left: yatay ? 96 : 64, top: yatay ? 600 : 980, opacity: op, transform: `translateX(${(1 - op) * -30}px)` }}>
    <div style={{ width: 90, height: 4, background: '#d93a2b', marginBottom: 10 }} />
    <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 46, letterSpacing: '0.12em', color: '#fff', textShadow: '0 3px 14px #000' }}>{ad}</div>
    <div style={{ fontFamily: MONT, fontWeight: 500, fontStyle: 'italic', fontSize: 26, color: 'rgba(255,255,255,0.8)', textShadow: '0 2px 8px #000' }}>{tr}</div>
  </div>
);
const KuralSayisi = ({ n, op }) => (
  <div style={{ position: 'absolute', right: 70, top: 330, opacity: op, display: 'flex', gap: 16 }}>
    {[1, 2, 3].map((i) => (
      <div key={i} style={{ width: 84, height: 84, borderRadius: 42, border: '3px solid rgba(255,255,255,0.85)', background: i === n ? '#d93a2b' : 'rgba(0,0,0,0.35)', opacity: i <= n ? 1 : 0.3, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONT, fontWeight: 900, fontSize: 44, color: '#fff', boxShadow: '0 4px 18px rgba(0,0,0,0.6)' }}>{i}</div>
    ))}
  </div>
);
const Baslik = ({ t, bas }) => {
  const t0 = bas + 0.15;
  const p = interpolate(t, [t0, t0 + 0.45], [0, 1], KIS), alt = interpolate(t, [t0 + 0.5, t0 + 0.9], [0, 1], KIS);
  return (
    <AbsoluteFill style={{ background: 'rgba(4,5,9,0.55)' }}>
      <div style={{ position: 'absolute', top: 600, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, fontWeight: 700, fontSize: 32, letterSpacing: '0.3em', color: '#ffd36b', opacity: alt }}>HEBÛ TUNE BÛ</div>
      <div style={{ position: 'absolute', top: 660, left: 0, right: 0, textAlign: 'center', fontFamily: F.baloo, fontWeight: 800, fontSize: 128, lineHeight: 1.04, color: '#fff', opacity: p, transform: `scale(${1.3 - 0.3 * Easing.out(Easing.back(1.6))(p)})`, WebkitTextStroke: '5px #0b0b22', paintOrder: 'stroke fill', textShadow: '0 0 40px rgba(217,58,43,0.55)' }}>EZ JI TE<br />NATIRSIM</div>
      <div style={{ position: 'absolute', top: 960, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, fontWeight: 600, fontSize: 46, color: '#e9e2d0', opacity: alt }}>Beşa 1 · Aş</div>
      <div style={{ position: 'absolute', top: 1022, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, fontWeight: 500, fontStyle: 'italic', fontSize: 28, color: 'rgba(255,255,255,0.65)', opacity: alt }}>Senden korkmuyorum</div>
    </AbsoluteFill>
  );
};
// kapı aralığından bakış (a31): ortada dikey yarık, kenarlar karanlık
const KapiAraligi = ({ op }) => (
  <AbsoluteFill style={{ opacity: op, background: 'linear-gradient(90deg, #000 0%, #000 24%, rgba(0,0,0,0.6) 31%, rgba(0,0,0,0) 37%, rgba(0,0,0,0) 66%, rgba(0,0,0,0.6) 72%, #000 79%, #000 100%)' }} />
);

// ortam sesleri: ırmak ve çark (sahneye göre)
// Kullanıcı (2026-12-08): arkadaki uzun su/çark sesleri dinlemeyi zorlaştırıyor → neredeyse sıfır.
const SU = { kesit: 0.03, efsane: 0.02, baslik: 0.01, as: 0.03, cok: 0.04, der: 0.03, sibe: 0.02, hundir: 0.01, kapanis: 0.02 };
const CARK = { as: 0.02, cok: 0.03, der: 0.02, sibe: 0.01, hundir: 0.01, kapanis: 0.01 };
const Ortam = () => (
  <>
    <Audio src={staticFile('efekt/irmak.wav')} volume={(fr) => (SU[sahneAn(fr / FPS).id] ?? 0) * interpolate(fr / FPS, [0, 1, M.SURE / FPS - 1, M.SURE / FPS], [0, 1, 1, 0], KIS)} />
    <Audio src={staticFile('efekt/cark.wav')} volume={(fr) => (CARK[sahneAn(fr / FPS).id] ?? 0)} />
  </>
);

export const Natirsim1 = ({ yalin = false, sessiz = false, yalnizSes = false, yatay = false }) => {
  if (yalnizSes) return <AbsoluteFill style={{ background: '#000' }}><Sesler /><Ortam /></AbsoluteFill>;
  return <Goruntu yalin={yalin} sessiz={sessiz} yatay={yatay} />;
};
const Goruntu = ({ yalin, sessiz, yatay }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const s = sahneAn(t);
  const op = Math.max(0, Math.min(1, (t - s.bas) / 0.3, (s.bit - t) / 0.3));
  const yazi = !yalin && !['baslik', 'kapanis', 'kesit', 'gecis'].includes(s.id);
  const v = M.Z.vuruslar.find((x) => t >= x.bas && t < x.bit);
  const etiket = v && v.etiket ? v.etiket : null;
  const etiketOp = etiket ? Math.min(interpolate(t, [v.bas + 0.3, v.bas + 0.8], [0, 1], KIS), interpolate(t, [v.bit - 0.5, v.bit - 0.1], [1, 0], KIS)) : 0;
  const kural = v && v.kural ? v.kural : 0;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <AbsoluteFill style={{ opacity: s.id === 'kesit' ? 1 : op }}><UcSinema t={t} sid={s.id} DUNYA={DUNYA} KUR={KUR} {...(yatay ? { gen: 1920, yuk: 1080 } : {})} /></AbsoluteFill>
      {s.id === 'der' && t >= V.a31.bas && t < V.a32.bas && <KapiAraligi op={1} />}
      {s.id === 'gecis' && !yalin && <KancaYazi yazi={SENARYO.kanca.yazi} yaziTr={SENARYO.kanca.yaziTr} op={interpolate(t, [V.k1.bas + 0.15, V.k1.bas + 0.5, V.k1.bit - 0.35, V.k1.bit], [0, 1, 1, 0], KIS)} />}
      {s.id === 'baslik' && (yatay ? <AbsoluteFill style={{ top: -330, bottom: 'auto', height: 1920 }}><Baslik t={t} bas={V.baslik.bas} /></AbsoluteFill> : <Baslik t={t} bas={V.baslik.bas} />)}
      {s.id === 'kapanis' && <KapanisKart t={t} bas={V.kapanis.bas} dbAn={V.kapanis.sesBas - V.kapanis.bas} soru={SENARYO.kanca.soru} soruTr={SENARYO.kanca.soruTr} sonraki="BEŞA 2" />}
      {!yalin && etiket && <IsimEtiketi ad={etiket.ad} tr={etiket.tr} op={etiketOp} yatay={yatay} />}
      {!yalin && kural > 0 && <KuralSayisi n={kural} op={Math.min(interpolate(t, [v.bas, v.bas + 0.3], [0, 1], KIS), interpolate(t, [v.bit - 0.2, v.bit], [1, kural === 3 ? 0 : 1], KIS))} />}
      {!yatay && <UstBaslik stil={2} op={yazi ? 1 : 0} bolum={1} hikaye="Ez ji te natirsim" />}
      {!yalin && s.id !== 'kapanis' && (yatay ? <AltyaziYatay t={t} /> : <AltyaziSinema t={t} />)}
      {!sessiz && <><Sesler /><Ortam /></>}
    </AbsoluteFill>
  );
};
