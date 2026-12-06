import React from 'react';
// Dengê Dayikê · Beşa 1 · 3B ana kareler (onay için): K1 kanca (tarla) · K2 ev önü, sabah · K3 vadinin kıyısı · K4 akşam, Apê Silo · K5 gece odası.
import { THREE, Uc3, isiklar, kameraYap, gokDoku } from '../uc/temel.jsx';
import { Baran, Naze, Dilan, Silo, poz, yuru } from '../uc/kisiler3.jsx';
import { tarla, ufuk, ev, avlu, geli, oda } from '../uc/mekanlar3.jsx';
import { Kanca } from '../stiller2/ortak2.jsx';
import { UstBaslik, MONT } from '../derzi/YaziKatmani.jsx';

const Altyazi3 = ({ kim, ku, tr }) => (
  <div style={{ position: 'absolute', top: 1250, left: 80, width: 920, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, textAlign: 'center' }}>
    <div style={{ fontFamily: MONT, fontWeight: 600, fontStyle: kim ? 'normal' : 'italic', fontSize: 50, color: '#fff', background: 'rgba(8,8,14,0.72)', padding: '10px 22px', borderRadius: 8, lineHeight: 1.25 }}>
      {kim && <span style={{ color: '#ff9fc4', fontWeight: 800, fontStyle: 'normal', fontSize: 32, letterSpacing: '0.08em', marginRight: 14 }}>{kim}</span>}{ku}
    </div>
    <div style={{ fontFamily: MONT, fontWeight: 500, fontStyle: 'italic', fontSize: 32, color: '#e6e6e6', background: 'rgba(8,8,14,0.5)', padding: '6px 16px', borderRadius: 6 }}>{tr}</div>
  </div>
);
const Ust = ({ kim, ku, tr }) => (<><UstBaslik stil={2} bolum={1} hikaye="Dengê Dayikê" /><Altyazi3 kim={kim} ku={ku} tr={tr} /></>);
const yerlestir = (k, [x, y, z], ry = 0) => { k.kok.position.set(x, y, z); k.kok.rotation.y = ry; return k; };
const yon = ([x1, z1], [x2, z2]) => Math.atan2(x2 - x1, z2 - z1); // +z ön yüzü (x2,z2)'ye çevirir

// ------------------------------------------------------------------ K1 · KANCA: öğle, tarla; patikada arkası dönük Baran, uzakta kırmızı yazmalı anne
const k1 = () => {
  const sahne = new THREE.Scene();
  sahne.background = gokDoku([[0, '#4b82bc'], [0.5, '#9fc0dc'], [0.62, '#efe2c4'], [1, '#efe2c4']]);
  sahne.fog = new THREE.Fog('#e9dcc0', 60, 900);
  isiklar(sahne, { golgeAlan: 9 });
  const t = tarla(sahne); ufuk(sahne);
  const b = yerlestir(Baran(), [0, 0, 0], Math.PI - 0.25); poz(b, { basY: -0.3, basX: 0.05 }); sahne.add(b.kok);
  const n = yerlestir(Naze(), [2.0, 0, -16], yon([2, -16], [0, 0])); poz(n, {}); sahne.add(n.kok);
  return { sahne, kamera: kameraYap([0.25, 1.65, 7.6], [0.3, 1.25, -20]), guncelle: (c, f) => t.guncelle(f / 30) };
};
export const DDK1 = () => <Uc3 kur={k1} ust={<Kanca />} />;

// ------------------------------------------------------------------ K2 · EV ÖNÜ, SABAH: anne kapı eşiğinde (yaklaşmaz), Baran bohçayla
const k2 = () => {
  const sahne = new THREE.Scene();
  sahne.background = gokDoku([[0, '#5f95c9'], [0.55, '#b9d2e4'], [1, '#f1e4c8']]);
  sahne.fog = new THREE.Fog('#efe2c8', 40, 400);
  isiklar(sahne, { gunes: [7, 8, 9], gunesGuc: 2.8, golgeAlan: 8, hedef: [1, 0, 1] });
  avlu(sahne); ev(sahne); ufuk(sahne, { koy: null });
  const n = yerlestir(Naze(), [1.3, 0.12, -0.15], 0); poz(n, { kolSagX: -0.55, kolSagZ: 0.3, basY: 0.25, agiz: 0.35 }); sahne.add(n.kok);
  const b = yerlestir(Baran(), [2.5, 0, 3.4], yon([2.5, 3.4], [1.3, -0.15])); poz(b, { basX: -0.18 }); sahne.add(b.kok);
  return { sahne, kamera: kameraYap([5.0, 1.35, 9.6], [1.3, 1.25, -0.3], 40) };
};
export const DDK2 = () => <Uc3 kur={k2} ust={<Ust kim="NAZÊ" ku="Baran, nan û dew bibe ji xwişka xwe re. Zû vegere!" tr="Baran, ablana ekmekle ayran götür. Çabuk dön!" />} />;

// ------------------------------------------------------------------ K3 · VADİNİN KIYISI: Baran uçurumun ağzında aşağı bakar; arkada Dilan koşar
const k3 = () => {
  const sahne = new THREE.Scene();
  sahne.background = gokDoku([[0, '#4b82bc'], [0.55, '#a5c4de'], [1, '#efe2c4']]);
  sahne.fog = new THREE.Fog('#e6dcc4', 30, 300);
  isiklar(sahne, { gunes: [-6, 10, 3], gunesGuc: 2.6, yer: '#6a5e50', golgeAlan: 14, hedef: [0, -4, -5] });
  geli(sahne);
  const t = tarla(sahne, { alan: [-12, 12, 2.2, 26], yol: 0.9, zemin: false, yolUzun: 26, N: 16000 });
  ufuk(sahne, { koy: null });
  const b = yerlestir(Baran({ bohca: false }), [-0.2, 0, 0.5], Math.PI); poz(b, { basX: 0.5, kolSolZ: -0.3, kolSagZ: 0.3, kolSolX: -0.2, kolSagX: -0.2 }); sahne.add(b.kok);
  const d = yerlestir(Dilan(), [1.6, 0, 5.5], Math.PI + 0.3); poz(d, { kolSolX: -1.2, kolSagX: -1.0, agiz: 0.7 }); sahne.add(d.kok);
  return { sahne, kamera: kameraYap([0.7, 3.4, 3.8], [-0.5, -5.2, -10], 46), guncelle: (c, f) => t.guncelle(f / 30) };
};
export const DDK3 = () => <Uc3 kur={k3} ust={<Ust ku="Baran li qiraxa geliyê sekinî." tr="Baran vadinin kıyısında durdu." />} />;

// ------------------------------------------------------------------ K4 · AKŞAM: Apê Silo çocuklara anlatır; anne kapı eşiğinde, uzakta
const k4 = () => {
  const sahne = new THREE.Scene();
  sahne.background = gokDoku([[0, '#2a3a66'], [0.45, '#b2766a'], [0.62, '#f0b77a'], [1, '#f0b77a']]);
  sahne.fog = new THREE.Fog('#d9a27a', 40, 400);
  isiklar(sahne, { gok: '#8a96c8', yer: '#6a4a30', gokGuc: 0.75, gunesRenk: '#ffb36a', gunesGuc: 2.6, gunes: [-10, 3.2, 7], golgeAlan: 9, hedef: [1, 0, 1] });
  avlu(sahne); ev(sahne); ufuk(sahne, { koy: null, dag: '#5a5a7a' });
  const s = yerlestir(Silo(), [3.0, 0, 2.4], yon([3.0, 2.4], [1.0, 4.6])); poz(s, { kolSolX: -0.95, kolSolZ: -0.25, kolSagX: -0.15, agiz: 0.7, basX: 0.08 }); sahne.add(s.kok);
  const b = yerlestir(Baran({ bohca: false }), [2.0, 0, 3.5], yon([2.0, 3.5], [3.0, 2.4])); poz(b, { basX: -0.2 }); sahne.add(b.kok);
  const d = yerlestir(Dilan(), [1.35, 0, 3.15], yon([1.35, 3.15], [3.0, 2.4])); poz(d, { kolSolX: -0.5, kolSagX: -0.5, kolSolZ: 0.3, kolSagZ: -0.3 }); sahne.add(d.kok);
  const n = yerlestir(Naze(), [1.3, 0.12, -0.15], 0.35); poz(n, {}); sahne.add(n.kok);
  return { sahne, kamera: kameraYap([-0.4, 1.5, 9.2], [2.0, 1.15, 1.5], 50) };
};
export const DDK4 = () => <Uc3 kur={k4} ust={<Ust kim="APÊ SILO" ku="Xapxapok tu carî nêzîk nabe. Ji dûr ve gazî dike." tr="Xapxapok asla yaklaşmaz. Uzaktan çağırır." />} />;

// ------------------------------------------------------------------ K5 · GECE: Dilan yatağında doğrulur; anne oda kapısında, arkadan ışık
const k5 = () => {
  const sahne = new THREE.Scene();
  sahne.background = new THREE.Color('#05060a');
  sahne.add(new THREE.HemisphereLight('#3a4a7a', '#140f0c', 0.55));
  oda(sahne);
  const ay = new THREE.DirectionalLight('#a8bcff', 3.4);
  ay.position.set(-9, 4.2, 0.2); ay.target.position.set(0.5, 0, 0.6); ay.castShadow = true;
  ay.shadow.mapSize.set(2048, 2048); Object.assign(ay.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 0.5, far: 30 }); ay.shadow.bias = -0.0005;
  sahne.add(ay, ay.target);
  const lamba = new THREE.PointLight('#ffb062', 6, 5, 1.6); lamba.position.set(0.5, 1.6, -4.0); sahne.add(lamba);
  const n = yerlestir(Naze(), [0.1, 0, -2.75], 0); poz(n, {}); sahne.add(n.kok);
  const d = yerlestir(Dilan(), [1.05, -0.62, 0.85], yon([1.05, 0.85], [0.1, -2.75])); poz(d, { kolSolX: -0.4, kolSagX: -0.4, basX: -0.05 }); sahne.add(d.kok);
  const b = Baran({ bohca: false }); b.kok.position.set(-0.4, 0.2, 1.45); b.kok.rotation.x = -Math.PI / 2; poz(b, { kirp: true }); sahne.add(b.kok);
  const dolgu = new THREE.PointLight('#7f93d8', 1.2, 4, 1.5); dolgu.position.set(0.2, 1.8, 1.6); sahne.add(dolgu);
  return { sahne, kamera: kameraYap([2.4, 1.35, 3.1], [0.0, 1.0, -2.6], 44) };
};
export const DDK5 = () => <Uc3 kur={k5} pozlama={1.25} ust={<Ust ku="Lê diya wan, li ber deriyê odeyê, li wan dinêrî." tr="Ama anneleri, oda kapısının önünde durmuş, onlara bakıyordu." />} />;

// ------------------------------------------------------------------ Yüz denemesi: dört karakter yakın plan
const kYuz = () => {
  const sahne = new THREE.Scene();
  sahne.background = new THREE.Color('#3a3530');
  isiklar(sahne, { gunes: [3, 4, 6], gunesGuc: 2.2, gokGuc: 1.0, golgeAlan: 3, hedef: [0, 1.3, 0] });
  const kisiler = [[Baran(), -0.6, 0.3, 0], [Dilan(), -0.2, 0.02, 0], [Naze(), 0.2, -0.04, 0], [Silo(), 0.6, -0.15, 0]];
  kisiler.forEach(([k, x, y, ry]) => { k.kok.position.set(x, y, 0); k.kok.rotation.y = ry - x * 0.25; poz(k, { agiz: 0.15 }); sahne.add(k.kok); });
  return { sahne, kamera: kameraYap([0, 1.42, 3.4], [0, 1.4, 0], 30) };
};
export const DDYuz = () => <Uc3 kur={kYuz} />;

export const DD_KARELER = [['DD-Yuz', DDYuz], ['DD-K1', DDK1], ['DD-K2', DDK2], ['DD-K3', DDK3], ['DD-K4', DDK4], ['DD-K5', DDK5]];
