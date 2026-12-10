// MakeHuman karşılaştırması: eski Miro (Insan4, koddan) ile MakeHuman'dan gelen yeni Miro (public/model/miro.glb; blender/insan.py,
// bulutta) aynı gece ışığında (ay arkadan, meşale önden), aynı sinema görüntü işlemesiyle (UcSinema).
// Çekimler: ikili (ikisi boydan) · eskiYuz / yeniYuz (yakın çekim) · eskiBoy / yeniBoy.
import React, { useEffect, useMemo, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, staticFile } from 'remotion';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { THREE } from '../uc/temel.jsx';
import { UcSinema } from '../natirsim/UcSinema.jsx';
import { Miro } from '../natirsim/kisiler4.js';
import { kayaDokulari, toprakDokulari, kayaDuvar, std } from '../stiller3/sahneAs.js';

const V3 = THREE.Vector3;
const yukler = {};
export const glbYukle = (yol) => (yukler[yol] ??= new Promise((ok, hata) => new GLTFLoader().load(staticFile(yol), ok, undefined, hata)));

// three.js düğüm adlarından noktayı atar (upperarm01.L → upperarm01L): karşılaştırmayı harf-rakam üzerinden yap
const sade = (s) => s.replace(/[^a-z0-9]/gi, '').toLowerCase();
export const kemikBul = (kok, ad) => { let b = null; const a = sade(ad); kok.traverse((o) => { if (!b && o.isBone && sade(o.name) === a) b = o; }); return b; };

// kemiği dünya uzayında verilen dönüşle çevirir
export const dunyadaDondur = (kemik, q) => {
  const kw = kemik.getWorldQuaternion(new THREE.Quaternion());
  const pw = kemik.parent.getWorldQuaternion(new THREE.Quaternion());
  kemik.quaternion.copy(pw.invert().multiply(q.multiply(kw)));
  kemik.updateMatrixWorld(true);
};
// MakeHuman'ın A duruşundaki kolu aşağı indir: üst kolun yönü aşağıya, hafif dışa
export const koluIndir = (kok, yan, aci = 0.17) => {
  kok.updateMatrixWorld(true);
  const ust = kemikBul(kok, `upperarm01.${yan}`), alt = kemikBul(kok, `lowerarm01.${yan}`);
  if (!ust || !alt) return;
  const v = alt.getWorldPosition(new V3()).sub(ust.getWorldPosition(new V3())).normalize();
  const d = new V3(Math.sign(v.x) * Math.sin(aci), -Math.cos(aci), 0.04).normalize();
  dunyadaDondur(ust, new THREE.Quaternion().setFromUnitVectors(v, d));
};

// Doku yeniden boyama: her piksel renk tonuna göre bir sınıfa (ör. yeşil ceket, mavi kot) düşer; sınıfın hedef rengine,
// pikselin parlaklığı korunarak boyanır (kumaş kıvrımları, dikişler kalır). siniflar: [{ ton: [h0, h1], doy: [s0, s1], hedef: [r, g, b] }]
const hsl = (r, g, b) => {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
};
export const yenidenBoya = (doku, siniflar) => {
  const img = doku.image, w = img.width, h = img.height;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.drawImage(img, 0, 0);
  const v = g.getImageData(0, 0, w, h), p = v.data;
  const sinif = new Int8Array(w * h).fill(-1), top = siniflar.map(() => [0, 0]);
  for (let i = 0; i < w * h; i++) {
    const [hh, s, l] = hsl(p[i * 4] / 255, p[i * 4 + 1] / 255, p[i * 4 + 2] / 255);
    const k = siniflar.findIndex((sn) => (sn.ton ? (sn.ton[0] <= sn.ton[1] ? hh >= sn.ton[0] && hh <= sn.ton[1] : hh >= sn.ton[0] || hh <= sn.ton[1]) : true)
      && s >= (sn.doy?.[0] ?? 0) && s <= (sn.doy?.[1] ?? 1) && l >= (sn.isik?.[0] ?? 0) && l <= (sn.isik?.[1] ?? 1));
    if (k >= 0) { sinif[i] = k; top[k][0] += l; top[k][1]++; }
  }
  const ort = top.map(([t, n]) => (n ? t / n : 0.5));
  for (let i = 0; i < w * h; i++) {
    const k = sinif[i]; if (k < 0) continue;
    const [, , l] = hsl(p[i * 4] / 255, p[i * 4 + 1] / 255, p[i * 4 + 2] / 255);
    const kat = Math.min(2.2, l / Math.max(0.04, ort[k]));
    const hd = siniflar[k].hedef;
    for (let j = 0; j < 3; j++) p[i * 4 + j] = Math.min(255, hd[j] * kat);
  }
  g.putImageData(v, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.flipY = doku.flipY; t.colorSpace = doku.colorSpace; t.wrapS = doku.wrapS; t.wrapT = doku.wrapT; t.channel = doku.channel;
  return t;
};

// GLB'deki MakeHuman modelini sahneye hazırla: gölgeler, opak gövde, saç/kaş/kirpik için alfa kesme, renkler (ten çarpanı,
// saç/kaş koyuluğu, kıyafet sınıfları), başa kum. o: { ten, sac, kiyafet: siniflar, kum: renk }
export const mhHazirla = (gltf, o = {}) => {
  const kok = gltf.scene;
  let sacMesh = null;
  kok.traverse((m) => {
    if (!m.isMesh) return;
    m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
    const ad = m.name.toLowerCase(), mt = m.material;
    const tuylu = /eyebrow|eyelash|short|long|bob|afro|braid|ponytail|hair/.test(ad);
    // göz: GLB'deki iki yüzlü malzemede göz küresinin iç yüzü öne geçiyor (kara göz); tek yüzlü sade malzeme, saydam kornea kesilir
    if (/high-poly|low-poly/.test(ad)) { m.material = new THREE.MeshStandardMaterial({ map: mt.map, roughness: 0.25, alphaTest: 0.5 }); m.receiveShadow = false; m.castShadow = false; return; }
    else if (tuylu) { mt.alphaTest = 0.45; mt.transparent = false; mt.depthWrite = true; mt.side = THREE.DoubleSide; if (o.sac) mt.color = new THREE.Color(o.sac); }
    else { mt.transparent = false; mt.alphaTest = 0; mt.depthWrite = true; }
    if (/eyebrow/.test(ad) && o.kas) mt.color = new THREE.Color(o.kas);
    if (/short|long|bob|afro|braid|ponytail|hair/.test(ad)) sacMesh = m;
    if (ad === 'base' || /body/.test(ad)) { if (o.ten) mt.color = new THREE.Color(o.ten); mt.roughness = 0.62; }
    if (/suit|shirt|pants|jeans|jacket/.test(ad) && o.kiyafet && mt.map) { mt.map = yenidenBoya(mt.map, o.kiyafet); mt.roughness = 0.95; mt.needsUpdate = true; }
    if (/shoes/.test(ad) && o.ayakkabi) mt.color = new THREE.Color(o.ayakkabi);
  });
  koluIndir(kok, 'L'); koluIndir(kok, 'R');
  kok.updateMatrixWorld(true);
  const bas = kemikBul(kok, 'head');
  let govdeMesh = null; kok.traverse((m) => { if (m.isMesh && /body/.test(m.name.toLowerCase())) govdeMesh = m; });
  const gozK = kemikBul(kok, 'eye.L');
  if (o.kum && govdeMesh && bas && gozK) { // keçe kum: kafatasının göz hizası üstündeki kısmına göre ölçülür, kafa kemiğine bağlı
    const gozY = gozK.getWorldPosition(new V3()).y;
    const p = govdeMesh.geometry.attributes.position, v = new V3(), kt = new THREE.Box3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(govdeMesh.matrixWorld); if (v.y > gozY + 0.035) kt.expandByPoint(v); }
    const mrk = kt.getCenter(new V3()), boy = kt.getSize(new V3());
    const kenarY = gozY + 0.055, yuk = kt.max.y - kenarY;
    const kece = std({ color: o.kum, roughness: 1 });
    const kum = new THREE.Group();
    const kubbe = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), kece);
    kubbe.scale.set(boy.x / 2 * 1.1, yuk * 1.2, boy.z / 2 * 1.1);
    const bant = new THREE.Mesh(new THREE.TorusGeometry(1, 0.075, 8, 40), kece); bant.rotation.x = Math.PI / 2;
    bant.scale.set(boy.x / 2 * 1.1, boy.z / 2 * 1.1, boy.x / 2 * 1.1);
    [kubbe, bant].forEach((x) => { x.castShadow = true; kum.add(x); });
    kum.position.set(mrk.x, kenarY, mrk.z - 0.004); kum.rotation.x = -0.1;
    kok.add(kum); bas.attach(kum);
  }
  return kok;
};
// Miro'nun eski hâliyle aynı renkler: kahverengi yün ceket, koyu kumaş pantolon, bej gömlek, keçe kum
export const MIRO_GIYIM = {
  ten: '#d2a184', sac: '#2a1e16', kas: '#3a2a20', ayakkabi: '#6a5040', kum: '#3e3026',
  kiyafet: [
    { ton: [60, 170], doy: [0.02, 1], hedef: [84, 64, 48] },          // zeytin yeşili ceket → kahverengi yün
    { ton: [180, 270], doy: [0.1, 1], hedef: [50, 48, 54] },          // mavi kot → koyu kumaş
    { ton: [320, 50], doy: [0.12, 1], hedef: [120, 96, 74] },         // gömleğin kırmızı çizgileri → kahve
    { doy: [0, 0.06], isik: [0.5, 1], hedef: [176, 160, 132] },       // beyaz çizgiler → bej
  ],
};

const ESKI_X = -0.55, YENI_X = 0.55;
const atolyeKur = (gltf) => (renderer) => {
  const sahne = new THREE.Scene();
  sahne.background = new THREE.Color('#04060c'); sahne.fog = new THREE.FogExp2('#0a1020', 0.05);
  const tD = toprakDokulari([5, 5]);
  const zemin = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), std({ map: tD.renk, bumpMap: tD.kabartma, bumpScale: 2, roughness: 0.95 }));
  zemin.rotation.x = -Math.PI / 2; zemin.receiveShadow = true; sahne.add(zemin);
  const kD = kayaDokulari([6, 3]);
  const duvar = kayaDuvar(30, 12, 1.7, std({ map: kD.renk, bumpMap: kD.kabartma, bumpScale: 3, roughness: 0.92 }));
  duvar.position.set(0, 6, -3.2); sahne.add(duvar);

  const ay = new THREE.DirectionalLight('#8ea6ff', 1.5); ay.position.set(-3, 6, -4); ay.castShadow = true;
  ay.shadow.mapSize.set(2048, 2048); Object.assign(ay.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 20 }); ay.shadow.bias = -0.0004;
  sahne.add(ay, ay.target);
  sahne.add(new THREE.HemisphereLight('#3a4a78', '#0b0907', 0.45));
  const mesale = new THREE.PointLight('#ff9a40', 6, 8, 2); mesale.castShadow = true; mesale.shadow.mapSize.set(1024, 1024); mesale.shadow.bias = -0.002;
  sahne.add(mesale);

  const eski = Miro(); eski.kok.position.set(ESKI_X, 0, 0); sahne.add(eski.kok);
  const yeni = mhHazirla(gltf, MIRO_GIYIM); yeni.position.set(YENI_X, 0, 0); sahne.add(yeni);
  sahne.updateMatrixWorld(true);
  const basE = eski.e.bas.getWorldPosition(new V3());
  const hb = kemikBul(yeni, 'head');
  const basY = hb ? hb.getWorldPosition(new V3()).add(new V3(0, 0.1, 0.02)) : new V3(YENI_X, 1.55, 0);

  const kamera = new THREE.PerspectiveCamera(30, 1080 / 1920, 0.05, 200);
  const d = { sahne, kamera, pozlama: 1.15 };
  d.guncelle = (t, sid) => {
    const yuz = sid.endsWith('Yuz'), kim = sid.startsWith('eski') ? 'eski' : sid.startsWith('yeni') ? 'yeni' : 'ikisi';
    const x = kim === 'eski' ? ESKI_X : kim === 'yeni' ? YENI_X : 0;
    const bas = kim === 'eski' ? basE : basY;
    if (yuz) {
      kamera.fov = 30; kamera.position.set(bas.x + 0.18, bas.y + 0.01, 0.95); kamera.lookAt(bas.x, bas.y - 0.03, bas.z);
      mesale.position.set(bas.x + 0.6, bas.y + 0.32, 0.9);
    } else {
      kamera.fov = kim === 'ikisi' ? 33 : 30;
      kamera.position.set(x + 0.15, 0.95, kim === 'ikisi' ? 4.6 : 4.0); kamera.lookAt(x, 0.85, 0);
      mesale.position.set(x + (kim === 'ikisi' ? 0 : 0.5), 1.85, 1.1);
    }
    kamera.updateProjectionMatrix();
  };
  return d;
};

export const MHKarsilastirma = ({ cekim = 'ikili' }) => {
  const [g, setG] = useState(null);
  const [hata, setHata] = useState(null);
  const [h] = useState(() => delayRender('miro.glb'));
  useEffect(() => {
    glbYukle('model/miro.glb').then((x) => { setG(x); continueRender(h); }).catch((e) => { setHata(String(e)); continueRender(h); });
  }, []);
  const KUR = useMemo(() => (g ? { atolye: atolyeKur(g) } : null), [g]);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {KUR && <UcSinema t={0} sid={cekim} DUNYA={{ [cekim]: 'atolye' }} KUR={KUR} />}
      {hata && <div style={{ position: 'absolute', top: 600, left: 20, right: 20, fontSize: 28, color: '#f66' }}>{hata}</div>}
    </AbsoluteFill>
  );
};
export const MH_CEKIMLER = ['ikili', 'eskiYuz', 'yeniYuz', 'eskiBoy', 'yeniBoy'];
