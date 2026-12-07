// 3B eşyalar (Dengê Dayikê 2): kangal köpeği, kuru ağaç, ip, dikende yazma (dalgalanan kumaş), içi çiğ ekmek.
import { random } from 'remotion';
import { THREE, mat, parca, tuval } from './temel.jsx';

const kap = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 14);
const kure = (r, a = 20, b = 14) => new THREE.SphereGeometry(r, a, b);

// KANGAL: bej gövde, siyah maske, kıvrık kuyruk. Ön yüz +z. kopek.havla(t0..1) baş sarsılır, çene açılır.
export const Kopek = () => {
  const kurk = mat('#c9a874', { map: tuval(128, 128, (g, w, h) => { g.fillStyle = '#c9a874'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.globalAlpha = 0.15; g.fillStyle = i % 2 ? '#8a6a40' : '#e8d3a8'; g.fillRect(random(`kk${i}`) * w, random(`kl${i}`) * h, 1, 4); } g.globalAlpha = 1; }, [3, 3]), roughness: 0.95 });
  const maske = mat('#1c1612', { roughness: 0.9 });
  const kok = new THREE.Group();
  kok.add(parca(kap(0.17, 0.5), kurk, [0, 0.55, 0], [Math.PI / 2, 0, 0]));
  kok.add(parca(kure(0.2), kurk, [0, 0.6, 0.22], [0, 0, 0], [1, 1.05, 1]));
  [[-0.1, 0.25], [0.1, 0.25], [-0.1, -0.27], [0.1, -0.27]].forEach(([x, z]) => kok.add(parca(kap(0.055, 0.38), kurk, [x, 0.25, z])));
  const kuyruk = parca(kap(0.045, 0.3), kurk, [0, 0.78, -0.42], [-0.9, 0, 0]); kok.add(kuyruk);
  const bas = new THREE.Group(); bas.position.set(0, 0.82, 0.42); kok.add(bas);
  bas.add(parca(kure(0.15), kurk, [0, 0, 0], [0, 0, 0], [1, 0.95, 1.05]));
  bas.add(parca(kap(0.075, 0.12), maske, [0, -0.04, 0.16], [Math.PI / 2, 0, 0]));
  bas.add(parca(kure(0.035, 10, 8), mat('#0a0808', { roughness: 0.3 }), [0, -0.02, 0.26]));
  const cene = new THREE.Group(); cene.position.set(0, -0.08, 0.1); bas.add(cene);
  cene.add(parca(kap(0.05, 0.1), maske, [0, -0.01, 0.07], [Math.PI / 2, 0, 0]));
  cene.add(parca(kure(0.03, 8, 6), mat('#a23a3a'), [0, 0.01, 0.12], [0, 0, 0], [1, 0.4, 1]));
  [-1, 1].forEach((k) => {
    bas.add(parca(kure(0.06, 10, 8), maske, [k * 0.12, 0.05, 0], [0, 0, k * 0.5], [0.6, 1.4, 0.35]));
    bas.add(parca(kure(0.022, 10, 8), mat('#1a120a', { roughness: 0.2 }), [k * 0.06, 0.04, 0.12]));
    bas.add(parca(kure(0.007, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffffff' }), [k * 0.06 + 0.006, 0.05, 0.14], [0, 0, 0], null, false));
  });
  const havla = (a) => { bas.rotation.x = -0.25 * a; cene.rotation.x = 0.55 * a; kuyruk.rotation.x = -0.9 - 0.3 * a; };
  return { kok, havla };
};

// Kuru ağaç: eğri gövde, birkaç çatallı dal (ürkütücü siluet). Yerel (0,0,0) = gövde dibi.
export const KuruAgac = () => {
  const kabuk = mat('#4a3a2e', { map: tuval(64, 128, (g, w, h) => { g.fillStyle = '#4a3a2e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.globalAlpha = 0.35; g.strokeStyle = i % 2 ? '#2a2018' : '#6a5644'; g.beginPath(); const x = random(`ag${i}`) * w; g.moveTo(x, 0); g.lineTo(x + (random(`ah${i}`) - 0.5) * 10, h); g.stroke(); } g.globalAlpha = 1; }, [1, 2]), roughness: 1 });
  const kok = new THREE.Group();
  const dal = (noktalar, r) => kok.add(parca(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(noktalar.map((p) => new THREE.Vector3(...p))), 16, r, 8), kabuk));
  dal([[0, 0, 0], [0.08, 0.9, 0.02], [-0.05, 1.8, 0.05], [0.1, 2.6, 0]], 0.12);
  dal([[0.05, 1.5, 0.03], [0.6, 2.0, 0.1], [1.0, 2.5, 0.2]], 0.05);
  dal([[-0.03, 1.9, 0.05], [-0.55, 2.4, -0.1], [-0.8, 3.0, -0.2]], 0.045);
  dal([[0.1, 2.5, 0], [0.3, 3.1, 0.15], [0.2, 3.5, 0.3]], 0.035);
  dal([[0.8, 2.3, 0.15], [1.2, 2.45, 0.4]], 0.02);
  dal([[-0.6, 2.5, -0.12], [-0.95, 2.6, 0.2]], 0.02);
  return kok;
};

// İp: noktalardan geçen tüp; her karede noktalar verilerek yeniden kurulur.
export const ip = () => {
  const m = mat('#b09a72', { roughness: 0.95 });
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), m); mesh.castShadow = true;
  const kur = (noktalar) => { mesh.geometry.dispose(); mesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(noktalar.map((p) => new THREE.Vector3(...p))), 48, 0.018, 6); };
  return { mesh, kur };
};

// Dalgalanan yazma (kırmızı, beyaz benekli). dalga(t, guc): köşeleri titretir.
export const DalganYazma = () => {
  const desen = tuval(128, 128, (g, w, h) => { g.fillStyle = '#b8231c'; g.fillRect(0, 0, w, h); g.fillStyle = '#f3e6d0'; for (let i = 0; i < 120; i++) { g.beginPath(); g.arc(random(`yz${i}`) * w, random(`yy${i}`) * h, 2.2, 0, Math.PI * 2); g.fill(); } }, [2, 2]);
  const geo = new THREE.PlaneGeometry(0.55, 0.4, 14, 10);
  const taban = geo.attributes.position.array.slice();
  const mesh = new THREE.Mesh(geo, mat('#ffffff', { map: desen, side: THREE.DoubleSide, roughness: 0.8 })); mesh.castShadow = true;
  const dalga = (t, guc = 1) => {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = taban[i * 3], y = taban[i * 3 + 1];
      const k = (x + 0.275) / 0.55;
      p.setZ(i, guc * k * (0.06 * Math.sin(t * 7 + x * 12 + y * 5) + 0.03 * Math.sin(t * 13 + y * 9)));
      p.setY(i, y - guc * k * k * 0.05);
    }
    p.needsUpdate = true; geo.computeVertexNormals();
  };
  return { mesh, dalga };
};

// Diken çalısı (ince koniler kümesi). Yerel (0,0,0) = dip.
export const Diken = () => {
  const g = new THREE.Group(); const m = mat('#3e3a26', { roughness: 1 });
  for (let i = 0; i < 26; i++) {
    const a = random(`dk${i}`) * Math.PI * 2, h = 0.25 + random(`dh${i}`) * 0.35;
    g.add(parca(new THREE.ConeGeometry(0.01, h, 4), m, [Math.cos(a) * 0.08, h / 2, Math.sin(a) * 0.08], [Math.sin(a) * 0.8, 0, Math.cos(a) * 0.8]));
  }
  return g;
};

// Ekmek (lavaş benzeri yuvarlak, kalın): kirik 0–1 ikiye ayrılır, içi çiğ (soluk, parlak hamur) görünür.
export const Ekmek = () => {
  const kabuk = mat('#c08a4e', { map: tuval(64, 64, (g, w, h) => { g.fillStyle = '#c08a4e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = i % 2 ? '#7a4e26' : '#e0b070'; g.globalAlpha = 0.6; g.beginPath(); g.arc(random(`ek${i}`) * w, random(`el${i}`) * h, 2 + random(`em${i}`) * 3, 0, Math.PI * 2); g.fill(); } g.globalAlpha = 1; }), roughness: 0.8 });
  const hamur = mat('#efe2c4', { roughness: 0.25, metalness: 0.05 });
  const kok = new THREE.Group();
  const yarim = (k) => {
    const g = new THREE.Group();
    g.add(parca(new THREE.CylinderGeometry(0.17, 0.17, 0.08, 32, 1, false, k > 0 ? 0 : Math.PI, Math.PI), kabuk));
    const kesit = parca(new THREE.PlaneGeometry(0.34, 0.075), hamur, [0, 0, 0], [0, 0, 0], null, false);
    kesit.rotation.y = Math.PI / 2; g.add(kesit);
    for (let i = 0; i < 6; i++) g.add(parca(new THREE.SphereGeometry(0.012, 6, 4), hamur, [k * 0.004, -0.015 - random(`hd${i}`) * 0.02, -0.15 + i * 0.06], [0, 0, 0], [1, 1.6, 1], false));
    return g;
  };
  const sol = yarim(1), sag = yarim(-1); kok.add(sol, sag);
  const kir = (a) => { sol.position.x = 0.05 * a; sol.rotation.z = -0.5 * a; sag.position.x = -0.05 * a; sag.rotation.z = 0.5 * a; sol.children[1].visible = a > 0.05; sag.children[1].visible = a > 0.05; };
  kir(0);
  return { kok, kir };
};

// Gaz feneri (Dengê Dayikê 3): metal taban ve kapak, cam, alev, sap; içinde sıcak nokta ışığı. Yerel (0,0,0) = sapın tepesi
// (elde taşınırken kolun ucuna eklenir). fener.titre(t): alev ve ışık hafifçe titrer.
export const Fener = ({ guc = 3.2, menzil = 7 } = {}) => {
  const metal = mat('#3a3430', { roughness: 0.5, metalness: 0.6 });
  const kok = new THREE.Group();
  const g = new THREE.Group(); g.position.set(0, -0.2, 0); kok.add(g);
  g.add(parca(new THREE.CylinderGeometry(0.06, 0.07, 0.04, 16), metal, [0, -0.1, 0]));
  g.add(parca(new THREE.CylinderGeometry(0.052, 0.052, 0.13, 16, 1, true), new THREE.MeshStandardMaterial({ color: '#fff4d8', emissive: '#ffb050', emissiveIntensity: 0.9, transparent: true, opacity: 0.55, roughness: 0.1 }), [0, -0.015, 0], [0, 0, 0], null, false));
  const alev = parca(new THREE.SphereGeometry(0.014, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffe2a0' }), [0, -0.03, 0], [0, 0, 0], [1, 2.2, 1], false); g.add(alev);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; g.add(parca(new THREE.CylinderGeometry(0.004, 0.004, 0.14, 4), metal, [Math.cos(a) * 0.056, -0.015, Math.sin(a) * 0.056])); }
  g.add(parca(new THREE.ConeGeometry(0.065, 0.05, 16), metal, [0, 0.075, 0]));
  g.add(parca(new THREE.TorusGeometry(0.05, 0.005, 6, 16, Math.PI), metal, [0, 0.1, 0]));
  const isik = new THREE.PointLight('#ffb060', guc, menzil, 1.6); isik.position.set(0, -0.03, 0); g.add(isik);
  const titre = (t) => { const s = 0.9 + 0.06 * Math.sin(t * 23) + 0.05 * Math.sin(t * 37 + 1.3); isik.intensity = guc * s; alev.scale.set(1, 2.2 * s, 1); };
  return { kok, isik, titre };
};
