# Tel tel saç: Blender saç eğrileri (Curves) + Cycles Principled Hair BSDF. Kılavuz yollardan (tutam, bukle, bıyık) çocuk teller
# üretilir (kılavuz çevresine dağılır, uca doğru toplanır); sakal ve kaş kısa tellerle yüzeyden çıkar. Teller bir kemiğe bağlanır
# (kafa, çene, kaş kemiği) ki baş dönünce, çene açılınca, kaş kalkınca birlikte gitsin. Kullanan: mh.py (sac_kur), heykel.py, ev.py.
import bpy, math, random
import numpy as np
from mathutils import Vector, Matrix
import mh
from mh import yaz, guncelle

def malzeme(ad, melanin=0.85, kizillik=0.4, puruz=0.42, renk=None):
    """Principled Hair (melanin): koyu kahve/siyah mat-yumuşak parlaklık (cila yok)."""
    m = bpy.data.materials.new(ad)
    try: m.use_nodes = True
    except Exception: pass
    nt = m.node_tree
    for n in list(nt.nodes):
        if n.type == 'BSDF_PRINCIPLED': nt.nodes.remove(n)
    out = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL')
    h = nt.nodes.new('ShaderNodeBsdfHairPrincipled')
    try: h.model = 'CHIANG'
    except Exception: pass
    try: h.parametrization = 'MELANIN'
    except Exception: pass
    for k, v in (('Melanin', melanin), ('Melanin Redness', kizillik), ('Roughness', puruz), ('Radial Roughness', 0.65),
                 ('Coat', 0.0), ('IOR', 1.55), ('Random Color', 0.12), ('Random Roughness', 0.2)):
        if k in h.inputs: h.inputs[k].default_value = v
    nt.links.new(h.outputs[0], out.inputs['Surface'])
    return m

def nesne(ad, teller, kok_r, uc_r, malz, rig, kemik='head'):
    """teller: [N_i×3 dizi] (iskelet uzayında, dinlenme duruşu). Saç eğrisi nesnesi kurar, kemiğe bağlar."""
    teller = [t for t in teller if len(t) >= 2]
    cv = bpy.data.hair_curves.new(ad)
    boy = [len(t) for t in teller]
    cv.add_curves(boy)
    P = np.concatenate(teller).astype(np.float32)
    cv.position_data.foreach_set('vector', P.ravel())
    r = np.concatenate([np.linspace(kok_r, uc_r, n) for n in boy]).astype(np.float32)
    at = cv.attributes.get('radius') or cv.attributes.new('radius', 'FLOAT', 'POINT')
    at.data.foreach_set('value', r)
    cv.materials.append(malz)
    o = bpy.data.objects.new(ad, cv); bpy.context.scene.collection.objects.link(o)
    guncelle()
    pb = rig.pose.bones[kemik]
    o.parent = rig; o.parent_type = 'BONE'; o.parent_bone = kemik
    guncelle()
    o.matrix_world = rig.matrix_world.copy()   # teller iskelet uzayında: dünya = iskelet dönüşümü (kemiğe bağlı, dinlenmede)
    yaz('tel', ad, len(teller), 'tel', int(P.shape[0]), 'nokta', 'kemik', kemik)
    return o

def _cerceve(P, N):
    T = np.gradient(P, axis=0); T /= np.maximum(np.linalg.norm(T, axis=1, keepdims=True), 1e-9)
    B = np.cross(T, N); B /= np.maximum(np.linalg.norm(B, axis=1, keepdims=True), 1e-9)
    N2 = np.cross(B, T)
    return T, B, N2

def cocuklar(kilavuz, adet, yayilma, toplama=0.5, kabarma=0.5, kisalma=0.15, tohum=1, dalga=0.0):
    """kilavuz: [(noktalar M×3, normaller M×3)]. Her kılavuzun çevresine `adet` tel: kökte `yayilma` yarıçaplı diske dağılır,
    uca doğru `toplama` oranında kılavuza yaklaşır; normal yönünde yalnız dışa (deriye girmez)."""
    rng = np.random.default_rng(tohum); out = []
    for P, N in kilavuz:
        P = np.asarray(P, float); N = np.asarray(N, float)
        if len(P) < 2: continue
        T, B, N2 = _cerceve(P, N)
        M = len(P); t = np.linspace(0, 1, M)[:, None]
        for _ in range(adet):
            a, b = rng.normal(0, yayilma * 0.55), abs(rng.normal(0, yayilma * 0.55)) * kabarma
            k = 1 - toplama * t ** 1.3
            faz = rng.uniform(0, 6.28)
            yol = P + B * (a * k) + N2 * (b * k + dalga * np.sin(faz + t * 9) * t)
            son = max(2, int(round(M * (1 - kisalma * rng.random()))))
            out.append(yol[:son])
    return out
