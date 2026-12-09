// "Ez ji te natirsim" kişileri (sinema stili, insan oranları). Miro4'ün (src/stiller3/sahneAs.js) genelleştirilmiş hâli:
// Insan4(o) → { kok, e, poz(p), yuru(faz, guc) }. Ön yüz +z; kok tabanı ayak altı. Kollar omuz→dirsek→el; bacaklar kalçadan döner.
import { random } from 'remotion';
import { THREE } from '../uc/temel.jsx';
import { basKur } from '../uc/yuz3.jsx';
import { fbm, kumasDokulari, std, ekle } from '../stiller3/sahneAs.js';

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

export const Insan4 = (o = {}) => {
  const {
    boy = 1, en = 1, ceketR = [58, 50, 42], salvarR = [46, 44, 48], gomlekR = [150, 138, 116], kusakR = [106, 42, 32], kepR = [62, 48, 38],
    ten = '#c98f68', bas: basO = {}, onluk = null, yelek = false, seed = 'i4',
    kep = true, etek = null, yazma = null, // kadın: kep yok, uzun etek (fistan) ve yazma (2. bölüm, Gulîzer)
  } = o;
  const kok = new THREE.Group();
  const govdeK = new THREE.Group(); govdeK.scale.set(boy * en, boy, boy * en); kok.add(govdeK);
  const cD = kumasDokulari(ceketR), sD = kumasDokulari(salvarR, [8, 8]), gD = kumasDokulari(gomlekR, [8, 8]);
  const ceket = std({ map: cD.renk, bumpMap: cD.kabartma, bumpScale: 0.6, roughness: 1 });
  const salvar = std({ map: sD.renk, bumpMap: sD.kabartma, bumpScale: 0.5, roughness: 1 });
  const gomlek = std({ map: gD.renk, bumpMap: gD.kabartma, bumpScale: 0.4 });
  const deri = std({ color: '#2a1d15', roughness: 0.6 });
  const tenM = std({ color: ten, roughness: 0.62 });
  const bacaklar = [-1, 1].map((k) => {
    const g = new THREE.Group(); g.position.set(k * 0.1, 0.86, 0); govdeK.add(g);
    ekle(g, kivrim(lathe([[0.001, -0.8], [0.048, -0.8], [0.06, -0.74], [0.085, -0.55], [0.1, -0.36], [0.105, -0.18], [0.11, -0.02], [0.001, 0.02]], 32), 0.05, 6, 18), salvar);
    ekle(g, new THREE.SphereGeometry(0.055, 20, 12), deri, [0, -0.83, 0.05], [0, 0, 0], [0.95, 0.55, 1.9]);
    return g;
  });
  const govde = new THREE.Group(); govde.position.set(0, 0.86, 0); govdeK.add(govde);
  ekle(govde, kivrim(lathe([[0.001, -0.02], [0.15, -0.02], [0.155, 0.12], [0.165, 0.3], [0.18, 0.44], [0.17, 0.5], [0.08, 0.56], [0.001, 0.57]], 36), 0.02, 5, 14), gomlek, [0, 0, 0], [0, 0, 0], [1, 1, 0.68]);
  // ceket ya da yelek (yelek: kolsuz, daha kısa)
  ekle(govde, kivrim(lathe(yelek ? [[0.17, 0.02], [0.17, 0.14], [0.18, 0.3], [0.195, 0.44], [0.17, 0.5], [0.1, 0.55]] : [[0.17, -0.12], [0.168, 0.0], [0.17, 0.14], [0.18, 0.3], [0.195, 0.44], [0.185, 0.51], [0.11, 0.565]], 40, 0.42, Math.PI * 2 - 0.84), 0.035, 8, 12), ceket, [0, 0, 0], [0, 0, 0], [1.02, 1, 0.72]);
  ekle(govde, new THREE.CylinderGeometry(0.162, 0.162, 0.07, 36), std({ roughness: 0.95, map: kumasDokulari(kusakR).renk }), [0, 0.02, 0], [0, 0, 0], [1, 1, 0.7]);
  if (onluk) { // unlu önlük: önde kalçadan dize inen bez
    const oD = kumasDokulari(onluk, [4, 4]);
    ekle(govde, kivrim(lathe([[0.17, -0.5], [0.165, -0.3], [0.16, -0.1], [0.165, 0.05]], 30, -0.9, 1.8), 0.05, 6, 16), std({ map: oD.renk, roughness: 1 }), [0, 0, 0.01], [0, 0, 0], [1.05, 1, 0.78]);
  }
  if (etek) { // belden ayak bileğine uzun etek; bacaklar içinde kalır
    const eD = kumasDokulari(etek, [6, 6]);
    ekle(govde, kivrim(lathe([[0.155, 0.04], [0.17, -0.05], [0.2, -0.25], [0.235, -0.5], [0.26, -0.72], [0.265, -0.8]], 40), 0.06, 9, 10), std({ map: eD.renk, bumpMap: eD.kabartma, bumpScale: 0.5, roughness: 1, side: THREE.DoubleSide }), [0, 0, 0], [0, 0, 0], [1, 1, 0.82]);
  }
  ekle(govde, new THREE.CylinderGeometry(0.042, 0.05, 0.12, 16), tenM, [0, 0.6, 0]);
  const kolM = yelek ? gomlek : ceket;
  const kol = (k) => {
    const omuz = new THREE.Group(); omuz.position.set(k * 0.195, 0.47, 0); govde.add(omuz);
    ekle(omuz, new THREE.SphereGeometry(0.052, 16, 12), kolM);
    ekle(omuz, kivrim(lathe([[0.001, -0.3], [0.04, -0.3], [0.046, -0.15], [0.05, -0.02], [0.001, 0.0]], 20), 0.05, 5, 30), kolM);
    const dirsek = new THREE.Group(); dirsek.position.set(0, -0.29, 0); omuz.add(dirsek);
    ekle(dirsek, new THREE.SphereGeometry(0.043, 14, 10), kolM);
    ekle(dirsek, kivrim(lathe([[0.001, -0.26], [0.036, -0.26], [0.04, -0.12], [0.044, 0.0], [0.001, 0.01]], 20), 0.05, 5, 30), yelek ? tenM : kolM);
    const el = new THREE.Group(); el.position.set(0, -0.27, 0); dirsek.add(el);
    ekle(el, new THREE.CylinderGeometry(0.024, 0.026, 0.04, 12), tenM);
    ekle(el, new THREE.SphereGeometry(0.034, 16, 12), tenM, [0, -0.045, 0.004], [0, 0, 0], [0.8, 1.15, 0.42]);
    for (let i = 0; i < 4; i++) ekle(el, new THREE.CapsuleGeometry(0.0085, 0.045, 4, 8), tenM, [(i - 1.5) * 0.0175 * -k, -0.1 + Math.abs(i - 1.5) * 0.006, 0.01], [0.35, 0, 0]);
    ekle(el, new THREE.CapsuleGeometry(0.009, 0.035, 4, 8), tenM, [k * 0.03, -0.055, 0.02], [0.4, 0, k * 0.7]);
    return { omuz, dirsek, el };
  };
  const kolSol = kol(-1), kolSag = kol(1);
  const bas = new THREE.Group(); bas.position.set(0, 0.73, 0.01); govde.add(bas);
  const r = basO.r ?? 0.098;
  const yz = basKur(bas, r, { ten, sac: '#1c130d', iris: '#3b2616', dudak: '#a86656', allik: 0.3, cene: 0.24, seed, ...basO });
  if (kep) {
    const kece = std({ roughness: 1, map: kumasDokulari(kepR, [4, 4]).renk });
    ekle(bas, new THREE.SphereGeometry(r * 1.1, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), kece, [0, r * 0.2, -r * 0.05], [-0.1, 0, 0]);
    ekle(bas, new THREE.TorusGeometry(r * 1.03, r * 0.1, 8, 32), kece, [0, r * 0.38, -r * 0.03], [Math.PI / 2 - 0.1, 0, 0]);
  }
  if (yazma) { // önü açık kubbe + omuzlara inen etek + alında kıvrım (Dengê Dayikê kadınlarının yazması gibi); yüz açık
    const yD = kumasDokulari(yazma, [5, 5]); const yM = std({ map: yD.renk, bumpMap: yD.kabartma, bumpScale: 0.4, roughness: 1, side: THREE.DoubleSide });
    ekle(bas, new THREE.SphereGeometry(r * 1.16, 28, 18, Math.PI / 2 + 1.0, Math.PI * 2 - 2.0, 0, Math.PI * 0.72), yM, [0, r * 0.06, -r * 0.03]);
    ekle(bas, kivrim(new THREE.CylinderGeometry(r * 1.05, r * 2.1, r * 2.2, 28, 6, true, 1.05, Math.PI * 2 - 2.1), 0.04, 7, 30), yM, [0, -r * 1.35, -r * 0.12]);
    ekle(bas, new THREE.TorusGeometry(r * 1.02, r * 0.1, 8, 28, Math.PI * 1.1), yM, [0, r * 0.1, r * 0.2], [0, 0, -0.05], [1, 1.12, 1]);
  }
  if (!yazma) ekle(bas, new THREE.SphereGeometry(r * 1.04, 28, 14, Math.PI * 0.95, Math.PI * 1.1, Math.PI * 0.3, Math.PI * 0.32), std({ color: basO.sacRenk ?? '#1a120c', roughness: 0.75 }), [0, r * 0.05, -r * 0.04], [0, 0, 0], null, false);
  // göz parıltıları (beyaz küçük küreler): göz kapanınca gizlenir
  const parlaklar = bas.children.filter((c) => c.isMesh && c.material.isMeshBasicMaterial && c.material.color.getHex() === 0xffffff);
  if (basO.iz) ekle(bas, new THREE.CapsuleGeometry(r * 0.025, r * 0.55, 4, 8), std({ color: '#6a3a2c', roughness: 0.5 }), [-r * 0.42, -r * 0.08, r * 0.86], [0.2, 0.45, 0.55], null, false);
  const poz = (p = {}) => {
    kolSol.omuz.rotation.set(p.solX ?? 0.08, 0, p.solZ ?? -0.1); kolSol.dirsek.rotation.set(p.solDirsek ?? -0.15, 0, 0);
    kolSag.omuz.rotation.set(p.sagX ?? 0.08, 0, p.sagZ ?? 0.1); kolSag.dirsek.rotation.set(p.sagDirsek ?? -0.15, 0, 0);
    bas.rotation.set(p.basX ?? 0, p.basY ?? 0, p.basZ ?? 0);
    govde.rotation.set(p.govdeX ?? 0, 0, 0);
    bacaklar.forEach((b) => b.rotation.set(0, 0, 0));
    govdeK.position.y = 0;
    if (yz.agiz) { const a = p.agiz ?? 0; yz.agiz.scale.y = 0.25 + a * 1.1; if (yz.altDudak) yz.altDudak.position.y = yz.altDudak.userData.y0 - a * 0.01; }
    if (yz.kapaklar) yz.kapaklar.forEach((kp) => { kp.visible = !!p.kirp; });
    parlaklar.forEach((m) => { m.visible = !p.kirp; });
  };
  // yürüme: poz'dan sonra çağrılır (bacak ve kol salınımı + hafif zıplama)
  const yuru = (faz, guc = 1) => {
    const s = Math.sin(faz) * guc;
    bacaklar[0].rotation.x = s * 0.42; bacaklar[1].rotation.x = -s * 0.42;
    kolSol.omuz.rotation.x += -s * 0.3; kolSag.omuz.rotation.x += s * 0.3;
    govdeK.position.y = Math.abs(Math.cos(faz)) * 0.025 * guc;
  };
  poz();
  return { kok, e: { bas, govde, kolSol, kolSag, bacaklar, govdeK }, poz, yuru, boyu: 1.6 * boy };
};

export const Miro = () => Insan4({ seed: 'mr4' });
// Hesen: iri (1,8 m, geniş), koyu yelek, gri gömlek, kara şalvar, unlu önlük; esmer, bıyıklı, kirli sakal, kırışık, yanakta derin iz.
export const Hesen = () => Insan4({
  boy: 1.15, en: 1.3, ceketR: [44, 34, 26], salvarR: [30, 28, 30], gomlekR: [110, 104, 96], kusakR: [60, 44, 30], kepR: [40, 32, 26],
  ten: '#b47a56', yelek: true, onluk: [196, 190, 176], seed: 'hs4',
  bas: { r: 0.1, iris: '#2a1c12', dudak: '#8a5446', allik: 0.12, kirisik: 0.7, sakal: '#2a1d16', biyik: '#1e1510', kas: 0.032, cene: 0.32, iz: true, sacRenk: '#2a2420' },
});
// Gulîzer (2. bölüm): Şêro'nun annesi, ~48; geçen güzden beri baştan aşağı kara: kara entari, uzun kara etek, kara yazma. İnce yüz,
// hafif kırışık, yorgun.
export const Gulizer = () => Insan4({
  boy: 0.97, en: 0.92, ceketR: [34, 30, 34], salvarR: [26, 24, 28], gomlekR: [44, 40, 44], kusakR: [52, 34, 34], ten: '#c08866',
  kep: false, etek: [30, 28, 32], yazma: [24, 22, 26], seed: 'gz4',
  bas: { r: 0.092, iris: '#3a2618', dudak: '#8e5a4e', allik: 0.15, kirisik: 0.45, cene: 0.18 },
});
// Şêro (3. bölüm, geçmiş): önceki çırak, 17; Miro'dan uzun ve geniş omuzlu, kızıl kahve yelek, açık gömlek, koyu kep; güler yüzlü.
export const Sero = () => Insan4({
  boy: 1.08, en: 1.08, ceketR: [118, 58, 36], salvarR: [52, 46, 42], gomlekR: [182, 172, 150], kusakR: [140, 40, 30], kepR: [46, 36, 30],
  ten: '#c78a62', yelek: true, seed: 'sr4',
  bas: { r: 0.099, iris: '#3a2414', dudak: '#a0604e', allik: 0.3, cene: 0.27, kas: 0.03, sacRenk: '#1a120c' },
});
