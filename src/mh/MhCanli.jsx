// MakeHuman Miro canlandırma denemesi (4 sn): meşaleyi kaldırır, göz kırpar, konuşur (çene), başını çevirir, kaşları kalkar.
// Aynı gece ışığı ve sinema görüntü işlemesi (UcSinema). Kompozisyon: MH-Canli.
import React, { useEffect, useMemo, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from 'remotion';
import { THREE } from '../uc/temel.jsx';
import { UcSinema } from '../natirsim/UcSinema.jsx';
import { kayaDokulari, toprakDokulari, kayaDuvar, std, Mesale } from '../stiller3/sahneAs.js';
import { glbYukle, MIRO_GIYIM } from './MiroKarsilastirma.jsx';
import { mhKisi } from './mhKisi.js';

const V3 = THREE.Vector3;
const yumusak = (a, b, t) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
const kirpma = (t, anlar) => anlar.reduce((m, a) => Math.max(m, 1 - Math.abs(t - a) / 0.09), 0);

const dunyaKur = (gltf, genis) => () => {
  const sahne = new THREE.Scene();
  sahne.background = new THREE.Color('#04060c'); sahne.fog = new THREE.FogExp2('#0a1020', 0.06);
  const tD = toprakDokulari([5, 5]);
  const zemin = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), std({ map: tD.renk, bumpMap: tD.kabartma, bumpScale: 2, roughness: 0.95 }));
  zemin.rotation.x = -Math.PI / 2; zemin.receiveShadow = true; sahne.add(zemin);
  const kD = kayaDokulari([6, 3]);
  const duvar = kayaDuvar(30, 12, 1.7, std({ map: kD.renk, bumpMap: kD.kabartma, bumpScale: 3, roughness: 0.92 }));
  duvar.position.set(0, 6, -2.6); sahne.add(duvar);
  const ay = new THREE.DirectionalLight('#8ea6ff', 1.3); ay.position.set(-3, 6, -4); ay.castShadow = true;
  ay.shadow.mapSize.set(2048, 2048); Object.assign(ay.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 20 }); ay.shadow.bias = -0.0004;
  sahne.add(ay, ay.target, new THREE.HemisphereLight('#3a4a78', '#0b0907', 0.4));

  const miro = mhKisi(gltf, MIRO_GIYIM); sahne.add(miro.kok);
  const mesale = Mesale(); mesale.isik.intensity = 5; sahne.add(mesale.kok);
  const kamera = new THREE.PerspectiveCamera(32, 1080 / 1920, 0.05, 200);
  const d = { sahne, kamera, pozlama: 1.15 };
  d.guncelle = (t) => {
    const kalk = yumusak(0.2, 1.0, t);
    const konus = t > 1.7 && t < 3.3 ? Math.max(0, 0.5 * (1 + Math.sin(t * 17)) * (0.55 + 0.45 * Math.sin(t * 5.3))) : 0;
    const don = yumusak(2.2, 3.2, t);
    miro.poz({
      sagIleri: kalk * 0.75, sagYan: kalk * 0.5, sagDirsek: 0.12 + kalk * 1.05, sagTut: 0.2 + kalk * 0.8,
      basY: don * 0.35, basX: -0.04 - don * 0.06, kas: yumusak(2.4, 2.9, t),
      agiz: konus * 0.8, kirp: kirpma(t, [1.4, 3.05]),
    });
    // meşale sağ elde, sap dik
    const av = miro.avuc('R');
    mesale.kok.position.set(av.x, av.y - 0.12, av.z); mesale.titre(t); mesale.isik.intensity *= 0.2; // titre 30 cd'ye çeker: yakın çekimde ×0,2
    const it = yumusak(0, 4, t);
    if (genis) { kamera.position.set(2.2, 1.3, 3.2); kamera.lookAt(0, 1.0, 0); }
    else { kamera.position.set(0.12 - it * 0.06, 1.5, 1.6 - it * 0.25); kamera.lookAt(-0.14, 1.47, 0); }
    kamera.updateProjectionMatrix();
  };
  return d;
};

export const MhCanli = ({ genis = false }) => {
  const f = useCurrentFrame();
  const [g, setG] = useState(null);
  const [h] = useState(() => delayRender('miro.glb'));
  useEffect(() => { glbYukle('model/miro.glb').then((x) => { setG(x); continueRender(h); }); }, []);
  const KUR = useMemo(() => (g ? { canli: dunyaKur(g, genis) } : null), [g]);
  return <AbsoluteFill style={{ background: '#000' }}>{KUR && <UcSinema t={f / 30} sid="canli" DUNYA={{ canli: 'canli' }} KUR={KUR} />}</AbsoluteFill>;
};
