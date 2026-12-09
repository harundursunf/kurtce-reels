import React from 'react';
// Ez ji te natirsim · Beşa 4 · SON BÖLÜM · sinema stili 3B. Dünyalar ortak (dunyalar.js). BOĞAZ: kesit = 1. bölümün açılışı (aynı yer,
// aynı kamera), tas (unsuz taş), cik (Miro meşaleyle çıkar), yol (fenerli Gulîzer, gölge yükselir), doruk (Miro araya girer, meşale
// söner, karanlık, kırağıda tilki izleri, "Ez ji te natirsim", gölge kara tilkiye dönüşüp kaçar), aksam (Miro taşa un koyar), sibe (son B:
// un el değmemiş, izler köye gider), dawi + kapanış (DawiKart). HUNDIR: yatak (Hesen yatakta, öğüt), sabah (Gulîzer gömleği alır).
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import sesVeri from '../veri/natirsim-04-ses.json';
import { SENARYO, ISIM } from '../senaryo/natirsim-04.js';
import { FPS } from '../zaman.js';
import { motor, KIS, lerp } from '../derzi/motor.jsx';
import { UstBaslik, MONT } from '../derzi/YaziKatmani.jsx';
import { F } from '../stiller/ortak.jsx';
import { THREE } from '../uc/temel.jsx';
import { Fener } from '../uc/esyalar3.jsx';
import { ekle, std, fbm } from '../stiller3/sahneAs.js';
import { ara, kirp, yonu, kam3Yap, KancaYazi, DawiKart } from '../dengedayike/ortak3b.jsx';
import { bogazKur, hundirKur, kirasDoku } from './dunyalar.js';
import { Gulizer } from './kisiler4.js';
import { UcSinema } from './UcSinema.jsx';

const M = motor(SENARYO, sesVeri, { ISIM, DIS: ['efsane', 'baslik', 'dawi', 'kapanis'] });
const { V, konusma, sahneAn, AltyaziSinema, AltyaziYatay, Sesler } = M;
export const NS4_SURE = M.SURE;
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
const yat = (k, x, y, z, ry = 0) => { k.kok.visible = true; k.kok.position.set(x, y, z); k.kok.rotation.set(-Math.PI / 2, ry, 0); };
const bakis = (x1, z1, x2, z2) => yonu([x1, z1], [x2, z2]);
const yolda = (k, pts, g) => {
  const n = pts.length - 1, s = Math.min(n - 1e-6, Math.max(0, g * n)), i = Math.floor(s), f = s - i;
  const [x1, z1] = pts[i], [x2, z2] = pts[i + 1];
  yer(k, lerp(x1, x2, f), lerp(z1, z2, f), bakis(x1, z1, x2, z2));
  return g > 0 && g < 1;
};
const kamUp = (kam) => { if (kam.up.y !== 1) kam.up.set(0, 1, 0); };

// küçük kara tilki (Reşê Şevê'nin gerçek boyu): gövde, baş, burun, kulaklar, parlayan gözler, gür kuyruk, dört bacak. Ön yüz +z.
const Tilki = () => {
  const kok = new THREE.Group(); const m = std({ color: '#1c1719', roughness: 0.5 });
  ekle(kok, new THREE.SphereGeometry(0.12, 16, 12), m, [0, 0.22, 0], [0, 0, 0], [0.85, 0.8, 2.0]);
  const bas = new THREE.Group(); bas.position.set(0, 0.3, 0.25); kok.add(bas);
  ekle(bas, new THREE.SphereGeometry(0.075, 14, 10), m, [0, 0, 0], [0, 0, 0], [1, 0.9, 1.1]);
  ekle(bas, new THREE.ConeGeometry(0.035, 0.12, 10), m, [0, -0.015, 0.1], [Math.PI / 2, 0, 0]);
  [-1, 1].forEach((k) => {
    ekle(bas, new THREE.ConeGeometry(0.03, 0.09, 6), m, [k * 0.042, 0.075, -0.01], [0, 0, k * -0.25]);
    ekle(bas, new THREE.SphereGeometry(0.009, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffd27a' }), [k * 0.032, 0.018, 0.062], [0, 0, 0], null, false);
  });
  const kuyruk = new THREE.Group(); kuyruk.position.set(0, 0.25, -0.22); kok.add(kuyruk);
  ekle(kuyruk, new THREE.SphereGeometry(0.06, 12, 8), m, [0, -0.02, -0.17], [0, 0, 0], [0.9, 0.9, 2.6]);
  const bacaklar = [[-0.055, 0.13], [0.055, 0.13], [-0.055, -0.12], [0.055, -0.12]].map(([x, z]) => {
    const g = new THREE.Group(); g.position.set(x, 0.2, z); kok.add(g);
    ekle(g, new THREE.CylinderGeometry(0.014, 0.012, 0.2, 6), m, [0, -0.1, 0]); return g;
  });
  const kos = (faz) => { bacaklar.forEach((b, i) => { b.rotation.x = Math.sin(faz + (i % 2 ? 0 : Math.PI) + (i > 1 ? Math.PI / 2 : 0)) * 0.7; }); kuyruk.rotation.x = 0.25 + Math.sin(faz * 0.5) * 0.15; kok.position.y = Math.abs(Math.sin(faz)) * 0.04; };
  return { kok, kos };
};
// kırağı: ay ışığında yer yer beyazlayan toprak (saydam gürültü dokusu)
const qiravDoku = () => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const n = fbm(x / 26, y / 26, 4), a = Math.max(0, Math.min(1, (n - 0.42) * 3.2)) * 0.55; const i = (y * 256 + x) * 4; im.data[i] = 226; im.data[i + 1] = 232; im.data[i + 2] = 240; im.data[i + 3] = a * 255; }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return t;
};

// ===================================================================================================== BOĞAZ
const bogaz = (r) => {
  const d = bogazKur(r);
  d.maxblur = 0.006;
  const dolgu = new THREE.PointLight('#7f95d8', 0, 3, 2); d.sahne.add(dolgu);
  const { miro, hesen, gulizer, rs, mesale, un, unTozu, izler, izler2 } = d;
  const qIz = izler2.clone(); qIz.renderOrder = 6; d.sahne.add(qIz); // kırağıya basılmış koyu tilki izleri
  const gFener = Fener({ guc: 5, menzil: 8 }); gulizer.e.kolSol.el.add(gFener.kok); gFener.kok.position.set(0, -0.06, 0.02);
  const yerFener = Fener({ guc: 3, menzil: 6 }); d.sahne.add(yerFener.kok);
  const tilki = Tilki(); d.sahne.add(tilki.kok);
  const qirav = ekle(d.sahne, new THREE.PlaneGeometry(9, 12), new THREE.MeshStandardMaterial({ map: qiravDoku(), transparent: true, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), [-1.2, 0.015, -1.8], [-Math.PI / 2, 0, 0], null, false);
  // köye giden izler (son B): 1. bölümün tilki izi dokusu, patika boyunca
  const izYolu = [[0.3, -6.9], [0.15, -5.9], [0.35, -4.9], [0.2, -3.9], [0.3, -2.9]].map(([x, z], i) => { const m = izler.clone(); m.position.set(x, 0.03, z); m.rotation.set(-Math.PI / 2, 0, Math.PI + (i % 2 ? 0.08 : -0.06)); m.scale.setScalar(1.6); m.renderOrder = 6; d.sahne.add(m); return m; });
  const RS = [-2.55, -5.4], MIRO_D = [0.55, 0.7], GUL_D = [0.9, 2.6];
  // izler toprağın gerçek yüksekliğine otursun (zemin gürültüyle kabarık; düz düzlem altta kalıyordu)
  const zemin = d.sahne.children.find((o) => o.isMesh && o.geometry?.parameters?.width === 6.2 && o.geometry?.parameters?.height === 90);
  const isin = new THREE.Raycaster(); d.sahne.updateMatrixWorld(true);
  const yerY = (x, z) => { isin.set(new THREE.Vector3(x, 3, z), new THREE.Vector3(0, -1, 0)); const h = zemin ? isin.intersectObject(zemin, false)[0] : null; return (h ? h.point.y : 0.12) + 0.012; };
  izYolu.forEach((m) => { m.position.y = yerY(m.position.x, m.position.z); });
  const QIZ = [0.05, -0.3]; const qizY = Math.max(yerY(QIZ[0], QIZ[1]), yerY(QIZ[0] - 0.4, QIZ[1] - 0.6), yerY(QIZ[0] + 0.4, QIZ[1] + 0.6));
  d.guncelle = (t, sid) => {
    d.temel(t); dolgu.intensity = 0; kamUp(d.kamera);
    tilki.kok.visible = false; yerFener.kok.visible = false; gFener.kok.visible = false; gFener.titre(t); yerFener.titre(t);
    qirav.visible = false; izYolu.forEach((m) => { m.visible = false; }); qIz.visible = false;
    const kam = d.kamera, mAgiz = konusma('miro', t) + konusma('arsivM', t), gAgiz = konusma('gulizer', t);
    const mesaleYak = (yanik) => { mesale.kok.visible = true; mesale.isik.visible = yanik; mesale.kok.children.forEach((c) => { if (c.isSprite) c.visible = yanik; }); };
    if (sid === 'kesit') {
      // 1. bölümün açılışının aynısı
      d.mod('gece'); rs.kok.visible = true; rs.opak(1); un.visible = unTozu.visible = false; qirav.visible = true;
      yer(miro, ...MIRO_D, bakis(...MIRO_D, ...RS));
      miro.poz({ solX: -1.35, solZ: -0.42, solDirsek: -0.45, sagX: 0.18, sagZ: 0.12, sagDirsek: -0.35, basX: -0.22, basY: 0.1, agiz: mAgiz, kirp: kirp(t, 3) });
      const sondu = t > V.k0.bit - 0.55; mesaleYak(!sondu);
      if (t < V.k0.sesBas + 0.3) kam3(kam, t, [[0, { p: [1.9, 1.5, 4.6], b: [-1.0, 2.1, -4.5], fov: 50 }], [0.05, { p: [1.6, 1.45, 3.9], b: [-1.0, 2.2, -4.5], fov: 50 }, 2]]);
      else {
        const odak = yuzKamera(kam, miro, 0.85, 0.45, -0.06, 30);
        miro.e.bas.getWorldPosition(v3); const ry = miro.kok.rotation.y;
        dolgu.position.set(v3.x + Math.cos(ry) * 0.9 + Math.sin(ry) * 0.5, v3.y + 0.25, v3.z - Math.sin(ry) * 0.9 + Math.cos(ry) * 0.5); dolgu.intensity = sondu ? 0.3 : 1.2;
        d.pozlama = 0.36; d.odak = odak;
      }
    } else if (sid === 'efsane' || sid === 'baslik') {
      d.mod('gece'); d.pozlama = 1.15; qirav.visible = true;
      kam3(kam, t, [
        ['n1', { p: [5.5, 6.0, 6.0], b: [0.5, 1.0, -10], fov: 50 }],
        [V.n1.bas + 0.1, { p: [4.8, 5.2, 3.6], b: [0.5, 1.0, -10], fov: 50 }, 2.5],
        ['n2', { p: [2.2, 1.7, 0.6], b: [-2.3, 2.6, -5.5], fov: 50 }, 0.6],
        [V.n2.bas + 0.7, { p: [1.8, 1.5, 0.0], b: [-2.3, 2.8, -5.5], fov: 48 }, 5],
        ['baslik', { p: [5.5, 6.0, 6.0], b: [0.5, 1.0, -10], fov: 50 }, 0.3],
      ]);
    } else if (sid === 'tas') {
      d.mod('gece'); d.pozlama = 1.2; un.visible = unTozu.visible = false; d.lamba(0.5); qirav.visible = true; d.kanatG.rotation.y = 0;
      kam3(kam, t, [['a5', { p: [1.7, 1.35, -6.3], b: [0.3, 0.45, -8.7], fov: 42 }], [V.a5.bas + 0.1, { p: [1.5, 1.25, -6.6], b: [0.3, 0.45, -8.7], fov: 40 }, 5]]); dolgu.position.set(0.9, 1.3, -7.4); dolgu.intensity = 0.8;
    } else if (sid === 'cik') {
      d.mod('gece'); d.pozlama = 1.2; un.visible = unTozu.visible = false; qirav.visible = true;
      const g = ara(t, an('a10', 0.55), V.a10.bit);
      if (yolda(miro, [[1.1, -9.3], [0.6, -7.4]], g)) miro.yuru(t * 2 * Math.PI * 1.1, 0.9);
      miro.poz({ kirp: kirp(t, 3), solX: -1.2, solDirsek: -0.5 }); if (g > 0 && g < 1) miro.yuru(t * 2 * Math.PI * 1.1, 0.9);
      if (g === 0) miro.kok.visible = false;
      mesaleYak(true);
      sabitKam(kam, [-1.0, 1.4, -5.3], [0.9, 1.2, -8.9], 44);
    } else if (sid === 'yol' || sid === 'doruk') {
      d.mod('gece'); qirav.visible = true; un.visible = unTozu.visible = false;
      // Gulîzer köy yolundan iner (a11–a12), gölgeyi görünce durur (a13), fener düşer (g14)
      const gin = ara(t, V.a11.bas, an('a12', 0.95));
      yolda(gulizer, [[-0.2, 9.0], [0.4, 5.0], GUL_D], gin); if (gin > 0 && gin < 1) gulizer.yuru(t * 2 * Math.PI, 0.7);
      if (gin >= 1) gulizer.kok.rotation.y = bakis(...GUL_D, ...RS);
      const dustu = t > V.g14.bit - 0.5;
      gulizer.poz({ agiz: gAgiz, kirp: kirp(t, 7), solX: dustu ? 0.0 : -0.4, solDirsek: -0.5, sagX: t >= V.g14.bas ? -0.9 : 0.05, sagDirsek: -1.2, basX: t >= V.a13.bas ? -0.12 : 0.05 });
      gFener.kok.visible = !dustu; if (dustu) { yerFener.kok.visible = true; yerFener.kok.position.set(GUL_D[0] + 0.1, 0.16, GUL_D[1] - 0.2); }
      // gölge: a13'te yükselir, a15–a16 büyür, a27'de küçülür → tilki
      const gb = t < V.a13.bas ? 0 : t < V.a15.bas ? lerp(0.1, 0.55, yumus(ara(t, V.a13.bas + 0.2, V.a13.bit))) : t < V.a27.bas ? lerp(0.55, 1.0, yumus(ara(t, V.a15.bas, V.a16.bit))) : lerp(1.0, 0.03, yumus(ara(t, an('a27', 0.05), an('a27', 0.42))));
      rs.kok.visible = gb > 0.04; rs.kok.position.set(RS[0], 0, RS[1]); rs.kok.scale.setScalar(gb);
      if (t >= V.a27.bas) rs.opak(1 - ara(t, an('a27', 0.3), an('a27', 0.45)));
      // Miro: a15'te koşarak Gulîzer'le gölgenin arasına girer
      const kos = ara(t, V.a15.bas + 0.1, an('a15', 0.95));
      if (sid === 'doruk' || t >= V.a15.bas) {
        if (kos < 1) { yolda(miro, [[0.6, -7.4], [0.2, -3.0], MIRO_D], kos); miro.yuru(t * 2 * Math.PI * 1.8, 1.2); }
        else yer(miro, ...MIRO_D, bakis(...MIRO_D, ...RS));
        const sondu = t >= an('a18', 0.05);
        const egil = t >= V.a21.bas && t < V.a24.bas ? ara(t, V.a21.bas, an('a21', 0.6)) : 0, dik = t >= V.a24.bas ? 1 : 0;
        miro.poz({ agiz: mAgiz, kirp: kirp(t, 3), solX: sondu ? -0.5 : -1.35, solZ: -0.42, solDirsek: -0.45, sagX: 0.18, sagZ: 0.12, sagDirsek: -0.35, basX: lerp(-0.22, 0.6, egil) * (1 - dik) + (dik ? -0.08 : 0), basY: 0.1 * (1 - dik), govdeX: 0.12 * egil });
        if (kos < 1) miro.yuru(t * 2 * Math.PI * 1.8, 1.2);
        mesaleYak(!sondu);
      }
      // tilki: gölgenin yerinden kayalara kaçar
      if (t >= an('a27', 0.38) && t < an('a27', 0.98)) {
        const g = ara(t, an('a27', 0.38), an('a27', 0.95)); tilki.kok.visible = true;
        tilki.kok.position.set(lerp(RS[0], -3.3, g), 0, lerp(RS[1], -6.5, g)); tilki.kok.rotation.set(0, bakis(...RS, -3.3, -6.5), 0); tilki.kos(t * 22); dolgu.position.set(tilki.kok.position.x + 0.8, 0.9, tilki.kok.position.z + 0.8); dolgu.intensity = 0.8;
      }
      // ışık: meşale söner → karanlık → ay ışığı yavaşça döner
      if (sid === 'doruk' && t >= V.a18.bas) {
        const k = t < V.a19.bas ? lerp(0.9, 0.5, ara(t, V.a18.bas, V.a18.bit)) : t < V.h20.bas ? 0.12 : t < V.a21.bas ? lerp(0.12, 0.55, ara(t, V.h20.bas, V.h20.bit)) : 1.0;
        d.pozlama = 1.15 * k;
      } else d.pozlama = 1.15;
      // kameralar
      if (sid === 'yol') {
        if (t < V.a12.bas) kam3(kam, t, [['a11', { p: [0.6, 1.5, -2.8], b: [0.0, 1.1, 9.0], fov: 44 }], [V.a11.bas + 0.1, { p: [0.5, 1.45, -2.2], b: [0.0, 1.1, 8.0], fov: 42 }, 5]]);
        else if (t < V.a13.bas) { d.odak = yuzKamera(kam, gulizer, 1.35, 0.3, -0.12, 34); }
        else if (t < V.g14.bas) kam3(kam, t, [['a13', { p: [2.7, 1.5, 4.5], b: [-1.6, 1.6, -4.8], fov: 50 }], [V.a13.bas + 0.1, { p: [2.6, 1.4, 4.3], b: [-1.7, 2.4, -5.0], fov: 52 }, 4]]);
        else { d.odak = yuzKamera(kam, gulizer, 1.15, -0.3, -0.06, 32); gulizer.e.bas.getWorldPosition(v4); dolgu.color.set('#ffb070'); dolgu.position.set(v4.x - 0.2, v4.y - 0.5, v4.z - 0.4); dolgu.intensity = dustu ? 0.2 : 0.6; }
      } else {
        dolgu.color.set('#7f95d8');
        if (t < V.a16.bas) kam3(kam, t, [['a15', { p: [2.8, 1.8, 3.9], b: [-0.6, 1.3, -4.0], fov: 50 }], [V.a15.bas + 0.1, { p: [2.6, 1.7, 3.6], b: [-0.6, 1.3, -3.0], fov: 50 }, 3]]);
        else if (t < V.m17.bas) kam3(kam, t, [['a16', { p: [1.9, 1.5, 4.6], b: [-1.0, 2.1, -4.5], fov: 50 }], [V.a16.bas + 0.1, { p: [1.6, 1.45, 3.9], b: [-1.0, 2.6, -4.5], fov: 52 }, 4]]);
        else if (t < V.a18.bas) {
          const odak = yuzKamera(kam, miro, 0.85, 0.45, -0.06, 30); miro.e.bas.getWorldPosition(v3); const ry = miro.kok.rotation.y;
          dolgu.color.set('#ffb070'); dolgu.position.set(v3.x + Math.cos(ry) * 0.9 + Math.sin(ry) * 0.5, v3.y + 0.25, v3.z - Math.sin(ry) * 0.9 + Math.cos(ry) * 0.5); dolgu.intensity = 1.2;
          d.pozlama = 0.36; d.odak = odak;
        } else if (t < V.a21.bas) { d.odak = yuzKamera(kam, miro, 1.2, 0.4, -0.05, 34); miro.e.bas.getWorldPosition(v4); dolgu.position.set(v4.x - 0.6, v4.y + 0.6, v4.z - 0.6); dolgu.intensity = t < V.h20.bas ? 0.05 : 0.5; }
        else if (t < V.a22.bas) { sabitKam(kam, [2.2, 1.45, -0.05], [0.55, 1.25, 0.7], 34); dolgu.position.set(1.6, 1.8, 0.3); dolgu.intensity = 0.7; }
        else if (t < V.a23.bas) { qIz.visible = true; qIz.position.set(QIZ[0], qizY, QIZ[1]); qIz.rotation.set(-Math.PI / 2, 0, 0.467); qIz.scale.setScalar(3.4); sabitKam(kam, [0.85, 1.05, 0.75], [-0.05, 0.0, -0.55], 40); dolgu.position.set(0.3, 1.2, 0.2); dolgu.intensity = 1.0; }
        else if (t < V.a24.bas) kam3(kam, t, [['a23', { p: [2.4, 0.5, 1.2], b: [-2.3, 2.4, -5.2], fov: 52 }], [V.a23.bas + 0.1, { p: [2.5, 0.45, 1.4], b: [-2.3, 2.8, -5.2], fov: 54 }, 4]]);
        else if (t < V.m25.bas) kam3(kam, t, [['a24', { p: [2.3, 1.3, 0.1], b: [0.5, 1.35, 0.6], fov: 40 }], [V.a24.bas + 0.1, { p: [2.2, 1.35, 0.25], b: [0.5, 1.45, 0.6], fov: 38 }, 4]]);
        else if (t < V.a26.bas) { d.odak = yuzKamera(kam, miro, 1.1, 0.3, -0.04, 32); miro.e.bas.getWorldPosition(v4); dolgu.position.set(v4.x - 0.6, v4.y + 0.5, v4.z - 0.7); dolgu.intensity = 0.7; }
        else if (t < V.a27.bas) sabitKam(kam, [2.6, 1.2, 1.9], [-1.5, 1.9, -4.0], 50);
        else sabitKam(kam, [-1.3, 0.45, -3.7], [-2.9, 0.25, -6.0], 42);
      }
    } else if (sid === 'aksam') {
      d.mod('aksam'); d.pozlama = 1.0;
      const koy = ara(t, an('a30', 0.55), an('a30', 0.75));
      un.visible = unTozu.visible = koy > 0.5;
      yer(miro, 0.55, -7.85, bakis(0.55, -7.85, 0.15, -8.45));
      miro.poz({ kirp: kirp(t, 3), govdeX: 0.45 * koy, sagX: lerp(0.08, -1.0, koy), sagDirsek: -0.3, basX: 0.25 * koy });
      kam3(kam, t, [['a30', { p: [3.8, 2.2, -3.0], b: [0.6, 1.0, -8.6], fov: 44 }], [an('a30', 0.45), { p: [-0.6, 1.05, -7.35], b: [0.2, 0.4, -8.45], fov: 40 }, 1.2]]);
    } else if (sid === 'sibe') {
      d.mod('safak'); d.pozlama = 1.0; un.visible = unTozu.visible = true;
      izYolu.forEach((m) => { m.visible = true; }); qirav.visible = true;
      if (t < V.b32.bas) kam3(kam, t, [['b31', { p: [0.55, 1.5, -7.6], b: [0.15, 0.3, -8.45], fov: 36 }], [V.b31.bas + 0.1, { p: [0.45, 1.25, -7.85], b: [0.15, 0.32, -8.45], fov: 34 }, 5]]);
      else kam3(kam, t, [['b32', { p: [0.3, 1.5, -8.0], b: [0.25, 0.0, -5.0], fov: 46 }], [V.b32.bas + 0.1, { p: [0.3, 1.3, -8.1], b: [0.2, 0.6, 1.0], fov: 46 }, 5]]);
    } else if (sid === 'dawi' || sid === 'kapanis') {
      // son A (kullanıcı): izler köye gitmez; sabah taştaki un yenmiş, unun tozunda küçük pati izleri (1. bölümdeki gibi: sunu kabul edildi)
      d.mod('safak'); d.pozlama = 1.0; un.visible = false; unTozu.visible = true; d.izler2.visible = true;
      yer(miro, 1.1, -8.85, 0.2); miro.poz({ kirp: kirp(t, 3) });
      kam3(kam, t, [['n33', { p: [2.6, 1.6, -3.6], b: [0.9, 1.1, -9.0], fov: 46 }], [V.n33.bas + 0.1, { p: [4.8, 5.5, 2.6], b: [0.9, 1.0, -9.0], fov: 50 }, 14]]);
    }
  };
  return d;
};

// ===================================================================================================== DEĞİRMENİN İÇİ
const hundir = (r) => {
  const d = hundirKur(r);
  d.bicakYok = true; d.sandikVar = true; d.maxblur = 0.006;
  const { miro, hesen, kapakG, kilitG, lambaIsik, huzme } = d;
  hesen.kok.rotation.order = 'YXZ';
  const dolgu = new THREE.PointLight('#ffb070', 0, 3, 2); d.sahne.add(dolgu);
  const gulizer = Gulizer(); d.sahne.add(gulizer.kok);
  const kirasM = std({ map: kirasDoku(), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1 });
  const elKiras = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.45), kirasM); gulizer.e.kolSag.el.add(elKiras); elKiras.position.set(-0.1, -0.2, 0.08); elKiras.rotation.set(0, 0, Math.PI);
  const atel = new THREE.Group(); hesen.e.bacaklar[1].add(atel); const atelM = std({ color: '#8a6a4a', roughness: 0.9 }), sargiM = std({ color: '#d8d0bc', roughness: 1 });
  [-1, 1].forEach((k) => ekle(atel, new THREE.BoxGeometry(0.025, 0.62, 0.04), atelM, [k * 0.125, -0.42, 0]));
  [-0.2, -0.42, -0.64].forEach((y) => ekle(atel, new THREE.TorusGeometry(0.125, 0.018, 6, 16), sargiM, [0, y, 0], [Math.PI / 2, 0, 0]));
  const yerFener = Fener({ guc: 5, menzil: 7 }); d.sahne.add(yerFener.kok);
  d.guncelle = (t, sid) => {
    d.temel(t); kamUp(d.kamera); dolgu.intensity = 0; gulizer.kok.visible = false; yerFener.titre(t); kapakG.rotation.z = -1.6; kilitG.visible = false;
    const kam = d.kamera, mAgiz = konusma('miro', t), hAgiz = konusma('hesen', t), gAgiz = konusma('gulizer', t);
    yat(hesen, -1.55, 0.44, 2.25); atel.visible = true; hesen.kok.updateMatrixWorld(true); hesen.e.bas.getWorldPosition(v4);
    const hesenYuz = (dz = 0.25) => { kam.up.set(0, 0, -1); sabitKam(kam, [v4.x + 0.12, v4.y + 1.0, v4.z + dz], [v4.x, v4.y, v4.z], 36); dolgu.position.set(v4.x + 0.4, v4.y + 0.6, v4.z + 0.3); dolgu.intensity = 0.6; };
    if (sid === 'yatak') {
      d.mod('gece'); d.pozlama = 1.15; lambaIsik.intensity = 6;
      hesen.poz({ agiz: hAgiz, kirp: kirp(t, 11), basY: 0.4, solX: 0.1, sagX: 0.15 });
      yerFener.kok.visible = true; yerFener.kok.position.set(-0.85, 0.22, 1.5);
      yer(miro, -0.75, 0.95, bakis(-0.75, 0.95, -1.55, 0.6), -0.4); miro.poz({ agiz: mAgiz, kirp: kirp(t, 3), govdeX: 0.3, basX: 0.15 }); miro.e.bacaklar.forEach((b) => { b.rotation.x = -0.9; });
      if (t < V.h6.bas) sabitKam(kam, [1.4, 1.7, -0.3], [-1.3, 0.6, 1.3], 46);
      else if (t < V.m8.bas || (t >= V.h9.bas)) hesenYuz(t >= V.h9.bas ? 0.4 : 0.25);
      else { d.odak = yuzKamera(kam, miro, 0.8, 0.35, 0.02, 32); dolgu.position.copy(kam.position); dolgu.position.y += 0.3; dolgu.intensity = 0.6; }
    } else if (sid === 'sabah') {
      d.mod('sabah'); d.pozlama = 1.0; huzme.target.position.set(-1.2, 0.5, 1.2); huzme.intensity = 22;
      hesen.poz({ agiz: hAgiz, kirp: kirp(t, 11), basY: 0.5, solX: 0.1, sagX: 0.15 });
      yer(gulizer, -0.7, 1.05, bakis(-0.7, 1.05, -1.55, 0.7)); gulizer.poz({ agiz: gAgiz, kirp: kirp(t, 7), sagX: -0.45, sagDirsek: -0.9, solX: -0.35, solDirsek: -0.9, basX: 0.2 }); elKiras.visible = true;
      yer(miro, 0.4, 1.7, bakis(0.4, 1.7, -0.7, 1.05)); miro.poz({ kirp: kirp(t, 3) });
      if (t < V.g29.bas) kam3(kam, t, [['a28', { p: [1.4, 1.6, -0.5], b: [-1.0, 0.9, 1.2], fov: 46 }], [V.a28.bas + 0.1, { p: [1.3, 1.55, -0.2], b: [-1.0, 0.9, 1.2], fov: 44 }, 5]]);
      else { d.odak = yuzKamera(kam, gulizer, 1.15, 0.35, -0.04, 32); dolgu.position.copy(kam.position); dolgu.position.y += 0.3; dolgu.intensity = 0.4; }
    }
  };
  return d;
};

const DUNYA = { kesit: 'bogaz', efsane: 'bogaz', baslik: 'bogaz', yatak: 'hundir', tas: 'bogaz', cik: 'bogaz', yol: 'bogaz', doruk: 'bogaz', sabah: 'hundir', aksam: 'bogaz', sibe: 'bogaz', dawi: 'bogaz', kapanis: 'bogaz' };
const KUR = { bogaz, hundir };

// ---------------------------------------------------------------------------------------------------- yazılar
const Baslik = ({ t, bas }) => {
  const t0 = bas + 0.15;
  const p = interpolate(t, [t0, t0 + 0.45], [0, 1], KIS), alt = interpolate(t, [t0 + 0.5, t0 + 0.9], [0, 1], KIS);
  return (
    <AbsoluteFill style={{ background: 'rgba(4,5,9,0.55)' }}>
      <div style={{ position: 'absolute', top: 600, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, fontWeight: 700, fontSize: 32, letterSpacing: '0.3em', color: '#ffd36b', opacity: alt }}>HEBÛ TUNE BÛ</div>
      <div style={{ position: 'absolute', top: 660, left: 0, right: 0, textAlign: 'center', fontFamily: F.baloo, fontWeight: 800, fontSize: 128, lineHeight: 1.04, color: '#fff', opacity: p, transform: `scale(${1.3 - 0.3 * Easing.out(Easing.back(1.6))(p)})`, WebkitTextStroke: '5px #0b0b22', paintOrder: 'stroke fill', textShadow: '0 0 40px rgba(217,58,43,0.55)' }}>EZ JI TE<br />NATIRSIM</div>
      <div style={{ position: 'absolute', top: 960, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, fontWeight: 600, fontSize: 46, color: '#e9e2d0', opacity: alt }}>Beşa 4 · Beşa dawî</div>
      <div style={{ position: 'absolute', top: 1022, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, fontWeight: 500, fontStyle: 'italic', fontSize: 28, color: 'rgba(255,255,255,0.65)', opacity: alt }}>Son bölüm</div>
    </AbsoluteFill>
  );
};

// ortam sesleri neredeyse sıfır (kullanıcı, 2026-12-08)
const SU = { kesit: 0.03, efsane: 0.02, baslik: 0.01, tas: 0.02, cik: 0.02, yol: 0.02, doruk: 0.02, aksam: 0.03, sibe: 0.02, dawi: 0.03, kapanis: 0.02, yatak: 0.01, sabah: 0.01 };
const CARK = { cik: 0.01, aksam: 0.02, sibe: 0.01, dawi: 0.02, kapanis: 0.01, yatak: 0.0, sabah: 0.01 };
const Ortam = () => (
  <>
    <Audio src={staticFile('efekt/irmak.wav')} volume={(fr) => (SU[sahneAn(fr / FPS).id] ?? 0) * interpolate(fr / FPS, [0, 1, M.SURE / FPS - 1, M.SURE / FPS], [0, 1, 1, 0], KIS)} />
    <Audio src={staticFile('efekt/cark.wav')} volume={(fr) => (CARK[sahneAn(fr / FPS).id] ?? 0)} />
  </>
);

export const Natirsim4 = ({ yalin = false, sessiz = false, yalnizSes = false, yatay = false }) => {
  if (yalnizSes) return <AbsoluteFill style={{ background: '#000' }}><Sesler /><Ortam /></AbsoluteFill>;
  return <Goruntu yalin={yalin} sessiz={sessiz} yatay={yatay} />;
};
const Goruntu = ({ yalin, sessiz, yatay }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const s = sahneAn(t);
  const op = Math.max(0, Math.min(1, (t - s.bas) / 0.3, (s.bit - t) / 0.3));
  const yazi = !yalin && !['baslik', 'kapanis', 'kesit', 'gecis'].includes(s.id);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <AbsoluteFill style={{ opacity: s.id === 'kesit' ? 1 : op }}><UcSinema t={t} sid={s.id} DUNYA={DUNYA} KUR={KUR} {...(yatay ? { gen: 1920, yuk: 1080 } : {})} /></AbsoluteFill>
      {s.id === 'gecis' && !yalin && <KancaYazi yazi={SENARYO.kanca.yazi} yaziTr={SENARYO.kanca.yaziTr} op={interpolate(t, [V.k1.bas + 0.15, V.k1.bas + 0.5, V.k1.bit - 0.35, V.k1.bit], [0, 1, 1, 0], KIS)} />}
      {s.id === 'baslik' && (yatay ? <AbsoluteFill style={{ top: -330, bottom: 'auto', height: 1920 }}><Baslik t={t} bas={V.baslik.bas} /></AbsoluteFill> : <Baslik t={t} bas={V.baslik.bas} />)}
      {s.id === 'kapanis' && (yatay ? <AbsoluteFill style={{ top: -430, bottom: 'auto', height: 1920 }}><DawiKart t={t} bas={V.kapanis.bas} dbAn={V.kapanis.sesBas - V.kapanis.bas} hikaye="EZ JI TE NATIRSIM" /></AbsoluteFill> : <DawiKart t={t} bas={V.kapanis.bas} dbAn={V.kapanis.sesBas - V.kapanis.bas} hikaye="EZ JI TE NATIRSIM" />)}
      {!yatay && <UstBaslik stil={2} op={yazi ? 1 : 0} bolum={4} hikaye="Ez ji te natirsim" />}
      {!yalin && s.id !== 'kapanis' && (yatay ? <AltyaziYatay t={t} /> : <AltyaziSinema t={t} />)}
      {!sessiz && <><Sesler /><Ortam /></>}
    </AbsoluteFill>
  );
};
