# Kuaför gibi tarama: kafa derisinden çıkan kılavuz tutamlar tarama yönünde uzar, kafadan kabarır (hacim), dalgalanır;
# her tutamın çevresine yüzlerce ince tel. Teller kafaya/kulağa/boyuna girmez (her nokta en yakın yüzeyden ölçülür).
# Biçimler: 'geri_dalgali' (erkek: geriye taranmış, kabarık, dalgalı-kıvırcık, favori ve ense dolu) ·
#           'kut_dalgali' (kadın: yandan ayrılmış, çene hizasında hacimli dalgalı küt saç, uçları hafif içe).
# Kullanan: blender/ev.py. Bütün hesap iskelet uzayında, dinlenme duruşunda (poz vermeden önce).
import bpy, math, random
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import mh, tel, heykel
from mh import yaz, guncelle

def _yum(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)

def kafa_bvh(govde, rig, c):
    """Kafa + boyun + kulak yüzeyi (dinlenme), dışa bakan normallerle; teller buna girmez."""
    co = heykel.dinlenme_co(govde)
    adlar = {g.index: g.name for g in govde.vertex_groups}
    kafa = np.zeros(len(co), bool)
    for v in govde.data.vertices:
        for g in v.groups:
            if g.weight > 0.25 and adlar.get(g.group, '').startswith(('head', 'neck', 'jaw', 'special', 'temporalis', 'oris', 'levator',
                                                                         'orbicularis', 'oculi', 'risorius', 'tongue', 'eye')):
                kafa[v.index] = True; break
    me = govde.data; me.calc_loop_triangles()
    tri = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('vertices', tri); tri = tri.reshape(-1, 3)
    tri = tri[kafa[tri].all(1)]
    bvh = BVHTree.FromPolygons([Vector(p) for p in co], [tuple(t) for t in tri])
    yaz('kafa yüzeyi', govde.name, len(tri), 'üçgen')
    return bvh

def _dis_normal(loc, nn, c):
    return nn if (loc - c).dot(nn) >= 0 else -nn

def tara(govde, rig, bicim, renk_melanin=(0.9, 0.3), kilavuz=380, cocuk=110, tohum=4):
    rnd = random.Random(tohum); rng = np.random.default_rng(tohum)
    hb = rig.data.bones['head']; c = (hb.head_local + hb.tail_local) / 2
    goz = rig.data.bones['eye.L'].head_local.z
    kn = heykel.noktalar(govde, rig)
    kulaklar = [Vector(k['merkez'].tolist()) for k in kn['kulak'].values()]
    def kulak_cikar(me_, pay=0.034):
        import bmesh
        bm = bmesh.new(); bm.from_mesh(me_)
        sil = [f for f in bm.faces if any((f.calc_center_median() - k).length < pay for k in kulaklar)]
        bmesh.ops.delete(bm, geom=sil, context='FACES'); bm.to_mesh(me_); bm.free()
    cizgiler = {'geri_dalgali': (0.052, 0.0, -0.1), 'kut_dalgali': (0.058, 0.0, -0.08)}[bicim]
    me, c_, goz_, cizgi = mh._deri_kes(govde, rig, *cizgiler, 0.0015); kulak_cikar(me)
    bvh = kafa_bvh(govde, rig, c)
    # koyu kafa derisi (teller arasından deri görünmesin): saç çizgisinden 1,5 cm içeride biter, tellerin önünden taşmaz
    me_t, _, _, _ = mh._deri_kes(govde, rig, cizgiler[0] + 0.016, cizgiler[1] + 0.02, cizgiler[2] + 0.018, 0.0012); kulak_cikar(me_t, 0.045)
    kok_malz = mh._sac_malz(f'sacKok_{govde.name}', (0.025, 0.017, 0.012), 0.8, 0.0)
    taban = bpy.data.objects.new(f'sacTaban_{govde.name}', me_t); me_t.materials.append(kok_malz); mh._bagla(taban, rig)
    yuz = [(p.area, p) for p in me.polygons]; toplam = sum(a for a, _ in yuz)
    def kok_sec():
        x = rnd.random() * toplam
        for a, p in yuz:
            x -= a
            if x <= 0: break
        vs = [me.vertices[i].co for i in p.vertices]; w = [rnd.random() for _ in vs]; s_ = sum(w)
        return sum((v * (wi / s_) for v, wi in zip(vs, w)), Vector())
    ayrim = c.x + 0.028                                       # kadın: saç ayrımı kişinin solunda
    z_son = goz - 0.085                                       # kadın: saç uçları çene hizası
    kilavuzlar = []
    for gi in range(kilavuz):
        p = kok_sec()
        loc, nn, _, _ = bvh.find_nearest(p); nn = _dis_normal(loc, nn, c) if loc is not None else (p - c).normalized()
        r = p - c; ust = _yum((p.z - (goz + 0.05)) / 0.07); on = _yum((c.y - p.y) / 0.08); arka = _yum((p.y - c.y) / 0.06)
        yan_isareti = 1.0 if r.x >= 0 else -1.0
        faz = rnd.uniform(0, 6.28); faz2 = rnd.uniform(0, 6.28)
        if bicim == 'geri_dalgali':
            ense = _yum((goz + 0.02 - p.z) / 0.04)                                                     # kulak hizasının altı: ense
            akis = Vector((r.x * 0.35, 1.0, 0.25 * on - 0.25 * (1 - ust) - 0.35 * arka)).normalized()  # geriye; yanlar kulak üstünden geriye
            uzun = (0.05 + 0.06 * ust) * (1 - 0.45 * ense) * rnd.uniform(0.85, 1.15)                   # ensede kısa
            hacim = lambda s, u=ust: 0.004 + (0.007 + 0.024 * u) * _yum(s / 0.05)
            dalga, dalga_boy, yercekimi = 0.0055, rnd.uniform(0.05, 0.07), 0.12 + 0.2 * arka
        else:
            sol = r.x > ayrim - c.x                                                            # ayrımın solu sola, sağı sağa taranır
            akis = Vector((0.9 if sol else -0.9, 0.25 * arka - 0.1 + 0.45 * on, -0.6 + 0.3 * on)).normalized()   # öndekiler gözden uzağa, yana
            uzun = max(0.05, (p.z - z_son) * 1.25 + 0.03) * rnd.uniform(0.92, 1.08)
            hacim = lambda s, u=ust: 0.003 + (0.008 + 0.014 * u) * _yum(s / 0.04)
            dalga, dalga_boy, yercekimi = 0.005, rnd.uniform(0.055, 0.075), 1.0
        adim = 18; ds = uzun / adim
        P = [p.copy()]; NR = [nn.copy()]
        d = (nn * 0.5 + akis).normalized(); s = 0.0
        for k in range(1, adim + 1):
            s += ds
            loc, n1, _, _ = bvh.find_nearest(P[-1], 0.2)
            n1 = _dis_normal(loc, n1, c) if loc is not None else nn
            yuzeyde = (akis - n1 * akis.dot(n1)); yuzeyde = yuzeyde.normalized() if yuzeyde.length > 1e-6 else akis
            hedef = (yuzeyde + Vector((0, 0, -1)) * (yercekimi * min(1.0, s / 0.05))).normalized()
            if bicim == 'geri_dalgali' and k > adim - 5 and arka > 0.3:   # arkada uçlar yukarı-dışa kıvrılır
                hedef = (hedef + Vector((0, 0.4, 0.9)) * arka).normalized()
            if bicim == 'kut_dalgali' and k > adim - 4:          # küt uçlar hafif içe kıvrılır
                hedef = (hedef - (P[-1] - Vector((c.x, c.y, P[-1].z))).normalized() * 0.5).normalized()
            d = (d * 0.65 + hedef * 0.35).normalized()
            q = P[-1] + d * ds
            yan = d.cross(n1).normalized()
            q += yan * dalga * (math.sin(6.283 * s / dalga_boy + faz) - math.sin(6.283 * (s - ds) / dalga_boy + faz))
            q += n1 * dalga * 0.3 * (math.cos(6.283 * s / dalga_boy + faz2) - math.cos(6.283 * (s - ds) / dalga_boy + faz2))
            loc, n2, _, _ = bvh.find_nearest(q, 0.3)
            if loc is not None:
                n2 = _dis_normal(loc, n2, c); ger = hacim(s)
                if (q - loc).dot(n2) < ger: q = loc + n2 * ger
                n1 = n2
            if bicim == 'kut_dalgali' and q.z < z_son - 0.01: break
            P.append(q); NR.append(n1.copy())
        kilavuzlar.append((np.array([list(v) for v in P]), np.array([list(v) for v in NR])))
    teller = tel.cocuklar(kilavuzlar, cocuk, 0.0085, toplama=0.55, kabarma=0.8, kisalma=0.12, tohum=tohum, dalga=0.00025)
    # çocuk teller de kafaya girmesin (en az 1,5 mm dışarıda)
    duz = 0
    for t in teller:
        for i in range(len(t)):
            q = Vector(t[i]); loc, n2, _, _ = bvh.find_nearest(q, 0.02)
            if loc is None: continue
            n2 = _dis_normal(loc, n2, c)
            if (q - loc).dot(n2) < 0.0015: t[i] = list(loc + n2 * 0.0015); duz += 1
    m = tel.malzeme(f'sac2_{govde.name}', renk_melanin[0], renk_melanin[1], 0.42)
    o = tel.nesne(f'sac2_{govde.name}', teller, 0.0003, 0.00009, m, rig, 'head')
    yaz('tarama', govde.name, bicim, len(kilavuzlar), 'kılavuz', len(teller), 'tel', 'kafadan çıkarılan nokta', duz)
    return taban, o
