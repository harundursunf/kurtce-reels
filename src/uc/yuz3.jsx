// 3B gerçekçi baş: biçimli kafa (çene daralır, ense dolgun), deri dokusu (yanak kızarıklığı, göz çukuru gölgesi, kırışık, sakal izi),
// iris + göz bebeği dokulu göz akı, göz kapakları ve kirpik çizgisi, kavisli kaşlar, burun (kemer, uç, kanatlar), dudaklar, kulaklar.
// Ön yüz +z. basKur(bas, r, o) → { agiz, altDudak, kapaklar }; poz() ağzı ve kırpmayı bunlarla oynatır.
import { random } from 'remotion';
import { THREE, mat, parca, tuval } from './temel.jsx';

const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Kafa: küre → çene ve şakaklar daralır, çene ucu öne, ense dolgun, alın hafif düz.
const kafaGeo = (r, { cene = 0.24, dolgun = 0 } = {}) => {
  const g = new THREE.SphereGeometry(r, 56, 40);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i) / r, y = p.getY(i) / r, z = p.getZ(i) / r;
    const alt = sm(0.15, -0.95, y);
    x *= 1 - cene * alt + dolgun * alt * 0.5;
    if (z > 0) z *= 1 - 0.08 * alt + 0.06 * sm(-0.55, -0.9, y);
    if (z < 0) z *= 1.07;
    if (y > 0.35 && z > 0.2) z *= 0.97;
    x *= 0.93;
    p.setXYZ(i, x * r, y * r * 1.08, z * r);
  }
  g.computeVertexNormals();
  return g;
};

// Deri dokusu (küre UV'si: yüzün ortası u=0.25, v=0.5). Kızarıklık, göz çukuru, dudak çevresi; isteğe bağlı kırışık ve sakal izi.
const deri = (ten, { allik = 0.35, kirisik = 0, sakal = null, seed = 'dr' }) => tuval(512, 256, (g, w, h) => {
  g.fillStyle = ten; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2500; i++) {
    g.globalAlpha = 0.05; g.fillStyle = i % 3 ? '#7a4030' : '#ffffff';
    g.fillRect(random(`${seed}x${i}`) * w, random(`${seed}y${i}`) * h, 2, 2);
  }
  const leke = (u, v, rx, ry, renk, a) => { const gr = g.createRadialGradient(u * w, v * h, 0, u * w, v * h, rx * w); gr.addColorStop(0, renk); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = gr; g.save(); g.translate(u * w, v * h); g.scale(1, ry / rx * (h / w) * 2); g.translate(-u * w, -v * h); g.beginPath(); g.arc(u * w, v * h, rx * w, 0, Math.PI * 2); g.fill(); g.restore(); };
  [0.185, 0.315].forEach((u) => leke(u, 0.6, 0.05, 0.07, '#e0705a', allik));
  [0.215, 0.285].forEach((u) => leke(u, 0.43, 0.03, 0.04, '#5a3020', 0.28));
  leke(0.25, 0.7, 0.03, 0.05, '#b05a48', 0.18);
  if (kirisik) {
    g.globalAlpha = 0.35 * kirisik; g.strokeStyle = '#6a3a28'; g.lineWidth = 1.5;
    for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(0.2 * w, (0.3 - i * 0.03) * h); g.quadraticCurveTo(0.25 * w, (0.28 - i * 0.03) * h, 0.3 * w, (0.3 - i * 0.03) * h); g.stroke(); }
    [[0.19, 0.44], [0.31, 0.44]].forEach(([u, v]) => { for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(u * w + (u < 0.25 ? -2 : 2), v * h + i * 3); g.lineTo(u * w + (u < 0.25 ? -14 : 14), v * h + i * 5 - 3); g.stroke(); } });
    [0.215, 0.285].forEach((u) => { g.beginPath(); g.moveTo(u * w, 0.62 * h); g.quadraticCurveTo((u < 0.25 ? u - 0.012 : u + 0.012) * w, 0.7 * h, u * w, 0.76 * h); g.stroke(); });
  }
  if (sakal) {
    g.fillStyle = sakal;
    for (let i = 0; i < 1600; i++) {
      const u = 0.25 + (random(`${seed}su${i}`) - 0.5) * 0.2, v = 0.66 + random(`${seed}sv${i}`) * 0.2;
      g.globalAlpha = 0.35 * sm(0.66, 0.74, v); g.fillRect(u * w, v * h, 1.5, 1.5);
    }
  }
  g.globalAlpha = 1;
});

// Göz akı dokusu: iris (u=0.25, v=0.5), göz bebeği, halka.
const gozDoku = (iris) => tuval(256, 128, (g, w, h) => {
  g.fillStyle = '#f2ede4'; g.fillRect(0, 0, w, h);
  const cx = 0.25 * w, cy = 0.5 * h;
  const gr = g.createRadialGradient(cx, cy, 2, cx, cy, 15);
  gr.addColorStop(0, '#000'); gr.addColorStop(0.35, iris); gr.addColorStop(0.85, iris); gr.addColorStop(1, '#1a0e08');
  g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, 15, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#050302'; g.beginPath(); g.arc(cx, cy, 5.5, 0, Math.PI * 2); g.fill();
  g.globalAlpha = 0.25; g.fillStyle = '#c98a7a'; g.fillRect(0, 0, w, 8); g.fillRect(0, h - 8, w, 8); g.globalAlpha = 1;
});

// Kafa yüzeyinin ön derinliği (x, y kafa biriminde): özellikleri yüzeye oturtmak için.
const zs = (x, y, cene = 0.24) => {
  const yy = y / 1.08;
  const alt = sm(0.15, -0.95, yy);
  const xs = 0.93 * (1 - cene * alt);
  const z0 = Math.sqrt(Math.max(0.02, 1 - (x / xs) ** 2 - yy ** 2));
  return z0 * (1 - 0.08 * alt + 0.06 * sm(-0.55, -0.9, yy));
};

// o: { ten, sac (kaş rengi), iris, dudak, allik, kirisik, sakal, biyik, kas: kaş kalınlığı, yas }
export const basKur = (bas, r, o) => {
  const tenM = new THREE.MeshStandardMaterial({ color: '#ffffff', map: deri(o.ten, { allik: o.allik ?? 0.35, kirisik: o.kirisik ?? 0, sakal: o.sakal, seed: o.seed ?? 'dr' }), roughness: 0.58 });
  const duzTen = mat(o.ten, { roughness: 0.6 });
  bas.add(parca(kafaGeo(r, { cene: o.cene ?? 0.24 }), tenM, [0, 0, 0], [0, 0, 0], null, true));
  // kulaklar
  [-1, 1].forEach((k) => {
    bas.add(parca(new THREE.TorusGeometry(r * 0.15, r * 0.055, 8, 16, Math.PI * 1.5), duzTen, [k * r * 0.9, -r * 0.02, -r * 0.05], [0, k * 1.35, k > 0 ? Math.PI * 0.75 : Math.PI * 0.25], [1, 1.3, 1]));
    bas.add(parca(new THREE.SphereGeometry(r * 0.1, 12, 10), duzTen, [k * r * 0.9, -r * 0.03, -r * 0.06], [0, 0, 0], [0.45, 1.3, 0.8]));
  });
  const goz = new THREE.MeshStandardMaterial({ map: gozDoku(o.iris ?? '#5a3a22'), roughness: 0.15 });
  const kapaklar = [];
  const er = r * 0.15;
  [-1, 1].forEach((k) => {
    const gx = k * r * 0.33, gy = r * 0.1, gz = r * (zs(0.33, 0.1, o.cene ?? 0.24) - 0.07);
    const goz3 = parca(new THREE.SphereGeometry(er, 32, 24), goz, [gx, gy, gz], [0, 0, 0], null, false);
    goz3.rotation.y = -k * 0.08; bas.add(goz3);
    bas.add(parca(new THREE.SphereGeometry(er * 0.16, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }), [gx + er * 0.3, gy + er * 0.32, gz + er * 0.92], [0, 0, 0], null, false));
    // üst kapak (yarım kabuk) + kirpik çizgisi; kırparken kapanan kabuk
    const ust = parca(new THREE.SphereGeometry(er * 1.08, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.3), duzTen, [gx, gy, gz], [0.12, 0, 0], null, false); bas.add(ust);
    bas.add(parca(new THREE.TorusGeometry(er * 1.02, er * 0.07, 6, 18, Math.PI * 0.9), mat('#1a1210', { roughness: 0.8 }), [gx, gy + er * 0.55, gz + er * 0.62], [-0.75, 0, Math.PI * 0.05], [1, 0.5, 1], false));
    bas.add(parca(new THREE.TorusGeometry(er * 1.0, er * 0.06, 6, 18, Math.PI * 0.8), duzTen, [gx, gy - er * 0.15, gz + er * 0.35], [0.9, 0, Math.PI * 1.1], [1, 0.6, 1], false));
    const kp = parca(new THREE.SphereGeometry(er * 1.1, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), duzTen, [gx, gy, gz], [0.55, 0, 0], null, false);
    kp.visible = false; kapaklar.push(kp); bas.add(kp);
    // kaş: kavisli tüp
    const egri = new THREE.CatmullRomCurve3([
      new THREE.Vector3(gx - k * r * 0.17, gy + r * 0.2, r * (zs(0.16, 0.3) + 0.03)),
      new THREE.Vector3(gx, gy + r * 0.27, r * (zs(0.33, 0.37) + 0.035)),
      new THREE.Vector3(gx + k * r * 0.17, gy + r * 0.22, r * (zs(0.5, 0.32) + 0.02)),
    ]);
    bas.add(parca(new THREE.TubeGeometry(egri, 12, r * (o.kas ?? 0.028), 6), mat(o.sac ?? '#2a1a12', { roughness: 0.9 }), [0, 0, 0], [0, 0, 0], null, false));
  });
  // burun: kemer, uç, kanatlar, delikler
  const zb = zs(0, -0.1, o.cene ?? 0.24);
  bas.add(parca(new THREE.CapsuleGeometry(r * 0.06, r * 0.26, 6, 10), duzTen, [0, -r * 0.0, r * (zb + 0.02)], [0.42, 0, 0], null, false));
  bas.add(parca(new THREE.SphereGeometry(r * 0.095, 16, 12), duzTen, [0, -r * 0.17, r * (zb + 0.09)], [0, 0, 0], [1, 0.9, 0.95], false));
  [-1, 1].forEach((k) => {
    bas.add(parca(new THREE.SphereGeometry(r * 0.065, 12, 10), duzTen, [k * r * 0.085, -r * 0.2, r * (zb + 0.03)], [0, 0, 0], [1, 0.8, 0.9], false));
    bas.add(parca(new THREE.SphereGeometry(r * 0.03, 8, 6), mat('#3a1a14'), [k * r * 0.045, -r * 0.245, r * (zb + 0.07)], [0, 0, 0], [1.2, 0.6, 0.8], false));
  });
  // ağız: iç (koyu), üst dudak (yay), alt dudak (dolgun); konuşurken iç büyür, alt dudak iner
  const dudakM = mat(o.dudak ?? '#b8645a', { roughness: 0.45 });
  const za = zs(0, -0.45, o.cene ?? 0.24);
  const agiz = parca(new THREE.SphereGeometry(r * 0.12, 16, 12), mat('#3a1210', { roughness: 0.6 }), [0, -r * 0.44, r * (za - 0.02)], [0, 0, 0], [1.45, 0.25, 0.5], false);
  bas.add(agiz);
  bas.add(parca(new THREE.TorusGeometry(r * 0.15, r * 0.036, 8, 20, Math.PI * 0.75), dudakM, [0, -r * 0.535, r * (za + 0.0)], [-0.25, 0, Math.PI * 0.125], [1, 0.55, 1], false));
  const altDudak = parca(new THREE.CapsuleGeometry(r * 0.045, r * 0.16, 6, 12), dudakM, [0, -r * 0.49, r * (za + 0.025)], [0, 0, Math.PI / 2], null, false);
  altDudak.userData.y0 = altDudak.position.y;
  bas.add(altDudak);
  if (o.biyik) {
    [-1, 1].forEach((k) => {
      const e = new THREE.CatmullRomCurve3([new THREE.Vector3(0, -r * 0.31, r * (zb + 0.0)), new THREE.Vector3(k * r * 0.14, -r * 0.34, r * (zs(0.14, -0.34) + 0.03)), new THREE.Vector3(k * r * 0.25, -r * 0.47, r * (zs(0.25, -0.47) + 0.02))]);
      bas.add(parca(new THREE.TubeGeometry(e, 12, r * 0.05, 8), mat(o.biyik, { roughness: 1 }), [0, 0, 0], [0, 0, 0], null, false));
    });
  }
  return { agiz, altDudak, kapaklar, r };
};
