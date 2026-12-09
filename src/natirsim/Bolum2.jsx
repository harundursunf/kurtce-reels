import React from 'react';
// Ez ji te natirsim · Beşa 2 · "Kevirê Reş" · sinema stili 3B. Dünyalar 1. bölümle ortak (dunyalar.js): BOĞAZ (efsane/başlık gece; yol, as
// akşam: Gulîzer gelir; pey, zinar gece: Miro, Hesen'in peşinden ırmağın üstündeki kayalığa gider, gölge yükselir ve Hesen'in sözüyle
// geri çekilir; sibe şafak) ve HUNDIR (kesit/veger gece: Hesen Miro'nun bileğini yakalar; roj sabah: bıçak saklanır; sev gece: Hesen
// lambayı yakıp çıkar; sindoq/derR/kapanis sabah: sandık, kanlı gömlek, kapıda Hesen).
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import sesVeri from '../veri/natirsim-02-ses.json';
import kisaVeri from '../veri/natirsim-02-kisa.json';
import { SENARYO, SENARYO_KISA, ISIM } from '../senaryo/natirsim-02.js';
import { FPS } from '../zaman.js';
import { motor, KIS, lerp } from '../derzi/motor.jsx';
import { UstBaslik, MONT } from '../derzi/YaziKatmani.jsx';
import { F } from '../stiller/ortak.jsx';
import { THREE } from '../uc/temel.jsx';
import { Fener } from '../uc/esyalar3.jsx';
import { ara, kirp, yonu, kam3Yap, KancaYazi, KapanisKart } from '../dengedayike/ortak3b.jsx';
import { bogazKur, hundirKur, NazarBoncugu } from './dunyalar.js';
import { UcSinema } from './UcSinema.jsx';

// İki sürüm (kullanıcı, 2026-12-08): KISA = Reels (en fazla 2:59, 7 cümle çıkar, 3'ü kısalır), TAM = YouTube (3:29). Sahneleme ortak;
// kısa sürümde olmayan vuruşlar (V.a12 …) yoksa o an görüntüyle geçer.
const surum = (SENARYO, sesVeri) => {
const M = motor(SENARYO, sesVeri, { ISIM, DIS: ['efsane', 'baslik'] });
const { V, konusma, sahneAn, AltyaziSinema, AltyaziYatay, Sesler } = M;
const kam3 = kam3Yap(V);
const an = (id, o) => V[id].sesBas + (V[id].klip ? V[id].klip.sure : V[id].sesBit - V[id].sesBas) * o;
const v3 = new THREE.Vector3(), v4 = new THREE.Vector3();
const yumus = Easing.inOut(Easing.cubic);

const yuzKamera = (kam, k, uzak = 0.9, yan = 0.3, yDus = -0.04, fov = 32) => {
  k.kok.updateMatrixWorld(true); k.e.bas.getWorldPosition(v3);
  const ry = k.kok.rotation.y, yon = new THREE.Vector3(Math.sin(ry), 0, Math.cos(ry)), sag = new THREE.Vector3(yon.z, 0, -yon.x);
  kam.position.copy(v3).addScaledVector(yon, uzak).addScaledVector(sag, yan).add(new THREE.Vector3(0, yDus, 0));
  kam.lookAt(v3.x, v3.y - 0.02, v3.z); if (kam.fov !== fov) { kam.fov = fov; kam.updateProjectionMatrix(); }
  return kam.position.distanceTo(v3);
};
const sabitKam = (kam, p, b, fov) => { kam.position.set(...p); kam.lookAt(...b); if (kam.fov !== fov) { kam.fov = fov; kam.updateProjectionMatrix(); } return kam.position.distanceTo(new THREE.Vector3(...b)); };
const yer = (k, x, z, ry, y = 0) => { k.kok.visible = true; k.kok.position.set(x, y, z); k.kok.rotation.set(0, ry, 0); };
const bakis = (x1, z1, x2, z2) => yonu([x1, z1], [x2, z2]);
// oturuş: bacaklar öne (dizsiz model), kalça oturağın üstünde
const otur = (k, x, yOturak, z, ry, acik = -1.45) => { yer(k, x, z, ry, yOturak - 0.86 * (k.boyu / 1.6)); k.e.bacaklar.forEach((b) => { b.rotation.x = acik; }); };
// yol boyunca yürüyüş: noktalar [[x, z], …], g 0–1
const yolda = (k, pts, g, hiz, t) => {
  const n = pts.length - 1, s = Math.min(n - 1e-6, Math.max(0, g * n)), i = Math.floor(s), f = s - i;
  const [x1, z1] = pts[i], [x2, z2] = pts[i + 1];
  yer(k, lerp(x1, x2, f), lerp(z1, z2, f), bakis(x1, z1, x2, z2));
  return g > 0 && g < 1;
};

// ===================================================================================================== BOĞAZ
const bogaz = (r) => {
  const d = bogazKur(r);
  d.zinarVar = true; d.maxblur = 0.006;
  const dolgu = new THREE.PointLight('#7f95d8', 0, 3, 2); d.sahne.add(dolgu);
  const { miro, hesen, gulizer, rs, fener, zinarG, zinarAy } = d;
  const elFener = Fener({ guc: 6, menzil: 9 }); hesen.e.kolSol.el.add(elFener.kok); elFener.kok.position.set(0, -0.06, 0.02);
  const mBoncuk = NazarBoncugu(); miro.e.kolSag.el.add(mBoncuk); mBoncuk.position.set(0, -0.07, 0.035);
  // gölgenin arkasındaki sol kaya duvarı ay ışığında (siluet okunsun)
  zinarAy.position.set(3.0, 8.5, -21.0); zinarAy.target.position.set(-5.2, 3.0, -25.5); zinarAy.angle = 0.6; zinarAy.distance = 30;
  // Hesen'in oturduğu kayanın üstü (ışın atarak)
  zinarG.visible = true; zinarG.updateMatrixWorld(true);
  const isin = new THREE.Raycaster(new THREE.Vector3(0.6, 6, -22.0), new THREE.Vector3(0, -1, 0));
  const OTURAK = (isin.intersectObjects(zinarG.children, false)[0]?.point.y ?? 1.0) - 0.04;
  const HS = [0.6, -22.0], FENER_Z = [-0.05, -21.8], RS = [0.4, -24.7], MS = [-1.45, -18.2];
  const golgeBoy = (t) => { // a22: küçük kıpırtı · a23: yükselir (~5 m) · a28: küçülür, kaybolur
    if (t < V.a22.bas) return 0;
    if (t < V.a23.bas) return 0.11 + 0.03 * Math.sin(t * 5);
    if (t < V.a28.bas) return lerp(0.08, 0.8, yumus(ara(t, an('a23', 0.05), an('a23', 0.95))));
    return lerp(0.8, 0.02, yumus(ara(t, an('a28', 0.0), an('a28', 0.92))));
  };
  const isikla = (k, dx = 0.5, dz = -0.5, g = 0.6) => { k.e.bas.getWorldPosition(v4); dolgu.position.set(v4.x + dx, v4.y + 0.3, v4.z + dz); dolgu.intensity = g; };
  d.guncelle = (t, sid) => {
    d.temel(t); dolgu.intensity = 0; elFener.kok.visible = false; mBoncuk.visible = false; elFener.titre(t);
    kamUp(d.kamera);
    const kam = d.kamera, mAgiz = konusma('miro', t), hAgiz = konusma('hesen', t), gAgiz = konusma('gulizer', t);
    if (sid === 'efsane' || sid === 'baslik') {
      d.mod('gece'); d.pozlama = 1.45; zinarAy.intensity = 200;
      const gor = sid === 'efsane' && t > V.n2.bas;
      rs.kok.visible = gor; rs.kok.position.set(RS[0], 0, RS[1]);
      if (gor) {
        const s = t < V.n3.bas ? 0.3 + 0.05 * Math.sin(t * 2.2) : lerp(0.32, 0.75, yumus(ara(t, an('n3', 0.35), V.n3.bit)));
        rs.kok.scale.setScalar(s); rs.opak(Math.min(ara(t, V.n2.bas, V.n2.bas + 1.2), 1 - ara(t, V.n3.bit - 0.4, V.n3.bit + 0.3)));
      }
      kam3(kam, t, [
        ['n1', { p: [3.2, 7.5, -12.5], b: [0.2, 0.5, -24], fov: 50 }],
        [V.n1.bas + 0.1, { p: [2.8, 6.4, -14.5], b: [0.2, 0.5, -24], fov: 50 }, 2.5],
        ['n2', { p: [5.0, 0.7, -22.2], b: [0.4, 1.0, -24.7], fov: 44 }, 0.6],
        [V.n2.bas + 0.7, { p: [4.4, 0.6, -22.6], b: [0.4, 1.0, -24.7], fov: 44 }, 5],
        ['n3', { p: [6.2, 0.45, -22.6], b: [0.4, 2.0, -24.7], fov: 52 }, 0.5],
        [V.n3.bas + 0.6, { p: [6.6, 0.4, -22.3], b: [0.4, 2.8, -24.7], fov: 56 }, 4],
        ['baslik', { p: [3.2, 7.5, -12.5], b: [0.2, 0.5, -24], fov: 50 }, 0.3],
      ]);
    } else if (sid === 'yol' || sid === 'as') {
      d.mod('aksam'); d.pozlama = 1.0;
      // Gulîzer patikadan iner (a6–a7), kapının önünde durur; Hesen kapıda; Miro taşın yanında
      const G0 = [-0.2, 4.0], G1 = [0.45, -6.55];
      const gYur = ara(t, V.a6.bas + 0.2, an('a7', 0.75));
      const gidis = V.a15 ? ara(t, an('a15', 0.15), V.a15.bit + 0.6) : 0;
      gulizer.kok.visible = true; d.sirtCuval.visible = true; d.boncuk.visible = t >= an('g11', 0.25) && t < V.m13.bas;
      if (!V.a15 || t < V.a15.bas) {
        const yaklas = ara(t, an('a9', 0.3), an('a9', 0.95));
        const x = t < V.a9.bas ? lerp(G0[0], G1[0], gYur) : lerp(G1[0], -0.05, yaklas), z = t < V.a9.bas ? lerp(G0[1], G1[1], gYur) : lerp(G1[1], -7.15, yaklas);
        const bak = t < V.a9.bas ? (gYur < 1 ? Math.PI + 0.05 : bakis(x, z, 1.15, -8.2)) : bakis(x, z, -0.55, -7.75);
        yer(gulizer, x, z, bak);
        const uzat = t >= V.g11.bas && t < V.m13.bas ? ara(t, V.g11.bas, an('g11', 0.3)) : 0;
        gulizer.poz({ agiz: gAgiz, kirp: kirp(t, 7), basX: t >= V.a9.bas ? 0.1 : 0.04, sagX: lerp(0.06, -1.15, uzat), sagDirsek: lerp(-0.15, -0.35, uzat), sagZ: 0.12 });
        if ((gYur > 0 && gYur < 1) || (yaklas > 0 && yaklas < 1)) gulizer.yuru(t * 2 * Math.PI * 1.0, 0.7);
      } else {
        yolda(gulizer, [[-0.05, -7.15], [0.3, -4.0], [-0.2, 4.0]], gidis, 1, t); gulizer.poz({ kirp: kirp(t, 7) });
        if (gidis > 0 && gidis < 1) gulizer.yuru(t * 2 * Math.PI * 1.0, 0.7);
      }
      if (sid === 'as') {
        const gir = ara(t, an('a9', 0.05), an('a9', 0.6));
        if (gir < 1) {
          yer(hesen, 1.15, lerp(-8.2, -9.6, gir), gir > 0.05 ? Math.PI : bakis(1.15, -8.2, 0.45, -6.55));
          hesen.poz({ agiz: hAgiz, kirp: kirp(t, 11), basX: 0.05 }); if (gir > 0) hesen.yuru(t * 2 * Math.PI, 0.8);
        }
        yer(miro, -0.55, -7.75, t >= V.a9.bas ? bakis(-0.55, -7.75, -0.05, -7.15) : bakis(-0.55, -7.75, 0.8, -7.4));
        miro.poz({ agiz: mAgiz, kirp: kirp(t, 3), basX: t >= V.g10.bas ? 0.06 : 0, sagX: t >= V.m13.bas ? -0.35 : 0.05, sagDirsek: t >= V.m13.bas ? -0.9 : -0.15 });
        mBoncuk.visible = t >= V.m13.bas;
      }
      if (sid === 'yol') {
        if (t < V.a7.bas) kam3(kam, t, [['a6', { p: [1.7, 1.2, -7.8], b: [-0.1, 1.4, 2.0], fov: 46 }], [V.a6.bas + 0.1, { p: [1.5, 1.25, -7.2], b: [-0.05, 1.3, 0.0], fov: 44 }, 6]]);
        else d.odak = yuzKamera(kam, gulizer, lerp(1.9, 1.4, ara(t, V.a7.bas, V.a7.bit)), 0.35, -0.15, 34);
      } else {
        if (t < V.a9.bas) {
          if (t < an('a8', 0.55)) sabitKam(kam, [1.75, 1.95, -8.84], [0.45, 1.45, -6.55], 40);
          else d.odak = yuzKamera(kam, gulizer, 1.15, -0.3, -0.06, 32);
        } else if (t < V.g10.bas) kam3(kam, t, [['a9', { p: [-2.4, 1.5, -5.1], b: [0.1, 1.3, -7.3], fov: 46 }], [V.a9.bas + 0.1, { p: [-2.3, 1.5, -5.3], b: [0.0, 1.3, -7.3], fov: 44 }, 4]]);
        else if (t < V.g11.bas) d.odak = yuzKamera(kam, gulizer, 1.1, 0.3, -0.06, 32);
        else if (t < (V.a12 ? V.a12.bas : an('g11', 0.5))) d.odak = sabitKam(kam, [-2.7, 1.45, -5.45], [-0.3, 1.25, -7.45], 40);
        else if (t < V.m13.bas) { d.boncuk.getWorldPosition(v4); sabitKam(kam, [v4.x - 0.2, v4.y + 0.1, v4.z + 0.26], [v4.x, v4.y, v4.z], 30); d.boncuk.lookAt(kam.position); }
        else if (t < V.g14.bas) d.odak = yuzKamera(kam, miro, 1.05, -0.3, 0.0, 32);
        else if (!V.a15 || t < V.a15.bas) d.odak = yuzKamera(kam, gulizer, 1.1, 0.32, -0.05, 32);
        else kam3(kam, t, [['a15', { p: [-1.4, 1.3, -8.3], b: [0.2, 1.3, -3.0], fov: 46 }], [V.a15.bas + 0.1, { p: [-1.3, 1.35, -8.1], b: [0.0, 1.4, 0.0], fov: 44 }, 5]]);
      }
    } else if (sid === 'pey' || sid === 'zinar') {
      d.mod('gece'); d.pozlama = 1.5; zinarAy.intensity = 200; d.lamba(0.6);
      // Hesen: kapıdan kayalığa, kayaya oturur (a21'den)
      if (t < V.a21.bas) {
        const g = ara(t, V.a18.bas, an('a19', 0.9));
        const yur = yolda(hesen, [[1.1, -8.4], [-0.6, -8.9], [-0.9, -12.5], [-0.7, -19.0], [0.2, -21.0]], g, 1, t);
        hesen.poz({ kirp: false, solX: -0.25, solDirsek: -0.6 }); if (yur) hesen.yuru(t * 2 * Math.PI * 0.9, 0.8);
        elFener.kok.visible = true;
      } else {
        otur(hesen, HS[0], OTURAK, HS[1], Math.PI + 0.12, -1.35);
        hesen.poz({ agiz: hAgiz, kirp: kirp(t, 11), solX: -0.55, sagX: -0.55, solDirsek: -0.55, sagDirsek: -0.55, basX: -0.06 });
        hesen.e.bacaklar.forEach((b) => { b.rotation.x = -1.35; });
        fener.kok.visible = true; fener.kok.position.set(FENER_Z[0], OTURAK - 0.05, FENER_Z[1]);
      }
      // Miro: kapıdan çıkar (a18), peşinden gider (a19), kayanın arkasına saklanır (a20–)
      if (t < (V.a20 || V.a21).bas) {
        const g = ara(t, an('a18', 0.53), V.a19.bit);
        const yur = yolda(miro, [[1.1, -8.9], [-0.4, -9.2], [-1.2, -12.5], [-1.45, -17.4]], g, 1, t);
        const sik = t >= an('a18', 0.15) && t < an('a18', 0.5);
        miro.poz({ kirp: kirp(t, 3), sagX: sik ? -1.25 : 0.05, sagDirsek: sik ? -1.3 : -0.15, basX: sik ? 0.35 : 0 });
        mBoncuk.visible = sik; if (yur) miro.yuru(t * 2 * Math.PI * 1.2, 0.9);
      } else {
        yer(miro, MS[0], MS[1], bakis(MS[0], MS[1], HS[0], HS[1]), -0.32);
        miro.poz({ kirp: kirp(t, 3), govdeX: 0.25, solX: -0.7, solZ: 0.25, solDirsek: -0.9, basX: -0.05 });
      }
      // gölge
      const gb = golgeBoy(t);
      rs.kok.visible = gb > 0.015; rs.kok.position.set(RS[0], 0, RS[1]); rs.kok.scale.setScalar(Math.max(0.02, gb));
      if (t >= V.a28.bas) rs.opak(1 - ara(t, an('a28', 0.75), an('a28', 0.98)));
      // kameralar
      if (sid === 'pey') {
        if (t < an('a18', 0.15)) sabitKam(kam, [2.4, 1.25, -6.9], [1.0, 1.2, -9.0], 44);
        else if (t < an('a18', 0.5)) { mBoncuk.getWorldPosition(v4); sabitKam(kam, [v4.x + 0.25, v4.y + 0.1, v4.z + 0.28], [v4.x, v4.y, v4.z], 32); dolgu.position.set(v4.x + 0.3, v4.y + 0.3, v4.z + 0.3); dolgu.intensity = 0.25; }
        else if (t < V.a19.bas) kam3(kam, t, [[an('a18', 0.5), { p: [-2.6, 1.5, -7.6], b: [-0.6, 1.2, -13.0], fov: 46 }], [an('a18', 0.55), { p: [-2.7, 1.5, -8.6], b: [-0.8, 1.2, -15.0], fov: 46 }, 3]]);
        else if (!V.a20 || t < V.a20.bas) kam3(kam, t, [['a19', { p: [-1.4, 1.5, -13.0], b: [0.3, 1.3, -21.5], fov: 44 }], [V.a19.bas + 0.1, { p: [-1.5, 1.45, -14.6], b: [0.3, 1.4, -21.5], fov: 42 }, 5]]);
        else { sabitKam(kam, [-2.3, 1.35, -16.9], [0.2, 1.1, -21.0], 44); isikla(miro, 0.4, -0.6, 0.8); }
      } else {
        if (t < V.a22.bas) kam3(kam, t, [['a21', { p: [5.8, 1.4, -17.4], b: [0.4, 1.3, -23.0], fov: 50 }], [V.a21.bas + 0.1, { p: [5.4, 1.3, -18.2], b: [0.4, 1.3, -23.0], fov: 48 }, 6]]);
        else if (t < V.a23.bas) sabitKam(kam, [2.7, 1.9, -22.2], [RS[0], 0.3, RS[1]], 40);
        else if (t < (V.a24 ? V.a24.bas : an('a23', 1.0) + 0.05)) kam3(kam, t, [['a23', { p: [6.6, 0.45, -22.9], b: [0.5, 1.2, -23.6], fov: 54 }], [V.a23.bas + 0.1, { p: [7.0, 0.4, -22.7], b: [0.5, 2.6, -23.6], fov: 58 }, 7]]);
        else if (t < V.a25.bas) { d.odak = yuzKamera(kam, miro, 1.05, 0.28, 0.0, 32); isikla(miro); }
        else if (t < V.h26.bas) sabitKam(kam, [-0.9, 1.05, -24.0], [HS[0], OTURAK + 0.75, HS[1]], 46);
        else if (t < (V.a27 || V.a28).bas) { d.odak = yuzKamera(kam, hesen, 1.25, 0.32, -0.12, 32); isikla(hesen, -0.6, -0.7, 0.5); }
        else if (V.a27 && t < V.a28.bas) kam3(kam, t, [['a27', { p: [6.8, 1.0, -21.6], b: [0.5, 2.3, -23.6], fov: 54 }], [V.a27.bas + 0.1, { p: [6.5, 1.0, -21.9], b: [0.5, 2.3, -23.6], fov: 52 }, 5]]);
        else if (t < V.a29.bas) kam3(kam, t, [['a28', { p: [7.0, 0.4, -22.7], b: [0.5, 2.6, -23.6], fov: 58 }], [V.a28.bas + 0.1, { p: [6.6, 0.45, -22.9], b: [0.5, 1.0, -23.8], fov: 52 }, 6]]);
        else { d.odak = yuzKamera(kam, miro, lerp(1.25, 0.95, ara(t, V.a29.bas, V.a29.bit)), 0.28, 0.0, 32); isikla(miro); }
      }
    } else if (sid === 'sibe') {
      d.mod('safak');
      const g = ara(t, V.a35.bas + 0.2, V.a35.bit + 0.4);
      const yur = yolda(hesen, [[0.9, -7.6], [0.3, -4.0], [-0.2, 4.0]], g, 1, t); hesen.poz({ kirp: false }); if (yur) hesen.yuru(t * 2 * Math.PI * 0.9, 0.8);
      yer(miro, 0.65, -8.55, 0.1); miro.poz({ kirp: kirp(t, 3) });
      sabitKam(kam, [2.3, 1.6, -8.55], [0.1, 1.35, -1.5], 44);
    }
  };
  return d;
};
const kamUp = (kam) => { if (kam.up.y !== 1) kam.up.set(0, 1, 0); };

// ===================================================================================================== DEĞİRMENİN İÇİ
const hundir = (r) => {
  const d = hundirKur(r);
  d.bicakYok = true; d.sandikVar = true; d.maxblur = 0.006;
  const dolgu = new THREE.PointLight('#ffb070', 0, 3, 2); d.sahne.add(dolgu);
  const { miro, hesen, fener, elBicak, kapakG, kilitG, halka, lambaIsik, alev, huzme, SANDIK } = d;
  // Miro yatakta oturur, Hesen bileğini tutar: eller buluşsun diye Hesen'i kaydır, kolunu indir/kaldır
  const tutus = (t, hAgiz, mAgiz) => {
    otur(miro, -1.55, 0.47, 1.2, Math.PI / 2, -1.5);
    miro.poz({ agiz: mAgiz, kirp: kirp(t, 5), solX: -1.05, solZ: -0.15, solDirsek: -0.55, sagX: 0.25, sagZ: 0.3, basY: 0.15, basX: -0.12, govdeX: -0.12 });
    miro.e.bacaklar.forEach((b) => { b.rotation.x = -1.5; });
    yer(hesen, -0.72, 1.12, -Math.PI / 2);
    hesen.poz({ agiz: hAgiz, kirp: kirp(t, 11), sagX: -1.05, sagZ: 0.12, sagDirsek: -0.25, solX: -0.35, solDirsek: -0.5, govdeX: 0.22, basX: 0.08 });
    fener.kok.visible = true;
    for (let i = 0; i < 5; i++) {
      miro.kok.updateMatrixWorld(true); hesen.kok.updateMatrixWorld(true);
      miro.e.kolSol.el.getWorldPosition(v3); hesen.e.kolSag.el.getWorldPosition(v4);
      hesen.kok.position.x += v3.x - v4.x; hesen.kok.position.z += v3.z - v4.z;
      hesen.e.kolSag.omuz.rotation.x -= (v3.y - v4.y) * 1.6;
    }
  };
  const ikili = (kam) => sabitKam(kam, [-1.2, 1.35, -0.95], [-1.1, 1.15, 1.15], 50);
  d.guncelle = (t, sid) => {
    d.temel(t); dolgu.intensity = 0; kamUp(d.kamera);
    const kam = d.kamera, mAgiz = konusma('miro', t), hAgiz = konusma('hesen', t);
    const gece = ['kesit', 'sev', 'veger'].includes(sid);
    d.mod(gece ? 'gece' : 'sabah');
    if (sid === 'kesit') {
      lambaIsik.intensity = 5; d.pozlama = 1.15;
      tutus(t, hAgiz, 0);
      if (t < V.k0.sesBas - 0.05) kam3(kam, t, [[0, { p: [-1.25, 1.3, -1.25], b: [-1.1, 1.2, 1.15], fov: 50 }], [0.05, { p: [-1.2, 1.3, -0.95], b: [-1.1, 1.18, 1.15], fov: 50 }, 1.2]]);
      else d.odak = yuzKamera(kam, hesen, 1.25, -0.3, -0.12, 32);
    } else if (sid === 'roj') {
      yer(hesen, 0.95, -1.35, bakis(0.95, -1.35, 0.3, -1.2)); hesen.poz({ kirp: kirp(t, 11), solX: -0.6, sagX: -0.6, govdeX: 0.25 });
      yer(miro, -1.25, 0.55, bakis(-1.25, 0.55, 0.6, 1.6));
      const sakla = ara(t, an('a5', 0.35), an('a5', 0.65));
      miro.poz({ kirp: kirp(t, 3), sagX: lerp(-0.9, -0.2, sakla), sagZ: lerp(0.1, -0.35, sakla), sagDirsek: lerp(-0.9, -1.6, sakla), basX: lerp(0.4, 0.05, sakla), basY: t > an('a5', 0.7) ? -0.5 : 0 });
      elBicak.visible = sakla < 0.95;
      kam3(kam, t, [['a5', { p: [0.45, 1.5, 2.0], b: [-1.25, 1.2, 0.55], fov: 40 }], [V.a5.bas + 0.1, { p: [0.25, 1.45, 1.8], b: [-1.25, 1.2, 0.55], fov: 38 }, 5]]);
    } else if (sid === 'sev') {
      const yan = ara(t, an('a16', 0.15), an('a16', 0.3));
      lambaIsik.intensity = 2 + 12 * yan; alev.visible = yan > 0.02; d.pozlama = 1.2; fener.kok.visible = true;
      miro.kok.visible = true; miro.kok.position.set(-1.55, 0.42, 2.05); miro.kok.rotation.set(-Math.PI / 2, 0, 0);
      miro.poz({ kirp: kirp(t, 5), basY: 0.55, solX: 0.1, sagX: 0.1 });
      const git = ara(t, an('a16', 0.45), an('a16', 0.95));
      if (t < V.h17.bas) {
        const yur = yolda(hesen, [[-1.85, 0.85], [-0.4, 1.3], [1.1, 2.0]], git, 1, t);
        if (git === 0) hesen.kok.rotation.y = -Math.PI / 2;
        hesen.poz({ kirp: kirp(t, 11), sagX: git === 0 ? -1.7 : 0.05, sagDirsek: git === 0 ? -0.5 : -0.15, solX: -0.25, solDirsek: -0.5 });
        if (yur) hesen.yuru(t * 2 * Math.PI * 0.9, 0.8);
        d.kapiAc(ara(t, an('a16', 0.85), V.a16.bit));
        kam3(kam, t, [['a16', { p: [-0.2, 1.6, -1.6], b: [-2.0, 1.5, 0.9], fov: 46 }], [an('a16', 0.45), { p: [-0.4, 1.6, -1.7], b: [1.0, 1.3, 2.3], fov: 48 }, 1.6]]);
      } else {
        yer(hesen, 1.1, 2.05, Math.PI + 0.35); d.kapiAc(1);
        hesen.poz({ agiz: hAgiz, kirp: kirp(t, 11), solX: -0.25, solDirsek: -0.5, basY: 0.3 });
        if (t < an('h17', 0.45)) sabitKam(kam, [-1.25, 0.95, 1.55], [1.1, 1.55, 2.1], 42);
        else d.odak = yuzKamera(kam, hesen, 1.9, 0.3, -0.2, 34);
      }
    } else if (sid === 'veger') {
      lambaIsik.intensity = 5; d.pozlama = 1.15;
      if (t < V.a31.bas) {
        const g = ara(t, V.a30.bas + 0.1, an('a30', 0.45));
        if (g < 1) { const yur = yolda(miro, [[1.1, 2.7], [0.2, 1.8], [-1.1, 1.3]], g, 1, t); miro.poz({ kirp: false }); if (yur) miro.yuru(t * 2 * Math.PI * 1.8, 1.2); }
        else { miro.kok.visible = true; miro.kok.position.set(-1.55, 0.42, 2.05); miro.kok.rotation.set(-Math.PI / 2, 0, 0); miro.poz({ kirp: false, basY: 0.3 }); }
        d.kapiAc(1 - ara(t, an('a30', 0.4), an('a30', 0.55)));
        kam3(kam, t, [['a30', { p: [-1.4, 1.5, -1.2], b: [0.9, 1.2, 2.3], fov: 50 }], [an('a30', 0.45), { p: [-0.5, 1.4, 0.2], b: [-1.55, 0.55, 1.9], fov: 46 }, 1.0]]);
      } else if (t < V.h32.bas) {
        const g = ara(t, an('a31', 0.1), an('a31', 0.6));
        d.kapiAc(ara(t, V.a31.bas, an('a31', 0.15)));
        if (g < 1) {
          otur(miro, -1.55, 0.47, 1.2, Math.PI / 2, -1.5); miro.poz({ kirp: false, basY: 0.5, solX: -0.4, solDirsek: -0.6 }); miro.e.bacaklar.forEach((b) => { b.rotation.x = -1.5; });
          const yur = yolda(hesen, [[1.1, 2.6], [0.2, 1.6], [-0.7, 1.12]], g, 1, t); hesen.poz({ kirp: false, solX: -0.35, solDirsek: -0.5 }); fener.kok.visible = true; if (yur) hesen.yuru(t * 2 * Math.PI, 0.9);
          sabitKam(kam, [-1.75, 1.0, 0.2], [0.8, 1.4, 2.2], 46);
        } else { tutus(t, hAgiz, mAgiz); ikili(kam); }
      } else {
        tutus(t, hAgiz, mAgiz);
        if (t >= (V.a34 ? an('a34', 0.6) : an('m33', 1.0) + 0.1)) { miro.e.kolSol.omuz.rotation.x = -0.3; hesen.e.kolSag.omuz.rotation.x = -0.15; }
        if (t < V.m33.bas) d.odak = yuzKamera(kam, hesen, 1.25, -0.3, -0.12, 32);
        else if (t < (V.a34 ? V.a34.bas : an('m33', 1.0) + 0.1)) d.odak = yuzKamera(kam, miro, 1.1, 0.6, 0.0, 32);
        else ikili(kam);
      }
      fener.titre(t);
    } else if (sid === 'sindoq' || sid === 'derR' || sid === 'kapanis') {
      d.pozlama = 1.0;
      huzme.target.position.set(SANDIK[0] - 0.2, 0.3, SANDIK[1]); huzme.intensity = 22;
      const [SX, SZ] = SANDIK;
      if (sid === 'sindoq' && t < V.a37.bas) {
        const g = ara(t, an('a36', 0.3), an('a36', 0.85));
        const yur = yolda(miro, [[-0.6, 1.6], [0.9, 1.25], [SX - 0.62, SZ]], g, 1, t); miro.poz({ kirp: kirp(t, 3), basX: 0.2 }); if (yur) miro.yuru(t * 2 * Math.PI * 1.1, 0.9);
      } else {
        yer(miro, SX - 0.62, SZ, Math.PI / 2, -0.38);
        const donus = sid !== 'sindoq' ? (V.a40 ? ara(t, an('a40', 0.4), an('a40', 0.9)) : ara(t, V.h41.bas + 0.2, V.h41.sesBas)) : 0;
        miro.poz({ kirp: kirp(t, 3), govdeX: 0.35, sagX: -0.9, sagDirsek: -0.6, solX: -0.7, solDirsek: -0.5, basX: 0.35 * (1 - donus), basY: -1.0 * donus });
        miro.e.bacaklar.forEach((b) => { b.rotation.x = -0.9; });
        elBicak.visible = sid === 'sindoq' && t < V.a38.bas;
      }
      const kilitAcik = ara(t, an('a37', 0.6), an('a37', 0.8));
      halka.position.y = 0.035 + 0.025 * kilitAcik; kilitG.rotation.x = 0.5 * kilitAcik;
      const kapak = sid !== 'sindoq' ? 1 : ara(t, V.a38.bas, V.a38.bas + 0.9);
      kapakG.rotation.z = -1.6 * yumus(kapak); kilitG.visible = kapak < 0.05;
      if (sid !== 'sindoq') {
        yer(hesen, 1.1, 2.55, Math.PI); hesen.poz({ agiz: hAgiz, kirp: kirp(t, 11) }); d.kapiAc(sid === 'kapanis' ? 1 : V.a40 ? ara(t, V.a40.bas, an('a40', 0.6)) : ara(t, V.h41.bas, V.h41.sesBas - 0.2));
      }
      if (sid === 'sindoq') {
        if (t < V.a37.bas) kam3(kam, t, [['a36', { p: [-0.9, 1.6, -0.3], b: [2.0, 0.45, 1.15], fov: 46 }], [V.a36.bas + 0.1, { p: [-0.6, 1.5, -0.2], b: [2.0, 0.42, 1.15], fov: 42 }, 4]]);
        else if (t < V.a38.bas) { sabitKam(kam, [1.5, 1.08, 0.5], [SX - 0.29, 0.38, SZ], 42); dolgu.position.set(1.68, 0.62, 0.82); dolgu.intensity = 1.6; }
        else if (t < V.a39.bas) { sabitKam(kam, [SX - 0.55, 1.15, SZ - 0.15], [SX, 0.25, SZ], 42); dolgu.position.set(SX - 0.1, 0.95, SZ); dolgu.intensity = 1.2; }
        else {
          // yaka yakın çekim: yukarıdan, yazı düz okunsun (kamera "yukarı"sı −x)
          kam.up.set(-1, 0, 0); dolgu.position.set(SX - 0.3, 0.9, SZ); dolgu.intensity = 0.35;
          const z = lerp(0.7, 0.55, ara(t, V.a39.bas, V.a39.bit));
          sabitKam(kam, [SX - 0.13, 0.26 + z, SZ + 0.05], [SX - 0.13, 0.26, SZ + 0.05], 34);
        }
      } else if (sid === 'derR') {
        if (t < (V.a40 ? V.h41.bas : V.h41.sesBas)) sabitKam(kam, [SX - 0.25, 0.75, SZ - 0.9], [1.1, 1.3, 2.5], 44);
        else kam3(kam, t, [['h41', { p: [0.9, 1.3, 0.2], b: [1.1, 1.7, 2.5], fov: 40 }], [V.h41.bas + 0.1, { p: [1.0, 1.4, 0.9], b: [1.1, 1.75, 2.5], fov: 38 }, 5]]);
      } else kam3(kam, t, [['kapanis', { p: [1.0, 1.4, 0.9], b: [1.1, 1.75, 2.5], fov: 38 }], [V.kapanis.bas + 0.1, { p: [1.05, 1.45, 1.35], b: [1.1, 1.75, 2.5], fov: 36 }, 6]]);
    }
  };
  return d;
};

const DUNYA = { kesit: 'hundir', efsane: 'bogaz', baslik: 'bogaz', roj: 'hundir', yol: 'bogaz', as: 'bogaz', sev: 'hundir', pey: 'bogaz', zinar: 'bogaz', veger: 'hundir', sibe: 'bogaz', sindoq: 'hundir', derR: 'hundir', kapanis: 'hundir' };
const KUR = { bogaz, hundir };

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
      <div key={i} style={{ width: 84, height: 84, borderRadius: 42, border: '3px solid rgba(255,255,255,0.85)', background: i === n ? '#d93a2b' : 'rgba(0,0,0,0.35)', opacity: i === n ? 1 : 0.3, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONT, fontWeight: 900, fontSize: 44, color: '#fff', boxShadow: '0 4px 18px rgba(0,0,0,0.6)' }}>{i}</div>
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
      <div style={{ position: 'absolute', top: 960, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, fontWeight: 600, fontSize: 46, color: '#e9e2d0', opacity: alt }}>Beşa 2 · Kevirê Reş</div>
      <div style={{ position: 'absolute', top: 1022, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, fontWeight: 500, fontStyle: 'italic', fontSize: 28, color: 'rgba(255,255,255,0.65)', opacity: alt }}>Kara Taş</div>
    </AbsoluteFill>
  );
};

// ortam sesleri neredeyse sıfır (kullanıcı, 2026-12-08: anlatım net duyulsun)
const SU = { efsane: 0.02, baslik: 0.01, yol: 0.02, as: 0.03, pey: 0.03, zinar: 0.04, sibe: 0.02, kesit: 0.01, roj: 0.01, sev: 0.01, veger: 0.01, sindoq: 0.01, derR: 0.01, kapanis: 0.01 };
const CARK = { yol: 0.01, as: 0.02, pey: 0.02, sibe: 0.01, kesit: 0.01, roj: 0.01, sev: 0.01, veger: 0.01, sindoq: 0.01, derR: 0.01 };
const Ortam = () => (
  <>
    <Audio src={staticFile('efekt/irmak.wav')} volume={(fr) => (SU[sahneAn(fr / FPS).id] ?? 0) * interpolate(fr / FPS, [0, 1, M.SURE / FPS - 1, M.SURE / FPS], [0, 1, 1, 0], KIS)} />
    <Audio src={staticFile('efekt/cark.wav')} volume={(fr) => (CARK[sahneAn(fr / FPS).id] ?? 0)} />
  </>
);

const Bilesen = ({ yalin = false, sessiz = false, yalnizSes = false, yatay = false }) => {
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
      {s.id === 'gecis' && !yalin && <KancaYazi yazi={SENARYO.kanca.yazi} yaziTr={SENARYO.kanca.yaziTr} op={interpolate(t, [V.k1.bas + 0.15, V.k1.bas + 0.5, V.k1.bit - 0.35, V.k1.bit], [0, 1, 1, 0], KIS)} />}
      {s.id === 'baslik' && (yatay ? <AbsoluteFill style={{ top: -330, bottom: 'auto', height: 1920 }}><Baslik t={t} bas={V.baslik.bas} /></AbsoluteFill> : <Baslik t={t} bas={V.baslik.bas} />)}
      {s.id === 'kapanis' && <KapanisKart t={t} bas={V.kapanis.bas} dbAn={V.kapanis.sesBas - V.kapanis.bas} soru={SENARYO.kanca.soru} soruTr={SENARYO.kanca.soruTr} sonraki="BEŞA 3" />}
      {!yalin && etiket && <IsimEtiketi ad={etiket.ad} tr={etiket.tr} op={etiketOp} yatay={yatay} />}
      {!yalin && kural > 0 && <KuralSayisi n={kural} op={Math.min(interpolate(t, [v.bas, v.bas + 0.3], [0, 1], KIS), interpolate(t, [v.bit - 0.3, v.bit], [1, 0], KIS))} />}
      {!yatay && <UstBaslik stil={2} op={yazi ? 1 : 0} bolum={2} hikaye="Ez ji te natirsim" />}
      {!yalin && s.id !== 'kapanis' && (yatay ? <AltyaziYatay t={t} /> : <AltyaziSinema t={t} />)}
      {!sessiz && <><Sesler /><Ortam /></>}
    </AbsoluteFill>
  );
};
return { Bilesen, SURE: M.SURE };
};
const KISA = surum(SENARYO_KISA, { ...sesVeri, klipler: { ...sesVeri.klipler, ...kisaVeri.klipler } });
const TAM = surum(SENARYO, sesVeri);
export const Natirsim2 = KISA.Bilesen;
export const NS2_SURE = KISA.SURE;
export const Natirsim2Tam = TAM.Bilesen;
export const NS2_TAM_SURE = TAM.SURE;
