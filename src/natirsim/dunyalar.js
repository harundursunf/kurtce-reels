// "Ez ji te natirsim" dünyaları (sinema stili). Her biri { sahne, kamera, ... } döndürür; sahneleme (kim nerede, kamera) Bolum1.jsx'te.
// bogazKur: gece/akşam/şafak boğazı, taş değirmen, su çarkı, ırmak, kara taş (un / tilki izleri), Miro (meşale), Hesen (fener),
// Reşê Şevê (canlı gölge, pelerin2) ve fenerle kayada büyüyen gölge. hundirKur: değirmenin içi. gundKur: güz akşamı köy.
import { random } from 'remotion';
import { THREE } from '../uc/temel.jsx';
import {
  fbm, piksel, kayaDokulari, toprakDokulari, tasDuvarDokulari, tahtaDokusu, kumasDokulari, suNormal, std, kutu, ekle, kayaGeo, kayaDuvar,
  Mesale, siluetTuvali, GolgeVarlik,
} from '../stiller3/sahneAs.js';
import { Fener } from '../uc/esyalar3.jsx';
import { Miro, Hesen, Gulizer } from './kisiler4.js';

// yuvarlak nokta dokusu (toz, köpük kare görünmesin)
export const noktaDoku = () => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.5, 'rgba(255,255,255,0.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); };
const gokDegrade = (duraklar) => {
  const c = document.createElement('canvas'); c.width = 4; c.height = 512; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512); duraklar.forEach(([o, r]) => gr.addColorStop(o, r)); g.fillStyle = gr; g.fillRect(0, 0, 4, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
const GOKLER = {
  gece: [[0, '#02040b'], [0.45, '#0a1330'], [0.62, '#16224a'], [1, '#16224a']],
  aksam: [[0, '#151c38'], [0.4, '#5a4466'], [0.58, '#d88458'], [1, '#e8a070']],
  safak: [[0, '#26344f'], [0.45, '#7d8cab'], [0.62, '#e4c4ac'], [1, '#e4c4ac']],
};
const ortamHaritasi = (renderer, gok, ayVar) => {
  const o = new THREE.Scene(); o.background = gok;
  if (ayVar) { const ay = new THREE.Mesh(new THREE.SphereGeometry(2, 16, 12), new THREE.MeshBasicMaterial({ color: '#cfdcff' })); ay.position.set(-20, 30, -60); o.add(ay); }
  return new THREE.PMREMGenerator(renderer).fromScene(o, 0.02).texture;
};
const ayDoku = () => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 10, 64, 64, 64); r.addColorStop(0, 'rgba(240,244,255,1)'); r.addColorStop(0.3, 'rgba(230,236,255,0.95)'); r.addColorStop(0.36, 'rgba(150,170,230,0.25)'); r.addColorStop(1, 'rgba(60,80,160,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
// Tilki izi: dört parmak + avuç; un tozunda / kırağıda (taşın üstü ve önü).
const tilkiIzleri = (tozlu = false) => {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.clearRect(0, 0, 512, 512);
  if (tozlu) { const r = g.createRadialGradient(256, 256, 40, 256, 256, 250); r.addColorStop(0, 'rgba(236,230,218,0.85)'); r.addColorStop(0.7, 'rgba(230,224,212,0.45)'); r.addColorStop(1, 'rgba(230,224,212,0)'); g.fillStyle = r; g.fillRect(0, 0, 512, 512); }
  const iz = (x, y, a) => {
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = tozlu ? 'rgba(26,24,26,0.9)' : 'rgba(240,236,226,0.9)';
    g.beginPath(); g.ellipse(0, 6, 9, 8, 0, 0, Math.PI * 2); g.fill();
    [[-9, -8], [-3, -13], [4, -13], [10, -8]].forEach(([dx, dy]) => { g.beginPath(); g.ellipse(dx, dy, 3.4, 4.4, 0, 0, Math.PI * 2); g.fill(); });
    g.restore();
  };
  for (let i = 0; i < 9; i++) { const y = 470 - i * 52, x = 256 + (i % 2 ? 22 : -22) + (random(`ti${i}`) - 0.5) * 10; iz(x, y, (random(`tj${i}`) - 0.5) * 0.3); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};

// Mavi nazar boncuğu (2. bölüm): cam küre + önde beyaz/açık mavi/kara göz + kırmızı ip ilmeği. Ön yüz +z.
export const NazarBoncugu = () => {
  const g = new THREE.Group();
  ekle(g, new THREE.SphereGeometry(0.02, 24, 16), new THREE.MeshPhysicalMaterial({ color: '#1d4fc4', roughness: 0.12, clearcoat: 1, emissive: '#0a2a80', emissiveIntensity: 0.35 }), [0, 0, 0], [0, 0, 0], [1, 1, 0.8], false);
  [[0.012, '#f4f4f0', 0.0163], [0.008, '#7fc4ff', 0.0165], [0.0042, '#050505', 0.0167]].forEach(([rr, c, z]) => ekle(g, new THREE.CircleGeometry(rr, 24), new THREE.MeshStandardMaterial({ color: c, roughness: 0.2 }), [0, 0, z], [0, 0, 0], null, false));
  ekle(g, new THREE.TorusGeometry(0.011, 0.0012, 6, 20), std({ color: '#8a1a14', roughness: 0.9 }), [0, 0.03, 0], [0, 0, 0], null, false);
  return g;
};
// Şêro'nun gömleği: keten, yırtık, kandan kararmış; yakasında kırmızı iplikle işlenmiş ŞÊRO. Saydam kenarlı doku (alphaTest).
export const kirasDoku = () => {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#d4c9b0'; g.beginPath();
  [[196, 52], [316, 52], [366, 86], [476, 168], [446, 236], [366, 184], [370, 486], [142, 486], [146, 184], [66, 236], [36, 168], [146, 86]].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath(); g.fill();
  g.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(90,70,40,${0.05 + random(`kl${i}`) * 0.08})`; g.lineWidth = 1; g.beginPath(); const y = random(`kly${i}`) * 512; g.moveTo(0, y); g.lineTo(512, y + (random(`klz${i}`) - 0.5) * 6); g.stroke(); }
  // kan: koyu kızıl-kahve lekeler (sağ yan ve göğüs), kenarlarda daha koyu
  for (let i = 0; i < 70; i++) { const [cx, cy, rr] = i < 45 ? [330, 300, 95] : [215, 210, 60]; const a = random(`ka${i}`) * 6.28, d = random(`kd${i}`) * rr, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 1.3, rad = 14 + random(`kr${i}`) * 38;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, `rgba(58,14,10,${0.35 + random(`ko${i}`) * 0.35})`); gr.addColorStop(1, 'rgba(58,14,10,0)'); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  // yaka: kırmızı iplik işleme (kesikli çizgi) ve ŞÊRO
  g.strokeStyle = '#a3241a'; g.lineWidth = 3; g.setLineDash([5, 3]); g.beginPath(); g.ellipse(256, 62, 46, 22, 0, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(286, 84); g.lineTo(286, 150); g.stroke();
  g.font = 'bold 30px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 2.2; g.setLineDash([3, 2]); g.strokeText('ŞÊRO', 236, 112); g.setLineDash([]);
  g.fillStyle = 'rgba(163,36,26,0.55)'; g.fillText('ŞÊRO', 236, 112);
  // yaka açıklığı ve yırtıklar (sil)
  g.globalCompositeOperation = 'destination-out';
  g.beginPath(); g.ellipse(256, 58, 36, 15, 0, 0, Math.PI * 2); g.fill();
  const yirtik = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
  yirtik([[370, 250], [352, 268], [340, 262], [322, 296], [306, 300], [296, 330], [302, 334], [318, 306], [332, 304], [346, 276], [360, 274]]);
  yirtik([[150, 486], [176, 452], [168, 440], [194, 416], [206, 420], [190, 446], [200, 452], [182, 486]]);
  yirtik([[446, 236], [430, 214], [420, 222], [406, 200], [396, 206], [412, 230], [404, 236]]);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};

// ====================================================================================================== BOĞAZ
export const bogazKur = (renderer) => {
  const sahne = new THREE.Scene();
  const gokT = Object.fromEntries(Object.entries(GOKLER).map(([k, v]) => [k, gokDegrade(v)]));
  const ortam = { gece: ortamHaritasi(renderer, gokT.gece, true), aksam: ortamHaritasi(renderer, gokT.aksam, false), safak: ortamHaritasi(renderer, gokT.safak, false) };
  const yildiz = new THREE.BufferGeometry(); const yp = [];
  for (let i = 0; i < 700; i++) { const a = random(`y${i}`) * Math.PI - Math.PI / 2, b = 0.35 + random(`yb${i}`) * 1.0; yp.push(Math.sin(a) * 300, Math.sin(b) * 300 + 20, -Math.cos(a) * 300 * Math.cos(b)); }
  yildiz.setAttribute('position', new THREE.Float32BufferAttribute(yp, 3));
  const yildizlar = new THREE.Points(yildiz, new THREE.PointsMaterial({ color: '#dfe6ff', size: 1.6, sizeAttenuation: false, fog: false })); sahne.add(yildizlar);
  const ay = new THREE.Sprite(new THREE.SpriteMaterial({ map: ayDoku(), fog: false, depthWrite: false })); ay.position.set(-40, 90, -160); ay.scale.set(28, 28, 1); sahne.add(ay);

  // ışıklar (mod'a göre)
  const ayIsigi = new THREE.DirectionalLight('#8ea6ff', 1.25); ayIsigi.position.set(7, 32, -4); ayIsigi.target.position.set(-3, 0, -6);
  ayIsigi.castShadow = true; ayIsigi.shadow.mapSize.set(2048, 2048); Object.assign(ayIsigi.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 80 });
  ayIsigi.shadow.bias = -0.0005; ayIsigi.shadow.normalBias = 0.03; sahne.add(ayIsigi, ayIsigi.target);
  const hemi = new THREE.HemisphereLight('#3a4a78', '#0b0907', 0.5); sahne.add(hemi);
  const kapiIsigi = new THREE.PointLight('#ffa250', 5, 8, 2); kapiIsigi.position.set(1.1, 1.4, -9.75); sahne.add(kapiIsigi);
  const arkaAy = new THREE.SpotLight('#9fb4ff', 90, 16, 0.75, 0.8, 1.5); arkaAy.position.set(1.5, 9, -3.5); arkaAy.target.position.set(-4.2, 2.5, -6.2); sahne.add(arkaAy, arkaAy.target);

  // zemin, ırmak
  const tD = toprakDokulari([6, 40]);
  const zg = new THREE.PlaneGeometry(6.2, 90, 124, 600); const zp = zg.attributes.position;
  for (let i = 0; i < zp.count; i++) zp.setZ(i, fbm(zp.getX(i) * 0.8, zp.getY(i) * 0.8, 4) * 0.12 + fbm(zp.getX(i) * 6, zp.getY(i) * 6, 2) * 0.025);
  zg.computeVertexNormals();
  const zemin = new THREE.Mesh(zg, std({ map: tD.renk, bumpMap: tD.kabartma, bumpScale: 2.2, roughness: 0.95 })); zemin.rotation.x = -Math.PI / 2; zemin.position.set(-1.4, 0, -30); zemin.receiveShadow = true; sahne.add(zemin);
  const suN = suNormal();
  const su = new THREE.Mesh(new THREE.PlaneGeometry(6, 90), new THREE.MeshPhysicalMaterial({ color: '#0a1416', roughness: 0.08, metalness: 0, normalMap: suN, normalScale: new THREE.Vector2(0.5, 0.5), envMapIntensity: 1.6, clearcoat: 1, clearcoatRoughness: 0.05 }));
  su.rotation.x = -Math.PI / 2; su.position.set(4.6, -0.22, -30); su.receiveShadow = true; sahne.add(su);
  const dip = new THREE.Mesh(new THREE.PlaneGeometry(8, 90), std({ color: '#050708' })); dip.rotation.x = -Math.PI / 2; dip.position.set(4.6, -0.6, -30); sahne.add(dip);

  // kaya duvarları, kayalar, dikenler
  const kD = kayaDokulari([10, 4]);
  const kayaM = std({ map: kD.renk, bumpMap: kD.kabartma, bumpScale: 3, roughness: 0.92 });
  const sol = kayaDuvar(90, 26, 1.7, kayaM); sol.rotation.y = Math.PI / 2; sol.position.set(-5.4, 13, -30); sahne.add(sol);
  const sag = kayaDuvar(90, 26, 7.3, kayaM); sag.rotation.y = -Math.PI / 2; sag.position.set(10.0, 13, -30); sahne.add(sag);
  const kayaKM = std({ map: kayaDokulari([2, 2], 4, false).renk, bumpMap: kD.kabartma, bumpScale: 2, roughness: 0.85, color: '#9a948c' });
  for (let i = 0; i < 46; i++) { const r = 0.18 + random(`kk${i}`) ** 1.5 * 0.55, z = 4 - i * 0.9 - random(`kz${i}`) * 0.5; ekle(sahne, kayaGeo(r, i * 3.7), kayaKM, [1.72 + (random(`kx${i}`) - 0.5) * 0.5, -0.05, z], [0, random(`ka${i}`) * 6, 0]); }
  for (let i = 0; i < 22; i++) { const r = 0.12 + random(`ky${i}`) ** 2 * 0.9, x = -3.9 + random(`kyx${i}`) * 1.4, z = 3 - random(`kyz${i}`) * 30; ekle(sahne, kayaGeo(r, 40 + i), kayaKM, [x, 0, z], [0, random(`kya${i}`) * 6, 0]); }
  const dikenM = std({ color: '#3a3324', roughness: 1 });
  [[-3.6, -2.0], [-3.2, -7.5], [1.2, -5.2], [-3.7, 1.6], [0.9, 2.2]].forEach(([x, z], j) => {
    for (let i = 0; i < 26; i++) { const a = random(`dk${j}-${i}`) * 6.28, h = 0.25 + random(`dh${j}-${i}`) * 0.45; ekle(sahne, new THREE.ConeGeometry(0.008, h, 4), dikenM, [x + Math.cos(a) * 0.1, h / 2 - 0.04, z + Math.sin(a) * 0.1], [Math.sin(a) * 0.7, 0, Math.cos(a) * 0.7]); }
  });

  // değirmen
  const dD = tasDuvarDokulari([1, 1]);
  const duvarM = std({ map: dD.renk, bumpMap: dD.kabartma, bumpScale: 4, roughness: 0.95 });
  const tahta = std({ map: tahtaDokusu([1, 2]), roughness: 0.85 });
  const X0 = 0.0, X1 = 3.6, Z0 = -12.8, Z1 = -9.2, Y = 3.0, D = 0.45;
  ekle(sahne, kutu(0.6, Y, D), duvarM, [X0 + 0.3, Y / 2, Z1]);
  ekle(sahne, kutu(X1 - 1.6, Y, D), duvarM, [(1.6 + X1) / 2, Y / 2, Z1]);
  ekle(sahne, kutu(1.0, Y - 1.95, D), duvarM, [1.1, 1.95 + (Y - 1.95) / 2, Z1]);
  ekle(sahne, kutu(D, Y, Z1 - Z0), duvarM, [X0, Y / 2, (Z0 + Z1) / 2]);
  ekle(sahne, kutu(D, Y, Z1 - Z0), duvarM, [X1, Y / 2, (Z0 + Z1) / 2]);
  ekle(sahne, kutu(X1 - X0, Y, D), duvarM, [(X0 + X1) / 2, Y / 2, Z0]);
  ekle(sahne, new THREE.BoxGeometry(X1 - X0 + 0.6, 0.32, Z1 - Z0 + 0.6), std({ map: toprakDokulari([3, 3]).renk, roughness: 1 }), [(X0 + X1) / 2, Y + 0.16, (Z0 + Z1) / 2]);
  for (let i = 0; i < 9; i++) ekle(sahne, new THREE.CylinderGeometry(0.06, 0.07, 0.55, 8), tahta, [X0 + 0.2 + i * 0.4, Y - 0.06, Z1 + 0.2], [Math.PI / 2, 0, 0]);
  const icYuz = std({ color: '#4a3524', emissive: '#6a3412', emissiveIntensity: 0.2, roughness: 1 });
  ekle(sahne, new THREE.PlaneGeometry(1.0, 1.95), icYuz, [1.1, 0.975, Z1 - 0.6], [0, 0, 0], null, false);
  ekle(sahne, new THREE.PlaneGeometry(1.0, 0.5), std({ color: '#6a5a48', roughness: 1 }), [1.1, 0.01, Z1 - 0.35], [-Math.PI / 2, 0, 0], null, false);
  const icIsik = new THREE.PointLight('#ff9a40', 6, 4, 2); icIsik.position.set(1.4, 1.6, Z1 - 0.45); sahne.add(icIsik);
  const kanatG = new THREE.Group(); kanatG.position.set(0.62, 0, Z1 + 0.18); kanatG.rotation.y = -1.75; sahne.add(kanatG);
  ekle(kanatG, new THREE.BoxGeometry(0.95, 1.9, 0.05), tahta, [0.475, 0.95, 0]);
  ekle(sahne, kutu(1.2, 0.12, 0.6), duvarM, [1.1, 0.06, Z1 + 0.2]);
  const pencere = std({ color: '#3a2414', emissive: '#7a3c12', emissiveIntensity: 0.4 });
  ekle(sahne, new THREE.PlaneGeometry(0.4, 0.35), pencere, [2.7, 1.8, Z1 + 0.23], [0, 0, 0], null, false);
  // kara taş, üstündeki un, sabah tilki izleri
  const TAS = [0.15, Z1 + 0.75];
  ekle(sahne, kayaGeo(0.3, 99), std({ color: '#1a1a1d', roughness: 0.45 }), [TAS[0], 0.05, TAS[1]]);
  const un = ekle(sahne, new THREE.SphereGeometry(0.13, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), std({ color: '#efeae0', roughness: 1 }), [TAS[0], 0.3, TAS[1]], [0, 0, 0], [1, 0.4, 1]);
  const unTozu = ekle(sahne, new THREE.CircleGeometry(0.28, 24), std({ color: '#d8d2c6', roughness: 1, transparent: true, opacity: 0.55 }), [TAS[0], 0.335, TAS[1]], [-Math.PI / 2, 0, 0], null, false);
  const izler = ekle(sahne, new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshStandardMaterial({ map: tilkiIzleri(false), transparent: true, roughness: 1, depthWrite: false }), [TAS[0] - 0.2, 0.012, TAS[1] + 0.55], [-Math.PI / 2, 0, 0.5], null, false);
  const izler2 = ekle(sahne, new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshStandardMaterial({ map: tilkiIzleri(true), transparent: true, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }), [TAS[0], 0.4, TAS[1]], [-Math.PI / 2, 0, 0.2], null, false);
  // su çarkı, oluk, köpük
  const cark = new THREE.Group(); cark.position.set(X1 + 0.65, 0.95, -11.0); sahne.add(cark);
  [-0.28, 0.28].forEach((x) => ekle(cark, new THREE.TorusGeometry(1.35, 0.05, 8, 40), tahta, [x, 0, 0], [0, Math.PI / 2, 0]));
  for (let i = 0; i < 8; i++) ekle(cark, new THREE.BoxGeometry(0.6, 0.07, 2.65), tahta, [0, 0, 0], [i * Math.PI / 8, 0, 0]);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; ekle(cark, new THREE.BoxGeometry(0.62, 0.32, 0.04), tahta, [0, Math.sin(a) * 1.4, Math.cos(a) * 1.4], [-a, 0, 0]); }
  ekle(cark, new THREE.CylinderGeometry(0.1, 0.1, 0.9, 12), tahta, [0, 0, 0], [0, 0, Math.PI / 2]);
  ekle(sahne, new THREE.BoxGeometry(0.62, 0.3, 6), tahta, [X1 + 0.65, 2.55, -15.2], [0.03, 0, 0]);
  ekle(sahne, new THREE.BoxGeometry(0.5, 0.04, 6), new THREE.MeshPhysicalMaterial({ color: '#9fc4d0', roughness: 0.1, emissive: '#16303a', emissiveIntensity: 0.6 }), [X1 + 0.65, 2.68, -15.2], [0.03, 0, 0]);
  const kop = new THREE.BufferGeometry(); const kp = [];
  for (let i = 0; i < 400; i++) kp.push(X1 + 0.65 + (random(`kp${i}`) - 0.5) * 1.2, -0.2 + random(`kq${i}`) * 0.5, -11 + (random(`kr${i}`) - 0.3) * 2.4);
  kop.setAttribute('position', new THREE.Float32BufferAttribute(kp, 3));
  sahne.add(new THREE.Points(kop, new THREE.PointsMaterial({ color: '#c8d8e8', size: 0.025, map: noktaDoku(), transparent: true, opacity: 0.7, depthWrite: false })));

  // Reşê Şevê (canlı gölge, kukuleteli)
  const rs = GolgeVarlik('pelerin2'); rs.kok.position.set(-2.55, 0, -5.4); sahne.add(rs.kok);

  // kişiler
  const miro = Miro(); sahne.add(miro.kok);
  const mesale = Mesale(); miro.e.kolSol.el.add(mesale.kok); mesale.kok.position.set(0, -0.08, 0.02); mesale.kok.rotation.set(1.35 + 0.45, 0, 0.42);
  const hesen = Hesen(); sahne.add(hesen.kok);
  const fener = Fener({ guc: 8, menzil: 10 }); sahne.add(fener.kok);
  // fenerle kayada büyüyen gölge: görünmez kukuleteli siluet fenerle kaya arasında; fenere yaklaştıkça gölgesi büyür
  const silD = siluetTuvali(1, 'pelerin2');
  const dokum = new THREE.Mesh(new THREE.PlaneGeometry(1.0 * 1.5, 3.6), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true, shadowSide: THREE.DoubleSide, alphaMap: silD, alphaTest: 0.5 }));
  dokum.castShadow = true; dokum.visible = false; sahne.add(dokum);
  const golgeIsik = new THREE.SpotLight('#ffb070', 260, 14, 0.85, 0.5, 2); golgeIsik.castShadow = true; golgeIsik.shadow.mapSize.set(2048, 2048); golgeIsik.shadow.bias = -0.0006;
  golgeIsik.visible = false; sahne.add(golgeIsik, golgeIsik.target);

  // 2. bölüm (varsayılan gizli): Gulîzer + sırtında çuval, elinde boncuk; ırmağın üstündeki kayalık (Hesen oturur, gölge altından çıkar)
  const gulizer = Gulizer(); sahne.add(gulizer.kok);
  const cD2 = kumasDokulari([176, 156, 118], [3, 3]);
  const sirtCuval = ekle(gulizer.e.govde, new THREE.SphereGeometry(0.2, 20, 14), std({ map: cD2.renk, bumpMap: cD2.kabartma, bumpScale: 1.2, roughness: 1 }), [0, 0.3, -0.25], [0.2, 0, 0], [1, 1.35, 0.8]);
  const boncuk = NazarBoncugu(); gulizer.e.kolSag.el.add(boncuk); boncuk.position.set(0, -0.075, 0.03);
  const zinarG = new THREE.Group(); sahne.add(zinarG);
  [[0.6, 0.1, -22.0, 1.05, 7], [1.45, 0.0, -21.3, 0.62, 8], [-0.5, 0.0, -22.5, 0.85, 9], [0.25, 0.0, -20.9, 0.42, 10], [2.0, 0.0, -22.9, 0.7, 11], [-1.1, 0.0, -18.7, 0.8, 12], [-0.6, 0.0, -25.6, 1.35, 13], [1.6, 0.0, -26.2, 1.1, 14], [-2.4, 0.0, -23.8, 1.0, 15]]
    .forEach(([x, y, z, rr, sd]) => ekle(zinarG, kayaGeo(rr, sd * 5.3), kayaKM, [x, y, z], [0, sd, 0]));
  const zinarAy = new THREE.SpotLight('#9fb4ff', 0, 22, 0.7, 0.8, 1.5); zinarAy.position.set(3.0, 9, -19); zinarAy.target.position.set(-4.6, 3.0, -26); sahne.add(zinarAy, zinarAy.target);

  const kamera = new THREE.PerspectiveCamera(50, 1080 / 1920, 0.05, 900);
  const d = { sahne, kamera, miro, hesen, mesale, fener, rs, cark, un, unTozu, izler, izler2, kanatG, TAS, KAPI: [1.1, Z1], pozlama: 1.15, odak: null, gulizer, sirtCuval, boncuk, zinarG, zinarAy };

  d.mod = (m) => {
    sahne.background = gokT[m]; sahne.environment = ortam[m]; sahne.environmentIntensity = m === 'gece' ? 0.35 : 0.6;
    yildizlar.visible = ay.visible = m === 'gece';
    if (m === 'gece') {
      ayIsigi.color.set('#8ea6ff'); ayIsigi.intensity = 1.25; ayIsigi.position.set(7, 32, -4); ayIsigi.target.position.set(-3, 0, -6);
      hemi.color.set('#3a4a78'); hemi.groundColor.set('#0b0907'); hemi.intensity = 0.5; arkaAy.intensity = 90;
      sahne.fog = new THREE.FogExp2('#0d1424', 0.03); d.pozlama = 1.15;
    } else if (m === 'aksam') {
      ayIsigi.color.set('#ffb27a'); ayIsigi.intensity = 2.2; ayIsigi.position.set(22, 9, -2); ayIsigi.target.position.set(0, 0, -6);
      hemi.color.set('#8a7aa8'); hemi.groundColor.set('#3a2a20'); hemi.intensity = 0.95; arkaAy.intensity = 0;
      sahne.fog = new THREE.FogExp2('#5a4a5c', 0.018); d.pozlama = 1.0;
    } else {
      ayIsigi.color.set('#ffdcc8'); ayIsigi.intensity = 1.7; ayIsigi.position.set(8, 16, -30); ayIsigi.target.position.set(0, 0, -6);
      hemi.color.set('#a8b4d0'); hemi.groundColor.set('#2a2420'); hemi.intensity = 1.05; arkaAy.intensity = 0;
      sahne.fog = new THREE.FogExp2('#8a92a8', 0.022); d.pozlama = 1.0;
    }
    d.lambaVar = m !== 'safak'; d.lamba(1);
  };
  // içerideki lamba (gece yarısı kısık)
  d.lamba = (k) => { const v = (d.lambaVar ? 1 : 0) * k; icIsik.intensity = 6 * v; kapiIsigi.intensity = 5 * v; icYuz.emissiveIntensity = 0.02 + 0.18 * v; pencere.emissiveIntensity = 0.02 + 0.38 * v; };
  d.lambaVar = true;
  // ortak her kare: çark, su, alev, gölgenin kameraya dönmesi; görünürlükler varsayılana
  d.temel = (t) => {
    cark.rotation.x = -t * 0.7; suN.offset.set(0, -t * 0.06); mesale.titre(t); fener.titre(t);
    rs.guncelle(t, kamera);
    miro.kok.visible = hesen.kok.visible = rs.kok.visible = mesale.kok.visible = fener.kok.visible = false;
    gulizer.kok.visible = false; zinarG.visible = !!d.zinarVar; zinarAy.intensity = 0; rs.kok.scale.set(1, 1, 1); rs.opak(1);
    un.visible = unTozu.visible = true; izler.visible = izler2.visible = false;
    dokum.visible = golgeIsik.visible = false; d.odak = null; kanatG.rotation.y = -1.75; d.lamba(1);
  };
  // büyüyen gölge: fener konumundan kaya hedefine; o = 0 (kayaya yakın, küçük gölge) → 1 (fenere yakın, dev gölge)
  d.buyuyenGolge = (kaynak, hedef, o) => {
    dokum.visible = golgeIsik.visible = true; arkaAy.intensity = 18;
    const K = new THREE.Vector3(...kaynak), Hd = new THREE.Vector3(...hedef);
    golgeIsik.position.copy(K); golgeIsik.target.position.copy(Hd);
    dokum.position.copy(Hd).lerp(K, 0.15 + o * 0.55); dokum.position.y = K.y + 0.6; dokum.lookAt(K);
  };
  return d;
};

// ====================================================================================================== DEĞİRMENİN İÇİ
// Oda x -2.6…2.6, z -2.4…2.2 (kapı +z duvarında x 0.6…1.6), tavan 3,1. Değirmen taşları ve huni ortada, çuvallar sol duvarda, lamba oyukta.
export const hundirKur = (renderer) => {
  const sahne = new THREE.Scene(); sahne.background = new THREE.Color('#050506');
  const dD = tasDuvarDokulari([1, 1]);
  const duvarM = std({ map: dD.renk, bumpMap: dD.kabartma, bumpScale: 4, roughness: 0.95, color: '#c8bfb2' });
  const tahta = std({ map: tahtaDokusu([1, 2]), roughness: 0.85 });
  const zD = toprakDokulari([4, 4]);
  ekle(sahne, new THREE.PlaneGeometry(5.6, 5.0), std({ map: zD.renk, bumpMap: zD.kabartma, bumpScale: 1.5, roughness: 1, color: '#b8ae9e' }), [0, 0, -0.1], [-Math.PI / 2, 0, 0]);
  const Y = 3.1;
  ekle(sahne, kutu(5.6, Y, 0.4), duvarM, [0, Y / 2, -2.6]);
  ekle(sahne, kutu(0.4, Y, 5.0), duvarM, [-2.8, Y / 2, -0.1]);
  ekle(sahne, kutu(0.4, Y, 5.0), duvarM, [2.8, Y / 2, -0.1]);
  ekle(sahne, kutu(3.4, Y, 0.4), duvarM, [-1.1, Y / 2, 2.4]);
  ekle(sahne, kutu(1.2, Y, 0.4), duvarM, [2.2, Y / 2, 2.4]);
  ekle(sahne, kutu(1.0, Y - 1.95, 0.4), duvarM, [1.1, 1.95 + (Y - 1.95) / 2, 2.4]);
  ekle(sahne, new THREE.PlaneGeometry(5.6, 5.0), std({ color: '#2a1e16', roughness: 1 }), [0, Y, -0.1], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 7; i++) ekle(sahne, new THREE.CylinderGeometry(0.09, 0.1, 5.6, 10), tahta, [0, Y - 0.1, -2.3 + i * 0.75], [0, 0, Math.PI / 2]);
  // kapı kanadı (menteşe x 0.6) ve dışarısı (gece ay, sabah gün)
  const kanatG = new THREE.Group(); kanatG.position.set(0.6, 0, 2.38); sahne.add(kanatG);
  ekle(kanatG, new THREE.BoxGeometry(1.0, 1.95, 0.06), tahta, [0.5, 0.975, 0]);
  const disariD = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#0a1024'); gr.addColorStop(0.55, '#1c2a4c'); gr.addColorStop(0.62, '#2a2a30'); gr.addColorStop(1, '#141414'); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const disari = ekle(sahne, new THREE.PlaneGeometry(1.2, 2.2), new THREE.MeshBasicMaterial({ map: disariD, color: '#ffffff' }), [1.1, 1.0, 2.75], [0, Math.PI, 0], null, false);
  const kapiIsik = new THREE.SpotLight('#9fb4ff', 30, 8, 0.5, 0.6, 1.5); kapiIsik.position.set(1.1, 1.6, 3.4); kapiIsik.target.position.set(0.6, 0, 0.2); kapiIsik.castShadow = true; kapiIsik.shadow.mapSize.set(1024, 1024); sahne.add(kapiIsik, kapiIsik.target);
  // pencere (sabah ışığı)
  ekle(sahne, new THREE.PlaneGeometry(0.5, 0.42), new THREE.MeshBasicMaterial({ color: '#2a3050' }), [-2.59, 1.9, 0.6], [0, Math.PI / 2, 0], null, false);
  const pencereIsik = new THREE.SpotLight('#ffe2c0', 0, 8, 0.45, 0.7, 1.5); pencereIsik.position.set(-3.4, 2.2, 0.6); pencereIsik.target.position.set(0.2, 0, 0.2); pencereIsik.castShadow = true; sahne.add(pencereIsik, pencereIsik.target);
  // değirmen taşları, huni, oluk, un yığını
  const tasM = std({ map: kayaDokulari([2, 1], 7, false).renk, roughness: 0.9, color: '#b8b0a4' });
  ekle(sahne, new THREE.BoxGeometry(1.6, 0.5, 1.6), tahta, [0.3, 0.25, -1.2]);
  ekle(sahne, new THREE.CylinderGeometry(0.62, 0.62, 0.22, 40), tasM, [0.3, 0.61, -1.2]);
  const ustTas = ekle(sahne, new THREE.CylinderGeometry(0.6, 0.6, 0.2, 40), tasM, [0.3, 0.83, -1.2]);
  ekle(sahne, new THREE.CylinderGeometry(0.62, 0.62, 0.42, 40, 1, true), std({ map: tahtaDokusu([6, 1]), roughness: 0.9, side: THREE.DoubleSide }), [0.3, 0.75, -1.2]);
  ekle(sahne, new THREE.CylinderGeometry(0.42, 0.08, 0.6, 4, 1, true), std({ map: tahtaDokusu([2, 1]), side: THREE.DoubleSide }), [0.3, 1.55, -1.2], [0, Math.PI / 4, 0]);
  [[-0.38, 0], [0.38, 0]].forEach(([dx]) => ekle(sahne, new THREE.BoxGeometry(0.06, 1.4, 0.06), tahta, [0.3 + dx, 1.5, -1.6]));
  ekle(sahne, new THREE.BoxGeometry(0.2, 0.08, 0.6), tahta, [0.3, 0.55, -0.4], [0.25, 0, 0]);
  const unM = std({ color: '#efe9de', roughness: 1 });
  ekle(sahne, new THREE.SphereGeometry(0.32, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), unM, [0.3, 0, -0.05], [0, 0, 0], [1.2, 0.5, 1]);
  // çuvallar (sol duvar), yatak çuvalları, devrilecek çuval
  const cuvalD = kumasDokulari([176, 156, 118], [3, 3]);
  const cuvalM = std({ map: cuvalD.renk, bumpMap: cuvalD.kabartma, bumpScale: 1.2, roughness: 1 });
  const cuvalGeo = (s) => { const g = new THREE.SphereGeometry(0.32, 24, 16); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setY(i, y * 1.25); p.setX(i, p.getX(i) * (1 + 0.08 * Math.sin(y * 20 + s))); } g.computeVertexNormals(); return g; };
  for (let i = 0; i < 7; i++) ekle(sahne, cuvalGeo(i), cuvalM, [-2.25 + (i % 2) * 0.12, 0.38 + Math.floor(i / 4) * 0.55, -1.9 + (i % 4) * 0.62], [0, i, (random(`cv${i}`) - 0.5) * 0.3]);
  for (let i = 0; i < 3; i++) ekle(sahne, cuvalGeo(10 + i), cuvalM, [-1.6 + i * 0.05, 0.22, 0.6 + i * 0.62], [Math.PI / 2, 0, 0.1], [1, 0.9, 0.7]);
  const kalkanCuval = new THREE.Group(); kalkanCuval.position.set(1.9, 0, -1.6); sahne.add(kalkanCuval);
  ekle(kalkanCuval, cuvalGeo(20), cuvalM, [0, 0.38, 0]);
  // bıçak: ahşap sap (üstünde ŞÊRO kazınmış), demir ağız; çuvalın altında
  const sapD = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#6a4a30'; g.fillRect(0, 0, 256, 64); for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(40,24,12,0.4)'; g.beginPath(); g.moveTo(0, random(`sp${i}`) * 64); g.lineTo(256, random(`sq${i}`) * 64); g.stroke(); } g.font = 'bold 38px serif'; g.fillStyle = '#2a1608'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ŞÊRO', 128, 34); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const bicak = new THREE.Group(); bicak.position.set(1.9, 0.03, -1.6); bicak.rotation.y = 0.6; sahne.add(bicak);
  ekle(bicak, new THREE.BoxGeometry(0.2, 0.035, 0.04), std({ map: sapD, roughness: 0.7 }), [-0.1, 0, 0]);
  ekle(bicak, new THREE.BoxGeometry(0.22, 0.008, 0.035), std({ color: '#c8ccd2', roughness: 0.2, metalness: 0.9 }), [0.11, 0, 0]);
  // lamba (oyukta), un tozu
  ekle(sahne, new THREE.BoxGeometry(0.2, 0.5, 0.5), std({ color: '#1a120c' }), [-2.58, 1.7, 1.3], [0, 0, 0], null, false);
  const lamba = new THREE.PointLight('#ff9a48', 9, 9, 2); lamba.position.set(-2.35, 1.75, 1.3); lamba.castShadow = true; lamba.shadow.mapSize.set(1024, 1024); lamba.shadow.bias = -0.002; sahne.add(lamba);
  const alev = new THREE.Sprite(new THREE.SpriteMaterial({ map: noktaDoku(), color: '#ffd090', transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })); alev.position.set(-2.35, 1.68, 1.3); alev.scale.set(0.05, 0.09, 1); sahne.add(alev);
  const toz = new THREE.BufferGeometry(); const tp = [];
  for (let i = 0; i < 900; i++) tp.push((random(`tz${i}`) - 0.5) * 5, random(`ty${i}`) * 2.8, (random(`tw${i}`) - 0.5) * 4.4);
  toz.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3));
  const tozN = new THREE.Points(toz, new THREE.PointsMaterial({ color: '#fff2dc', size: 0.009, map: noktaDoku(), transparent: true, opacity: 0.6, depthWrite: false })); sahne.add(tozN);
  const hemi = new THREE.HemisphereLight('#4a4050', '#140e0a', 0.25); sahne.add(hemi);
  const huzme = new THREE.SpotLight('#ffe8c8', 0, 12, 0.34, 0.5, 1.5); huzme.position.set(1.5, 2.6, 2.1); huzme.target.position.set(1.9, 0, -1.55); huzme.castShadow = true; huzme.shadow.mapSize.set(1024, 1024); sahne.add(huzme, huzme.target);

  const miro = Miro(); sahne.add(miro.kok);
  const hesen = Hesen(); sahne.add(hesen.kok);
  // 2. bölüm (varsayılan gizli): sağ duvarın önünde, kapının yanında eski sandık (kapak arkadan menteşeli, önde asma kilit), içinde gömlek
  const sandikG = new THREE.Group(); sahne.add(sandikG);
  const SX = 2.22, SZ = 1.15, SY = 0.48, SW = 0.55, SL = 0.95; // merkez x, z; yükseklik; en (x); boy (z)
  const tahtaK = std({ map: tahtaDokusu([1, 1]), roughness: 0.8, color: '#8a6a50' }), demir = std({ color: '#2a2622', roughness: 0.55, metalness: 0.7 });
  ekle(sandikG, new THREE.BoxGeometry(SW, 0.05, SL), tahtaK, [SX, 0.05, SZ]);
  ekle(sandikG, new THREE.BoxGeometry(0.04, SY, SL), tahtaK, [SX - SW / 2, SY / 2, SZ]); ekle(sandikG, new THREE.BoxGeometry(0.04, SY, SL), tahtaK, [SX + SW / 2, SY / 2, SZ]);
  ekle(sandikG, new THREE.BoxGeometry(SW, SY, 0.04), tahtaK, [SX, SY / 2, SZ - SL / 2]); ekle(sandikG, new THREE.BoxGeometry(SW, SY, 0.04), tahtaK, [SX, SY / 2, SZ + SL / 2]);
  ekle(sandikG, new THREE.BoxGeometry(SW - 0.08, 0.02, SL - 0.08), std({ color: '#1a120c', roughness: 1 }), [SX, 0.2, SZ]);
  [-0.3, 0.3].forEach((dz) => ekle(sandikG, new THREE.BoxGeometry(SW + 0.012, 0.035, 0.04), demir, [SX, SY - 0.06, SZ + dz]));
  const kapakG = new THREE.Group(); kapakG.position.set(SX + SW / 2, SY, SZ); sandikG.add(kapakG);
  ekle(kapakG, new THREE.BoxGeometry(SW + 0.03, 0.06, SL + 0.03), tahtaK, [-(SW + 0.03) / 2, 0.03, 0]);
  [-0.3, 0.3].forEach((dz) => ekle(kapakG, new THREE.BoxGeometry(SW + 0.04, 0.065, 0.04), demir, [-(SW + 0.03) / 2, 0.03, dz]));
  ekle(sandikG, new THREE.BoxGeometry(0.012, 0.1, 0.06), demir, [SX - SW / 2 - 0.008, SY - 0.06, SZ]);
  const kilitG = new THREE.Group(); kilitG.position.set(SX - SW / 2 - 0.03, SY - 0.12, SZ); sandikG.add(kilitG);
  ekle(kilitG, new THREE.BoxGeometry(0.035, 0.075, 0.065), std({ color: '#3a3026', roughness: 0.4, metalness: 0.8 }), [0, 0, 0]);
  const halka = ekle(kilitG, new THREE.TorusGeometry(0.022, 0.0055, 6, 16, Math.PI), std({ color: '#5a5048', roughness: 0.35, metalness: 0.9 }), [0, 0.035, 0], [0, Math.PI / 2, 0]);
  const kirasGeo = new THREE.PlaneGeometry(0.5, 0.5, 30, 30); { const kp = kirasGeo.attributes.position; for (let i = 0; i < kp.count; i++) kp.setZ(i, (fbm(kp.getX(i) * 9, kp.getY(i) * 9, 3) - 0.5) * 0.05); kirasGeo.computeVertexNormals(); }
  const kiras = ekle(sandikG, kirasGeo, std({ map: kirasDoku(), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1 }), [SX, 0.26, SZ], [-Math.PI / 2, 0, Math.PI / 2], null, false);
  const fener = Fener({ guc: 6, menzil: 8 }); hesen.e.kolSol.el.add(fener.kok); fener.kok.position.set(0, -0.06, 0.02);
  const elBicak = bicak.clone(); elBicak.position.set(0, -0.09, 0.03); elBicak.rotation.set(0, Math.PI / 2, -1.4); miro.e.kolSag.el.add(elBicak);
  const kamera = new THREE.PerspectiveCamera(46, 1080 / 1920, 0.05, 200);
  const d = { sahne, kamera, miro, hesen, kanatG, kalkanCuval, bicak, ustTas, pozlama: 1.15, odak: null,
    sandikG, kapakG, kilitG, halka, kiras, fener, elBicak, lambaIsik: lamba, alev, huzme, disari, SANDIK: [SX, SZ] };
  d.mod = (m) => {
    const gece = m === 'gece';
    lamba.intensity = gece ? 14 : 2; alev.visible = true; hemi.intensity = gece ? 0.5 : 1.7; huzme.intensity = gece ? 0 : 90; hemi.color.set(gece ? '#4a4050' : '#d8d0c0');
    pencereIsik.intensity = gece ? 0 : 110; disari.material.color.set(gece ? '#ffffff' : '#f0e8d8'); disari.material.map = gece ? disariD : null; disari.material.needsUpdate = true;
    kapiIsik.color.set(gece ? '#9fb4ff' : '#ffe8d0'); d.pozlama = gece ? 1.2 : 1.0;
    sahne.fog = new THREE.FogExp2(gece ? '#0a0a0e' : '#8a8478', 0.05);
  };
  d.temel = (t) => {
    ustTas.rotation.y = t * 1.4; tozN.rotation.y = t * 0.02; tozN.position.y = Math.sin(t * 0.3) * 0.05;
    lamba.intensity *= 0.97 + 0.03 * Math.sin(t * 17);
    miro.kok.visible = hesen.kok.visible = false; d.odak = null; kanatG.rotation.y = 0; kalkanCuval.position.y = 0; kalkanCuval.rotation.z = 0;
    sandikG.visible = !!d.sandikVar; kapakG.rotation.z = 0; kilitG.rotation.set(0, 0, 0); kilitG.visible = true; halka.position.y = 0.035;
    fener.kok.visible = false; elBicak.visible = false; if (d.bicakYok) bicak.visible = false; fener.titre(t);
  };
  d.kapiAc = (o) => { kanatG.rotation.y = -1.25 * o; kapiIsik.intensity = 30 * o; };
  return d;
};

// ====================================================================================================== KÖY (güz akşamı)
export const gundKur = (renderer) => {
  const sahne = new THREE.Scene();
  const gok = gokDegrade(GOKLER.aksam); sahne.background = gok; sahne.environment = ortamHaritasi(renderer, gok, false); sahne.environmentIntensity = 0.6;
  sahne.fog = new THREE.FogExp2('#6a4e56', 0.016);
  const gunes = new THREE.DirectionalLight('#ffb27a', 2.6); gunes.position.set(-30, 12, -20); gunes.target.position.set(0, 0, 0); gunes.castShadow = true;
  gunes.shadow.mapSize.set(2048, 2048); Object.assign(gunes.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 100 }); gunes.shadow.bias = -0.0005; sahne.add(gunes, gunes.target);
  sahne.add(new THREE.HemisphereLight('#8a7aa8', '#3a2a20', 0.9));
  // biçilmiş tarla (anız) ve toprak
  const tD = toprakDokulari([20, 20]);
  ekle(sahne, new THREE.PlaneGeometry(200, 200), std({ map: tD.renk, bumpMap: tD.kabartma, bumpScale: 1.5, color: '#c8b088', roughness: 1 }), [0, 0, 0], [-Math.PI / 2, 0, 0]);
  const anizGeo = new THREE.CylinderGeometry(0.004, 0.006, 0.14, 3); anizGeo.translate(0, 0.07, 0);
  const N = 9000, aniz = new THREE.InstancedMesh(anizGeo, std({ color: '#c8a050', roughness: 1 }), N); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < N; i++) { const x = -14 + random(`an${i}`) * 28, z = -2 - random(`az${i}`) * 26; if (Math.abs(x - 1.5) < 1.2) { m4.makeScale(0, 0, 0); aniz.setMatrixAt(i, m4); continue; } e.set((random(`aa${i}`) - 0.5) * 0.5, 0, (random(`ab${i}`) - 0.5) * 0.5); q.setFromEuler(e); m4.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(1, 0.6 + random(`ah${i}`) * 0.8, 1)); aniz.setMatrixAt(i, m4); }
  aniz.receiveShadow = true; sahne.add(aniz);
  // evler: taş/kerpiç, düz dam, sıcak pencereler
  const dD = tasDuvarDokulari([1, 1]);
  const duvarM = std({ map: dD.renk, bumpMap: dD.kabartma, bumpScale: 3, roughness: 0.95, color: '#d8c4a4' });
  const damM = std({ map: toprakDokulari([3, 3]).renk, roughness: 1 });
  const ev = (x, z, w, d, ry) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; sahne.add(g);
    ekle(g, kutu(w, 2.7, d), duvarM, [0, 1.35, 0]); ekle(g, new THREE.BoxGeometry(w + 0.5, 0.28, d + 0.5), damM, [0, 2.84, 0]);
    ekle(g, new THREE.PlaneGeometry(0.85, 1.8), std({ color: '#2a1a10' }), [w * 0.2, 0.9, d / 2 + 0.01], [0, 0, 0], null, false);
    ekle(g, new THREE.PlaneGeometry(0.45, 0.4), std({ color: '#3a2414', emissive: '#a85a18', emissiveIntensity: 0.6 }), [-w * 0.25, 1.6, d / 2 + 0.01], [0, 0, 0], null, false);
    return g;
  };
  ev(-4.5, -8, 5, 4, 0.2); ev(5.5, -11, 4.4, 4, -0.3); ev(-9, -16, 5, 4, 0.4); ev(2, -19, 4, 3.6, 0);
  // harman yeri ve çuvallar
  ekle(sahne, new THREE.CircleGeometry(3.2, 48), std({ color: '#b8a078', roughness: 1 }), [-1.5, 0.01, -5.5], [-Math.PI / 2, 0, 0]);
  const cuvalD = kumasDokulari([186, 164, 120], [3, 3]); const cuvalM = std({ map: cuvalD.renk, bumpMap: cuvalD.kabartma, bumpScale: 1.2, roughness: 1 });
  for (let i = 0; i < 9; i++) { const g = new THREE.SphereGeometry(0.3, 20, 14); g.scale(1, 1.3, 1); ekle(sahne, g, cuvalM, [-2.6 + (i % 3) * 0.62, 0.38 + Math.floor(i / 3) * 0.0, -5.2 - Math.floor(i / 3) * 0.6], [0, i, 0]); }
  // uzak dağlar; babasının kaybolduğu kara dağ
  [[-60, -160, 40, 70, '#2a2a3c'], [10, -180, 60, 90, '#1e1e30'], [70, -150, 36, 60, '#2a2a3c'], [-20, -120, 30, 50, '#34303e']].forEach(([x, z, h, r, c]) => ekle(sahne, new THREE.ConeGeometry(r, h, 9, 1), std({ color: c, flatShading: true, roughness: 1 }), [x, h / 2 - 2, z], [0, 0, 0], null, false));
  // kişiler: Miro (bohçalı) ve kapıda halası (koyu siluet)
  const miro = Miro(); sahne.add(miro.kok);
  const bohca = ekle(miro.e.kolSag.el, new THREE.SphereGeometry(0.16, 16, 12), std({ map: kumasDokulari([150, 60, 50], [2, 2]).renk, roughness: 1 }), [0, -0.16, 0.02], [0, 0, 0], [1, 0.8, 0.8]);
  const meteG = new THREE.Group(); sahne.add(meteG);
  ekle(meteG, new THREE.CylinderGeometry(0.12, 0.3, 1.25, 20), std({ color: '#2a2230', roughness: 1 }), [0, 0.63, 0]);
  ekle(meteG, new THREE.SphereGeometry(0.11, 16, 12), std({ color: '#3a2a30', roughness: 1 }), [0, 1.38, 0], [0, 0, 0], [1, 1.15, 1]);
  ekle(meteG, new THREE.ConeGeometry(0.2, 0.5, 16, 1, true), std({ color: '#3a2a30', roughness: 1, side: THREE.DoubleSide }), [0, 1.25, -0.03]);
  const kamera = new THREE.PerspectiveCamera(46, 1080 / 1920, 0.05, 900);
  const d = { sahne, kamera, miro, bohca, meteG, pozlama: 1.0, odak: null };
  d.temel = () => { d.odak = null; };
  return d;
};
