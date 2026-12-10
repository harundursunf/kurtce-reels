// MakeHuman kişisini (GLB) canlandırma: eski Insan4 ile aynı arayüz → { kok, e: { bas, elSag, elSol }, poz(p), yuru(faz, guc), boyu }.
// Kemik dönüşleri kişinin kendi eksenlerinde verilir (x: sağ-sol ekseni, y: dikey, z: ileri); kişi döndürülse de doğru çalışır.
// poz(p): her çağrıda dinlenme duruşundan başlar. Açılar radyan.
//   sagIleri / solIleri: kolu öne kaldırır (0 = yanda sarkık, 1.6 ≈ yatay ileri) · sagYan / solYan: kolu yana açar
//   sagDirsek / solDirsek: ön kolu büker · basX (+ aşağı bakar) basY (+ kişinin soluna döner) basZ
//   govdeX: öne eğilme · agiz: 0–1 çene açıklığı · kirp: 0–1 göz kapağı · kas: 0–1 kaşları kaldırma (korku/şaşkınlık)
//   sagTut / solTut: 0–1 parmakları kapatır (meşale, fener tutma) · avuc(yan): avuç ortasının dünya konumu
import { THREE } from '../uc/temel.jsx';
import { kemikBul, mhHazirla } from './MiroKarsilastirma.jsx';

const Q = THREE.Quaternion, V3 = THREE.Vector3;
const X = new V3(1, 0, 0), Y = new V3(0, 1, 0), Z = new V3(0, 0, 1);

export const mhKisi = (gltf, giyim) => {
  const kok = mhHazirla(gltf, giyim);
  const k = (ad) => kemikBul(kok, ad);
  const KB = {
    bas: k('head'), boyun: k('neck02'), cene: k('jaw'), govde: k('spine02'), govde2: k('spine04'),
    ustKapak: [k('orbicularis03.L'), k('orbicularis03.R')], altKapak: [k('orbicularis04.L'), k('orbicularis04.R')],
    kasL: k('oculi01.L'), kasR: k('oculi01.R'),
    kol: { R: k('upperarm01.R'), L: k('upperarm01.L') }, dirsek: { R: k('lowerarm01.R'), L: k('lowerarm01.L') },
    el: { R: k('wrist.R'), L: k('wrist.L') }, orta: { R: k('finger3-1.R'), L: k('finger3-1.L') },
    parmak: Object.fromEntries(['R', 'L'].map((y) => [y, [2, 3, 4, 5].flatMap((n) => [1, 2, 3].map((j) => k(`finger${n}-${j}.${y}`))).filter(Boolean)])),
    basparmak: Object.fromEntries(['R', 'L'].map((y) => [y, [2, 3].map((j) => k(`finger1-${j}.${y}`)).filter(Boolean)])),
    uyluk: { R: k('upperleg01.R'), L: k('upperleg01.L') }, diz: { R: k('lowerleg01.R'), L: k('lowerleg01.L') },
  };
  const kemikler = []; kok.traverse((b) => { if (b.isBone) kemikler.push(b); });
  const dinlen = new Map(kemikler.map((b) => [b, b.quaternion.clone()]));
  const qk = new Q(), qw = new Q(), pw = new Q();
  // kemiği kişinin kendi ekseni etrafında döndür (dünya uzayında uygulanır)
  const dondur = (b, eksen, aci) => {
    if (!b || !aci) return;
    kok.getWorldQuaternion(qk);
    const ew = eksen.clone().applyQuaternion(qk);
    const q = new Q().setFromAxisAngle(ew, aci);
    b.getWorldQuaternion(qw); b.parent.getWorldQuaternion(pw);
    b.quaternion.copy(pw.invert().multiply(q.multiply(qw)));
    b.updateMatrixWorld(true);
  };
  // kişinin sağı -x (yüzü +z'ye bakarken): yan açma için işaret
  const isaret = { R: -1, L: 1 };
  const poz = (p = {}) => {
    kemikler.forEach((b) => b.quaternion.copy(dinlen.get(b)));
    kok.updateMatrixWorld(true);
    dondur(KB.govde2, X, p.govdeX ?? 0);
    for (const yan of ['R', 'L']) {
      const s = yan === 'R' ? 'sag' : 'sol';
      dondur(KB.kol[yan], Z, isaret[yan] * (p[`${s}Yan`] ?? 0));
      dondur(KB.kol[yan], X, -(p[`${s}Ileri`] ?? 0));
      dondur(KB.dirsek[yan], X, -(p[`${s}Dirsek`] ?? 0.12));
    }
    dondur(KB.boyun, Y, (p.basY ?? 0) * 0.4); dondur(KB.bas, Y, (p.basY ?? 0) * 0.6);
    dondur(KB.boyun, X, (p.basX ?? 0) * 0.4); dondur(KB.bas, X, (p.basX ?? 0) * 0.6);
    dondur(KB.bas, Z, p.basZ ?? 0);
    dondur(KB.cene, X, (p.agiz ?? 0) * 0.2);
    const kp = Math.min(1, Math.max(0, p.kirp === true ? 1 : p.kirp ?? 0));
    KB.ustKapak.forEach((b) => dondur(b, X, kp * 0.42));
    KB.altKapak.forEach((b) => dondur(b, X, -kp * 0.08));
    const ks = p.kas ?? 0; [KB.kasL, KB.kasR].forEach((b) => dondur(b, X, -ks * 0.12));
    // el kapama (tutma): parmak kemikleri kendi yerel x eksenlerinde bükülür
    for (const yan of ['R', 'L']) {
      const kp2 = p[yan === 'R' ? 'sagTut' : 'solTut'] ?? 0.15;
      KB.parmak[yan].forEach((b) => { b.quaternion.multiply(new Q().setFromAxisAngle(X, kp2 * 1.1)); });
      KB.basparmak[yan].forEach((b) => { b.quaternion.multiply(new Q().setFromAxisAngle(X, kp2 * 0.5)); });
    }
    kok.updateMatrixWorld(true);
  };
  // avucun ortası (bilek ile orta parmak kökünün arası), dünya uzayında
  const avuc = (yan = 'R') => KB.el[yan].getWorldPosition(new V3()).lerp(KB.orta[yan].getWorldPosition(new V3()), 0.6);
  // yürüme: poz'dan sonra çağrılır
  const yuru = (faz, guc = 1) => {
    const s = Math.sin(faz) * guc;
    dondur(KB.uyluk.L, X, -s * 0.42); dondur(KB.uyluk.R, X, s * 0.42);
    dondur(KB.diz.L, X, Math.max(0, s) * 0.5); dondur(KB.diz.R, X, Math.max(0, -s) * 0.5);
    dondur(KB.kol.L, X, s * 0.25); dondur(KB.kol.R, X, -s * 0.25);
    kok.position.y = Math.abs(Math.cos(faz)) * 0.02 * guc;
  };
  poz();
  const kt = new THREE.Box3().setFromObject(kok);
  return { kok, e: { bas: KB.bas, elSag: KB.el.R, elSol: KB.el.L }, poz, yuru, avuc, boyu: kt.max.y - kt.min.y };
};
