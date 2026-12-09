import React from 'react';
// Ez ji te natirsim · Beşa 3 · "Şêro" · sinema stili 3B. Dünyalar 1–2. bölümle ortak (dunyalar.js). GEÇMİŞ (geçen güz; solgun, soğuk
// renk: d.gecmis): kesit/gSev (meşaleli Şêro kara taşın önünde bağırır, gölge büyür), gCok (Şêro kaçar, arka düşer; Hesen atlar,
// gömlek yırtılır), gRoj (değirmende gülen Şêro). ŞİMDİ: roj (değirmen içi sabah: Hesen anlatır), cark (gece: çark durur, dal,
// Hesen suya girer, bacağı kırılır, Miro onu çıkarır), yatak (gece: Hesen yatakta), tas (kara taşta kıpırdayan karanlık), kapanış.
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import sesVeri from '../veri/natirsim-03-ses.json';
import { SENARYO, ISIM } from '../senaryo/natirsim-03.js';
import { FPS } from '../zaman.js';
import { motor, KIS, lerp } from '../derzi/motor.jsx';
import { UstBaslik, MONT } from '../derzi/YaziKatmani.jsx';
import { F } from '../stiller/ortak.jsx';
import { THREE } from '../uc/temel.jsx';
import { Fener } from '../uc/esyalar3.jsx';
import { ekle, std, Mesale, kumasDokulari } from '../stiller3/sahneAs.js';
import { ara, kirp, yonu, kam3Yap, KancaYazi, KapanisKart } from '../dengedayike/ortak3b.jsx';
import { bogazKur, hundirKur, kirasDoku, noktaDoku } from './dunyalar.js';
import { Sero } from './kisiler4.js';
import { UcSinema } from './UcSinema.jsx';

const M = motor(SENARYO, sesVeri, { ISIM, DIS: ['efsane', 'baslik'] });
const { V, konusma, sahneAn, AltyaziSinema, AltyaziYatay, Sesler } = M;
export const NS3_SURE = M.SURE;
const kam3 = kam3Yap(V);
const an = (id, o) => V[id].sesBas + (V[id].klip ? V[id].klip.sure : V[id].sesBit - V[id].sesBas) * o;
const v3 = new THREE.Vector3(), v4 = new THREE.Vector3();
const yumus = Easing.inOut(Easing.cubic);
const GECMIS = ['kesit', 'gRoj', 'gSev', 'gCok'];

const yuzKamera = (kam, k, uzak = 0.9, yan = 0.3, yDus = -0.04, fov = 32) => {
  k.kok.updateMatrixWorld(true); k.e.bas.getWorldPosition(v3);
  const ry = k.kok.rotation.y, yon = new THREE.Vector3(Math.sin(ry), 0, Math.cos(ry)), sag = new THREE.Vector3(yon.z, 0, -yon.x);
  kam.position.copy(v3).addScaledVector(yon, uzak).addScaledVector(sag, yan).add(new THREE.Vector3(0, yDus, 0));
  kam.lookAt(v3.x, v3.y - 0.02, v3.z); if (kam.fov !== fov) { kam.fov = fov; kam.updateProjectionMatrix(); }
  return kam.position.distanceTo(v3);
};
const sabitKam = (kam, p, b, fov) => { kam.position.set(...p); kam.lookAt(...b); if (kam.fov !== fov) { kam.fov = fov; kam.updateProjectionMatrix(); } return kam.position.distanceTo(new THREE.Vector3(...b)); };
const yer = (k, x, z, ry, y = 0) => { k.kok.visible = true; k.kok.position.set(x, y, z); k.kok.rotation.set(0, ry, 0); };
const yat = (k, x, y, z, ry = 0) => { k.kok.visible = true; k.kok.position.set(x, y, z); k.kok.rotation.set(-Math.PI / 2, ry, 0); }; // sırtüstü; ry=0 baş −z'de
const bakis = (x1, z1, x2, z2) => yonu([x1, z1], [x2, z2]);
const otur = (k, x, yOturak, z, ry, acik = -1.45) => { yer(k, x, z, ry, yOturak - 0.86 * (k.boyu / 1.6)); k.e.bacaklar.forEach((b) => { b.rotation.x = acik; }); };
const yolda = (k, pts, g) => {
  const n = pts.length - 1, s = Math.min(n - 1e-6, Math.max(0, g * n)), i = Math.floor(s), f = s - i;
  const [x1, z1] = pts[i], [x2, z2] = pts[i + 1];
  yer(k, lerp(x1, x2, f), lerp(z1, z2, f), bakis(x1, z1, x2, z2));
  return g > 0 && g < 1;
};
const kamUp = (kam) => { if (kam.up.y !== 1) kam.up.set(0, 1, 0); };
const sars = (kam, t, t0, guc = 0.035) => { const s = Math.max(0, 1 - (t - t0) / 0.5); if (t < t0 || s <= 0) return; kam.position.x += Math.sin(t * 93) * guc * s; kam.position.y += Math.sin(t * 71 + 1) * guc * s; };
// suya düşüş sıçraması: beyaz damlalar (yuvarlak doku), t0'dan 0,9 sn
const sicramaYap = (sahne) => {
  const N = 160, g = new THREE.BufferGeometry(), p = new Float32Array(N * 3); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const nokta = new THREE.Points(g, new THREE.PointsMaterial({ color: '#dfe9f2', size: 0.05, map: noktaDoku(), transparent: true, opacity: 0.85, depthWrite: false }));
  nokta.visible = false; sahne.add(nokta);
  const hiz = Array.from({ length: N }, (_, i) => { const a = (i / N) * Math.PI * 2 * 7.3, r = 0.4 + ((i * 37) % 11) / 11 * 1.4; return [Math.cos(a) * r, 2.2 + ((i * 53) % 13) / 13 * 2.4, Math.sin(a) * r]; });
  return (t, t0, [x, y, z]) => {
    const τ = t - t0; nokta.visible = τ >= 0 && τ < 0.9; if (!nokta.visible) return;
    hiz.forEach(([vx, vy, vz], i) => { p[i * 3] = x + vx * τ; p[i * 3 + 1] = Math.max(y, y + vy * τ - 4.9 * τ * τ); p[i * 3 + 2] = z + vz * τ; });
    g.attributes.position.needsUpdate = true; nokta.material.opacity = 0.85 * (1 - τ / 0.9);
  };
};

// ===================================================================================================== BOĞAZ
const bogaz = (r) => {
  const d = bogazKur(r);
  d.maxblur = 0.006;
  const dolgu = new THREE.PointLight('#7f95d8', 0, 3, 2); d.sahne.add(dolgu);
  const { miro, hesen, rs, cark, un, unTozu, fener } = d;
  hesen.kok.rotation.order = 'YXZ';
  const sero = Sero(); d.sahne.add(sero.kok);
  const sMesale = Mesale(); sero.e.kolSol.el.add(sMesale.kok); sMesale.kok.position.set(0, -0.08, 0.02); sMesale.kok.rotation.set(1.8, 0, 0.42);
  const yerMesale = Mesale(); d.sahne.add(yerMesale.kok); yerMesale.kok.position.set(1.25, 0.04, -7.75); yerMesale.kok.rotation.set(0, 0.3, 1.35);
  const elFener = Fener({ guc: 6, menzil: 9 }); hesen.e.kolSol.el.add(elFener.kok); elFener.kok.position.set(0, -0.06, 0.02);
  // çarka sıkışan dal
  const sax = new THREE.Group(); d.sahne.add(sax); const saxM = std({ color: '#3a2a1c', roughness: 1 });
  ekle(sax, new THREE.CylinderGeometry(0.06, 0.09, 1.9, 8), saxM, [0, 0, 0], [0, 0, Math.PI / 2]);
  for (let i = 0; i < 7; i++) ekle(sax, new THREE.CylinderGeometry(0.01, 0.018, 0.45, 5), saxM, [-0.75 + i * 0.25, 0.1, i % 2 ? 0.12 : -0.12], [i % 2 ? 0.7 : -0.7, 0, 0.5]);
  // Hesen'in elinde yırtık gömlek parçası
  const kirasM = std({ map: kirasDoku(), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1 });
  const elKiras = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), kirasM); hesen.e.kolSag.el.add(elKiras); elKiras.position.set(0, -0.16, 0.03);
  const sicrama = sicramaYap(d.sahne);
  // çarkın önünde ırmağın üstüne tahta iskele (değirmenin ön-sağ köşesinden çarka): x 1.6–4.9, z −9.05…−8.15
  const iskele = new THREE.Group(); d.sahne.add(iskele); const tahtaM = std({ color: '#6a5038', roughness: 0.95 });
  for (let i = 0; i < 11; i++) ekle(iskele, new THREE.BoxGeometry(0.28, 0.06, 0.9), tahtaM, [1.75 + i * 0.3, 0.05, -8.6], [0, (i % 3 - 1) * 0.03, 0]);
  [[1.8, -8.2], [1.8, -9.0], [3.3, -8.2], [3.3, -9.0], [4.85, -8.2], [4.85, -9.0]].forEach(([x, z]) => ekle(iskele, new THREE.CylinderGeometry(0.05, 0.06, 0.9, 8), tahtaM, [x, -0.38, z]));
  const RS_G = [-1.5, -8.3]; // geçmişte gölgenin yükseldiği yer (sol kaya duvarı arkasında, ay ışığında)
  const SERO_T = [0.4, -7.35];
  const CARK_X = 4.25;
  const durT = () => an('a22', 0.7), donT = () => an('a26', 0.08);
  const carkAci = (t) => {
    if (t < durT()) return -t * 0.7;
    const A = -durT() * 0.7 - 0.35 * (1 - Math.exp(-(t - durT()) / 0.5));
    return t < donT() ? A : A - 1.6 * (t - donT());
  };
  const krakT = () => V.a26.bit - 1.25;
  d.guncelle = (t, sid) => {
    d.temel(t); dolgu.intensity = 0; dolgu.color.set('#7f95d8'); dolgu.distance = 3; kamUp(d.kamera);
    sero.kok.visible = false; elFener.kok.visible = false; elKiras.visible = false; yerMesale.kok.visible = false; sax.visible = false; iskele.visible = true; elFener.titre(t); sMesale.titre(t); yerMesale.titre(t);
    sicrama(t, -9, [0, 0, 0]);
    d.gecmis = GECMIS.includes(sid);
    const kam = d.kamera, mAgiz = konusma('miro', t), hAgiz = konusma('hesen', t), sAgiz = konusma('sero', t);
    if (sid === 'kesit' || sid === 'gSev') {
      // geçmiş gece: Şêro meşaleyle kara taşın önünde; gölge büyür
      d.mod('gece'); d.pozlama = 1.25; un.visible = unTozu.visible = false;
      sero.kok.visible = true;
      if (sid === 'gSev' && t < V.a9.bas) {
        const g = ara(t, V.a8.bas + 0.2, an('a8', 0.95));
        if (yolda(sero, [[-0.3, 3.0], [0.2, -3.0], SERO_T], g)) sero.yuru(t * 2 * Math.PI * 1.1, 0.9);
        sero.poz({ kirp: kirp(t, 4), solX: -1.25, solDirsek: -0.5, basX: 0.05 }); if (g > 0 && g < 1) sero.yuru(t * 2 * Math.PI * 1.1, 0.9);
      } else {
        const kac = sid === 'kesit' ? ara(t, V.k0.sesBit + 0.05, V.k0.bit - 0.5) : 0;
        if (kac > 0) { yolda(sero, [SERO_T, [2.4, -7.3]], kac); sero.yuru(t * 2 * Math.PI * 1.9, 1.2); }
        else yer(sero, ...SERO_T, bakis(...SERO_T, ...RS_G));
        const titre = sid === 'gSev' && t >= V.a11.bas ? Math.sin(t * 38) * 0.03 : 0;
        const yakin = sid === 'gSev' && t >= V.s10.bas && t < V.a12.bas;
        if (yakin) { sMesale.isik.intensity *= 0.3; d.pozlama = 0.85; }
        sero.poz({ agiz: sAgiz, kirp: kirp(t, 4), solX: kac > 0 ? 0.1 : yakin ? -0.45 : -1.1, solZ: yakin ? -1.05 : -0.75, solDirsek: -0.5, sagX: -0.3, sagZ: 0.4, basX: -0.18, basZ: titre, govdeX: -0.08 });
        if (kac > 0) sero.yuru(t * 2 * Math.PI * 1.9, 1.2);
        sMesale.kok.visible = kac < 0.35; if (kac >= 0.35) { yerMesale.kok.visible = true; }
        if (kac > 0.92) sero.kok.visible = false;
      }
      // gölge
      const gb = sid === 'kesit' ? 0.78 : t < V.a9.bas ? 0 : t < V.a12.bas ? lerp(0.08, 0.55, yumus(ara(t, V.a9.bas + 0.2, V.s10.bas))) : lerp(0.55, 0.95, yumus(ara(t, V.a12.bas, V.a12.bit)));
      rs.kok.visible = gb > 0.02; rs.kok.position.set(RS_G[0], 0, RS_G[1]); rs.kok.scale.setScalar(Math.max(0.02, gb));
      if (sid === 'kesit') {
        sicrama(t, V.k0.bit - 0.75, [2.7, -0.2, -7.2]);
        kam3(kam, t, [[0, { p: [2.6, 0.55, -5.4], b: [-1.2, 2.2, -8.0], fov: 54 }], [0.05, { p: [2.4, 0.5, -5.8], b: [-1.2, 2.4, -8.0], fov: 56 }, 3]]);
      } else if (t < V.a9.bas) {
        sero.kok.updateMatrixWorld(true); sero.e.bas.getWorldPosition(v4);
        sabitKam(kam, [v4.x + 1.4, 1.5, v4.z + 2.6], [v4.x, v4.y - 0.2, v4.z], 46);
      } else if (t < V.s10.bas) kam3(kam, t, [['a9', { p: [2.6, 0.7, -5.6], b: [-1.2, 1.4, -8.2], fov: 52 }], [V.a9.bas + 0.1, { p: [2.8, 0.6, -5.4], b: [-1.2, 2.4, -8.2], fov: 56 }, 4]]);
      else if (t < V.a11.bas) d.odak = yuzKamera(kam, sero, 1.35, 0.35, -0.12, 34);
      else if (t < V.a12.bas) d.odak = yuzKamera(kam, sero, 1.0, -0.3, -0.05, 32);
      else kam3(kam, t, [['a12', { p: [1.3, 0.4, -5.7], b: [-1.3, 2.4, -8.3], fov: 58 }], [V.a12.bas + 0.1, { p: [1.6, 0.35, -5.3], b: [-1.3, 3.4, -8.3], fov: 60 }, 5]]);
    } else if (sid === 'gCok') {
      // geçmiş: Şêro kaçar, arka düşer; Hesen fenerle koşar, atlar; suda gömlek yırtılır
      d.mod('gece'); d.pozlama = 1.25; un.visible = unTozu.visible = false;
      rs.kok.visible = t < an('a13', 0.6); rs.kok.position.set(RS_G[0], 0, RS_G[1]); rs.kok.scale.setScalar(0.95); rs.opak(1 - ara(t, an('a13', 0.2), an('a13', 0.6)));
      const dus = V.a13.bit - 0.55;
      if (t < V.h14.bas) {
        const g = ara(t, an('a13', 0.05), dus);
        sero.kok.visible = true; yolda(sero, [SERO_T, [1.5, -7.5], [2.7, -7.2]], g);
        sero.poz({ kirp: false, solX: 0.1, sagX: -0.4, basX: 0.1 }); if (g < 1) sero.yuru(t * 2 * Math.PI * 1.9, 1.2);
        if (t > dus) { sero.kok.position.y = -1.6 * ara(t, dus, dus + 0.3); if (t > dus + 0.3) sero.kok.visible = false; }
        sMesale.kok.visible = t < an('a13', 0.35); yerMesale.kok.visible = !sMesale.kok.visible;
        sicrama(t, dus, [2.7, -0.2, -7.2]);
        sabitKam(kam, [0.0, 1.8, -3.6], [2.4, 0.3, -7.3], 50);
      } else if (t < V.a15.bas) {
        yerMesale.kok.visible = true;
        const atla = V.h14.bit - 0.45, g = ara(t, V.h14.bas + 0.1, atla);
        yolda(hesen, [[1.1, -8.0], [2.0, -7.6], [2.8, -7.35]], g); hesen.poz({ kirp: false, solX: -0.3, solDirsek: -0.6 }); if (g < 1) hesen.yuru(t * 2 * Math.PI * 1.6, 1.1);
        elFener.kok.visible = t < atla;
        if (t > atla) { hesen.kok.position.y = -1.2 * ara(t, atla, atla + 0.3); }
        sicrama(t, atla, [2.8, -0.2, -7.35]);
        sabitKam(kam, [0.0, 1.8, -3.6], [2.4, 0.3, -7.6], 50);
      } else {
        // suda: Hesen Şêro'nun gömleğine uzanır; gömlek yırtılır, Şêro akıntıya kapılır
        yerMesale.kok.visible = true;
        const kop = ara(t, an('a15', 0.72), an('a15', 0.8)), git = ara(t, an('a15', 0.75), V.a15.bit + 0.3);
        yer(hesen, 3.0, -7.1, bakis(3.0, -7.1, 3.45, -6.5), -0.98); hesen.poz({ kirp: kirp(t, 11), sagX: -1.45, sagDirsek: -0.1, solX: -0.6, solZ: -0.4, basX: -0.25 });
        elKiras.visible = kop > 0.5;
        sero.kok.visible = git < 0.95; yer(sero, lerp(3.45, 4.0, git), lerp(-6.55, -4.9, git), bakis(3.45, -6.55, 3.0, -7.1) + git * 1.5, lerp(-1.05, -1.7, git));
        sero.poz({ kirp: true, solX: -2.4, sagX: -2.2, solZ: -0.5, sagZ: 0.5, basX: -0.4 });
        sabitKam(kam, [1.2, 0.5, -5.2], [3.22, -0.1, -6.82], 46); dolgu.color.set('#ffb070'); dolgu.position.set(2.0, 0.8, -6.0); dolgu.intensity = 1.2; dolgu.distance = 4;
      }
    } else if (sid === 'cark') {
      // şimdi, gece: çark durur (dal), Hesen suya girer, çark döner, bacağı kırılır, Miro onu çıkarır
      d.mod('gece'); d.pozlama = 1.3; d.lamba(0.5); un.visible = unTozu.visible = false;
      cark.rotation.x = carkAci(t);
      sax.visible = t < an('a26', 0.25); sax.position.set(CARK_X, -0.22, -9.72); sax.rotation.set(0, 0, 0);
      if (t >= V.a26.bas) { const a = ara(t, donT(), donT() + 0.8); sax.position.set(CARK_X + a * 0.6, -0.22 - a * 0.1, -9.72 + a * 1.4); sax.rotation.set(0, a * 0.8, 0); }
      const IS = [3.95, -8.6]; // Hesen iskelede, çarka bakar
      if (t < V.a25.bas) {
        const gel = ara(t, V.a22.bas + 0.3, an('a22', 0.95));
        yolda(hesen, [[1.2, -8.6], IS], gel); hesen.kok.rotation.y = gel >= 1 ? bakis(...IS, CARK_X, -9.72) : hesen.kok.rotation.y;
        hesen.poz({ agiz: hAgiz, kirp: kirp(t, 11), solX: -0.5, solDirsek: -0.7, basX: 0.15 }); if (gel > 0 && gel < 1) hesen.yuru(t * 2 * Math.PI * 0.9, 0.8); elFener.kok.visible = true;
        yolda(miro, [[0.6, -8.5], [3.2, -8.45]], gel); if (gel >= 1) miro.kok.rotation.y = bakis(3.2, -8.45, CARK_X, -9.72); miro.poz({ agiz: mAgiz, kirp: kirp(t, 3) }); if (gel > 0 && gel < 1) miro.yuru(t * 2 * Math.PI, 0.8);
      } else if (t < V.a27.bas) {
        // suya iner, dala uzanır; çark döner, çekilir
        const gir = ara(t, V.a25.bas + 0.2, an('a25', 0.8));
        const z = lerp(IS[1], -9.3, gir), y = lerp(0.05, -0.95, gir);
        yer(hesen, IS[0], z, bakis(IS[0], z, CARK_X, -9.72), y);
        const cek = ara(t, donT(), donT() + 0.4), geri = ara(t, krakT(), krakT() + 0.4);
        hesen.kok.position.z -= 0.3 * cek - 0.45 * geri; hesen.kok.position.y -= 0.25 * cek;
        hesen.poz({ kirp: kirp(t, 11), sagX: -1.4, solX: -1.4, sagDirsek: -0.15, solDirsek: -0.15, govdeX: 0.25 + 0.4 * cek, basX: 0.1 - 0.3 * geri });
        fener.kok.visible = true; fener.kok.position.set(3.5, 0.3, -8.3);
        yer(miro, 3.2, -8.45, bakis(3.2, -8.45, IS[0], z)); miro.poz({ kirp: kirp(t, 3), solX: -0.6, sagX: -0.6, basX: 0.2 });
      } else {
        // Miro, Hesen'i kollarından iskele boyunca kıyıya çeker (baş −x yönünde)
        fener.kok.visible = true; fener.kok.position.set(3.5, 0.3, -8.3);
        const g = ara(t, V.a27.bas + 0.2, an('a27', 0.9)), ayak = lerp(4.6, 3.3, g);
        hesen.kok.visible = true; hesen.kok.position.set(ayak, 0.2, -8.6); hesen.kok.rotation.set(-Math.PI / 2, Math.PI / 2, 0);
        hesen.poz({ kirp: true, solX: -2.8, sagX: -2.8, basX: 0.3 });
        yer(miro, ayak - 2.2, -8.6, Math.PI / 2); miro.poz({ kirp: kirp(t, 3), govdeX: -0.35, solX: -0.9, sagX: -0.9, solDirsek: -0.2, sagDirsek: -0.2, basX: 0.15 });
        if (g > 0 && g < 1) miro.yuru(-t * 2 * Math.PI * 0.6, 0.5);
      }
      // kameralar: ırmak tarafından
      if (t < V.a23.bas) kam3(kam, t, [['a22', { p: [7.0, 1.9, -5.2], b: [3.9, 0.9, -10.2], fov: 50 }], [V.a22.bas + 0.1, { p: [6.7, 1.8, -5.7], b: [3.9, 0.9, -10.2], fov: 48 }, 5]]);
      else if (t < V.h24.bas) d.odak = sabitKam(kam, [6.6, 2.3, -7.4], [CARK_X, -0.1, -9.8], 40);
      else if (t < V.a25.bas) { hesen.e.bas.getWorldPosition(v4); d.odak = sabitKam(kam, [v4.x + 1.3, v4.y - 0.05, v4.z - 0.25], [v4.x, v4.y - 0.05, v4.z], 36); }
      else if (t < V.a27.bas) {
        kam3(kam, t, [['a25', { p: [6.6, 1.2, -6.9], b: [4.0, 0.2, -9.3], fov: 46 }], [V.a25.bas + 0.1, { p: [6.3, 1.1, -7.2], b: [4.0, 0.1, -9.3], fov: 44 }, 6]]);
        sars(kam, t, donT(), 0.03); sars(kam, t, krakT(), 0.06);
        if (t > krakT()) d.pozlama *= 1 - 0.85 * ara(t, krakT() + 0.1, krakT() + 0.45);
      } else kam3(kam, t, [['a27', { p: [3.2, 1.7, -5.6], b: [3.0, 0.3, -8.6], fov: 48 }], [V.a27.bas + 0.1, { p: [2.9, 1.6, -5.9], b: [2.6, 0.3, -8.6], fov: 46 }, 5]]);
    } else if (sid === 'efsane' || sid === 'baslik' || sid === 'tas' || sid === 'kapanis') {
      d.mod('gece'); d.pozlama = 1.25;
      if (sid === 'tas' || sid === 'kapanis') { un.visible = unTozu.visible = false; d.lamba(0.5); }
      if (sid === 'tas') {
        rs.kok.visible = true; rs.kok.position.set(-1.25, 0, -7.9); rs.kok.scale.setScalar(0.24 + 0.05 * Math.sin(t * 1.7)); rs.opak(ara(t, V.a29.bas, V.a29.bas + 1.0));
        sabitKam(kam, [1.7, 0.5, -6.9], [-1.4, 0.75, -8.0], 44);
      } else if (sid === 'kapanis') {
        yer(miro, 1.1, -8.95, 0); miro.poz({ kirp: kirp(t, 3) });
        rs.kok.visible = true; rs.kok.position.set(-0.9, 0, -7.7); rs.kok.scale.setScalar(0.3); rs.opak(0.8);
        kam3(kam, t, [['kapanis', { p: [0.3, 0.65, -4.8], b: [0.9, 1.2, -9.0], fov: 46 }], [V.kapanis.bas + 0.1, { p: [0.4, 0.7, -5.6], b: [0.9, 1.25, -9.0], fov: 44 }, 6]]);
      } else kam3(kam, t, [
        ['n1', { p: [5.5, 6.0, 6.0], b: [0.5, 1.0, -10], fov: 50 }],
        [V.n1.bas + 0.1, { p: [4.8, 5.2, 3.6], b: [0.5, 1.0, -10], fov: 50 }, 2.5],
        ['n2', { p: [-1.3, 0.95, -6.1], b: [0.4, 0.45, -8.6], fov: 44 }, 0.6],
        [V.n2.bas + 0.7, { p: [-1.1, 0.85, -6.5], b: [0.4, 0.45, -8.6], fov: 42 }, 5],
        ['baslik', { p: [5.5, 6.0, 6.0], b: [0.5, 1.0, -10], fov: 50 }, 0.3],
      ]);
    }
  };
  return d;
};

// ===================================================================================================== DEĞİRMENİN İÇİ
const hundir = (r) => {
  const d = hundirKur(r);
  d.bicakYok = true; d.sandikVar = true; d.maxblur = 0.006;
  const { miro, hesen, kapakG, kilitG, lambaIsik, huzme, SANDIK } = d;
  hesen.kok.rotation.order = 'YXZ';
  const sero = Sero(); d.sahne.add(sero.kok);
  const cD = kumasDokulari([176, 156, 118], [3, 3]);
  const omuzCuval = ekle(sero.e.govde, new THREE.SphereGeometry(0.2, 20, 14), std({ map: cD.renk, bumpMap: cD.kabartma, bumpScale: 1.2, roughness: 1 }), [0.2, 0.5, -0.17], [0.3, 0, 0.7], [0.9, 1.2, 0.8]);
  // Miro'nun elindeki gömlek (asılı)
  const kirasM = std({ map: kirasDoku(), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1 });
  const elKiras = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), kirasM); miro.e.kolSag.el.add(elKiras); elKiras.position.set(-0.12, -0.24, 0.06); elKiras.rotation.set(0, 0, Math.PI);
  // kırık bacak: iki tahta + sargı (Hesen'in sağ bacağı)
  const atel = new THREE.Group(); hesen.e.bacaklar[1].add(atel); const atelM = std({ color: '#8a6a4a', roughness: 0.9 }), sargiM = std({ color: '#d8d0bc', roughness: 1 });
  [-1, 1].forEach((k) => ekle(atel, new THREE.BoxGeometry(0.025, 0.62, 0.04), atelM, [k * 0.125, -0.42, 0]));
  [-0.2, -0.42, -0.64].forEach((y) => ekle(atel, new THREE.TorusGeometry(0.125, 0.018, 6, 16), sargiM, [0, y, 0], [Math.PI / 2, 0, 0]));
  const yerFener = Fener({ guc: 5, menzil: 7 }); d.sahne.add(yerFener.kok);
  const dolgu = new THREE.PointLight('#ffb070', 0, 3, 2); d.sahne.add(dolgu);
  d.guncelle = (t, sid) => {
    d.temel(t); kamUp(d.kamera); dolgu.intensity = 0;
    sero.kok.visible = false; elKiras.visible = false; atel.visible = false; yerFener.kok.visible = false; omuzCuval.visible = false; yerFener.titre(t);
    d.gecmis = GECMIS.includes(sid);
    const kam = d.kamera, mAgiz = konusma('miro', t), hAgiz = konusma('hesen', t);
    const [SX, SZ] = SANDIK;
    if (sid === 'roj') {
      d.mod('sabah'); d.pozlama = 1.0; kapakG.rotation.z = -1.6; kilitG.visible = false; huzme.target.position.set(0.2, 0.5, 1.0); huzme.intensity = 22;
      if (t < V.a16.bas) {
        // 2. bölümün son anı: Miro sandığın yanında gömlekle, Hesen kapıda; sonra içeri girer
        yer(miro, SX - 0.75, SZ - 0.1, bakis(SX - 0.75, SZ - 0.1, 1.1, 2.5)); miro.poz({ agiz: mAgiz, kirp: kirp(t, 3), sagX: -0.75, sagDirsek: -0.55, solX: -0.5, solDirsek: -0.6 }); elKiras.visible = true;
        const gir = ara(t, an('h5', 0.6), V.h5.bit);
        yer(hesen, 1.1, lerp(2.55, 1.9, gir), Math.PI); hesen.poz({ agiz: hAgiz, kirp: kirp(t, 11) }); if (gir > 0 && gir < 1) hesen.yuru(t * 2 * Math.PI * 0.8, 0.7);
        d.kapiAc(1);
        if (t < V.h5.bas) sabitKam(kam, [2.0, 1.55, 0.35], [1.1, 1.6, 2.5], 40);
        else d.odak = yuzKamera(kam, hesen, 1.6, 0.3, -0.15, 34);
      } else {
        // Hesen çuvallara oturmuş anlatır; Miro karşısında, gömlek elinde
        otur(hesen, -1.55, 0.47, 1.2, Math.PI / 2, -1.45); hesen.poz({ agiz: hAgiz, kirp: kirp(t, 11), solX: -0.5, sagX: -0.5, solDirsek: -0.6, sagDirsek: -0.6, basX: 0.12 }); hesen.e.bacaklar.forEach((b) => { b.rotation.x = -1.45; });
        yer(miro, 0.05, 0.6, bakis(0.05, 0.6, -1.55, 1.2)); miro.poz({ agiz: mAgiz, kirp: kirp(t, 3), sagX: -0.5, sagDirsek: -0.5, basX: 0.08 }); elKiras.visible = true;
        d.kapiAc(0.3);
        if (t < V.m17.bas) d.odak = yuzKamera(kam, hesen, lerp(1.25, 1.0, ara(t, V.a16.bas, V.a16.bit)), -0.4, -0.06, 30);
        else if (t < V.h18.bas) d.odak = yuzKamera(kam, miro, 1.15, 0.3, 0.0, 32);
        else if (t < V.a19.bas) d.odak = yuzKamera(kam, hesen, 1.35, -0.5, -0.1, 32);
        else if (t < V.m20.bas) sabitKam(kam, [1.35, 1.45, 0.05], [-0.95, 1.0, 1.1], 54);
        else if (t < V.a21.bas) d.odak = yuzKamera(kam, miro, 1.05, -0.3, 0.0, 32);
        else kam3(kam, t, [['a21', { p: [1.6, 1.75, -1.5], b: [-0.9, 0.9, 1.1], fov: 50 }], [V.a21.bas + 0.1, { p: [1.5, 1.7, -1.2], b: [-0.9, 0.9, 1.1], fov: 48 }, 4]]);
      }
    } else if (sid === 'gRoj') {
      // geçmiş, sabah: Şêro omzunda çuvalla gülerek geçer; Hesen değirmen taşının başında
      d.mod('sabah'); d.pozlama = 1.0; kapakG.rotation.z = 0; d.sandikVar = true;
      yer(hesen, 0.95, -1.35, bakis(0.95, -1.35, 0.0, 0.6)); hesen.poz({ agiz: hAgiz, kirp: kirp(t, 11), solX: -0.3, sagX: -0.3, basY: 0.1 });
      const g = ara(t, V.a6.bas + 0.2, an('a6', 0.9));
      sero.kok.visible = true; omuzCuval.visible = true;
      if (t < V.h7.bas) { if (yolda(sero, [[-1.9, -0.9], [-0.5, 0.4], [0.6, 1.4]], g)) sero.yuru(t * 2 * Math.PI * 1.0, 0.8); }
      else yer(sero, 0.6, 1.4, bakis(0.6, 1.4, 0.95, -1.35) + (t > an('h7', 0.6) ? Math.PI * 0.8 : 0));
      const el = t > an('h7', 0.6) ? ara(t, an('h7', 0.6), an('h7', 0.75)) : 0;
      sero.poz({ agiz: 0.35 + 0.15 * Math.sin(t * 6), kirp: kirp(t, 4), sagX: lerp(-2.4, -1.2, el), sagZ: lerp(0.35, 0.7, el), sagDirsek: -1.3, basX: -0.05 });
      if (t < V.h7.bas && g > 0 && g < 1) sero.yuru(t * 2 * Math.PI * 1.0, 0.8);
      if (t < V.h7.bas) d.odak = yuzKamera(kam, sero, 1.9, 0.35, -0.2, 40);
      else if (t < an('h7', 0.6)) d.odak = yuzKamera(kam, hesen, 1.5, 0.3, -0.15, 34);
      else sabitKam(kam, [1.45, 1.9, -2.0], [0.6, 1.35, 1.4], 42);
    } else if (sid === 'yatak') {
      // şimdi, gece: Hesen yatakta (bacağı tahtaya bağlı), fener yerde; Miro yanında, sonra kapıya bakar
      d.mod('gece'); d.pozlama = 1.15; lambaIsik.intensity = 6;
      yat(hesen, -1.55, 0.44, 2.25); hesen.poz({ agiz: hAgiz, kirp: kirp(t, 11), basY: 0.4, solX: 0.1, sagX: 0.15 }); atel.visible = true;
      yerFener.kok.visible = true; yerFener.kok.position.set(-0.85, 0.22, 1.5);
      hesen.kok.updateMatrixWorld(true); hesen.e.bas.getWorldPosition(v4);
      if (t < V.a31.bas) {
        yer(miro, -0.75, 0.95, bakis(-0.75, 0.95, -1.55, 0.6), -0.4); miro.poz({ kirp: kirp(t, 3), govdeX: 0.3, basX: 0.25 }); miro.e.bacaklar.forEach((b) => { b.rotation.x = -0.9; });
        if (t < V.h30.bas) { kam.up.set(0, 0, -1); sabitKam(kam, [v4.x + 0.12, v4.y + 0.95, v4.z + 0.25], [v4.x, v4.y, v4.z], 36); dolgu.position.set(v4.x + 0.4, v4.y + 0.6, v4.z + 0.3); dolgu.intensity = 0.6; }
        else sabitKam(kam, [-0.3, 1.7, 2.0], [-1.4, 0.5, 0.75], 48);
        d.kapiAc(0);
      } else {
        const kalk = ara(t, V.a31.bas, an('a31', 0.25));
        yer(miro, lerp(-0.75, -0.2, kalk), lerp(0.95, 1.3, kalk), bakis(-0.2, 1.3, 1.1, 2.4), lerp(-0.4, 0, kalk)); miro.poz({ kirp: kirp(t, 3), basX: 0.05 });
        d.kapiAc(0.22 * ara(t, an('a31', 0.2), an('a31', 0.6)));
        if (t < an('a31', 0.5)) { d.odak = yuzKamera(kam, miro, 1.15, 0.3, 0.0, 32); dolgu.position.copy(kam.position); dolgu.position.y += 0.3; dolgu.intensity = 0.7; }
        else { miro.kok.visible = false; sabitKam(kam, [-0.2, 1.5, 1.3], [1.1, 1.15, 2.45], 44); } // Miro'nun gözünden aralık kapı
      }
    }
  };
  return d;
};

const DUNYA = { kesit: 'bogaz', efsane: 'bogaz', baslik: 'bogaz', roj: 'hundir', gRoj: 'hundir', gSev: 'bogaz', gCok: 'bogaz', cark: 'bogaz', yatak: 'hundir', tas: 'bogaz', kapanis: 'bogaz' };
const KUR = { bogaz, hundir };

// ---------------------------------------------------------------------------------------------------- yazılar
const IsimEtiketi = ({ ad, tr, op, yatay }) => (
  <div style={{ position: 'absolute', left: yatay ? 96 : 64, top: yatay ? 600 : 980, opacity: op, transform: `translateX(${(1 - op) * -30}px)` }}>
    <div style={{ width: 90, height: 4, background: '#d93a2b', marginBottom: 10 }} />
    <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 46, letterSpacing: '0.12em', color: '#fff', textShadow: '0 3px 14px #000' }}>{ad}</div>
    <div style={{ fontFamily: MONT, fontWeight: 500, fontStyle: 'italic', fontSize: 26, color: 'rgba(255,255,255,0.8)', textShadow: '0 2px 8px #000' }}>{tr}</div>
  </div>
);
// geçmiş sahnelerde köşe yazısı
const GecmisYazi = ({ op }) => (
  <div style={{ position: 'absolute', right: 60, top: 330, opacity: op, textAlign: 'right', fontFamily: MONT }}>
    <div style={{ fontWeight: 800, fontSize: 34, letterSpacing: '0.22em', color: '#e9e2d0', textShadow: '0 2px 12px #000' }}>PAYÎZA BORÎ</div>
    <div style={{ fontWeight: 500, fontStyle: 'italic', fontSize: 24, color: 'rgba(255,255,255,0.75)', textShadow: '0 2px 8px #000' }}>Geçen güz</div>
  </div>
);
const Baslik = ({ t, bas }) => {
  const t0 = bas + 0.15;
  const p = interpolate(t, [t0, t0 + 0.45], [0, 1], KIS), alt = interpolate(t, [t0 + 0.5, t0 + 0.9], [0, 1], KIS);
  return (
    <AbsoluteFill style={{ background: 'rgba(4,5,9,0.55)' }}>
      <div style={{ position: 'absolute', top: 600, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, fontWeight: 700, fontSize: 32, letterSpacing: '0.3em', color: '#ffd36b', opacity: alt }}>HEBÛ TUNE BÛ</div>
      <div style={{ position: 'absolute', top: 660, left: 0, right: 0, textAlign: 'center', fontFamily: F.baloo, fontWeight: 800, fontSize: 128, lineHeight: 1.04, color: '#fff', opacity: p, transform: `scale(${1.3 - 0.3 * Easing.out(Easing.back(1.6))(p)})`, WebkitTextStroke: '5px #0b0b22', paintOrder: 'stroke fill', textShadow: '0 0 40px rgba(217,58,43,0.55)' }}>EZ JI TE<br />NATIRSIM</div>
      <div style={{ position: 'absolute', top: 960, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, fontWeight: 600, fontSize: 46, color: '#e9e2d0', opacity: alt }}>Beşa 3 · Şêro</div>
      <div style={{ position: 'absolute', top: 1022, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, fontWeight: 500, fontStyle: 'italic', fontSize: 28, color: 'rgba(255,255,255,0.65)', opacity: alt }}>Önceki çırak</div>
    </AbsoluteFill>
  );
};

// ortam sesleri neredeyse sıfır (kullanıcı, 2026-12-08)
const SU = { kesit: 0.03, efsane: 0.02, baslik: 0.01, gSev: 0.02, gCok: 0.04, roj: 0.01, gRoj: 0.01, cark: 0.04, yatak: 0.01, tas: 0.02, kapanis: 0.02 };
const CARK = { kesit: 0.01, gSev: 0.01, gCok: 0.02, roj: 0.01, gRoj: 0.01, yatak: 0.0, tas: 0.0, kapanis: 0.0 };
const Ortam = () => (
  <>
    <Audio src={staticFile('efekt/irmak.wav')} volume={(fr) => (SU[sahneAn(fr / FPS).id] ?? 0) * interpolate(fr / FPS, [0, 1, M.SURE / FPS - 1, M.SURE / FPS], [0, 1, 1, 0], KIS)} />
    <Audio src={staticFile('efekt/cark.wav')} volume={(fr) => {
      const t = fr / FPS, id = sahneAn(t).id;
      if (id === 'cark') return t < V.a22.bas + 1.5 || t >= V.a26.bas ? 0.02 : 0; // çark dururken sessiz
      return CARK[id] ?? 0;
    }} />
  </>
);

export const Natirsim3 = ({ yalin = false, sessiz = false, yalnizSes = false, yatay = false }) => {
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
  const gecmisOp = ['gRoj', 'gSev', 'gCok'].includes(s.id) ? 1 : 0;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <AbsoluteFill style={{ opacity: s.id === 'kesit' ? 1 : op }}><UcSinema t={t} sid={s.id} DUNYA={DUNYA} KUR={KUR} {...(yatay ? { gen: 1920, yuk: 1080 } : {})} /></AbsoluteFill>
      {s.id === 'gecis' && !yalin && <KancaYazi yazi={SENARYO.kanca.yazi} yaziTr={SENARYO.kanca.yaziTr} op={interpolate(t, [V.k1.bas + 0.15, V.k1.bas + 0.5, V.k1.bit - 0.35, V.k1.bit], [0, 1, 1, 0], KIS)} />}
      {s.id === 'baslik' && (yatay ? <AbsoluteFill style={{ top: -330, bottom: 'auto', height: 1920 }}><Baslik t={t} bas={V.baslik.bas} /></AbsoluteFill> : <Baslik t={t} bas={V.baslik.bas} />)}
      {s.id === 'kapanis' && <KapanisKart t={t} bas={V.kapanis.bas} dbAn={V.kapanis.sesBas - V.kapanis.bas} soru={SENARYO.kanca.soru} soruTr={SENARYO.kanca.soruTr} sonraki="BEŞA 4" />}
      {!yalin && gecmisOp > 0 && <GecmisYazi op={op} />}
      {!yalin && etiket && <IsimEtiketi ad={etiket.ad} tr={etiket.tr} op={etiketOp} yatay={yatay} />}
      {!yatay && <UstBaslik stil={2} op={yazi ? 1 : 0} bolum={3} hikaye="Ez ji te natirsim" />}
      {!yalin && s.id !== 'kapanis' && (yatay ? <AltyaziYatay t={t} /> : <AltyaziSinema t={t} />)}
      {!sessiz && <><Sesler /><Ortam /></>}
    </AbsoluteFill>
  );
};
