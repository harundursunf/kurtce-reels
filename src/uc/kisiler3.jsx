// 3B karakterler (kil figür / Blender benzeri), Dengê Dayikê. Ön yüz +z; arkadan göstermek için kok.rotation.y = π.
// Her karakter { kok, e } döndürür; e = eklemler (bas, govde, kolSol, kolSag, bacakSol, bacakSag, agiz, kapak...). poz() ve yuru() ile oynatılır.
import { random } from 'remotion';
import { THREE, mat, parca, grup, tuval } from './temel.jsx';
import { basKur } from './yuz3.jsx';

const kap = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 16);
const kure = (r, a = 24, b = 18) => new THREE.SphereGeometry(r, a, b);
const lathe = (noktalar, n = 32) => new THREE.LatheGeometry(noktalar.map(([x, y]) => new THREE.Vector2(x, y)), n);

// Desenli kumaş (yazma: zemin + nokta; elbise: hafif dokulu).
const desen = (zemin, nokta, { seed = 'd', n = 160, r = 3, tekrar = [3, 3] } = {}) => tuval(128, 128, (g, w, h) => {
  g.fillStyle = zemin; g.fillRect(0, 0, w, h);
  g.fillStyle = nokta;
  for (let i = 0; i < n; i++) { g.beginPath(); g.arc(random(`${seed}x${i}`) * w, random(`${seed}y${i}`) * h, r * (0.6 + random(`${seed}r${i}`) * 0.6), 0, Math.PI * 2); g.fill(); }
}, tekrar);
const sacDoku = (renk, seed) => tuval(256, 256, (g, w, h) => {
  g.fillStyle = renk; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { g.globalAlpha = 0.25; g.strokeStyle = i % 2 ? '#000' : '#6a4a30'; g.lineWidth = 1; const x = random(`${seed}x${i}`) * w, y = random(`${seed}y${i}`) * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (random(`${seed}d${i}`) - 0.5) * 6, y + 18); g.stroke(); }
  g.globalAlpha = 1;
}, [3, 2]);
const kumas = (renk, seed) => tuval(128, 128, (g, w, h) => {
  g.fillStyle = renk; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 400; i++) { g.globalAlpha = 0.06; g.fillStyle = i % 2 ? '#000' : '#fff'; g.fillRect(random(`${seed}x${i}`) * w, random(`${seed}y${i}`) * h, 2, 6); }
  g.globalAlpha = 1;
}, [4, 4]);

// Yüz: kafa merkezine göre; r = kafa yarıçapı. Gözler, kaşlar, burun, ağız (konuşmada ağız ölçeklenir), kapaklar (kırpma).
const yuz = (r, { ten, kas = '#2a1a12', goz = '#1d1410', kasYasli = null, biyik = null }) => {
  const g = new THREE.Group();
  const kapaklar = [];
  [-1, 1].forEach((k) => {
    g.add(parca(kure(r * 0.2, 16, 12), mat('#f3efe6', { roughness: 0.35 }), [k * r * 0.36, r * 0.08, r * 0.84], [0, 0, 0], [1, 1.12, 0.6], false));
    g.add(parca(kure(r * 0.11, 14, 10), mat(goz, { roughness: 0.25 }), [k * r * 0.36, r * 0.06, r * 0.94], [0, 0, 0], [1, 1, 0.6], false));
    g.add(parca(kure(r * 0.035, 8, 6), mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.7 }), [k * r * 0.36 + r * 0.045, r * 0.12, r * 1.0], [0, 0, 0], null, false));
    const kp = parca(kure(r * 0.215, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(ten), [k * r * 0.36, r * 0.08, r * 0.84], [0, 0, 0], [1, 1.12, 0.62], false);
    kp.visible = false; kapaklar.push(kp); g.add(kp);
    g.add(parca(new THREE.BoxGeometry(r * 0.38, r * 0.07, r * 0.09), mat(kasYasli || kas), [k * r * 0.37, r * 0.36, r * 0.86], [0, 0, -k * 0.14], null, false));
  });
  g.add(parca(kure(r * 0.14, 14, 10), mat(ten, { roughness: 0.6 }), [0, -r * 0.12, r * 0.98], [0, 0, 0], [1, 1.1, 1], false));
  const agiz = parca(kure(r * 0.12, 14, 10), mat('#6e2e2a', { roughness: 0.5 }), [0, -r * 0.44, r * 0.88], [0, 0, 0], [1.6, 0.4, 0.5], false);
  g.add(agiz);
  if (biyik) [-1, 1].forEach((k) => g.add(parca(kap(r * 0.07, r * 0.28), mat(biyik, { roughness: 0.9 }), [k * r * 0.16, -r * 0.3, r * 0.94], [0, 0, k * 1.2], null, false)));
  return { g, agiz, kapaklar };
};

// Kol: omuzdan aşağı; uzunluk l, yarıçap r. Dönen grup döner.
const kol = (l, r, kumasM, tenM) => {
  const g = new THREE.Group();
  g.add(parca(kap(r, l - r * 2), kumasM, [0, -l / 2, 0]));
  g.add(parca(kure(r * 0.92, 14, 10), tenM, [0, -l - r * 0.2, 0], [0, 0, 0], [0.8, 1.15, 0.55]));
  g.add(parca(kap(r * 0.28, r * 0.5), tenM, [r * 0.55, -l - r * 0.05, r * 0.2], [0, 0, 0.6]));
  return g;
};
const bacak = (l, r, kumasM, ayakM) => {
  const g = new THREE.Group();
  g.add(parca(kap(r, l - r * 2), kumasM, [0, -l / 2, 0]));
  g.add(parca(new THREE.BoxGeometry(r * 1.4, r * 0.7, r * 2.6), ayakM, [0, -l + r * 0.2, r * 0.5]));
  return g;
};

// ------------------------------------------------------------------ BARAN (8 yaş, ~1,28 m): kısa saç, gömlek, yelek, şalvar, kuşak, bohça
export const Baran = ({ bohca = true } = {}) => {
  const ten = mat('#dea27a', { roughness: 0.6 }), gomlek = mat('#efe5d0', { map: kumas('#efe5d0', 'bg') }), yelek = mat('#46463a', { map: kumas('#46463a', 'by') });
  const salvar = mat('#6b4e33', { map: kumas('#6b4e33', 'bs') }), ayak = mat('#2c2018'), sac = mat('#22170f', { roughness: 0.55 });
  const kok = new THREE.Group();
  const bacakSol = bacak(0.6, 0.075, salvar, ayak), bacakSag = bacak(0.6, 0.075, salvar, ayak);
  bacakSol.position.set(-0.07, 0.62, 0); bacakSag.position.set(0.07, 0.62, 0);
  kok.add(bacakSol, bacakSag);
  const govde = new THREE.Group(); govde.position.set(0, 0.62, 0); kok.add(govde);
  govde.add(parca(kure(0.15), salvar, [0, 0.02, 0], [0, 0, 0], [1.05, 0.6, 0.78]));
  govde.add(parca(kap(0.145, 0.24), gomlek, [0, 0.24, 0], [0, 0, 0], [1, 1, 0.7]));
  const yel = lathe([[0.001, 0.08], [0.16, 0.08], [0.165, 0.2], [0.155, 0.34], [0.12, 0.42], [0.001, 0.43]]);
  govde.add(parca(yel, yelek, [0, 0, 0], [0, 0, 0], [1, 1, 0.74]));
  govde.add(parca(new THREE.BoxGeometry(0.07, 0.3, 0.02), gomlek, [0, 0.27, 0.112]));
  govde.add(parca(new THREE.CylinderGeometry(0.162, 0.162, 0.05, 24), mat('#3c5a7a'), [0, 0.07, 0], [0, 0, 0], [1, 1, 0.76]));
  const kolSol = kol(0.42, 0.045, gomlek, ten), kolSag = kol(0.42, 0.045, gomlek, ten);
  kolSol.position.set(-0.175, 0.4, 0); kolSag.position.set(0.175, 0.4, 0);
  govde.add(kolSol, kolSag);
  const bohcaM = bohca ? parca(kure(0.1, 18, 14), mat('#e6ebf0', { map: desen('#e6ebf0', '#9fb3c8', { seed: 'bh', n: 60, r: 4 }) }), [0.01, -0.53, 0.02], [0, 0, 0], [1, 1.1, 0.9]) : null;
  if (bohcaM) kolSag.add(bohcaM);
  govde.add(parca(new THREE.CylinderGeometry(0.045, 0.05, 0.1, 12), ten, [0, 0.47, 0]));
  const bas = new THREE.Group(); bas.position.set(0, 0.6, 0); govde.add(bas);
  const r = 0.122;
  const y = basKur(bas, r, { ten: '#d9a07a', sac: '#22170f', iris: '#4a2e1a', dudak: '#c07060', allik: 0.45, cene: 0.2, seed: 'br' });
  const sacM = mat('#22170f', { map: sacDoku('#22170f', 'bs'), roughness: 0.7 });
  bas.add(parca(kure(r * 1.07), sacM, [0, r * 0.2, -r * 0.14], [0, 0, 0], [0.97, 0.92, 0.98]));
  bas.add(parca(new THREE.SphereGeometry(r * 1.09, 32, 12, 0, Math.PI * 2, 0, Math.PI * 0.32), sacM, [0, r * 0.1, 0.0], [0.22, 0, 0]));
  for (let i = 0; i < 9; i++) bas.add(parca(kap(r * 0.05, r * 0.16), sacM, [(i - 4) * r * 0.095, r * 0.53 - Math.abs(i - 4) * r * 0.012, r * 0.78 - Math.abs(i - 4) * r * 0.03], [0.5, 0, (i - 4) * 0.1]));
  return { kok, e: { bas, govde, kolSol, kolSag, bacakSol, bacakSag, agiz: y.agiz, altDudak: y.altDudak, kapaklar: y.kapaklar, bohca: bohcaM } };
};

// ------------------------------------------------------------------ KADIN (Nazê ~1,6 m; Dilan ~1,52 m): uzun elbise (fistan), êlek, kuşak, yazma
const kadin = ({ boy = 1.6, elbise, elek, kusak, yazmaZemin, yazmaNokta, ten = '#e3a982', yas = 'yetiskin', orgu = false, seed = 'k' }) => {
  const s = boy / 1.6;
  const tenM = mat(ten, { roughness: 0.6 });
  const elbiseM = mat(elbise, { map: kumas(elbise, `${seed}e`) }), elekM = mat(elek, { map: kumas(elek, `${seed}l`) });
  const yazmaM = mat(yazmaZemin, { map: desen(yazmaZemin, yazmaNokta, { seed: `${seed}y`, n: 140, r: 2.6, tekrar: [4, 3] }), side: THREE.DoubleSide });
  const kok = new THREE.Group();
  const govde = new THREE.Group(); kok.add(govde);
  govde.add(parca(lathe([[0.001, 1.38], [0.07, 1.37], [0.17, 1.33], [0.19, 1.22], [0.16, 1.02], [0.185, 0.9], [0.25, 0.55], [0.29, 0.15], [0.3, 0.04], [0.001, 0.04]].map(([x, y2]) => [x * s, y2 * s])), elbiseM, [0, 0, 0], [0, 0, 0], [1, 1, 0.8]));
  govde.add(parca(lathe([[0.001, 1.355], [0.18, 1.33], [0.196, 1.22], [0.17, 1.02], [0.18, 0.93], [0.001, 0.92]].map(([x, y2]) => [x * s, y2 * s])), elekM, [0, 0, -0.006], [0, 0, 0], [1.03, 1, 0.82]));
  govde.add(parca(new THREE.CylinderGeometry(0.183 * s, 0.183 * s, 0.055 * s, 28), mat(kusak, { map: desen(kusak, '#3a2a1a', { seed: `${seed}k`, n: 40, r: 2, tekrar: [6, 1] }) }), [0, 0.93 * s, 0], [0, 0, 0], [1, 1, 0.82]));
  [-1, 1].forEach((k) => govde.add(parca(new THREE.BoxGeometry(0.08 * s, 0.05 * s, 0.16 * s), mat('#2a1e18'), [k * 0.08 * s, 0.025 * s, 0.12 * s])));
  const kolSol = kol(0.6 * s, 0.048 * s, elbiseM, tenM), kolSag = kol(0.6 * s, 0.048 * s, elbiseM, tenM);
  kolSol.position.set(-0.2 * s, 1.3 * s, 0); kolSag.position.set(0.2 * s, 1.3 * s, 0);
  govde.add(kolSol, kolSag);
  govde.add(parca(new THREE.CylinderGeometry(0.045 * s, 0.05 * s, 0.1 * s, 12), tenM, [0, 1.4 * s, 0]));
  const bas = new THREE.Group(); bas.position.set(0, 1.52 * s, 0); govde.add(bas);
  const r = 0.12 * s;
  const yz = basKur(bas, r, { ten, sac: '#2a1a12', iris: yas === 'genc' ? '#5a3a1e' : '#3e2616', dudak: yas === 'genc' ? '#c8746a' : '#a85a52', allik: yas === 'genc' ? 0.45 : 0.3, cene: 0.26, seed: seed + 'b' });
  [-1, 1].forEach((k) => bas.add(parca(kap(r * 0.06, r * 0.35), mat('#2a1a12', { roughness: 0.7 }), [k * r * 0.42, r * 0.5, r * 0.62], [0.2, 0, k * 1.1])));
  // yazma: önü açık kubbe + omuzlara inen etek; yüz açık kalır (grup: basAcik() ile çıkarılabilir)
  const yazma = new THREE.Group(); bas.add(yazma);
  yazma.add(parca(new THREE.SphereGeometry(r * 1.16, 28, 18, Math.PI / 2 + 1.0, Math.PI * 2 - 2.0, 0, Math.PI * 0.72), yazmaM, [0, r * 0.06, -r * 0.03]));
  yazma.add(parca(new THREE.CylinderGeometry(r * 1.05, r * 2.0, r * 1.7, 28, 1, true, 1.05, Math.PI * 2 - 2.1), yazmaM, [0, -r * 1.15, -r * 0.12]));
  yazma.add(parca(new THREE.TorusGeometry(r * 1.02, r * 0.1, 8, 28, Math.PI * 1.1), yazmaM, [0, r * 0.1, r * 0.2], [0, 0, Math.PI * -0.05 + 0.0], [1, 1.12, 1]));
  // yazmasız baş: dağınık koyu saç (kubbe + omuzlara dökülen kütle + yüze düşen tutamlar); varsayılan gizli
  const sac = new THREE.Group(); sac.visible = false; bas.add(sac);
  const sacM = mat('#24170f', { map: sacDoku('#24170f', `${seed}s`), roughness: 0.75 });
  sac.add(parca(kure(r * 1.08, 28, 18), sacM, [0, r * 0.16, -r * 0.12], [0, 0, 0], [1, 0.98, 1.02]));
  sac.add(parca(new THREE.SphereGeometry(r * 1.11, 32, 12, 0, Math.PI * 2, 0, Math.PI * 0.3), sacM, [0, r * 0.12, 0.0], [0.25, 0, 0]));
  sac.add(parca(kure(r * 0.95, 20, 14), sacM, [0, -r * 1.0, -r * 0.55], [0.15, 0, 0], [1.25, 1.6, 0.55]));
  [-1, 1].forEach((k) => sac.add(parca(kap(r * 0.12, r * 1.3), sacM, [k * r * 0.86, -r * 0.55, r * 0.05], [0.1, 0, k * 0.12])));
  if (orgu) for (let i = 0; i < 7; i++) bas.add(parca(kure(r * 0.17, 10, 8), mat('#2b1d16', { roughness: 0.6 }), [r * 0.1, -r * 1.2 - i * r * 0.32, -r * 1.05], [0, 0, 0], [1, 1.2, 1]));
  return { kok, e: { bas, govde, kolSol, kolSag, agiz: yz.agiz, altDudak: yz.altDudak, kapaklar: yz.kapaklar, yazma, sac } };
};
// Kadının yazmasını çıkarır (saç görünür) ya da geri takar.
export const basAcik = (k, acik) => { if (k.e.yazma) { k.e.yazma.visible = !acik; k.e.sac.visible = acik; } };
export const Naze = () => kadin({ boy: 1.6, elbise: '#3d5b4c', elek: '#2a2a33', kusak: '#8c6d3f', yazmaZemin: '#b8231c', yazmaNokta: '#f3e6d0', seed: 'nz' });
export const Dilan = () => kadin({ boy: 1.52, elbise: '#c9853a', elek: '#3b5f7a', kusak: '#e0b450', yazmaZemin: '#e9e0c6', yazmaNokta: '#6b8f4a', ten: '#e9b089', yas: 'genc', orgu: true, seed: 'dl' });

// ------------------------------------------------------------------ APÊ SILO (yaşlı çoban ~1,65 m): kasket, beyaz bıyık, keçe kepenek, değnek
export const Silo = () => {
  const ten = mat('#c98e68', { roughness: 0.65 });
  const kepenek = mat('#4a3626', { map: kumas('#4a3626', 'sk'), roughness: 1 }), salvar = mat('#2f2b2a', { map: kumas('#2f2b2a', 'ss') }), ayak = mat('#1e1612');
  const kok = new THREE.Group();
  const bacakSol = bacak(0.78, 0.075, salvar, ayak), bacakSag = bacak(0.78, 0.075, salvar, ayak);
  bacakSol.position.set(-0.08, 0.8, 0); bacakSag.position.set(0.08, 0.8, 0);
  kok.add(bacakSol, bacakSag);
  const govde = new THREE.Group(); govde.position.set(0, 0.8, 0); kok.add(govde);
  govde.add(parca(kap(0.16, 0.36), mat('#8d8a80'), [0, 0.32, 0], [0, 0, 0], [1, 1, 0.72]));
  govde.add(parca(lathe([[0.001, 0.66], [0.12, 0.66], [0.31, 0.62], [0.34, 0.56], [0.35, 0.2], [0.4, -0.25], [0.001, -0.25]]), kepenek, [0, 0, -0.02], [0, 0, 0], [1, 1, 0.78]));
  const kolSol = kol(0.6, 0.05, kepenek, ten), kolSag = kol(0.6, 0.05, kepenek, ten);
  kolSol.position.set(-0.3, 0.58, 0.04); kolSag.position.set(0.3, 0.58, 0.04);
  govde.add(kolSol, kolSag);
  kolSag.add(parca(new THREE.CylinderGeometry(0.018, 0.022, 1.7, 8), mat('#5a3d22'), [0, -0.5, 0.02]));
  govde.add(parca(new THREE.CylinderGeometry(0.05, 0.055, 0.1, 12), ten, [0, 0.7, 0]));
  const bas = new THREE.Group(); bas.position.set(0, 0.82, 0); govde.add(bas);
  const r = 0.12;
  const yz = basKur(bas, r, { ten: '#c48a64', sac: '#e2ddd4', iris: '#3a2a1c', dudak: '#9a5a4e', allik: 0.2, kirisik: 1, sakal: '#e8e4dc', biyik: '#ece8e0', kas: 0.034, cene: 0.2, seed: 'sl' });
  const kasket = mat('#3b3a3e', { map: kumas('#3b3a3e', 'kk') });
  bas.add(parca(new THREE.CylinderGeometry(r * 1.08, r * 1.04, r * 0.55, 28), kasket, [0, r * 0.62, -r * 0.05], [-0.12, 0, 0]));
  bas.add(parca(kure(r * 1.1, 24, 12), kasket, [0, r * 0.82, -r * 0.08], [0, 0, 0], [1, 0.35, 1.05]));
  bas.add(parca(new THREE.CylinderGeometry(r * 0.95, r * 0.95, r * 0.05, 24, 1, false, -Math.PI / 2, Math.PI), kasket, [0, r * 0.5, r * 0.55], [-0.05, 0, 0], [1, 1, 0.75]));
  bas.add(parca(kure(r * 0.95, 20, 12, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.4), mat('#d8d4cc', { roughness: 1 }), [0, -r * 0.02, -r * 0.08]));
  return { kok, e: { bas, govde, kolSol, kolSag, bacakSol, bacakSag, agiz: yz.agiz, altDudak: yz.altDudak, kapaklar: yz.kapaklar } };
};

// poz: kol açıları (x öne/arkaya, z yana), baş dönüşü, ağız açıklığı 0–1, göz kırpma.
export const poz = (k, p = {}) => {
  const { e } = k;
  e.kolSol.rotation.set(p.kolSolX ?? 0.05, 0, p.kolSolZ ?? -0.12);
  e.kolSag.rotation.set(p.kolSagX ?? 0.05, 0, p.kolSagZ ?? 0.12);
  e.bas.rotation.set(p.basX ?? 0, p.basY ?? 0, p.basZ ?? 0);
  if (e.govde) e.govde.rotation.set(p.govdeX ?? 0, p.govdeY ?? 0, 0);
  if (e.agiz) { const a = p.agiz ?? 0; e.agiz.scale.y = 0.25 + a * 1.1; if (e.altDudak) e.altDudak.position.y = e.altDudak.userData.y0 - a * 0.012; }
  if (e.kapaklar) e.kapaklar.forEach((kp) => { kp.visible = !!p.kirp; });
};
// yuru: faz (radyan) ile yürüme döngüsü; guc 0–1.
export const yuru = (k, faz, guc = 1) => {
  const { e, kok } = k;
  const s = Math.sin(faz) * guc;
  if (e.bacakSol) { e.bacakSol.rotation.x = s * 0.45; e.bacakSag.rotation.x = -s * 0.45; }
  e.kolSol.rotation.x = -s * 0.35; e.kolSag.rotation.x = s * 0.35;
  kok.position.y = Math.abs(Math.cos(faz)) * 0.025 * guc;
};
