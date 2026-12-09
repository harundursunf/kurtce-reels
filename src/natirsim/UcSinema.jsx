import React, { useEffect, useRef, useState } from 'react';
// Sinema stili tuval (kullanıcı 1 · Sinema'yı seçti): her dünya { sahne, kamera, guncelle(t, sid), pozlama, odak } kendi EffectComposer'ıyla
// çizilir: RenderPass → ışık yayılması (yalnızca alev/lamba; eşik 0.97) → alan derinliği (d.odak verilince) → OutputPass (ACES, sRGB) →
// turkuaz-turuncu renk + gren + vinyet. DUNYA[sid] yoksa kare siyah. Dünyalar ilk gerektiğinde kurulur ve sekme boyunca saklanır.
import { continueRender, delayRender, useCurrentFrame } from 'remotion';
import { THREE, W, H } from '../uc/temel.jsx';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js';
import { renkPass } from '../stiller3/RenderStilleri.jsx';

const kompozitor = (r, d, gen = W, yuk = H) => {
  const c = new EffectComposer(r); c.setPixelRatio(1); c.setSize(gen, yuk);
  c.addPass(new RenderPass(d.sahne, d.kamera));
  c.addPass(new UnrealBloomPass(new THREE.Vector2(gen / 2, yuk / 2), 0.55, 0.45, 0.97));
  const bokeh = new BokehPass(d.sahne, d.kamera, { focus: 1, aperture: 0.012, maxblur: 0.012 }); bokeh.enabled = false; c.addPass(bokeh);
  c.addPass(new OutputPass());
  const renk = renkPass({ gren: 0.045, vin: 0.7, kon: 1.1, doy: 0.95, golge: '#1f6f7a', isik: '#ff9a40' }); c.addPass(renk);
  return { c, bokeh, renk };
};

// gen/yuk: yatay film için 1920×1080 (varsayılan dikey 1080×1920); kamera oranı her karede buna göre ayarlanır.
export const UcSinema = ({ t, sid, DUNYA, KUR, gen = W, yuk = H }) => {
  const ref = useRef(null);
  const ctx = useRef(null);
  const f = useCurrentFrame();
  const [hata, setHata] = useState(null);
  useEffect(() => {
    const h = delayRender(`sinema ${f}`);
    try {
      if (!ctx.current) {
        const r = new THREE.WebGLRenderer({ canvas: ref.current, antialias: true, preserveDrawingBuffer: true });
        r.setPixelRatio(1); r.setSize(gen, yuk, false);
        r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
        r.toneMapping = THREE.ACESFilmicToneMapping; r.outputColorSpace = THREE.SRGBColorSpace;
        ctx.current = { r, d: {}, k: {} };
      }
      const c = ctx.current, ad = DUNYA[sid];
      if (!ad) { c.r.setRenderTarget(null); c.r.setClearColor('#000000', 1); c.r.clear(); }
      else {
        if (!c.d[ad]) c.d[ad] = KUR[ad](c.r);
        const d = c.d[ad];
        d.guncelle(t, sid);
        if (Math.abs(d.kamera.aspect - gen / yuk) > 1e-6) { d.kamera.aspect = gen / yuk; d.kamera.updateProjectionMatrix(); }
        c.r.toneMappingExposure = d.pozlama ?? 1.1;
        if (!c.k[ad]) { c.k[ad] = kompozitor(c.r, d, gen, yuk); c.k[ad].c.render(); } // ilk çizim gölgelendiricileri derler
        const k = c.k[ad];
        k.bokeh.enabled = !!d.odak; if (d.odak) { k.bokeh.uniforms.focus.value = d.odak; k.bokeh.uniforms.maxblur.value = d.maxblur ?? 0.012; }
        k.renk.uniforms.uZ.value = t * 7.13;
        // geçmiş sahneler (3. bölüm): solgun, soğuk, hafif titrek ve grenli
        const u = k.renk.uniforms, g = !!d.gecmis;
        u.uDoy.value = g ? 0.32 : 0.95; u.uGren.value = g ? 0.075 : 0.045; u.uTitre.value = g ? 0.05 : 0; u.uGolge.value.set(g ? '#3a5a7a' : '#1f6f7a');
        k.c.render();
      }
    } catch (e) { setHata(String(e && e.stack ? e.stack : e)); }
    continueRender(h);
  }, [f]);
  return (
    <>
      <canvas ref={ref} width={gen} height={yuk} style={{ position: 'absolute', width: gen, height: yuk }} />
      {hata && <div style={{ position: 'absolute', top: 600, left: 20, right: 20, fontSize: 22, color: '#f66', whiteSpace: 'pre-wrap', background: '#000c' }}>{hata}</div>}
    </>
  );
};
