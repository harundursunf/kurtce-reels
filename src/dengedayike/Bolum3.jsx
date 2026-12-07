import React from 'react';
// Dengê Dayikê · Beşa 3 · "Lorî" (son bölüm) · 3B video. Dünyalar: TARLA (alacakaranlık: kanca, iki anne, "annenin bildiği" sorusu, adımlar,
// sarılma, yaratık başaklara çekilir) · EV (akşam: kapıdaki anne; gece: ışıklı pencereler, kapanış) · GELÎ (akşam kıyısı, ip, fener) ·
// DİP (vadinin dibi: fenerle iniş, yazmasız yatan yaralı anne, el tutma) · ODA (gece: gerçek anne yatağın yanında ninni söyler).
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import sesVeri from '../veri/dengedayike-03-ses.json';
import { SENARYO, ISIM } from '../senaryo/dengedayike-03.js';
import { FPS } from '../zaman.js';
import { motor, KIS, lerp } from '../derzi/motor.jsx';
import { UstBaslik } from '../derzi/YaziKatmani.jsx';
import { THREE, gokDoku, parca } from '../uc/temel.jsx';
import { Baran, Naze, Dilan, Silo, poz, yuru, basAcik } from '../uc/kisiler3.jsx';
import { tarla, ufuk, ev, avlu, geli, oda, geliDibi } from '../uc/mekanlar3.jsx';
import { KuruAgac, ip, DalganYazma, Diken, Fener } from '../uc/esyalar3.jsx';
import { ara, kirp, yonu, yeniKamera, kam3Yap, isikDuzeni, GOK, UcDunya, KancaYazi, BaslikKart, DawiKart } from './ortak3b.jsx';

const M = motor(SENARYO, sesVeri, { ISIM, DIS: ['kanca', 'harman', 'baslik', 'qirax', 'bin', 'zevi', 'dawi', 'kapanis'] });
const { V, konusma, sahneAn, AltyaziSinema, Sesler } = M;
export const DD3_SURE = M.SURE;
const kam3 = kam3Yap(V);
// an(id, o): o vuruşun sesinin o oranındaki saniye (0 = sesin başı, 1 = sonu).
const an = (id, o) => V[id].sesBas + (V[id].klip ? V[id].klip.sure : V[id].sesBit - V[id].sesBas) * o;
const git = (t, t0, t1, a, b) => { const p = ara(t, t0, t1); return [lerp(a[0], b[0], p), lerp(a[1], b[1], p)]; };
// Xapxapok'un gözlerinde soluk parıltı (2. bölümdeki gibi).
const gozIsigi = (k) => [-1, 1].forEach((s) => k.e.bas.add(parca(new THREE.SphereGeometry(0.0038, 8, 6), new THREE.MeshBasicMaterial({ color: '#f6eed2' }), [s * 0.04, 0.014, 0.117], [0, 0, 0], null, false)));

// ===================================================================================== EV (akşam / gece)
const evKur = () => {
  const sahne = new THREE.Scene();
  const gok = { aksam: gokDoku(GOK.aksam), gece: gokDoku(GOK.gece) };
  const isik = {
    aksam: isikDuzeni({ gok: '#8a96c8', yer: '#6a4a30', gokGuc: 0.75, renk: '#ffb36a', guc: 2.6, yon: [-10, 3.2, 7], hedef: [1, 0, 1] }),
    gece: isikDuzeni({ gok: '#2a3560', yer: '#0a0806', gokGuc: 0.5, renk: '#9fb4ff', guc: 1.7, yon: [-6, 8, 7], hedef: [1, 0, 1] }),
  };
  Object.values(isik).forEach((g) => sahne.add(g));
  const evDolgu = new THREE.PointLight('#ffd0a0', 1.4, 5, 1.5); evDolgu.position.set(1.4, 1.7, 1.3); sahne.add(evDolgu);
  avlu(sahne); ev(sahne); ufuk(sahne, { koy: null });
  // gece: pencerelerden ve kapı aralığından sıcak ışık (aile içeride, güvende)
  const sicak = new THREE.Group(); sahne.add(sicak);
  [[-2.3, 1.55], [-0.6, 1.55]].forEach(([px, py]) => sicak.add(parca(new THREE.PlaneGeometry(0.55, 0.55), new THREE.MeshBasicMaterial({ color: '#ffb866' }), [px, py, 0.016], [0, 0, 0], null, false)));
  sicak.add(parca(new THREE.PlaneGeometry(0.98, 1.93), new THREE.MeshBasicMaterial({ color: '#8a5226' }), [1.3, 0.975, -0.36], [0, 0, 0], null, false));
  const icIsik = new THREE.PointLight('#ffa850', 3.0, 7, 1.5); icIsik.position.set(-1.0, 1.4, 1.0); sicak.add(icIsik);
  const kapiIsik = new THREE.PointLight('#ffa850', 1.8, 4, 1.5); kapiIsik.position.set(1.3, 1.0, 0.4); sicak.add(kapiIsik);
  const naze = Naze(); gozIsigi(naze); sahne.add(naze.kok);
  const dilan = Dilan(); sahne.add(dilan.kok);
  const yazma = DalganYazma(); dilan.e.kolSag.add(yazma.mesh); yazma.mesh.position.set(0.02, -0.78, 0.05); yazma.mesh.rotation.set(0, 0, Math.PI / 2);
  const kamera = yeniKamera();
  const d = { sahne, kamera, pozlama: 1.05 };
  d.guncelle = (t, sid) => {
    const mod = sid === 'dawi' || sid === 'kapanis' ? 'gece' : 'aksam';
    Object.entries(isik).forEach(([k, g]) => { g.visible = k === mod; });
    sahne.background = gok[mod];
    sahne.fog = new THREE.Fog(mod === 'gece' ? '#0c1428' : '#d9a27a', 30, 400);
    d.pozlama = mod === 'gece' ? 1.3 : 1.05;
    evDolgu.visible = mod === 'aksam'; sicak.visible = mod === 'gece';
    naze.kok.visible = dilan.kok.visible = mod === 'aksam';
    if (mod === 'aksam') {
      naze.kok.position.set(1.3, 0.12, -0.15); naze.kok.rotation.y = 0.1;
      poz(naze, { basX: 0.05, basZ: 0.06 });
      dilan.kok.position.set(1.9, 0, 2.5); dilan.kok.rotation.y = yonu([1.9, 2.5], [1.3, -0.15]);
      poz(dilan, { kirp: kirp(t, 13), kolSagX: -0.55, basX: 0.04 });
      yazma.dalga(t, 0.6);
      kam3(kamera, t, [
        ['n1', { p: [5.6, 1.7, 10.0], b: [1.4, 1.2, 0.0], fov: 40 }],
        [V.n1.bas + 0.1, { p: [4.4, 1.6, 7.6], b: [1.4, 1.25, 0.2], fov: 38 }, 5],
        ['n2', { p: [2.75, 1.25, 3.3], b: [1.95, 0.95, 2.45], fov: 34 }, 0.5],
        [an('n2', 0.5), { p: [1.95, 1.56, 1.6], b: [1.3, 1.56, -0.15], fov: 30 }, 0.6],
        ['baslik', { p: [6.4, 2.0, 11.5], b: [1.2, 1.3, 0.0], fov: 40 }, 0.3],
      ]);
    } else {
      kam3(kamera, t, [
        ['r28', { p: [6.5, 1.9, 13.0], b: [0.4, 1.3, 0.0], fov: 40 }],
        [V.r28.bas + 0.1, { p: [5.0, 1.75, 9.6], b: [0.4, 1.35, 0.0], fov: 38 }, 10],
        ['kapanis', { p: [7.5, 2.4, 15.5], b: [0.4, 1.6, 0.0], fov: 42 }, 7],
      ]);
    }
  };
  return d;
};

// ===================================================================================== GELÎ (akşam kıyısı)
const geliKur = () => {
  const sahne = new THREE.Scene();
  sahne.background = gokDoku(GOK.aksam);
  sahne.fog = new THREE.Fog('#d9a27a', 30, 300);
  sahne.add(isikDuzeni({ gok: '#8a96c8', yer: '#4a3a30', gokGuc: 0.8, renk: '#ffb36a', guc: 2.4, yon: [-9, 3, 5], hedef: [0.8, 0, 1], alan: 12 }));
  geli(sahne);
  const t0 = tarla(sahne, { alan: [-12, 12, 2.2, 26], yol: 0.9, zemin: false, yolUzun: 26, N: 16000 });
  ufuk(sahne, { koy: null });
  const agac = KuruAgac(); agac.position.set(1.3, 0, 1.5); agac.rotation.y = 0.6; sahne.add(agac);
  const halat = ip(); sahne.add(halat.mesh);
  const dilan = Dilan(); sahne.add(dilan.kok);
  const silo = Silo(); sahne.add(silo.kok);
  const fener = Fener({ guc: 1.6, menzil: 4 }); dilan.e.kolSol.add(fener.kok); fener.kok.position.set(0, -0.6, 0.02);
  const kamera = yeniKamera();
  const d = { sahne, kamera, pozlama: 1.1 };
  d.guncelle = (t) => {
    t0.guncelle(t); fener.titre(t);
    const yur = ara(t, V.a4.bas, V.a4.sesBit);
    const [dx, dz] = git(t, V.a4.bas, V.a4.sesBit, [0.6, 4.2], [0.3, 0.55]);
    dilan.kok.position.set(dx, 0, dz); dilan.kok.rotation.y = yur < 1 ? Math.PI : yonu([0.3, 0.55], [-0.6, 1.0]);
    const kolSolX = -0.25;
    poz(dilan, { agiz: konusma('dilan', t), kirp: kirp(t, 13), kolSolX, kolSagX: -0.2 });
    fener.kok.rotation.x = -kolSolX;
    if (yur > 0 && yur < 1) yuru(dilan, (t - V.a4.bas) * 2 * Math.PI * 1.2, 0.8); else dilan.kok.position.y = 0;
    const [sx, sz] = git(t, V.a4.bas, V.a4.sesBit, [-0.9, 5.4], [-0.6, 1.0]);
    silo.kok.position.set(sx, 0, sz); silo.kok.rotation.y = yur < 1 ? Math.PI - 0.1 : yonu([-0.6, 1.0], [0.3, 0.55]);
    poz(silo, { agiz: konusma('silo', t), kirp: kirp(t, 51), kolSagX: -0.5, kolSolX: t > V.s5.sesBas ? -0.55 : -0.1, kolSolZ: -0.2, basX: 0.05 });
    if (yur > 0 && yur < 1) yuru(silo, (t - V.a4.bas) * 2 * Math.PI * 1.0, 0.6); else silo.kok.position.y = 0;
    halat.kur([[1.3, 0.35, 1.5], [0.8, 0.05, 1.0], [0.45, 0.03, 0.3], [0.25, -0.05, 0.05], [0.2, -1.5, -0.15], [0.22, -5, -0.2]]);
    kam3(kamera, t, [
      ['a4', { p: [0.8, 1.4, -5.0], b: [0.1, 1.05, 1.4], fov: 44 }],
      [V.a4.bas + 0.1, { p: [0.6, 1.25, -3.8], b: [0.1, 1.0, 0.9], fov: 44 }, 4.5],
      ['s5', { p: [0.81, 1.55, 0.8], b: [-0.6, 1.5, 1.0], fov: 32 }, 0.5],
    ]);
  };
  return d;
};

// ===================================================================================== DİP (vadinin dibi; fenerle iniş, yaralı anne)
const dipKur = () => {
  const sahne = new THREE.Scene();
  sahne.background = new THREE.Color('#06070c');
  sahne.fog = new THREE.Fog('#05060a', 8, 46);
  sahne.add(new THREE.HemisphereLight('#6a6e90', '#100c08', 0.45));
  const tepe = new THREE.DirectionalLight('#d8a890', 0.8); tepe.position.set(0.4, 30, -1); tepe.target.position.set(0, 0, -2); sahne.add(tepe, tepe.target);
  geliDibi(sahne);
  [[-1.6, -3.4], [1.9, -0.6], [-1.7, 1.8]].forEach(([x, z], i) => { const dk = Diken(); dk.position.set(x, 0, z); dk.rotation.y = i; sahne.add(dk); });
  // ip: arkada (z ≈ -2.5) iner
  const halat = ip(); sahne.add(halat.mesh);
  halat.kur([[0.9, 26, -2.9], [0.9, 12, -2.8], [0.9, 1.2, -2.65], [0.95, 0.03, -2.45], [1.25, 0.02, -2.55]]);
  // yaralı anne: yazmasız, sırtüstü, kadraja enine (ayaklar x 0.3, baş x ≈ -1.2, z -1.0)
  const ana = Naze(); basAcik(ana, true);
  const anaG = new THREE.Group(); anaG.position.set(0.3, 0, -1.0); anaG.rotation.y = Math.PI / 2; anaG.add(ana.kok); sahne.add(anaG);
  ana.kok.rotation.set(-Math.PI / 2, 0, 0); ana.kok.position.set(0, 0.24, 0);
  const dilan = Dilan(); sahne.add(dilan.kok);
  const fener = Fener({ guc: 3.0, menzil: 8 });
  const yuzIsik = new THREE.PointLight('#ffb878', 0.5, 1.8, 1.6); yuzIsik.position.set(-1.0, 0.75, -1.15); sahne.add(yuzIsik);
  const kamera = yeniKamera();
  const d = { sahne, kamera, pozlama: 1.25 };
  const INIS = [0.9, -2.4], DIZ = [-0.72, -1.85];
  d.guncelle = (t) => {
    fener.titre(t);
    const in1 = ara(t, V.a6.bas, an('a6', 0.42));
    const yurT0 = an('a6', 0.48), yurT1 = V.a6.bit - 0.15;
    const yur = ara(t, yurT0, yurT1);
    const diz = ara(t, V.d7.bas - 0.15, V.d7.bas + 0.5);
    const [dx, dz] = git(t, yurT0, yurT1, INIS, DIZ);
    dilan.kok.position.set(dx, lerp(lerp(3.2, 0, in1), -0.55, diz), dz);
    dilan.kok.rotation.y = in1 < 1 ? Math.PI : t < yurT1 ? yonu(INIS, DIZ) : lerp(yonu(INIS, DIZ), 0, ara(t, yurT1, V.d7.bas + 0.1));
    const tut = ara(t, an('r8', 0.15), an('r8', 0.5));
    // fener: inerken elde, indikten sonra Dilan'ın yanında yerde
    const elde = t < yurT0 + 0.2;
    if (elde) { if (fener.kok.parent !== dilan.e.kolSol) { dilan.e.kolSol.add(fener.kok); fener.kok.position.set(0, -0.6, 0.02); } }
    else if (fener.kok.parent !== sahne) { sahne.add(fener.kok); fener.kok.position.set(-0.1, 0.42, -1.8); fener.kok.rotation.set(0, 0, 0); }
    const kolSolX = in1 < 1 ? -2.5 : elde ? -0.3 : lerp(0.05, -0.6, diz) + lerp(0, -0.6, tut);
    if (elde) fener.kok.rotation.x = -kolSolX;
    poz(dilan, { agiz: konusma('dilan', t), kirp: kirp(t, 13), kolSolX, kolSagX: in1 < 1 ? -2.5 : lerp(0.05, -0.6, diz) + lerp(0, -0.6, tut), kolSagZ: lerp(0.12, -0.22, tut), kolSolZ: lerp(-0.12, 0.22, tut), basX: lerp(0, 0.45, diz) });
    if (yur > 0 && yur < 1) yuru(dilan, (t - yurT0) * 2 * Math.PI * 1.3, 0.7);
    // anne: başı Dilan'a döner, eli yükselip Dilan'ın elini tutar
    const don = ara(t, V.d7.bas, an('d7', 0.8));
    poz(ana, { agiz: konusma('nazeR', t), kirp: t < V.d7.bas ? true : kirp(t, 29), basY: lerp(-0.1, 0.35, don), kolSagZ: lerp(0.15, 0.45, tut), kolSagX: lerp(0.05, -0.9, tut), kolSolX: 0.1 });
    kam3(kamera, t, [
      ['a6', { p: [0.0, 0.35, 1.6], b: [0.9, 4.2, -2.6], fov: 50 }],
      [an('a6', 0.45), { p: [-0.45, 1.35, -1.0], b: [-1.2, 0.3, -1.0], fov: 42 }, 1.0],
      ['d7', { p: [-0.7, 0.9, -0.5], b: [-0.72, 0.8, -1.85], fov: 36 }, 0.5],
      ['r8', { p: [-0.78, 1.02, -1.02], b: [-1.22, 0.3, -1.0], fov: 36 }, 0.5],
      [an('r8', 0.45), { p: [-0.75, 1.5, -0.1], b: [-0.85, 0.45, -1.45], fov: 40 }, 1.0],
    ]);
  };
  return d;
};

// ===================================================================================== TARLA (alacakaranlık: iki anne)
const S0 = [1.8, -4.2];
const sahteYer = (t) => {
  let [x, z] = S0;
  const g1 = ara(t, an('a21', 0.2), an('a21', 0.65)), g2 = ara(t, an('a22', 0.6), an('a22', 0.95));
  x += 0.28 * (g1 + g2); z -= 0.7 * (g1 + g2);
  const kac = ara(t, V.z24.bas, V.a25.bas + 1.4);
  x += 1.8 * kac; z -= 4.2 * kac;
  return [x, -0.35 * ara(t, V.z24.bas, V.a25.bas) - 0.95 * ara(t, V.a25.bas, V.a25.bas + 1.6), z, g1 + g2 + kac];
};
const tarlaKur = () => {
  const sahne = new THREE.Scene();
  sahne.background = gokDoku(GOK.aksam);
  sahne.fog = new THREE.Fog('#d9a27a', 40, 500);
  const isik = isikDuzeni({ gok: '#8a96c8', yer: '#5a4030', gokGuc: 0.72, renk: '#ffb36a', guc: 2.6, yon: [-10, 3.0, 2.5], hedef: [0.6, 0, -1], alan: 12 });
  sahne.add(isik);
  const t0 = tarla(sahne, { alan: [-16, 20, -70, 9] }); ufuk(sahne);
  const sahte = Naze(); gozIsigi(sahte); sahne.add(sahte.kok);
  const ana = Naze(); sahne.add(ana.kok);
  const dilan = Dilan(); sahne.add(dilan.kok);
  const silo = Silo(); sahne.add(silo.kok);
  const baran = Baran({ bohca: false }); sahne.add(baran.kok);
  const kamera = yeniKamera();
  const d = { sahne, kamera, pozlama: 1.1 };
  d.guncelle = (t, sid) => {
    t0.guncelle(t);
    if (sid === 'kanca') {
      d.pozlama = 1.1;
      dilan.kok.visible = silo.kok.visible = baran.kok.visible = false;
      const a = konusma('naze', t);
      ana.kok.position.set(-0.31, 0, -2.0); ana.kok.rotation.set(0, 0.1, 0); poz(ana, { kirp: kirp(t, 7), basZ: -0.04 });
      sahte.kok.position.set(0.31, 0, -2.0); sahte.kok.rotation.set(0, -0.1, 0); poz(sahte, { agiz: a, basZ: 0.05 });
      kam3(kamera, t, [[0, { p: [0, 1.45, 1.6], b: [0, 1.36, -2.0], fov: 36 }], [0.05, { p: [0, 1.46, 0.9], b: [0, 1.38, -2.0], fov: 36 }, V.k0.bit]]);
      return;
    }
    dilan.kok.visible = silo.kok.visible = baran.kok.visible = true;
    d.pozlama = lerp(1.1, 0.8, ara(t, V.z24.bas, V.a25.bit));
    // grup yukarı çıkıp tarlaya gelir (a9): anne topallar, Dilan onu tutar
    const gel = ara(t, V.a9.bas, an('a9', 0.75));
    const az = lerp(7.2, 2.3, gel);
    const faz = (t - V.a9.bas) * 2 * Math.PI * 1.1;
    // a23: anne Dilan'a gelir ve sarılır
    const sar = ara(t, an('a23', 0.05), an('a23', 0.75));
    const [d1x, d1z] = git(t, an('a20', 0.3), an('a20', 0.75), [-0.3, 2.2], [0.15, 1.5]);
    const [dx, dz] = git(t, an('a22', 0.1), an('a22', 0.45), [d1x, d1z], [0.5, 0.85]);
    const dilanZ = t < V.a20.bas ? az - 0.1 : dz;
    dilan.kok.position.set(t < V.a20.bas ? -0.3 : dx, 0, dilanZ);
    const donus = ara(t, an('a23', 0.45), an('a23', 0.7));
    dilan.kok.rotation.set(0, lerp(yonu([dx, dz], S0), 0, donus), 0);
    const [ax, azz] = git(t, an('a23', 0.05), an('a23', 0.7), [0.3, 2.3], [0.55, 1.28]);
    ana.kok.position.set(t < V.a20.bas ? 0.3 : ax, 0, t < V.a20.bas ? az : azz);
    ana.kok.rotation.set(0, sar > 0 ? yonu([ax, azz], [0.5, 0.85]) : Math.PI - 0.15, 0);
    const destek = t < V.a20.bas;
    const sarilma = ara(t, an('a23', 0.6), an('a23', 0.85));
    poz(dilan, { agiz: konusma('dilan', t), kirp: kirp(t, 13), kolSolZ: destek ? -0.9 : lerp(-0.12, 0.55, sarilma), kolSolX: destek ? 0.1 : lerp(0.05, -1.2, sarilma), kolSagX: lerp(0.05, -1.2, sarilma), kolSagZ: lerp(0.12, -0.55, sarilma), basY: lerp(0, 0.35, sarilma), basX: 0.05 });
    poz(ana, { agiz: konusma('nazeR', t), kirp: kirp(t, 29), kolSagZ: destek ? 1.1 : lerp(0.12, -0.55, sarilma), kolSagX: destek ? -0.2 : lerp(0.05, -1.2, sarilma), kolSolX: lerp(0.05, -1.2, sarilma), kolSolZ: lerp(-0.12, 0.55, sarilma), basY: lerp(0, -0.35, sarilma), basX: 0.1, basZ: destek ? -0.12 : 0 });
    const topal = (gel > 0 && gel < 1) || (sar > 0 && sar < 1);
    if (gel > 0 && gel < 1) { yuru(dilan, faz, 0.6); }
    if (topal) { const f2 = gel < 1 ? faz : (t - V.a23.bas) * 2 * Math.PI * 0.75; yuru(ana, f2, 0.5); ana.kok.position.y = Math.abs(Math.sin(f2)) * 0.05; ana.kok.rotation.z = 0.07 * Math.sin(f2); } else { ana.kok.position.y = 0; ana.kok.rotation.z = 0; }
    // Silo arkada
    const sz = lerp(8.2, 2.9, gel);
    silo.kok.position.set(-1.3, 0, sz); silo.kok.rotation.set(0, Math.PI + 0.15, 0);
    poz(silo, { agiz: konusma('silo', t), kirp: kirp(t, 51), kolSagX: -0.3, kolSolX: t > V.s19.sesBas && t < V.a20.bas ? -0.5 : -0.1, basX: 0.05 });
    if (gel > 0 && gel < 1) yuru(silo, faz * 0.9, 0.5); else silo.kok.position.y = 0;
    // Baran: patikada, iki annenin arasında; b13'te başını ikisine çevirir; z24'te sahteye bakar
    baran.kok.position.set(0.25, 0, -1.2);
    const bakis = t > V.z24.bas ? yonu([0.25, -1.2], [3.6, -8]) : Math.PI / 2;
    baran.kok.rotation.set(0, bakis, 0);
    poz(baran, { agiz: konusma('baran', t), kirp: kirp(t, 7), basY: t >= V.b13.bas && t < V.s14.bas ? 0.75 * Math.sin((t - V.b13.bas) * 2.6) : 0 });
    // sahte (Xapxapok): kıpırdamaz; geri adım atar, sonra başaklara gömülerek uzaklaşır
    const [sx, sy, szz, kac] = sahteYer(t);
    sahte.kok.position.set(sx, sy, szz); sahte.kok.rotation.set(0, yonu([sx, szz], [0.3, 2.0]), 0);
    poz(sahte, { agiz: konusma('naze', t), basZ: 0.06, kolSagX: t > V.z24.bas ? -0.45 : 0.05, kolSagZ: t > V.z24.bas ? 0.35 : 0.12 });
    sahte.kok.visible = sy > -1.2;
    if (kac > 0 && kac < 2.99 && t > an('a21', 0.2)) sahte.kok.position.y += Math.abs(Math.sin(kac * Math.PI * 2)) * 0.02;
    kam3(kamera, t, [
      ['a9', { p: [-1.3, 1.9, 10.2], b: [0.6, 1.1, -3.0], fov: 40 }],
      [V.a9.bas + 0.1, { p: [-1.0, 1.8, 8.6], b: [0.8, 1.2, -3.5], fov: 38 }, 3],
      [an('a9', 0.6), { p: [0.6, 1.5, 0.4], b: [1.8, 1.32, -4.2], fov: 30 }, 0.5],
      ['a10', { p: [0.3, 1.5, 0.95], b: [0.3, 1.42, 2.3], fov: 32 }, 0.15],
      [an('a10', 0.34), { p: [1.58, 1.5, -2.85], b: [1.8, 1.42, -4.2], fov: 32 }, 0.15],
      [an('a10', 0.68), { p: [-0.2, 1.72, 3.6], b: [1.6, 1.3, -4.2], fov: 46 }, 0.15],
      ['z11', { p: [1.15, 1.55, -2.35], b: [1.8, 1.4, -4.2], fov: 32 }, 0.4],
      ['r12', { p: [0.42, 1.5, 0.95], b: [0.3, 1.42, 2.3], fov: 32 }, 0.4],
      ['b13', { p: [1.5, 1.15, -1.0], b: [0.25, 1.12, -1.2], fov: 32 }, 0.4],
      ['s14', { p: [-1.25, 1.55, 1.55], b: [-1.3, 1.5, 2.9], fov: 32 }, 0.4],
      ['d15', { p: [-0.32, 1.38, 0.95], b: [-0.3, 1.32, 2.2], fov: 32 }, 0.4],
      ['z16', { p: [1.55, 1.5, -2.8], b: [1.8, 1.42, -4.2], fov: 32 }, 0.3],
      ['r17', { p: [0.3, 1.5, 0.95], b: [0.3, 1.42, 2.3], fov: 32 }, 0.3],
      ['a17', { p: [2.2, 1.78, -5.5], b: [0.1, 1.3, 2.4], fov: 46 }, 0.4],
      ['d18', { p: [-0.32, 1.38, 0.95], b: [-0.3, 1.32, 2.2], fov: 32 }, 0.4],
      ['s19', { p: [-1.25, 1.55, 1.6], b: [-1.3, 1.5, 2.9], fov: 32 }, 0.4],
      [V.s19.bas + 0.1, { p: [-1.27, 1.56, 1.85], b: [-1.3, 1.52, 2.9], fov: 30 }, 2.5],
      ['a20', { p: [-0.6, 3.8, 5.0], b: [1.3, 0.6, -3.5], fov: 42 }, 0.4],
      ['a21', { p: [1.2, 1.5, -2.0], b: [2.05, 1.25, -4.9], fov: 34 }, 0.4],
      ['a22', { p: [-0.6, 3.8, 5.0], b: [1.4, 0.6, -4.0], fov: 42 }, 0.4],
      ['a23', { p: [-2.2, 1.5, 2.4], b: [0.4, 1.1, 1.4], fov: 38 }, 0.4],
      [an('a23', 0.55), { p: [-0.3, 1.6, 2.5], b: [0.42, 1.33, 0.85], fov: 36 }, 1.2],
      ['z24', { p: [0.42, 1.25, -1.5], b: [3.2, 1.05, -7.8], fov: 26 }, 0.4],
      ['a25', { p: [-1.0, 3.6, 6.5], b: [3.6, 0.6, -12.0], fov: 44 }, 0.6],
      [V.a25.bas + 0.1, { p: [-1.3, 3.9, 7.3], b: [3.6, 0.7, -12.0], fov: 46 }, 4],
    ]);
  };
  return d;
};

// ===================================================================================== ODA (gece: gerçek anne yatağın yanında)
const odaKur = () => {
  const sahne = new THREE.Scene();
  sahne.background = new THREE.Color('#05060a');
  sahne.add(new THREE.HemisphereLight('#3a4a7a', '#140f0c', 0.55));
  oda(sahne);
  const ay = new THREE.DirectionalLight('#a8bcff', 2.6);
  ay.position.set(-9, 4.2, 0.2); ay.target.position.set(0.5, 0, 0.6); ay.castShadow = true;
  ay.shadow.mapSize.set(2048, 2048); Object.assign(ay.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 0.5, far: 30 }); ay.shadow.bias = -0.0005;
  sahne.add(ay, ay.target);
  sahne.add(parca(new THREE.PlaneGeometry(60, 30), new THREE.MeshBasicMaterial({ map: gokDoku([[0, '#050a1c'], [0.55, '#14224a'], [0.62, '#24345e'], [1, '#24345e']]) }), [-20, 5, 0], [0, Math.PI / 2, 0], null, false));
  for (let i = 0; i < 60; i++) sahne.add(parca(new THREE.SphereGeometry(0.03, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffffff' }), [-19.8, 3 + (i * 0.37) % 10, -14 + (i * 2.31) % 28], [0, 0, 0], null, false));
  sahne.add(parca(new THREE.SphereGeometry(0.7, 20, 14), new THREE.MeshBasicMaterial({ color: '#eef2fa' }), [-19.5, 5.5, -2.5], [0, 0, 0], null, false));
  // lamba yanık: sıcak ışık (2. bölümde oda karanlıktı)
  const lamba = new THREE.PointLight('#ffb062', 3.2, 6, 1.5); lamba.position.set(2.2, 1.75, -2.2); sahne.add(lamba);
  sahne.add(parca(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd9a0' }), [2.2, 1.6, -2.4], [0, 0, 0], [1, 1.8, 1], false));
  const dolgu = new THREE.PointLight('#ffc890', 1.2, 3.5, 1.5); dolgu.position.set(0.9, 1.4, 1.6); sahne.add(dolgu);
  const ana = Naze(); sahne.add(ana.kok);
  ana.kok.position.set(0.42, -0.8, 0.62); ana.kok.rotation.set(0, yonu([0.42, 0.62], [-0.4, 0.15]), 0);
  // vadiden dönen fener yatağın yanında yanar
  const fener = Fener({ guc: 2.0, menzil: 4.5 }); fener.kok.position.set(0.15, 0.4, -0.35); sahne.add(fener.kok);
  const baran = Baran({ bohca: false }); baran.kok.position.set(-0.4, 0.2, 1.45); baran.kok.rotation.x = -Math.PI / 2; sahne.add(baran.kok);
  const dilan = Dilan(); dilan.kok.position.set(1.2, 0.2, 1.62); dilan.kok.rotation.set(-Math.PI / 2, 0, 0); sahne.add(dilan.kok);
  const kamera = yeniKamera();
  const d = { sahne, kamera, pozlama: 1.2 };
  d.guncelle = (t) => {
    fener.titre(t);
    poz(baran, { kirp: true, basY: 0.25 });
    poz(dilan, { kirp: true, basY: -0.3 });
    poz(ana, { agiz: konusma('nazeR', t), kirp: kirp(t, 29), govdeX: 0.15, kolSolX: -0.9 + 0.06 * Math.sin(t * 2.4), kolSolZ: 0.1, kolSagX: -0.3, basX: 0.1, basZ: 0.1 });
    kam3(kamera, t, [
      ['a26', { p: [-2.1, 1.75, -0.7], b: [0.3, 0.45, 0.8], fov: 46 }],
      [V.a26.bas + 0.1, { p: [-1.9, 1.6, -0.55], b: [0.3, 0.45, 0.8], fov: 44 }, 4],
      ['r27', { p: [-1.15, 0.95, -0.2], b: [0.35, 0.62, 0.55], fov: 36 }, 0.6],
      [V.r27.bas + 0.1, { p: [-1.0, 0.92, -0.1], b: [0.35, 0.64, 0.55], fov: 34 }, 4],
    ]);
  };
  return d;
};

const DUNYA = { kanca: 'tarla', harman: 'ev', baslik: 'ev', qirax: 'geli', bin: 'dip', zevi: 'tarla', sev: 'oda', dawi: 'ev', kapanis: 'ev' };
const KUR = { ev: evKur, tarla: tarlaKur, geli: geliKur, dip: dipKur, oda: odaKur };

// İkinci lorînin kalanı ("sebra'm bê te nayê… de razê lawo razê… dayê qurban canê"): r28'in hemen ardından, ninenin konuştuğu
// yerlerde kısılarak sürer (ev dışarıdan görünürken içeriden gelen ninni).
const LORI_BAS = V.r28.sesBas + V.r28.klip.sure;
const ninePara = ['n28', 'n29', 'kapanis'].map((id) => [V[id].sesBas - 0.25, V[id].sesBit + 0.3]);
const ArkaLori = () => (
  <Sequence from={Math.round(LORI_BAS * FPS)} durationInFrames={Math.ceil(12 * FPS)} layout="none">
    <Audio src={staticFile('ses/dengedayike-03/lori3.wav')} volume={(fr) => {
      const t = LORI_BAS + fr / FPS;
      let k = 0;
      for (const [a, b] of ninePara) k = Math.max(k, interpolate(t, [a - 0.3, a, b, b + 0.4], [0, 1, 1, 0], KIS));
      return 0.85 - 0.6 * k;
    }} />
  </Sequence>
);

// yalnizSes: 3B çizmeden yalnızca ses (bulutta ses ayrıca çıkarılır).
export const DengeDayike3 = ({ yalin = false, sessiz = false, yalnizSes = false }) => {
  if (yalnizSes) return <AbsoluteFill style={{ background: '#000' }}><Sesler /><ArkaLori /></AbsoluteFill>;
  return <Goruntu yalin={yalin} sessiz={sessiz} />;
};
const Goruntu = ({ yalin, sessiz }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const s = sahneAn(t);
  const op = Math.max(0, Math.min(1, (t - s.bas) / 0.3, (s.bit - t) / 0.3));
  const yazi = !yalin && !['baslik', 'kapanis', 'kanca'].includes(s.id);
  // kanca: ninni birden kesilir → kara
  const karar = interpolate(t, [V.k0.sesBit - 0.02, V.k0.sesBit], [0, 1], KIS) * (t < V.k0.bit ? 1 : 0);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <AbsoluteFill style={{ opacity: s.id === 'kanca' ? 1 : op }}><UcDunya t={t} sid={s.id} DUNYA={DUNYA} KUR={KUR} /></AbsoluteFill>
      <AbsoluteFill style={{ background: '#000', opacity: karar }} />
      {s.id === 'kanca' && !yalin && <KancaYazi yazi={SENARYO.kanca.yazi} yaziTr={SENARYO.kanca.yaziTr} op={interpolate(t, [0.05, 0.3], [0, 1], KIS)} />}
      {s.id === 'baslik' && <BaslikKart t={t} bas={V.baslik.bas} bolum={3} ad="Lorî" />}
      {s.id === 'kapanis' && <DawiKart t={t} bas={V.kapanis.bas} dbAn={V.kapanis.sesBas - V.kapanis.bas} />}
      <UstBaslik stil={2} op={yazi ? 1 : 0} bolum={3} hikaye="Dengê Dayikê" />
      {!yalin && s.id !== 'kapanis' && <AltyaziSinema t={t} />}
      {!sessiz && <><Sesler /><ArkaLori /></>}
    </AbsoluteFill>
  );
};
