# Kodla heykel: MakeHuman yüzünü kaydırıcı sınırının ötesinde, heykeltıraş gibi yumuşak geçişli biçimlendirir (karikatür burun,
# kulak, kaş çıkıntısı), bıyık ve sakal gölgesi ekler, kıvırcık mat saç kurar. Kullanan: blender/ev.py.
# Bütün hesaplar iskelet uzayında (x kişinin solu, -y ön, z yukarı), dinlenme duruşunda, abartıdan sonra yapılır.
import bpy, math, random
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import mh, tel
from mh import yaz, guncelle

def dinlenme_co(govde):
    """Gövdenin şekil anahtarları uygulanmış dinlenme köşeleri (dizinler taban ağla aynı: inceltme ve maske kapalı)."""
    kapat = [m for m in govde.modifiers if m.type in ('SUBSURF', 'MASK') and m.show_viewport]
    for m in kapat: m.show_viewport = False
    guncelle(); dg = bpy.context.evaluated_depsgraph_get(); ev = govde.evaluated_get(dg); me = ev.to_mesh()
    n = len(me.vertices); co = np.empty(n * 3, np.float32); me.vertices.foreach_get('co', co)
    ev.to_mesh_clear()
    for m in kapat: m.show_viewport = True
    guncelle()
    if n != len(govde.data.vertices): raise RuntimeError(f'dinlenme köşe sayısı tutmadı {n} {len(govde.data.vertices)}')
    return co.reshape(-1, 3).astype(np.float64)

def noktalar(govde, rig):
    """Yüz işaretleri: göz, burun kökü, burun ucu, burun altı, ağız, kulaklar (ağın kendisinden)."""
    co = dinlenme_co(govde)
    eL = np.array(rig.data.bones['eye.L'].head_local); eR = np.array(rig.data.bones['eye.R'].head_local)
    goz = (eL + eR) / 2; gz = goz[2]
    hb = rig.data.bones['head']; c = np.array((hb.head_local + hb.tail_local) / 2)
    orta = np.abs(co[:, 0] - goz[0]) < 0.012
    on = co[:, 1] < goz[1]
    m = orta & on & (co[:, 2] < gz - 0.012) & (co[:, 2] > gz - 0.065)
    uc = co[m][co[m][:, 1].argmin()]                       # burun ucu: yüz ortasında en öndeki nokta
    m2 = orta & on & (np.abs(co[:, 2] - (gz + 0.002)) < 0.008)
    kok = co[m2][co[m2][:, 1].argmin()]                    # burun kökü (iki göz arası)
    # burun altı: uçtan aşağı inerken yüzün en geride kaldığı yer
    m3 = (np.abs(co[:, 0] - goz[0]) < 0.004) & on & (co[:, 2] < uc[2] - 0.006) & (co[:, 2] > uc[2] - 0.03)
    alt = co[m3][co[m3][:, 1].argmax()] if m3.any() else uc + np.array([0, 0.02, -0.018])
    # ağız: burun altından aşağı ilk öne çıkan (üst dudak) bölgesi
    m4 = (np.abs(co[:, 0] - goz[0]) < 0.004) & on & (co[:, 2] < alt[2] - 0.004) & (co[:, 2] > alt[2] - 0.03)
    dudak = co[m4][co[m4][:, 1].argmin()] if m4.any() else alt + np.array([0, -0.008, -0.012])
    kulak = {}
    bant = (co[:, 2] > gz - 0.045) & (co[:, 2] < gz + 0.02) & (co[:, 1] > goz[1] + 0.015) & (co[:, 1] < c[1] + 0.06)
    for yan, s in (('L', 1), ('R', -1)):
        b = bant & ((co[:, 0] - c[0]) * s > 0.04)
        if not b.any(): continue
        dx = np.abs(co[b][:, 0] - c[0]); esik = np.percentile(dx, 93)
        dis = co[b][dx >= esik]
        kulak[yan] = dict(merkez=dis.mean(0), kok=dis.mean(0) - np.array([s * 0.014, 0, 0]))
    n = dict(co=co, goz=goz, eL=eL, eR=eR, c=c, uc=uc, kok=kok, alt=alt, dudak=dudak, kulak=kulak)
    yaz('yüz noktaları', govde.name, {k: [round(float(x), 3) for x in v] for k, v in n.items() if isinstance(v, np.ndarray) and v.shape == (3,)})
    return n

def _yumusak(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)

def heykel(govde, rig, burun=(1.0, 1.0, 1.0, 0.0), burun_ucu=0.0, kulak=1.0, kas_cikinti=0.0, yuz_uzun=1.0, dudak=0.0, yumru=0.0):
    """Yüzü yontar (yeni şekil anahtarı 'heykel', sonra kıyafet/kaş/kirpik yeniden oturtulur).
    burun = (ileri, en, boy, sarkma derecesi) ölçekleri burun kökü çevresinde; burun_ucu: uçta yuvarlak şişkinlik (m);
    kulak: kulak ölçeği; kas_cikinti: kaş kemerini öne-aşağı (m); yuz_uzun: burun altından çeneye dikey ölçek; dudak: dudak dolgunluğu (m)."""
    n = noktalar(govde, rig); co = n['co']; yeni = co.copy()
    # burun: kökten uca uzanan elipsoid etki alanı, kök çevresinde ölçek + aşağı sarkma
    kok = n['kok'] + np.array([0, 0.008, 0]); uc = n['uc']
    orta = (kok + uc) / 2 + np.array([0, 0, -0.004])
    yar = np.array([0.021, max(0.02, abs(uc[1] - kok[1]) * 0.75), max(0.026, abs(uc[2] - kok[2]) * 0.8)])
    q = np.sqrt((((co - orta) / yar) ** 2).sum(1))
    w = _yumusak((1.25 - q) / 0.6)
    w *= _yumusak((co[:, 2] - (n['alt'][2] - 0.003)) / 0.007)     # burun altından aşağısı (üst dudak, bıyık yeri) kıpırdamaz
    sy, sx, sz, sark = burun
    d = co - kok
    eks = uc - kok; t_ = np.clip((d @ eks) / max(eks @ eks, 1e-9), 0, 1.3)   # kökten uca konum
    eksen = t_[:, None] * eks; dik = d - eksen                                # burun ekseni üstündeki nokta + eksene dik uzaklık
    kesit = sx * (1 + yumru * t_ ** 2)                                        # kesit uca doğru büyür: armut gibi, ucu iri yuvarlak
    olc = eksen * np.array([1.0, sy, sz]) + dik * kesit[:, None]             # eksen öne uzar, kesit büyür
    a = math.radians(sark); ca, sa = math.cos(a), math.sin(a)
    # x ekseni çevresinde döndürme: öne (-y) bakan uç aşağı (-z) iner
    oy = olc[:, 1] * ca - olc[:, 2] * sa; oz = olc[:, 1] * sa + olc[:, 2] * ca
    olc = np.stack([olc[:, 0], oy, oz], 1)
    yeni += w[:, None] * (olc - d)
    if burun_ucu:   # burun_ucu = uç topunun yarıçapı (m): uçtaki noktalar içerideki bir kürenin yüzeyine çekilir, sivri uç yuvarlanır
        sec = w > 0.3
        uc2 = yeni[sec][yeni[sec][:, 1].argmin()]                          # yeni burnun en öndeki noktası
        merkez = uc2 + np.array([0, burun_ucu * 1.05, -burun_ucu * 0.25])
        r = np.linalg.norm(yeni - merkez, axis=1)
        etki = _yumusak((burun_ucu * 2.3 - r) / (burun_ucu * 1.3)) * w * (yeni[:, 2] > n['alt'][2] - 0.002)
        hedef = merkez + (yeni - merkez) / np.maximum(r[:, None], 1e-6) * burun_ucu
        disari = (r < burun_ucu) | (yeni[:, 1] < merkez[1])                 # topun içi dışa, öndeki sivrilik içe
        oteleme = (hedef - yeni) * (etki * disari)[:, None]
        yaz('burun ucu', govde.name, 'uç', [round(float(x), 3) for x in uc2], 'merkez', [round(float(x), 3) for x in merkez],
            'etkilenen', int((etki * disari > 0.3).sum()), 'en çok', f'{float(np.linalg.norm(oteleme, axis=1).max()) * 1000:.1f} mm',
            'z eşiği', round(float(n['alt'][2] - 0.002), 3), 'w>0.3', int(sec.sum()))
        yeni += oteleme
    # kulaklar: kök çevresinde büyüt, biraz dışa aç
    for yan, k in n['kulak'].items():
        s = 1 if yan == 'L' else -1
        r = np.linalg.norm(co - k['merkez'], axis=1)
        w3 = _yumusak((0.034 - r) / 0.014) * ((co[:, 0] - n['c'][0]) * s > 0.045)
        yeni += w3[:, None] * ((co - k['kok']) * (kulak - 1) + np.array([s * 0.004 * (kulak - 1), 0, 0]))
    # kaş kemeri: göz üstünde öne ve aşağı (ağır, gölgeli bakış)
    if kas_cikinti:
        for e in (n['eL'], n['eR']):
            m = e + np.array([0, -0.014, 0.02])
            q = np.sqrt((((co - m) / np.array([0.03, 0.02, 0.013])) ** 2).sum(1))
            w4 = _yumusak((1.2 - q) / 0.6) * (co[:, 1] < e[1])
            yeni += w4[:, None] * np.array([0, -kas_cikinti, -kas_cikinti * 0.6])
    # yüzün alt yarısı uzar (burun altından çeneye), boyun etkilenmez
    if yuz_uzun != 1.0:
        z0 = n['alt'][2]; alt_s = z0 - 0.09
        m = (co[:, 2] < z0) & (co[:, 1] < n['c'][1] + 0.04) & (np.abs(co[:, 0] - n['c'][0]) < 0.09)
        w5 = _yumusak((co[:, 2] - alt_s) / 0.03) * m
        yeni[:, 2] += w5 * (co[:, 2] - z0) * (yuz_uzun - 1)
    if dudak:
        mrk = n['dudak'] + np.array([0, 0.002, -0.006])
        q = np.sqrt((((co - mrk) / np.array([0.03, 0.012, 0.014])) ** 2).sum(1))
        w6 = _yumusak((1.1 - q) / 0.5)
        yeni[:, 1] -= w6 * dudak
    kb = govde.shape_key_add(name='heykel', from_mix=False)
    temel = np.empty(len(co) * 3, np.float32); govde.data.shape_keys.reference_key.data.foreach_get('co', temel)
    temel = temel.reshape(-1, 3)
    kb.data.foreach_set('co', (temel + (yeni - co)).astype(np.float32).ravel())
    kb.value = 1.0
    guncelle(); mh.HS.refit(govde); guncelle()
    yaz('heykel', govde.name, f'burun {burun} kulak {kulak} en çok kayma {float(np.linalg.norm(yeni - co, axis=1).max()) * 1000:.0f} mm')
    return noktalar(govde, rig)

def sakal_isaretle(govde, rig, n):
    """'sakal' köşe niteliği: burun altı, çene, yanak altı (dudaklar hariç). Tende sakal gölgesi için."""
    co = dinlenme_co(govde); c, goz = n['c'], n['goz']
    on = co[:, 1] < c[1] + 0.035
    ust = _yumusak((n['alt'][2] + 0.004 - co[:, 2]) / 0.012)                     # burun altından aşağısı
    yanak = _yumusak((goz[2] - 0.045 - co[:, 2]) / 0.02)                        # yanakta elmacık altı
    xm = np.abs(co[:, 0] - c[0])
    alan = np.where(xm < 0.03, ust, np.minimum(ust, yanak)) * on
    alan *= _yumusak((co[:, 2] - (n['dudak'][2] - 0.085)) / 0.02)              # çene altında biter
    alan *= _yumusak((0.072 - xm) / 0.012)                                      # kulağa varmadan
    dud = np.sqrt((((co - (n['dudak'] + np.array([0, 0.004, -0.008]))) / np.array([0.027, 0.02, 0.011])) ** 2).sum(1))
    alan *= _yumusak((dud - 0.8) / 0.3)                                         # dudaklar temiz
    alan *= _yumusak((co[:, 1] - (n['dudak'][1] - 0.012)) / 0.006)              # burun (dudaktan önde) temiz
    at = govde.data.attributes.get('sakal') or govde.data.attributes.new('sakal', 'FLOAT', 'POINT')
    at.data.foreach_set('value', alan.astype(np.float32))
    yaz('sakal alanı', govde.name, int((alan > 0.1).sum()), 'köşe')

def sakal_golgesi(govde, guc=0.55, renk=(0.32, 0.27, 0.27)):
    """Ten grubunda temel rengi 'sakal' alanında ince noktalı koyu gölgeyle karartır (traş olmuş sakal)."""
    for s in govde.material_slots:
        m = s.material
        if not m or not m.node_tree: continue
        g = next((x for x in m.node_tree.nodes if x.type == 'GROUP' and x.node_tree and 'colorMixIn' in x.inputs), None)
        if not g: continue
        gt = g.node_tree; p = next(x for x in gt.nodes if x.type == 'BSDF_PRINCIPLED')
        kaynak = p.inputs['Base Color'].links[0].from_socket
        at = gt.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'sakal'
        tc = gt.nodes.new('ShaderNodeTexCoord'); nz = gt.nodes.new('ShaderNodeTexNoise')
        nz.inputs['Scale'].default_value = 1400; nz.inputs['Detail'].default_value = 2
        gt.links.new(tc.outputs['UV'], nz.inputs['Vector'])
        mr = gt.nodes.new('ShaderNodeMapRange'); gt.links.new(nz.outputs['Fac'], mr.inputs['Value'])
        mr.inputs['From Min'].default_value, mr.inputs['From Max'].default_value = 0.35, 0.65
        mr.inputs['To Min'].default_value, mr.inputs['To Max'].default_value = 0.55, 1.0
        c1 = gt.nodes.new('ShaderNodeMath'); c1.operation = 'MULTIPLY'; gt.links.new(at.outputs['Fac'], c1.inputs[0]); gt.links.new(mr.outputs[0], c1.inputs[1])
        c2 = gt.nodes.new('ShaderNodeMath'); c2.operation = 'MULTIPLY'; gt.links.new(c1.outputs[0], c2.inputs[0]); c2.inputs[1].default_value = guc
        mx = gt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'
        gt.links.new(c2.outputs[0], mx.inputs['Factor'])
        gt.links.new(kaynak, [x for x in mx.inputs if x.name == 'A' and x.type == 'RGBA'][0])
        [x for x in mx.inputs if x.name == 'B' and x.type == 'RGBA'][0].default_value = (*renk, 1)
        gt.links.new([x for x in mx.outputs if x.name == 'Result' and x.type == 'RGBA'][0], p.inputs['Base Color'])
        yaz('sakal gölgesi', govde.name)

def _yuz_bvh(govde):
    dg = bpy.context.evaluated_depsgraph_get(); ev = govde.evaluated_get(dg); me = ev.to_mesh()
    vs = [v.co.copy() for v in me.vertices]; ps = [tuple(p.vertices) for p in me.polygons]; ev.to_mesh_clear()
    return BVHTree.FromPolygons(vs, ps)

def biyik_kur(govde, rig, n, renk, gur=1.0, tohum=5):
    """Üst dudakta gür bıyık: burun altıyla dudak arasında, köşelere doğru sarkan kalın tutamlar (ağırlıklar gövdeden)."""
    guncelle(); bvh = _yuz_bvh(govde); rnd = random.Random(tohum)
    zm = (n['alt'][2] + n['dudak'][2]) / 2 + 0.003; x0 = n['goz'][0]
    kokler = []
    for i in range(17):
        u = -1 + 2 * i / 16; x = x0 + u * 0.033; z = zm - 0.013 * u * u
        bas = Vector((x, n['uc'][1] - 0.3, z)); hit = None
        for _ in range(4):
            hit, nor, _, _ = bvh.ray_cast(bas, Vector((0, 1, 0)), 0.6)
            if hit is None or hit.y > n['dudak'][1] - 0.012: break
            bas = hit + Vector((0, 0.002, 0))                              # burna çarptı: arkasından devam
        if hit is not None: kokler.append((u, hit, nor if nor.y < 0 else -nor))
    seritler = []
    for u, p, nr in kokler:
        for j in range(int(7 * gur)):
            yan = 1 if u >= 0 else -1
            d = Vector((yan * (0.25 + 0.6 * abs(u)) + rnd.uniform(-0.15, 0.15), -0.25, -1.0)).normalized()
            d = (d - nr * d.dot(nr)).normalized()
            bas = p + nr * 0.0015 + Vector((0, 0, rnd.uniform(-0.002, 0.006)))
            uz = (0.017 + 0.012 * abs(u)) * rnd.uniform(0.85, 1.2)   # gür, aşağı sarkan bıyık
            nok, nor = [], []
            for k in range(7):
                t = k / 6
                q = bas + d * (uz * t) + nr * (0.004 * math.sin(math.pi * t) + 0.0015)
                hit, nn, _, dist = bvh.find_nearest(q)
                if hit is not None and (q - hit).dot(nr) < 0.0015: q = hit + nr * 0.0015
                nok.append(q); nor.append(nr.copy())
            gen = [0.0032 * (1 - 0.75 * (k / 6) ** 1.4) + 0.0006 for k in range(7)]
            seritler.append((nok, nor, gen, [0.0022] * 7))
    kil = [(np.array([list(v) for v in nok]), np.array([list(v) for v in nor])) for nok, nor, gen, kal in seritler]
    teller = tel.cocuklar(kil, 34, 0.003, toplama=0.4, kabarma=0.8, tohum=tohum)
    o = tel.nesne(f'biyikTel_{govde.name}', teller, 0.00022, 0.00006, tel.malzeme(f'biyik_{govde.name}', 0.9, 0.35, 0.45), rig, 'head')
    yaz('bıyık', govde.name, len(seritler), 'kılavuz', len(teller), 'tel')
    return o

def kivircik_kur(govde, rig, renk, adet=420, tohum=7):
    """Kıvırcık mat saç: kafa derisinden kalın kütle + üstünde yuvarlanan sarmal bukleler (yüzeye yatık, iç içe)."""
    rnd = random.Random(tohum)
    me, c, goz, cizgi = mh._deri_kes(govde, rig, 0.05, 0.004, -0.055, 0.002)   # alçak saç çizgisi, şakaklar kapalı
    def sinirla(x): return max(0.0, min(1.0, x))
    def kalinlik(q):
        kenar = 0.35 + 0.65 * sinirla((q.z - cizgi(q)) / 0.025)
        ust = sinirla((q.z - (goz + 0.04)) / 0.08)
        return kenar * (0.005 + 0.011 * ust)
    malz = mh._sac_malz(f'sac_{govde.name}', renk, 0.78, 0.0)
    bvh = BVHTree.FromPolygons([v.co.copy() for v in me.vertices], [list(p.vertices) for p in me.polygons])
    taban = bpy.data.objects.new(f'sacKutle_{govde.name}', me); me.materials.append(malz); mh._bagla(taban, rig)
    enb = max(kalinlik(v.co) for v in me.vertices)
    vg = taban.vertex_groups.new(name='kalinlik')
    for v in me.vertices: vg.add([v.index], kalinlik(v.co) / enb, 'REPLACE')
    so = taban.modifiers.new('kalin', 'SOLIDIFY'); so.thickness = enb; so.offset = 1.0; so.vertex_group = 'kalinlik'
    so.use_rim = True; so.use_even_offset = True; so.thickness_vertex_group = 0.0
    sub = taban.modifiers.new('yum', 'SUBSURF'); sub.levels = 1; sub.render_levels = 2
    yuzler = [(p.area, p) for p in me.polygons]; toplam = sum(a for a, _ in yuzler)
    def kok_sec():
        x = rnd.random() * toplam
        for a, p in yuzler:
            x -= a
            if x <= 0: break
        vs = [me.vertices[i].co for i in p.vertices]; w = [rnd.random() for _ in vs]; s_ = sum(w)
        return sum((v * (wi / s_) for v, wi in zip(vs, w)), Vector()), p.normal.copy()
    seritler = []
    for _ in range(adet):
        p, nr = kok_sec()
        yer, nn, _, _ = bvh.find_nearest(p); nn = nn if nn is not None else nr
        t1 = nn.cross(Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1)))).normalized()   # bukle yüzeyde yuvarlanır
        t2 = nn.cross(t1)
        rr = rnd.uniform(0.0065, 0.0105); tur = rnd.uniform(0.75, 1.25); boy = rnd.uniform(0.008, 0.016)
        merkez = p + nn * (kalinlik(p) + rr * 0.35)
        nok, nor = [], []
        adim = 16
        for k in range(adim + 1):
            a = 2 * math.pi * tur * k / adim + rnd.random() * 0.2
            yon = nn * math.cos(a) + t2 * math.sin(a)
            nok.append(merkez + yon * rr + t1 * (boy * (k / adim - 0.5))); nor.append(yon.copy())
        m = len(nok)
        seritler.append((nok, nor, [0.0058 * (1 - 0.55 * (k / (m - 1)) ** 2) + 0.001 for k in range(m)],
                         [0.0036 * (1 - 0.35 * (k / (m - 1)) ** 2) + 0.0008 for k in range(m)]))
    kil = [(np.array([list(v) for v in nok]), np.array([list(v) for v in nor])) for nok, nor, gen, kal in seritler]
    teller = tel.cocuklar(kil, 19, 0.0026, toplama=0.25, kabarma=0.9, kisalma=0.1, tohum=tohum)
    to = tel.nesne(f'sacTel_{govde.name}', teller, 0.00026, 0.0001, tel.malzeme(f'sacTel_{govde.name}', 0.95, 0.18, 0.48), rig, 'head')
    yaz('kıvırcık saç', govde.name, len(seritler), 'bukle', len(teller), 'tel', f'kütle {enb * 1000:.0f} mm')
    return taban, to

def burun_topu(govde, rig, n, R, bas_olcek=1.0):
    """Sivri burun ucunu iri yuvarlak topa çevirir: inceltmeden SONRA çalışan Cast (küre) değiştiricisi, yalnız burun ucundaki
    köşe grubunda; küre merkezi kafa kemiğine bağlı bir boş nesne (baş dönünce burunla gider). Taban ağda uçta az köşe olduğu için
    yontma bunu yapamıyordu; sık ağda küreye çekme pürüzsüz top verir."""
    from mathutils import Matrix
    co = dinlenme_co(govde)
    burun = (co[:, 1] < n['dudak'][1] - 0.012) & (co[:, 2] > n['alt'][2] - 0.004) & (np.abs(co[:, 0] - n['goz'][0]) < 0.05)
    uc = co[burun][co[burun][:, 1].argmin()]
    C = uc + np.array([0, R * 0.95, -R * 0.15])
    r = np.linalg.norm(co - C, axis=1)
    agirlik = _yumusak((R * 2.2 - r) / (R * 1.2)) * burun
    vg = govde.vertex_groups.get('burun_topu') or govde.vertex_groups.new(name='burun_topu')
    for i in np.nonzero(agirlik > 0.001)[0]: vg.add([int(i)], float(agirlik[i]), 'REPLACE')
    bos = bpy.data.objects.new(f'burunTopu_{govde.name}', None); bpy.context.scene.collection.objects.link(bos)
    bos.empty_display_size = R
    guncelle()
    bos.parent = rig; bos.parent_type = 'BONE'; bos.parent_bone = 'head'
    guncelle(); bos.matrix_world = rig.matrix_world @ Matrix.Translation(Vector(C.tolist()))
    m = govde.modifiers.new('burunTopu', 'CAST')
    m.cast_type = 'SPHERE'; m.factor = 1.0; m.size = R; m.radius = 0.0; m.use_radius_as_size = False
    m.use_transform = True; m.object = bos; m.vertex_group = 'burun_topu'
    yaz('burun topu', govde.name, f'R {R * 1000:.0f} mm', int((agirlik > 0.05).sum()), 'köşe', 'değiştiriciler', [x.type for x in govde.modifiers])
    return bos


def sakal_tel(govde, rig, n, adet=16000, tohum=11):
    """Kısa sakal telleri ('sakal' alanından, alana göre yoğun): ağız çizgisinin altındakiler çene kemiğine, üstündekiler kafaya
    bağlı (ağız açılınca çenedeki sakal çeneyle iner). Kökler derinin 0,3 mm içinde, teller deriden dışa ve aşağı."""
    co = dinlenme_co(govde)
    w = np.empty(len(co), np.float32); govde.data.attributes['sakal'].data.foreach_get('value', w)
    me = govde.data; me.calc_loop_triangles()
    tri = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('vertices', tri); tri = tri.reshape(-1, 3)
    A, B, C = co[tri[:, 0]], co[tri[:, 1]], co[tri[:, 2]]
    cr = np.cross(B - A, C - A); alan = np.linalg.norm(cr, axis=1) / 2
    agirlik = alan * w[tri].mean(1)
    if agirlik.sum() <= 0: yaz('sakal alanı boş'); return []
    rng = np.random.default_rng(tohum)
    sec = rng.choice(len(tri), size=adet, p=agirlik / agirlik.sum())
    u, v = rng.random(adet), rng.random(adet); ters = u + v > 1; u[ters], v[ters] = 1 - u[ters], 1 - v[ters]
    P = A[sec] + (B[sec] - A[sec]) * u[:, None] + (C[sec] - A[sec]) * v[:, None]
    N = cr[sec] / np.maximum(np.linalg.norm(cr[sec], axis=1, keepdims=True), 1e-12)
    N[((P - n['c']) * N).sum(1) < 0] *= -1                                     # dışa baksın
    yon = N * 0.5 + np.array([0, 0, -0.5]) + rng.normal(0, 0.15, (adet, 3)); yon /= np.linalg.norm(yon, axis=1, keepdims=True)
    uz = rng.uniform(0.0012, 0.0026, adet)
    teller = [np.stack([p - nn * 0.0003, p + y * l * 0.5 + nn * 0.0002, p + y * l]) for p, nn, y, l in zip(P, N, yon, uz)]
    ag = n['dudak'][2] - 0.012
    alt = [t for t, p in zip(teller, P) if p[2] < ag]; ust = [t for t, p in zip(teller, P) if p[2] >= ag]
    m = tel.malzeme(f'sakal_{govde.name}', 0.95, 0.3, 0.5)
    o1 = tel.nesne(f'sakalTel_{govde.name}_cene', alt, 0.00009, 0.00004, m, rig, 'jaw')
    o2 = tel.nesne(f'sakalTel_{govde.name}_ust', ust, 0.00009, 0.00004, m, rig, 'head')
    return [o1, o2]
