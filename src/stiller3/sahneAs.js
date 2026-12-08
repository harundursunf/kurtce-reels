// "Ez ji te natirsim" render denemesi (2026-12-07): gece, kayalık boğaz, taş değirmen, su çarkı, ırmak; meşaleli Miro; kayanın dibinde
// başı görünmeyen Reşê Şevê. Oyuncak görünümünden çıkmak için: gürültüyle üretilmiş renk + kabartma dokuları, yumuşak gölgeli (faset
// değil) kayalar, yansıyan su (ortam haritası), insan oranlarında yeni beden (katlı kıyafet, dirsekli kollar, parmaklı eller), meşale ışığı
// gölgeli. Görüntü işleme (stiller) RenderStilleri.jsx'te.
import { random } from 'remotion';
import { THREE } from '../uc/temel.jsx';
import { basKur } from '../uc/yuz3.jsx';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// ------------------------------------------------------------------ gürültü (periyodik değer gürültüsü: dokular kesintisiz döşenir)
const h2 = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
const gurulP = (x, y, P) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const m = (a) => ((a % P) + P) % P;
  const a = h2(m(xi), m(yi)), b = h2(m(xi + 1), m(yi)), c = h2(m(xi), m(yi + 1)), d = h2(m(xi + 1), m(yi + 1));
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
export const fbm = (x, y, o = 5, P = 1e6) => { let s = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { s += a * gurulP(x * f, y * f, P * f); f *= 2; a *= 0.5; } return s; };

// Piksel piksel doku (fn(u, v) → [r, g, b] 0–255). renkli=false: gri kabartma haritası.
export const piksel = (w, h, fn, tekrar = [1, 1], srgb = true) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); const img = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const [r, gg, b] = fn(x / w, y / h, x, y); const i = (y * w + x) * 4;
    img.data[i] = r; img.data[i + 1] = gg; img.data[i + 2] = b; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...tekrar); t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
export const karis = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

// Kaya: gri-kahve, damarlı, çatlaklı. Kabartma: aynı gürültü.
export const kayaDokulari = (tekrar, seed = 0, catlakli = true) => {
  const P = 8, k = (u, v) => fbm(u * P + seed, v * P, 6, P);
  const renk = piksel(256, 256, (u, v) => {
    const n = k(u, v), n2 = fbm(u * 24 + 3, v * 24, 3, 24), catlak = catlakli ? 1 - 0.1 * (1 - Math.min(1, Math.abs(fbm(u * 6 + 9, v * 6, 4, 6) - 0.5) / 0.012)) : 1;
    const c = karis([92, 86, 78], [138, 128, 114], n); const c2 = karis(c, [70, 74, 72], n2 * 0.5);
    return c2.map((x) => x * catlak * (0.85 + n2 * 0.3));
  }, tekrar);
  const kabartma = piksel(256, 256, (u, v) => { const n = k(u, v) * 0.7 + fbm(u * 32, v * 32, 3, 32) * 0.3; const x = n * 255; return [x, x, x]; }, tekrar, false);
  return { renk, kabartma };
};
// Toprak yol: kahve-gri, çakıllı.
export const toprakDokulari = (tekrar) => {
  const cakil = (u, v) => { const n = fbm(u * 40, v * 40, 2, 40); return n > 0.62 ? (n - 0.62) * 2.6 : 0; };
  const renk = piksel(256, 256, (u, v) => {
    const n = fbm(u * 8, v * 8, 5, 8), c = karis([66, 56, 44], [104, 92, 76], n), p = cakil(u, v);
    return karis(c, [150, 144, 132], Math.min(1, p));
  }, tekrar);
  const kabartma = piksel(256, 256, (u, v) => { const x = (fbm(u * 8, v * 8, 4, 8) * 0.4 + cakil(u, v) * 0.9) * 255; return [x, x, x]; }, tekrar, false);
  return { renk, kabartma };
};
// Örme taş duvar (değirmen): düzensiz taş sıraları, koyu harç.
export const tasDuvarDokulari = (tekrar) => {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  const b = document.createElement('canvas'); b.width = b.height = 512; const gb = b.getContext('2d');
  g.fillStyle = '#2f2a24'; g.fillRect(0, 0, 512, 512); gb.fillStyle = '#000'; gb.fillRect(0, 0, 512, 512);
  let y = 0, s = 0;
  while (y < 512) {
    const yuk = 34 + random(`ts${s}`) * 26; let x = -random(`tx${s}`) * 60, j = 0;
    while (x < 512) {
      const gen = 34 + random(`tg${s}-${j}`) * 90, ton = 95 + random(`tt${s}-${j}`) * 55, kz = random(`tk${s}-${j}`) * 18;
      g.fillStyle = `rgb(${ton + kz},${ton + kz * 0.6},${ton - 6})`;
      const dy = (random(`ty${s}-${j}`) - 0.5) * 8, hy = yuk - 6 - random(`th${s}-${j}`) * 10;
      const kose = [[x + 3, y + 3 + dy], [x + gen - 3, y + 3 + dy], [x + gen - 3, y + 3 + dy + hy], [x + 3, y + 3 + dy + hy]].map(([px, py], q) => [px + (random(`tq${s}-${j}-${q}`) - 0.5) * 10, py + (random(`tw${s}-${j}-${q}`) - 0.5) * 8]);
      for (const [gg, f] of [[g, null], [gb, '#fff']]) {
        gg.beginPath(); kose.forEach(([px, py], q) => { const [nx, ny] = kose[(q + 1) % 4]; const mx = (px + nx) / 2 + (random(`tm${s}-${j}-${q}`) - 0.5) * 8, my = (py + ny) / 2 + (random(`tn${s}-${j}-${q}`) - 0.5) * 8; const k = 0.18; if (q === 0) gg.moveTo(px + (nx - px) * k, py + (ny - py) * k); gg.lineTo(mx, my); gg.lineTo(nx - (nx - px) * k, ny - (ny - py) * k); gg.quadraticCurveTo(nx, ny, nx + (kose[(q + 2) % 4][0] - nx) * k, ny + (kose[(q + 2) % 4][1] - ny) * k); });
        gg.closePath(); if (f) gg.fillStyle = `rgb(${130 + kz * 6},${130 + kz * 6},${130 + kz * 6})`; gg.fill();
      }
      x += gen; j++;
    }
    y += yuk; s++;
  }
  // taş yüzeyine gürültü
  const img = g.getImageData(0, 0, 512, 512);
  for (let i = 0; i < img.data.length; i += 4) { const p = i / 4, u = (p % 512) / 512, v = Math.floor(p / 512) / 512, n = 0.8 + fbm(u * 16, v * 16, 4, 16) * 0.4; img.data[i] *= n; img.data[i + 1] *= n; img.data[i + 2] *= n; }
  g.putImageData(img, 0, 0);
  const renk = new THREE.CanvasTexture(c); renk.colorSpace = THREE.SRGBColorSpace;
  const kabartma = new THREE.CanvasTexture(b);
  [renk, kabartma].forEach((t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...tekrar); t.anisotropy = 8; });
  return { renk, kabartma };
};
export const tahtaDokusu = (tekrar = [1, 1]) => piksel(128, 256, (u, v) => {
  const n = fbm(u * 3, v * 40, 4, 3), d = 0.75 + 0.25 * Math.sin((u * 30 + n * 6) * Math.PI);
  return [92 * d, 66 * d, 44 * d];
}, tekrar);
// Yün kumaş: ince örgü + gürültü. Kabartma aynı desen.
export const kumasDokulari = (taban, tekrar = [6, 6]) => {
  const fn = (u, v, x, y) => { const orgu = ((x + y) % 4 < 2 ? 1 : 0.86) * (0.9 + fbm(u * 16, v * 16, 3, 16) * 0.2); return taban.map((c) => c * orgu); };
  return { renk: piksel(64, 64, fn, tekrar), kabartma: piksel(64, 64, (u, v, x, y) => { const z = ((x + y) % 4 < 2 ? 200 : 90); return [z, z, z]; }, tekrar, false) };
};
// Su: dalgacık normal haritası (yükseklik gürültüsünden türetilir).
export const suNormal = () => {
  const P = 8, hgt = (u, v) => fbm(u * P, v * P, 5, P);
  return piksel(256, 256, (u, v) => {
    const e = 1 / 256, dx = (hgt(u + e, v) - hgt(u - e, v)) * 6, dy = (hgt(u, v + e) - hgt(u, v - e)) * 6;
    const l = Math.hypot(dx, dy, 1); return [(-dx / l * 0.5 + 0.5) * 255, (-dy / l * 0.5 + 0.5) * 255, (1 / l * 0.5 + 0.5) * 255];
  }, [10, 30], false);
};

export const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0, ...o });
// Kutu: her yüzün UV'si o yüzün gerçek boyutuyla ölçeklenir (doku metre başına `olcek` kez tekrarlanır).
export const kutu = (w, h, d, olcek = 1.7) => {
  const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv;
  const boy = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * boy[f][0] * olcek, uv.getY(k) * boy[f][1] * olcek); }
  return g;
};
export const ekle = (p, geo, m, pos = [0, 0, 0], rot = [0, 0, 0], s = null, golge = true) => {
  const o = new THREE.Mesh(geo, m); o.position.set(...pos); o.rotation.set(...rot); if (s) o.scale.set(...s);
  o.castShadow = golge; o.receiveShadow = true; p.add(o); return o;
};

// Yumuşak kaya: yüksek çözünürlüklü ikosahedron, gürültüyle şekil; düz gölgeleme yok.
export const kayaGeo = (r, seed) => {
  const g = mergeVertices(new THREE.IcosahedronGeometry(r, 5)); const p = g.attributes.position; const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const n = v.clone().normalize();
    const d = 0.62 + fbm(n.x * 2.2 + seed, n.y * 2.2 + n.z * 1.7, 5) * 0.75 + fbm(n.x * 7 + seed, n.z * 7 + n.y, 3) * 0.16 + Math.max(0, n.y) * 0.1;
    v.copy(n.multiplyScalar(r * d)); v.y *= 0.7; p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals(); return g;
};

// Kaya duvarı: z boyunca uzanan, gürültüyle oyulmuş düzlem (yumuşak gölgeli).
export const kayaDuvar = (boy, yuk, ofs, m) => {
  const g = new THREE.PlaneGeometry(boy, yuk, Math.round(boy * 4), Math.round(yuk * 4));
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i) + yuk / 2;
    const d = fbm(x * 0.09 + ofs, y * 0.09, 5) * 2.0 + fbm(x * 0.5 + ofs, y * 0.45, 4) * 0.55 + Math.max(0, 1.5 - y) * 0.5;
    p.setZ(i, d);
  }
  g.computeVertexNormals();
  const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.castShadow = true; return o;
};

// ------------------------------------------------------------------ MIRO (15 yaş, ~1,6 m): insan oranları, yün ceket, şalvar, keçe külah
export const Miro4 = () => {
  const kok = new THREE.Group();
  const ceketD = kumasDokulari([58, 50, 42]), salvarD = kumasDokulari([46, 44, 48], [8, 8]), gomlekD = kumasDokulari([150, 138, 116], [8, 8]);
  const ceket = std({ map: ceketD.renk, bumpMap: ceketD.kabartma, bumpScale: 0.6, roughness: 1 });
  const salvar = std({ map: salvarD.renk, bumpMap: salvarD.kabartma, bumpScale: 0.5, roughness: 1 });
  const gomlek = std({ map: gomlekD.renk, bumpMap: gomlekD.kabartma, bumpScale: 0.4 });
  const deri = std({ color: '#2a1d15', roughness: 0.6 });
  const ten = std({ color: '#c98f68', roughness: 0.62 });
  // kıvrım: döner yüzeyde açıya ve yüksekliğe bağlı küçük yarıçap oynaması
  const kivrim = (g, guc, kat = 7, yk = 22) => {
    const p = g.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); const a = Math.atan2(v.z, v.x), r = Math.hypot(v.x, v.z);
      const d = 1 + guc * (Math.sin(a * kat + v.y * yk) * 0.6 + (fbm(a * 2 + 5, v.y * 9, 3) - 0.5));
      p.setXYZ(i, Math.cos(a) * r * d, v.y, Math.sin(a) * r * d);
    }
    g.computeVertexNormals(); return g;
  };
  const lathe = (pts, n = 40, a0 = 0, al = Math.PI * 2) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n, a0, al);
  // bacaklar (şalvar: dizde bol, bilekte dar) + çarık
  const bacaklar = [-1, 1].map((k) => {
    const g = new THREE.Group(); g.position.set(k * 0.1, 0.86, 0); kok.add(g);
    ekle(g, kivrim(lathe([[0.001, -0.8], [0.048, -0.8], [0.06, -0.74], [0.085, -0.55], [0.1, -0.36], [0.105, -0.18], [0.11, -0.02], [0.001, 0.02]], 32), 0.05, 6, 18), salvar);
    ekle(g, new THREE.SphereGeometry(0.055, 20, 12), deri, [0, -0.83, 0.05], [0, 0, 0], [0.95, 0.55, 1.9]);
    return g;
  });
  // gövde: gömlek + önü açık yün ceket + kuşak
  const govde = new THREE.Group(); govde.position.set(0, 0.86, 0); kok.add(govde);
  ekle(govde, kivrim(lathe([[0.001, -0.02], [0.15, -0.02], [0.155, 0.12], [0.165, 0.3], [0.18, 0.44], [0.17, 0.5], [0.08, 0.56], [0.001, 0.57]], 36), 0.02, 5, 14), gomlek, [0, 0, 0], [0, 0, 0], [1, 1, 0.68]);
  ekle(govde, kivrim(lathe([[0.17, -0.12], [0.168, 0.0], [0.17, 0.14], [0.18, 0.3], [0.195, 0.44], [0.185, 0.51], [0.11, 0.565]], 40, 0.42, Math.PI * 2 - 0.84), 0.035, 8, 12), ceket, [0, 0, 0], [0, 0, 0], [1.02, 1, 0.72]);
  const kusak = std({ color: '#6a2a20', roughness: 0.95, map: kumasDokulari([106, 42, 32]).renk });
  ekle(govde, new THREE.CylinderGeometry(0.162, 0.162, 0.07, 36), kusak, [0, 0.02, 0], [0, 0, 0], [1, 1, 0.7]);
  ekle(govde, new THREE.CylinderGeometry(0.042, 0.05, 0.12, 16), ten, [0, 0.6, 0]);
  // kollar: omuz → dirsek → bilek; ceket kolu, el (avuç + 4 parmak + başparmak)
  const kol = (k) => {
    const omuz = new THREE.Group(); omuz.position.set(k * 0.195, 0.47, 0); govde.add(omuz);
    ekle(omuz, new THREE.SphereGeometry(0.052, 16, 12), ceket, [0, 0, 0]);
    ekle(omuz, kivrim(lathe([[0.001, -0.3], [0.04, -0.3], [0.046, -0.15], [0.05, -0.02], [0.001, 0.0]], 20), 0.05, 5, 30), ceket);
    const dirsek = new THREE.Group(); dirsek.position.set(0, -0.29, 0); omuz.add(dirsek);
    ekle(dirsek, new THREE.SphereGeometry(0.043, 14, 10), ceket);
    ekle(dirsek, kivrim(lathe([[0.001, -0.26], [0.036, -0.26], [0.04, -0.12], [0.044, 0.0], [0.001, 0.01]], 20), 0.05, 5, 30), ceket);
    const el = new THREE.Group(); el.position.set(0, -0.27, 0); dirsek.add(el);
    ekle(el, new THREE.CylinderGeometry(0.024, 0.026, 0.04, 12), ten, [0, 0.0, 0]);
    ekle(el, new THREE.SphereGeometry(0.034, 16, 12), ten, [0, -0.045, 0.004], [0, 0, 0], [0.8, 1.15, 0.42]);
    for (let i = 0; i < 4; i++) ekle(el, new THREE.CapsuleGeometry(0.0085, 0.045, 4, 8), ten, [(i - 1.5) * 0.0175 * -k, -0.1 + Math.abs(i - 1.5) * 0.006, 0.01], [0.35, 0, 0]);
    ekle(el, new THREE.CapsuleGeometry(0.009, 0.035, 4, 8), ten, [k * 0.03, -0.055, 0.02], [0.4, 0, k * 0.7]);
    return { omuz, dirsek, el };
  };
  const kolSol = kol(-1), kolSag = kol(1);
  // baş: daha küçük, gerçek oranlarda (boyun 1/7,5'i); keçe külah, kenarlardan taşan saç
  const bas = new THREE.Group(); bas.position.set(0, 0.73, 0.01); govde.add(bas);
  const r = 0.098;
  const yz = basKur(bas, r, { ten: '#c98f68', sac: '#1c130d', iris: '#3b2616', dudak: '#a86656', allik: 0.3, cene: 0.24, seed: 'mr4' });
  const kece = std({ color: '#3a2c22', roughness: 1, map: kumasDokulari([62, 48, 38], [4, 4]).renk });
  ekle(bas, new THREE.SphereGeometry(r * 1.1, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), kece, [0, r * 0.2, -r * 0.05], [-0.1, 0, 0]);
  ekle(bas, new THREE.TorusGeometry(r * 1.03, r * 0.1, 8, 32), kece, [0, r * 0.38, -r * 0.03], [Math.PI / 2 - 0.1, 0, 0]);
  // kulak üstünde ve ensede kısa saç (külahın altından)
  const sacM = std({ color: '#1a120c', roughness: 0.75 });
  ekle(bas, new THREE.SphereGeometry(r * 1.04, 28, 14, Math.PI * 0.62, Math.PI * 0.76, Math.PI * 0.32, Math.PI * 0.3), sacM, [0, r * 0.05, -r * 0.04], [0, 0, 0], null, false);
  const poz = (p = {}) => {
    kolSol.omuz.rotation.set(p.solX ?? 0.08, 0, p.solZ ?? -0.1); kolSol.dirsek.rotation.set(p.solDirsek ?? -0.15, 0, 0);
    kolSag.omuz.rotation.set(p.sagX ?? 0.08, 0, p.sagZ ?? 0.1); kolSag.dirsek.rotation.set(p.sagDirsek ?? -0.15, 0, 0);
    bas.rotation.set(p.basX ?? 0, p.basY ?? 0, p.basZ ?? 0);
    if (yz.agiz) { const a = p.agiz ?? 0; yz.agiz.scale.y = 0.25 + a * 1.1; }
    if (yz.kapaklar) yz.kapaklar.forEach((kp) => { kp.visible = !!p.kirp; });
  };
  poz();
  return { kok, e: { bas, govde, kolSol, kolSag, bacaklar }, poz };
};

// Meşale: sap, yağlı bez, alev (üst üste parlayan kartlar), gölgeli nokta ışığı.
export const alevDoku = () => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 76, 2, 64, 70, 60);
  gr.addColorStop(0, 'rgba(255,250,220,1)'); gr.addColorStop(0.25, 'rgba(255,200,90,0.95)'); gr.addColorStop(0.55, 'rgba(255,110,30,0.55)'); gr.addColorStop(1, 'rgba(120,20,0,0)');
  g.fillStyle = gr; g.beginPath(); g.ellipse(64, 70, 40, 60, 0, 0, Math.PI * 2); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
export const Mesale = () => {
  const kok = new THREE.Group();
  ekle(kok, new THREE.CylinderGeometry(0.016, 0.02, 0.62, 10), std({ map: tahtaDokusu(), roughness: 0.8 }), [0, 0.18, 0]);
  ekle(kok, new THREE.CylinderGeometry(0.03, 0.026, 0.1, 12), std({ color: '#1e1610', roughness: 1 }), [0, 0.5, 0]);
  const doku = alevDoku(), alevler = [];
  [[0.32, 0.62, 1], [0.24, 0.66, 0.9], [0.4, 0.6, 0.55]].forEach(([s, y, o]) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: doku, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, color: '#ffffff' }));
    sp.scale.set(s * 0.7, s, 1); sp.position.set(0, y, 0); kok.add(sp); alevler.push(sp);
  });
  const isik = new THREE.PointLight('#ff9448', 30, 30, 2); isik.position.set(0, 0.98, 0.05); isik.castShadow = true;
  isik.shadow.mapSize.set(1024, 1024); isik.shadow.bias = -0.002; isik.shadow.radius = 4; kok.add(isik);
  const titre = (t) => {
    const s = 0.9 + 0.07 * Math.sin(t * 19) + 0.05 * Math.sin(t * 31 + 1.7);
    isik.intensity = 30 * s; alevler.forEach((a, i) => { a.position.x = Math.sin(t * (9 + i * 3) + i) * 0.012; a.scale.y = [0.32, 0.24, 0.4][i] * (s + 0.05 * i); });
  };
  return { kok, isik, titre };
};

// Reşê Şevê: ince, kapkara, ~7 m; başı karede görünmez (sisin ve karanlığın içinde).
// Reşê Şevê: katı bir cisim değil, canlı bir gölge. Tuvale çizilmiş uzun, ince insansı siluet (dizlerine inen kollar, uzun parmaklar,
// eğik baş); gölgelendiricide gürültüyle kenarları yukarı akan dumana dönüşür, yukarısı karanlığa karışır (başı görünmez). Işık onu
// aydınlatmaz (ışığı yutan bir delik gibi); sise uyar. Üç katman hacim verir; her karede kameraya döner. Ayak dibinde kara duman gölü.
export const tuvalEni = (bicim) => (bicim === 'pelerin2' || bicim === 'pelerin3' ? 768 : 512);
export const siluetTuvali = (bulanik, bicim = 'insan') => {
  const c = document.createElement('canvas'); c.width = tuvalEni(bicim); c.height = 2048; const g = c.getContext('2d');
  g.filter = `blur(${bulanik}px)`; g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round';
  const cizgi = (n, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(...n[0]); for (let i = 1; i < n.length; i++) g.lineTo(...n[i]); g.stroke(); };
  if (bicim === 'pelerin') { pelerinCiz(g, cizgi); const t = new THREE.CanvasTexture(c); return t; }
  if (bicim === 'pelerin2' || bicim === 'pelerin3') { pelerin2Ciz(g, cizgi, bicim === 'pelerin3'); const t = new THREE.CanvasTexture(c); return t; }
  g.beginPath(); g.ellipse(268, 120, 30, 50, 0.18, 0, Math.PI * 2); g.fill();                 // eğik baş
  cizgi([[262, 160], [256, 270]], 20);                                                         // boyun
  cizgi([[176, 312], [256, 282], [336, 306]], 34);                                             // düşük omuzlar
  g.beginPath(); g.moveTo(186, 300); g.lineTo(326, 296); g.lineTo(290, 760); g.lineTo(282, 1040); g.lineTo(230, 1040); g.lineTo(222, 760); g.closePath(); g.fill(); // ince uzun gövde
  g.beginPath(); g.moveTo(222, 1020); g.lineTo(290, 1020); g.lineTo(294, 1100); g.lineTo(218, 1100); g.closePath(); g.fill();
  cizgi([[236, 1090], [222, 1560], [212, 2000]], 32); cizgi([[276, 1090], [292, 1560], [306, 2000]], 32); // uzun bacaklar
  cizgi([[222, 1996], [196, 2030]], 16); cizgi([[298, 1996], [326, 2030]], 16);                // ayaklar
  cizgi([[180, 318], [118, 880], [98, 1460]], 22); cizgi([[334, 312], [394, 860], [414, 1420]], 22); // dizlerine inen kollar
  [[-22, 0], [-9, 8], [5, 12], [18, 6]].forEach(([dx, dy]) => { cizgi([[98, 1456], [98 + dx * 0.6, 1560], [98 + dx, 1700 + dy]], 7); cizgi([[414, 1416], [414 + dx * 0.6 + 4, 1520], [414 + dx + 8, 1660 + dy]], 7); }); // uzun parmaklar
  const t = new THREE.CanvasTexture(c); return t;
};
// B · kukuletalı uzun gölge: sivri kukulete, dar düşük omuzlar, aşağı doğru genişleyen yırtık etekli pelerin; yenlerden çıkan upuzun parmaklar.
export const pelerinCiz = (g, cizgi) => {
  g.beginPath(); g.moveTo(262, 30);
  g.bezierCurveTo(222, 70, 198, 150, 196, 250); g.lineTo(166, 340); g.bezierCurveTo(150, 800, 120, 1400, 92, 1950);
  for (let i = 0; i <= 16; i++) { const x = 92 + i * 20.5, y = 1950 + (i % 2 ? 70 + random(`pe${i}`) * 50 : -10 + random(`pf${i}`) * 30); g.lineTo(x, y); }
  g.lineTo(420, 1950); g.bezierCurveTo(392, 1400, 362, 800, 346, 340); g.lineTo(316, 250); g.bezierCurveTo(314, 150, 296, 70, 262, 30); g.closePath(); g.fill();
  [[150, 980, -1], [366, 960, 1]].forEach(([x, y, k]) => [-14, -5, 4, 12].forEach((dx, i) => cizgi([[x, y], [x + k * 6 + dx * 0.5, y + 180], [x + k * 14 + dx, y + 420 + i * 18]], 6)));
};
// A+B: öne eğik küçük kukulete, yüksek kemikli omuzlar, ince bel; geniş yenlerden dizlerin altına inen iskelet kollar ve dal gibi
// açılmış upuzun parmaklar; dizde yırtık şeritlerle biten pelerin, altında ince uzun bacaklar. uzan: sağ kol öne/yana uzanır.
export const pelerin2Ciz = (g, cizgi, uzan) => {
  const X = 384;
  // kukulete (öne/sağa eğik)
  g.beginPath(); g.moveTo(X + 34, 46); g.bezierCurveTo(X - 6, 80, X - 34, 170, X - 26, 262); g.lineTo(X + 4, 284); g.lineTo(X + 44, 270);
  g.bezierCurveTo(X + 66, 200, X + 64, 110, X + 34, 46); g.closePath(); g.fill();
  // yüksek, kemikli omuzlar ve ince gövde, dizde yırtık etek
  g.beginPath(); g.moveTo(X - 86, 330); g.lineTo(X - 30, 268); g.lineTo(X + 52, 266); g.lineTo(X + 92, 318);
  g.bezierCurveTo(X + 70, 600, X + 46, 820, X + 58, 1050); g.bezierCurveTo(X + 74, 1200, X + 96, 1320, X + 104, 1380);
  for (let i = 0; i <= 12; i++) { const x = X + 104 - i * 17.5, y = 1380 + (i % 2 ? 120 + random(`p2u${i}`) * 220 : random(`p2k${i}`) * 50); g.lineTo(x + (random(`p2x${i}`) - 0.5) * 14, y); }
  g.bezierCurveTo(X - 92, 1300, X - 70, 1180, X - 56, 1050); g.bezierCurveTo(X - 44, 820, X - 66, 600, X - 86, 330); g.closePath(); g.fill();
  // ince uzun bacaklar ve ayaklar
  cizgi([[X - 26, 1380], [X - 38, 1700], [X - 44, 2005]], 20); cizgi([[X + 30, 1380], [X + 42, 1700], [X + 52, 2005]], 20);
  cizgi([[X - 44, 2000], [X - 78, 2034]], 12); cizgi([[X + 52, 2000], [X + 88, 2034]], 12);
  // geniş yen + iskelet kol + dal gibi parmaklar
  const kol = (omuz, yen, bilek, parmakYon) => {
    g.beginPath(); g.moveTo(omuz[0] - 20, omuz[1]); g.lineTo(omuz[0] + 20, omuz[1] - 6); g.lineTo(yen[0] + 44, yen[1]); g.lineTo(yen[0] - 40, yen[1] + 16); g.closePath(); g.fill();
    cizgi([yen, [(yen[0] + bilek[0]) / 2 + 8, (yen[1] + bilek[1]) / 2], bilek], 13);
    [-0.42, -0.16, 0.1, 0.36].forEach((a, i) => {
      const ang = parmakYon + a, L = 190 + i * 18;
      const m = [bilek[0] + Math.sin(ang) * L * 0.5, bilek[1] + Math.cos(ang) * L * 0.5];
      cizgi([bilek, m, [m[0] + Math.sin(ang + 0.15) * L * 0.55, m[1] + Math.cos(ang + 0.15) * L * 0.55]], 6);
    });
    cizgi([bilek, [bilek[0] + Math.sin(parmakYon + 1.0) * 90, bilek[1] + Math.cos(parmakYon + 1.0) * 90]], 6);
  };
  kol([X - 80, 336], [X - 150, 760], [X - 176, 1330], 0.12);
  if (uzan) kol([X + 86, 330], [X + 196, 640], [X + 330, 930], -1.05);
  else kol([X + 86, 330], [X + 150, 750], [X + 168, 1310], -0.12);
};
export const GolgeVarlik = (bicim = 'insan') => {
  const kok = new THREE.Group();
  const keskin = siluetTuvali(2, bicim), bulanik = siluetTuvali(22, bicim);
  const mat = (opak) => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: true, side: THREE.DoubleSide,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { tS: { value: null }, tB: { value: null }, uZ: { value: 0 }, uOpak: { value: opak }, uDuman: { value: 0 } }]),
    vertexShader: `varying vec2 vUv;
#include <fog_pars_vertex>
      void main(){ vUv = uv; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
      }`,
    fragmentShader: `uniform sampler2D tS, tB; uniform float uZ, uOpak, uDuman; varying vec2 vUv;
#include <fog_pars_fragment>
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * n2(p); p *= 2.03; a *= 0.5; } return s; }
      void main(){
        vec2 akis = vec2(0.0, -uZ * 0.12);
        float n = fbm(vUv * vec2(7.0, 26.0) + akis), m = fbm(vUv * vec2(3.0, 10.0) + akis * 0.6 + 4.0);
        float s = texture2D(tS, vUv).r, b = texture2D(tB, vUv).r;
        float govde = smoothstep(0.38, 0.6, s + (n - 0.5) * 0.28);          // kenarı aşınan siluet
        float duman = b * smoothstep(0.55, 0.9, m + n * 0.35) * 0.5;       // kenardan yukarı akan duman
        float a = uDuman > 0.5 ? duman : max(govde, duman);
        a *= smoothstep(0.995, 0.9, vUv.y);                                  // yukarısı karanlığa karışır
        a *= 0.96 * uOpak;
        gl_FragColor = vec4(vec3(0.004, 0.004, 0.006), a);
#include <fog_fragment>
      }`,
  });
  const katmanlar = [];
  [[0, 1, 1], [0.09, 1.03, 0.55], [-0.09, 0.97, 0.55]].forEach(([dz, sk, op]) => {
    const m = mat(op); m.uniforms.tS.value = keskin; m.uniforms.tB.value = bulanik; m.uniforms.uDuman.value = dz === 0 ? 0 : 1;
    const o = new THREE.Mesh(new THREE.PlaneGeometry(1.75 * (tuvalEni(bicim) / 512) * sk, 6.2 * sk), m); o.position.set(0, 3.1 * sk - 0.05, dz); o.renderOrder = 5; kok.add(o); katmanlar.push(m);
  });
  // ayak dibinde kara duman gölü
  const gol = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uZ: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uZ; varying vec2 vUv; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      void main(){ float d = distance(vUv, vec2(0.5)) * 2.0; float n = n2(vUv * 9.0 + uZ * 0.2) * 0.6 + n2(vUv * 23.0 - uZ * 0.3) * 0.4;
        gl_FragColor = vec4(vec3(0.0), smoothstep(1.0, 0.2, d + (n - 0.5) * 0.6) * 0.85); }`,
  });
  const golM = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), gol); golM.rotation.x = -Math.PI / 2; golM.position.y = 0.02; kok.add(golM);
  const yuz = new THREE.Group(); kok.children.slice(0, 3).forEach((o) => yuz.add(o)); kok.add(yuz);
  const guncelle = (t, kam) => {
    katmanlar.forEach((m) => { m.uniforms.uZ.value = t; }); gol.uniforms.uZ.value = t;
    if (kam) { const p = new THREE.Vector3(); kok.getWorldPosition(p); yuz.rotation.y = Math.atan2(kam.position.x - p.x, kam.position.z - p.z) - kok.rotation.y; }
  };
  const tabanOpak = katmanlar.map((m) => m.uniforms.uOpak.value);
  const opak = (o) => { katmanlar.forEach((m, i) => { m.uniforms.uOpak.value = tabanOpak[i] * o; }); gol.uniforms.uZ.value = gol.uniforms.uZ.value; golM.visible = o > 0.05; };
  return { kok, guncelle, opak };
};

// ------------------------------------------------------------------ SAHNE
export const asSahnesi = (renderer, { varlik = 'duman' } = {}) => {
  const sahne = new THREE.Scene();
  // gökyüzü: gece degradesi, yıldızlar, ay
  const gc = document.createElement('canvas'); gc.width = 4; gc.height = 512; const gg = gc.getContext('2d');
  const grd = gg.createLinearGradient(0, 0, 0, 512); [[0, '#02040b'], [0.45, '#0a1330'], [0.62, '#16224a'], [1, '#16224a']].forEach(([o, c]) => grd.addColorStop(o, c));
  gg.fillStyle = grd; gg.fillRect(0, 0, 4, 512);
  const gok = new THREE.CanvasTexture(gc); gok.colorSpace = THREE.SRGBColorSpace; sahne.background = gok;
  // ortam haritası (su ve ıslak taş yansıması için): gök + ay
  const ortam = new THREE.Scene(); ortam.background = gok;
  const ayK = new THREE.Mesh(new THREE.SphereGeometry(2, 16, 12), new THREE.MeshBasicMaterial({ color: '#cfdcff' })); ayK.position.set(-20, 30, -60); ortam.add(ayK);
  const pm = new THREE.PMREMGenerator(renderer); sahne.environment = pm.fromScene(ortam, 0.02).texture;
  sahne.environmentIntensity = 0.35;
  const yildiz = new THREE.BufferGeometry(); const yp = [];
  for (let i = 0; i < 700; i++) { const a = random(`y${i}`) * Math.PI - Math.PI / 2, b = 0.35 + random(`yb${i}`) * 1.0; yp.push(Math.sin(a) * 300, Math.sin(b) * 300 + 20, -Math.cos(a) * 300 * Math.cos(b)); }
  yildiz.setAttribute('position', new THREE.Float32BufferAttribute(yp, 3));
  sahne.add(new THREE.Points(yildiz, new THREE.PointsMaterial({ color: '#dfe6ff', size: 1.6, sizeAttenuation: false, fog: false })));
  const ay = new THREE.Sprite(new THREE.SpriteMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const r = g.createRadialGradient(64, 64, 10, 64, 64, 64); r.addColorStop(0, 'rgba(240,244,255,1)'); r.addColorStop(0.3, 'rgba(230,236,255,0.95)'); r.addColorStop(0.36, 'rgba(150,170,230,0.25)'); r.addColorStop(1, 'rgba(60,80,160,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })(), fog: false, depthWrite: false }));
  ay.position.set(-40, 90, -160); ay.scale.set(28, 28, 1); sahne.add(ay);

  // ışıklar
  const ayIsigi = new THREE.DirectionalLight('#8ea6ff', 1.25); ayIsigi.position.set(7, 32, -4); ayIsigi.target.position.set(-3, 0, -6);
  ayIsigi.castShadow = true; ayIsigi.shadow.mapSize.set(2048, 2048); Object.assign(ayIsigi.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 70 });
  ayIsigi.shadow.bias = -0.0005; ayIsigi.shadow.normalBias = 0.03; sahne.add(ayIsigi, ayIsigi.target);
  const hemi = new THREE.HemisphereLight('#3a4a78', '#0b0907', 0.5); sahne.add(hemi);
  const kapiIsigi = new THREE.PointLight('#ffa250', 14, 10, 2); kapiIsigi.position.set(1.05, 1.15, -9.3); sahne.add(kapiIsigi);

  // zemin (yol, sol kıyı) ve ırmak
  const tD = toprakDokulari([6, 40]);
  const zg = new THREE.PlaneGeometry(6.2, 90, 124, 600); const zp = zg.attributes.position;
  for (let i = 0; i < zp.count; i++) zp.setZ(i, fbm(zp.getX(i) * 0.8, zp.getY(i) * 0.8, 4) * 0.12 + fbm(zp.getX(i) * 6, zp.getY(i) * 6, 2) * 0.025);
  zg.computeVertexNormals();
  const zemin = new THREE.Mesh(zg, std({ map: tD.renk, bumpMap: tD.kabartma, bumpScale: 2.2, roughness: 0.95 })); zemin.rotation.x = -Math.PI / 2; zemin.position.set(-1.4, 0, -30); zemin.receiveShadow = true; sahne.add(zemin);
  const suN = suNormal();
  const su = new THREE.Mesh(new THREE.PlaneGeometry(6, 90), new THREE.MeshPhysicalMaterial({ color: '#0a1416', roughness: 0.08, metalness: 0, normalMap: suN, normalScale: new THREE.Vector2(0.5, 0.5), envMapIntensity: 1.6, clearcoat: 1, clearcoatRoughness: 0.05 }));
  su.rotation.x = -Math.PI / 2; su.position.set(4.6, -0.22, -30); su.receiveShadow = true; sahne.add(su);
  const dip = new THREE.Mesh(new THREE.PlaneGeometry(8, 90), std({ color: '#050708' })); dip.rotation.x = -Math.PI / 2; dip.position.set(4.6, -0.6, -30); sahne.add(dip);

  // kaya duvarları
  const kD = kayaDokulari([10, 4]);
  const kayaM = std({ map: kD.renk, bumpMap: kD.kabartma, bumpScale: 3, roughness: 0.92 });
  const sol = kayaDuvar(90, 26, 1.7, kayaM); sol.rotation.y = Math.PI / 2; sol.position.set(-5.4, 13, -30); sahne.add(sol);
  const sag = kayaDuvar(90, 26, 7.3, kayaM); sag.rotation.y = -Math.PI / 2; sag.position.set(10.0, 13, -30); sahne.add(sag);
  // kıyı taşları ve yolda irili ufaklı kayalar
  const kayaKM = std({ map: kayaDokulari([2, 2], 4, false).renk, bumpMap: kD.kabartma, bumpScale: 2, roughness: 0.85, color: '#9a948c' });
  for (let i = 0; i < 46; i++) {
    const r = 0.18 + random(`kk${i}`) ** 1.5 * 0.55, z = 4 - i * 0.9 - random(`kz${i}`) * 0.5;
    ekle(sahne, kayaGeo(r, i * 3.7), kayaKM, [1.72 + (random(`kx${i}`) - 0.5) * 0.5, -0.05, z], [0, random(`ka${i}`) * 6, 0]);
  }
  for (let i = 0; i < 22; i++) {
    const r = 0.12 + random(`ky${i}`) ** 2 * 0.9, x = -3.9 + random(`kyx${i}`) * 1.4, z = 3 - random(`kyz${i}`) * 30;
    ekle(sahne, kayaGeo(r, 40 + i), kayaKM, [x, 0, z], [0, random(`kya${i}`) * 6, 0]);
  }
  // kuru diken öbekleri
  const dikenM = std({ color: '#3a3324', roughness: 1 });
  [[-3.6, -2.0], [-3.2, -7.5], [1.2, -5.2], [-3.7, 1.6], [0.9, 2.2]].forEach(([x, z], j) => {
    for (let i = 0; i < 26; i++) { const a = random(`dk${j}-${i}`) * 6.28, h = 0.25 + random(`dh${j}-${i}`) * 0.45; ekle(sahne, new THREE.ConeGeometry(0.008, h, 4), dikenM, [x + Math.cos(a) * 0.1, h / 2 - 0.04, z + Math.sin(a) * 0.1], [Math.sin(a) * 0.7, 0, Math.cos(a) * 0.7]); }
  });

  // değirmen: örme taş, düz toprak dam, ahşap kirişler, aralık kapı (içeride lamba), ırmak tarafında su çarkı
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
  // kapı: içi sıcak ışık, aralık kanat, eşik
  ekle(sahne, new THREE.PlaneGeometry(1.0, 1.95), std({ color: '#4a3524', emissive: '#6a3412', emissiveIntensity: 0.35, roughness: 1 }), [1.1, 0.975, Z1 - 0.6], [0, 0, 0], null, false);
  ekle(sahne, new THREE.PlaneGeometry(1.0, 0.5), std({ color: '#6a5a48', roughness: 1 }), [1.1, 0.01, Z1 - 0.35], [-Math.PI / 2, 0, 0], null, false);
  const icIsik = new THREE.PointLight('#ff9a40', 6, 4, 2); icIsik.position.set(1.4, 1.6, Z1 - 0.45); sahne.add(icIsik);
  const kanatG = new THREE.Group(); kanatG.position.set(0.62, 0, Z1 + 0.18); kanatG.rotation.y = -1.1; sahne.add(kanatG);
  ekle(kanatG, new THREE.BoxGeometry(0.95, 1.9, 0.05), tahta, [0.475, 0.95, 0]);
  ekle(sahne, kutu(1.2, 0.12, 0.6), duvarM, [1.1, 0.06, Z1 + 0.2]);
  // küçük pencere
  ekle(sahne, new THREE.PlaneGeometry(0.4, 0.35), std({ color: '#3a2414', emissive: '#7a3c12', emissiveIntensity: 0.4 }), [2.7, 1.8, Z1 + 0.23], [0, 0, 0], null, false);
  // kara taş ve üstündeki un
  ekle(sahne, kayaGeo(0.3, 99), std({ color: '#1a1a1d', roughness: 0.45 }), [0.15, 0.05, Z1 + 0.75]);
  ekle(sahne, new THREE.SphereGeometry(0.13, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), std({ color: '#efeae0', roughness: 1 }), [0.15, 0.3, Z1 + 0.75], [0, 0, 0], [1, 0.4, 1]);
  // su çarkı (ırmak tarafında) ve onu besleyen ahşap oluk
  const cark = new THREE.Group(); cark.position.set(X1 + 0.65, 0.95, -11.0); sahne.add(cark);
  [-0.28, 0.28].forEach((x) => ekle(cark, new THREE.TorusGeometry(1.35, 0.05, 8, 40), tahta, [x, 0, 0], [0, Math.PI / 2, 0]));
  for (let i = 0; i < 8; i++) ekle(cark, new THREE.BoxGeometry(0.6, 0.07, 2.65), tahta, [0, 0, 0], [i * Math.PI / 8, 0, 0]);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; ekle(cark, new THREE.BoxGeometry(0.62, 0.32, 0.04), tahta, [0, Math.sin(a) * 1.4, Math.cos(a) * 1.4], [-a, 0, 0]); }
  ekle(cark, new THREE.CylinderGeometry(0.1, 0.1, 0.9, 12), tahta, [0, 0, 0], [0, 0, Math.PI / 2]);
  ekle(sahne, new THREE.BoxGeometry(0.62, 0.3, 6), tahta, [X1 + 0.65, 2.55, -15.2], [0.03, 0, 0]);
  ekle(sahne, new THREE.BoxGeometry(0.5, 0.04, 6), new THREE.MeshPhysicalMaterial({ color: '#9fc4d0', roughness: 0.1, transmission: 0, emissive: '#16303a', emissiveIntensity: 0.6 }), [X1 + 0.65, 2.68, -15.2], [0.03, 0, 0]);
  // çarkın dibinde köpük
  const kop = new THREE.BufferGeometry(); const kp = [];
  for (let i = 0; i < 400; i++) kp.push(X1 + 0.65 + (random(`kp${i}`) - 0.5) * 1.2, -0.2 + random(`kq${i}`) * 0.5, -11 + (random(`kr${i}`) - 0.3) * 2.4);
  kop.setAttribute('position', new THREE.Float32BufferAttribute(kp, 3));
  sahne.add(new THREE.Points(kop, new THREE.PointsMaterial({ color: '#c8d8e8', size: 0.03, transparent: true, opacity: 0.7 })));

  // Reşê Şevê: sol kaya duvarının dibinde
  const rs = varlik === 'golge' ? { kok: new THREE.Group(), guncelle: () => {} } : GolgeVarlik(['pelerin', 'pelerin2', 'pelerin3'].includes(varlik) ? varlik : 'insan');
  rs.kok.position.set(-2.55, 0, -5.4); sahne.add(rs.kok);
  // sinema hilesi: gölgenin ardındaki kayaya ay ışığı ve meşale yansıması (kara siluet aydınlık kayanın önünde okunsun)
  const arkaAy = new THREE.SpotLight('#9fb4ff', 90, 16, 0.75, 0.8, 1.5); arkaAy.position.set(1.5, 9, -3.5); arkaAy.target.position.set(-4.2, 2.5, -6.2); sahne.add(arkaAy, arkaAy.target);
  const arkaSicak = new THREE.PointLight('#ff9a50', 6, 4.5, 2); arkaSicak.position.set(-3.3, 1.6, -6.4); sahne.add(arkaSicak);
  if (varlik === 'golge') { arkaAy.intensity = 0; arkaSicak.intensity = 0; }

  // Miro ve meşale
  const miro = Miro4(); miro.kok.position.set(0.55, 0, 0.7); miro.kok.rotation.y = Math.atan2(-2.55 - 0.55, -5.4 - 0.7); sahne.add(miro.kok);
  miro.poz({ solX: -1.35, solZ: -0.42, solDirsek: -0.45, sagX: 0.18, sagZ: 0.12, sagDirsek: -0.35, basX: -0.22, basY: 0.1 });
  const mesale = Mesale(); miro.e.kolSol.el.add(mesale.kok); mesale.kok.position.set(0, -0.08, 0.02); mesale.kok.rotation.set(1.35 + 0.45, 0, 0.42);

  if (varlik === 'golge') {
    miro.kok.updateMatrixWorld(true);
    const kaynak = new THREE.Vector3(); mesale.isik.getWorldPosition(kaynak);
    const hedef = new THREE.Vector3(-4.0, 3.0, -6.0);
    const silD = siluetTuvali(1, 'insan');
    const dokum = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 3.6), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true, shadowSide: THREE.DoubleSide, alphaMap: silD, alphaTest: 0.5 }));
    dokum.position.copy(kaynak).lerp(hedef, 0.5); dokum.position.y -= 0.2; dokum.lookAt(kaynak); dokum.castShadow = true;
    dokum.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaMap: silD, alphaTest: 0.5 });
    dokum.customDistanceMaterial = new THREE.MeshDistanceMaterial({ alphaMap: silD, alphaTest: 0.5 });
    sahne.add(dokum);
    const yonlu = new THREE.SpotLight('#ff9448', 700, 16, 0.7, 0.45, 2); yonlu.position.copy(kaynak); yonlu.target.position.copy(hedef);
    yonlu.castShadow = true; yonlu.shadow.mapSize.set(2048, 2048); yonlu.shadow.bias = -0.0006; sahne.add(yonlu, yonlu.target);
  }

  // kameralar
  const genis = new THREE.PerspectiveCamera(56, 1080 / 1920, 0.05, 900); genis.position.set(1.9, 1.5, 4.6); genis.lookAt(-1.0, 2.1, -4.5); genis.fov = 50; genis.updateProjectionMatrix();
  const yakin = new THREE.PerspectiveCamera(30, 1080 / 1920, 0.05, 900);
  const v = new THREE.Vector3(); miro.e.bas.updateWorldMatrix(true, false); miro.e.bas.getWorldPosition(v);
  const yon = new THREE.Vector3(Math.sin(miro.kok.rotation.y), 0, Math.cos(miro.kok.rotation.y));
  const sagY = new THREE.Vector3(yon.z, 0, -yon.x);
  yakin.position.copy(v).addScaledVector(yon, 0.85).addScaledVector(sagY, 0.45).add(new THREE.Vector3(0, -0.06, 0)); yakin.lookAt(v.x, v.y - 0.03, v.z);
  const yakinOdak = yakin.position.distanceTo(v);
  // yakın çekim için yüzün gölgede kalan yarısına soğuk, yumuşak dolgu (ay)
  const dolgu = new THREE.PointLight('#7f95d8', 0.0, 3, 2); dolgu.position.copy(v).addScaledVector(sagY, 0.9).addScaledVector(yon, 0.5).add(new THREE.Vector3(0, 0.25, 0)); sahne.add(dolgu);

  const alt = new THREE.PerspectiveCamera(60, 1080 / 1920, 0.05, 900); alt.position.set(-0.4, 0.3, -1.2); alt.lookAt(-2.55, 3.0, -5.4); alt.fov = 46; alt.updateProjectionMatrix();
  const tas = new THREE.PerspectiveCamera(38, 1080 / 1920, 0.05, 900); tas.position.set(0.75, 0.75, -6.9); tas.lookAt(0.2, 0.35, -8.5);
  const yan = new THREE.PerspectiveCamera(50, 1080 / 1920, 0.05, 900); yan.position.set(2.2, 1.7, 0.6); yan.lookAt(-2.3, 2.9, -5.5);
  const d = { sahne, kameralar: { genis, yakin, alt, tas, yan }, yakinOdak, mesale, cark, ayIsigi, hemi, sis: null };
  d.kameraAyarla = (k) => { if (!k) return; const c = d.kameralar.genis; c.position.set(...k.p); c.lookAt(...k.b); if (k.fov) { c.fov = k.fov; c.updateProjectionMatrix(); } };
  d.ayarla = (stil, t, cekim) => {
    rs.guncelle(t, d.kameralar[cekim]);
    dolgu.intensity = cekim === 'yakin' ? 1.2 : 0;
    mesale.titre(t); cark.rotation.x = -t * 0.7;
    suN.offset.set(0, -t * 0.06);
    const yog = { 1: 0.03, 2: 0.07, 3: 0.035, 4: 0.03, 5: 0.025, 6: 0.028 }[stil] ?? 0.03;
    sahne.fog = new THREE.FogExp2(stil === 2 ? '#1a2a44' : '#0d1424', yog);
    ayIsigi.intensity = stil === 2 ? 2.0 : 1.25;
  };
  // ışın kaynağı (ekran koordinatı): meşale alevi
  d.mesaleEkran = (kam) => { const p = new THREE.Vector3(); mesale.isik.getWorldPosition(p); p.project(kam); return new THREE.Vector2(p.x * 0.5 + 0.5, p.y * 0.5 + 0.5); };
  return d;
};
