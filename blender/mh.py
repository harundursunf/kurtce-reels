# MakeHuman (MPFB 2) ortak araçları: sistem varlıklarını aç, eklentiyi etkinleştir, kişi kur, kemiklerle poz ver.
# Kullanan betikler: blender/ev.py (ve ileride sahne betikleri). Betik klasörü sys.path'e eklenip `import mh` ile alınır.
import bpy, os, json, zipfile, shutil, importlib, math
from mathutils import Vector, Matrix, Quaternion

PAKET = 'bl_ext.user_default.mpfb'
HS = None
VARLIKLAR = {}
def yaz(*a): print('[mh]', *a, flush=True)

def hazirla(varlik_zip=''):
    """CC0 sistem varlıklarını MPFB kullanıcı klasörüne açar, eklentiyi etkinleştirir, varlık listesini çıkarır."""
    global HS
    ev = bpy.utils.extension_path_user(PAKET, create=True)
    veri = os.path.join(ev, 'data')
    if varlik_zip and not os.path.isdir(os.path.join(veri, 'skins')):
        gecici = os.path.join(os.path.dirname(varlik_zip), '_acik')
        if not os.path.isdir(gecici):
            with zipfile.ZipFile(varlik_zip) as z: z.extractall(gecici)
        kok = next((d for d, alt, _ in os.walk(gecici) if 'skins' in alt and 'clothes' in alt), None)
        os.makedirs(veri, exist_ok=True)
        for ad in os.listdir(kok):
            k, h = os.path.join(kok, ad), os.path.join(veri, ad)
            if os.path.isdir(k): shutil.copytree(k, h, dirs_exist_ok=True)
            else: shutil.copy2(k, h)
    bpy.ops.preferences.addon_enable(module=PAKET)
    HS = importlib.import_module(PAKET + '.services.humanservice').HumanService
    mpfb_veri = os.path.join(os.path.dirname(importlib.import_module(PAKET).__file__), 'data')
    for alt, uz in [('skins', '.mhmat'), ('eyes', '.mhclo'), ('eyebrows', '.mhclo'), ('eyelashes', '.mhclo'), ('teeth', '.mhclo'),
                    ('tongue', '.mhclo'), ('hair', '.mhclo'), ('clothes', '.mhclo')]:
        s = set()
        for kok in (veri, mpfb_veri):
            for d, _, fs in os.walk(os.path.join(kok, alt)): s.update(f for f in fs if f.endswith(uz))
        VARLIKLAR[alt] = sorted(s)
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)

def bul(alt, tercih):
    """Önce tam ad, sonra ad başı, en son içerme (male_ ≠ female_)."""
    l = VARLIKLAR[alt]
    for t in tercih:
        for kosul in (lambda f: os.path.splitext(f)[0] == t, lambda f: f.startswith(t), lambda f: t in f):
            for f in l:
                if kosul(f): return f
    return ''

def kur(k, ad, incelt=1):
    """k: phenotype, targets (ifade birimleri dahil), skin, skin_type, eyes/eyebrows/eyelashes/teeth/tongue/hair, clothes."""
    hi = HS._create_default_human_info_dict()
    hi['phenotype'] = k['phenotype']
    hi['targets'] = [{'target': t, 'value': v} for t, v in k.get('targets', {}).items()]
    hi['rig'] = 'default'
    for p in ('eyes', 'eyebrows', 'eyelashes', 'teeth', 'tongue', 'hair'):
        hi[p] = bul(p, k[p]) if k.get(p) else ''
    # kıyafetler TAM adla bulunmalı (ad başı / içerme eşleşmesine izin yok): yanlış ya da eksik kıyafetle çizim yapılmaz
    hi['clothes'] = []
    for c in k.get('clothes', []):
        ad_ = c if isinstance(c, str) else c[0]
        f = next((x for x in VARLIKLAR['clothes'] if os.path.splitext(x)[0] == ad_), None)
        if not f: raise RuntimeError(f'KIYAFET BULUNAMADI: {ad_} ({ad}); çizim durduruldu')
        hi['clothes'].append(f)
    if not hi['clothes']: raise RuntimeError(f'{ad}: kıyafet listesi boş; çizim durduruldu')
    hi['skin_mhmat'] = bul('skins', k['skin'])
    hi['skin_material_type'] = k.get('skin_type', 'ENHANCED_SSS')
    hi['eyes_material_type'] = 'PROCEDURAL_EYES' if k.get('procedural_eyes') else 'MAKESKIN'
    hi['clothes_material_type'] = 'MAKESKIN'
    hi['name'] = ad
    ayar = HS.get_default_deserialization_settings()
    ayar.update(subdiv_levels=incelt, material_instances='NEVER', load_clothes=True)
    yaz('kuruluyor', ad, json.dumps({x: hi[x] for x in ('eyes', 'eyebrows', 'eyelashes', 'hair', 'clothes', 'skin_mhmat', 'skin_material_type')}))
    govde = HS.deserialize_from_dict(hi, ayar)
    rig = govde.parent if govde.parent and govde.parent.type == 'ARMATURE' else None
    adlar = ' '.join(o.name for o in parcalar(rig, govde))
    for c in hi['clothes']:
        if os.path.splitext(c)[0] not in adlar: raise RuntimeError(f'{ad}: {c} giydirilemedi ({adlar}); çizim durduruldu')
    # inceltme: görüntüde (render) uygulanır
    for o in [govde] + [c for c in (rig.children if rig else []) if c.type == 'MESH']:
        for m in o.modifiers:
            if m.type == 'SUBSURF': m.render_levels = max(m.render_levels, incelt)
    return govde, rig

def parcalar(rig, govde):
    return [o for o in bpy.data.objects if o.type == 'MESH' and (o == govde or o.parent in (rig, govde))]

# ───────────── poz: kemikler iskelet uzayında (kişinin kendi ekseni: x sol, -y ön, z yukarı) ─────────────
def guncelle(): bpy.context.view_layer.update()

def _uygula(pb, R):
    guncelle()
    M = pb.matrix.copy(); p = pb.head.copy()
    pb.matrix = Matrix.Translation(p) @ R @ Matrix.Translation(-p) @ M
    guncelle()

def yonlendir(rig, ad, hedef):
    """Kemiği (baş→uç) iskelet uzayında verilen yöne çevirir; çocuklar birlikte döner."""
    pb = rig.pose.bones.get(ad)
    if not pb: yaz('kemik yok:', ad); return
    guncelle()
    d = (pb.tail - pb.head).normalized()
    _uygula(pb, d.rotation_difference(Vector(hedef).normalized()).to_matrix().to_4x4())

def dondur(rig, ad, eksen, derece):
    """Kemiği iskelet uzayındaki eksen etrafında (kendi başından) döndürür."""
    pb = rig.pose.bones.get(ad)
    if not pb: yaz('kemik yok:', ad); return
    _uygula(pb, Matrix.Rotation(math.radians(derece), 4, Vector(eksen)))

def yerel(rig, ad, eksen, derece):
    """Kemiğin kendi yerel ekseninde ek dönüş (parmak bükme gibi)."""
    pb = rig.pose.bones.get(ad)
    if not pb: return
    pb.rotation_mode = 'QUATERNION'
    pb.rotation_quaternion = pb.rotation_quaternion @ Quaternion(Vector(eksen), math.radians(derece))
    guncelle()

def el_kapa(rig, yan, oran, basparmak=0.5):
    for n in (2, 3, 4, 5):
        for j in (1, 2, 3): yerel(rig, f'finger{n}-{j}.{yan}', (1, 0, 0), oran * 60)
    for j in (2, 3): yerel(rig, f'finger1-{j}.{yan}', (1, 0, 0), oran * 60 * basparmak)

def dunya(rig, ad, uc=False):
    pb = rig.pose.bones[ad]; guncelle()
    return rig.matrix_world @ (pb.tail if uc else pb.head)

def avuc(rig, yan):
    return dunya(rig, f'wrist.{yan}').lerp(dunya(rig, f'finger3-1.{yan}'), 0.6)

def bak(rig, hedef, bas_orani=0.7):
    """Baş ve gözleri dünyadaki bir noktaya çevirir (boyun payı 1-bas_orani)."""
    guncelle()
    ters = rig.matrix_world.inverted()
    h = ters @ Vector(hedef)
    for ad, oran in (('neck02', 1 - bas_orani), ('head', 1.0)):
        pb = rig.pose.bones.get(ad)
        if not pb: continue
        guncelle()
        bas = (pb.head + pb.tail) / 2
        ileri = Vector((0, -1, 0))  # başın ileri yönü (iskelet uzayında, dinlenmede)
        # şimdiki ileri yön: kemiğin dönüşüyle taşınır
        R = pb.matrix.to_3x3() @ pb.bone.matrix_local.to_3x3().inverted()
        simdi = (R @ ileri).normalized()
        istenen = (h - bas).normalized()
        q = simdi.rotation_difference(istenen)
        q = Quaternion().slerp(q, oran * (0.5 if ad == 'neck02' else 0.6))
        _uygula(pb, q.to_matrix().to_4x4())
    for yan in ('L', 'R'):
        pb = rig.pose.bones.get(f'eye.{yan}')
        if not pb: continue
        guncelle()
        yonlendir(rig, f'eye.{yan}', h - pb.head)

def boya(o, renk, oran=1.0):
    """MAKESKIN malzemesinin temel rengini verilen renkle çarpar (kıyafet rengi değiştirme)."""
    for s in o.material_slots:
        m = s.material
        if not m or not m.node_tree: continue
        nt = m.node_tree
        p = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'), None)
        if not p: continue
        giris = p.inputs['Base Color']
        if not giris.links: giris.default_value = (*renk, 1); continue
        kaynak = giris.links[0].from_socket
        mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'
        mx.inputs['Factor'].default_value = oran
        nt.links.new(kaynak, [s for s in mx.inputs if s.name == 'A' and s.type == 'RGBA'][0])
        [s for s in mx.inputs if s.name == 'B' and s.type == 'RGBA'][0].default_value = (*renk, 1)
        nt.links.new([s for s in mx.outputs if s.name == 'Result' and s.type == 'RGBA'][0], giris)

def abart(govde, degerler):
    """MakeHuman hedeflerini 1'in ötesine taşır (karikatür abartısı); sonra kıyafet, saç, göz ve iskelet yeni şekle yeniden oturtulur."""
    kb = govde.data.shape_keys.key_blocks if govde.data.shape_keys else {}
    for ad, v in degerler.items():
        k = kb.get(ad) if kb else None
        if not k: yaz('abartılacak hedef yok:', ad); continue
        k.slider_max = max(k.slider_max, v + 0.1); k.value = v
    guncelle()
    HS.refit(govde)
    guncelle()

def boya_duz(o, renk, doku=0.3):
    """Kıyafeti düz renge boyar; özgün dokunun parlaklığı yalnızca `doku` oranında kalır (çizgi, desen silinir, kıvrım gölgesi kalır)."""
    for s in o.material_slots:
        m = s.material
        if not m or not m.node_tree: continue
        nt = m.node_tree
        p = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'), None)
        if not p: continue
        giris = p.inputs['Base Color']
        if not giris.links: giris.default_value = (*renk, 1); continue
        kaynak = giris.links[0].from_socket
        bw = nt.nodes.new('ShaderNodeRGBToBW'); nt.links.new(kaynak, bw.inputs[0])
        mr = nt.nodes.new('ShaderNodeMapRange'); nt.links.new(bw.outputs[0], mr.inputs['Value'])
        mr.inputs['From Min'].default_value, mr.inputs['From Max'].default_value = 0.0, 0.6
        mr.inputs['To Min'].default_value, mr.inputs['To Max'].default_value = 1.0 - doku, 1.0
        mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'
        mx.inputs['Factor'].default_value = 1.0
        a = [x for x in mx.inputs if x.name == 'A' and x.type == 'RGBA'][0]; b = [x for x in mx.inputs if x.name == 'B' and x.type == 'RGBA'][0]
        a.default_value = (*renk, 1)
        cr = nt.nodes.new('ShaderNodeCombineColor'); [nt.links.new(mr.outputs['Result'], cr.inputs[i]) for i in range(3)]
        nt.links.new(cr.outputs[0], b)
        nt.links.new([x for x in mx.outputs if x.name == 'Result' and x.type == 'RGBA'][0], giris)

# ───────────── stilize saç: kafa derisinden kesilen taban + yüzeye sarılan konik tutamlar ─────────────
import bmesh, random
from mathutils.bvhtree import BVHTree

def _sac_malz(ad, renk, parlak=0.35):
    m = bpy.data.materials.new(ad)
    try: m.use_nodes = True
    except Exception: pass
    nt = m.node_tree; p = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'
    nt.links.new(geo.outputs['Random Per Island'], mx.inputs['Factor'])
    a = [x for x in mx.inputs if x.name == 'A' and x.type == 'RGBA'][0]; b = [x for x in mx.inputs if x.name == 'B' and x.type == 'RGBA'][0]
    a.default_value = (*[c * 0.7 for c in renk], 1); b.default_value = (*[min(1, c * 1.5) for c in renk], 1)
    nt.links.new([x for x in mx.outputs if x.name == 'Result' and x.type == 'RGBA'][0], p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = parlak
    try: p.inputs['Coat Weight'].default_value = 0.25; p.inputs['Coat Roughness'].default_value = 0.3
    except Exception: pass
    return m

def _deri_kes(govde, rig, on, yan, arka, ofset, buyuk=1.0):
    """Kafa derisinin saç bölgesini (saç çizgisinin üstü) ayrı bir yüzey olarak çıkarır (dinlenme duruşunda, iskelet uzayında)."""
    guncelle()
    dg = bpy.context.evaluated_depsgraph_get()
    ev = govde.evaluated_get(dg); me = ev.to_mesh()
    gi = govde.vertex_groups['head'].index
    hb = rig.data.bones['head']; c = (hb.head_local + hb.tail_local) / 2
    goz = rig.data.bones['eye.L'].head_local.z
    bm = bmesh.new(); bm.from_mesh(me); ev.to_mesh_clear()
    bm.verts.ensure_lookup_table()
    dw = bm.verts.layers.deform.active
    adaylar = [v for v in bm.verts if dw and v[dw].get(gi, 0) > 0.5 and v.co.z > goz + 0.03]
    yaricap = sorted(abs((v.co - c).x) for v in adaylar)[int(len(adaylar) * 0.9)] * 1.08 if adaylar else 0.1
    sec = set()
    for v in bm.verts:
        if not dw or v[dw].get(gi, 0) < 0.5: continue
        r = v.co - c
        az = math.atan2(r.x, -r.y)
        f_on, f_arka, f_yan = max(0, math.cos(az)) ** 2, max(0, -math.cos(az)) ** 2, math.sin(az) ** 2
        cizgi = goz + on * f_on + yan * f_yan + arka * f_arka
        if v.co.z > cizgi and abs(r.x) < yaricap: sec.add(v)
    sil = [f for f in bm.faces if not all(v in sec for v in f.verts)]
    bmesh.ops.delete(bm, geom=sil, context='FACES')
    bm.normal_update()
    for v in bm.verts: v.co += v.normal * ofset
    yeni = bpy.data.meshes.new('sacTaban'); bm.to_mesh(yeni); bm.free()
    return yeni, c, goz

def _bagla(o, rig):
    """Nesneyi kafa kemiğiyle birlikte hareket ettirir (tüm köşeler 'head' grubunda, iskelet değiştiricisi)."""
    bpy.context.scene.collection.objects.link(o)
    o.parent = rig
    g = o.vertex_groups.new(name='head'); g.add(list(range(len(o.data.vertices))), 1.0, 'REPLACE')
    m = o.modifiers.new('iskelet', 'ARMATURE'); m.object = rig
    try: o.data.shade_smooth()
    except Exception: pass

def sac_kur(govde, rig, bicim, renk, tohum=1, adet=260):
    """bicim: 'daginik' (erkek: üstte dağınık uzun, yanlarda kısa) | 'topuz' (kadın: geriye taranmış, ensede topuz, iki perçem).
    Kişi dinlenme duruşundayken çağrılır (poz vermeden önce)."""
    rnd = random.Random(tohum)
    if bicim == 'daginik': me, c, goz = _deri_kes(govde, rig, 0.075, 0.03, -0.045, 0.003)
    else: me, c, goz = _deri_kes(govde, rig, 0.065, 0.015, -0.06, 0.003)
    malz = _sac_malz(f'sac_{govde.name}', renk)
    taban = bpy.data.objects.new(f'sacTaban_{govde.name}', me); me.materials.append(malz); _bagla(taban, rig)
    sub = taban.modifiers.new('yum', 'SUBSURF'); sub.levels = sub.render_levels = 1
    bvh = BVHTree.FromPolygons([v.co.copy() for v in me.vertices], [list(p.vertices) for p in me.polygons])
    # kök noktaları: yüzeyde alan ağırlıklı rastgele
    yuzler = [(p.area, p) for p in me.polygons]; toplam = sum(a for a, _ in yuzler)
    def kok_sec():
        x = rnd.random() * toplam
        for a, p in yuzler:
            x -= a
            if x <= 0: break
        vs = [me.vertices[i].co for i in p.vertices]
        w = [rnd.random() for _ in vs]; s = sum(w)
        return sum((v * (wi / s) for v, wi in zip(vs, w)), Vector()), p.normal.copy()
    topuz = c + Vector((0, 0.115, -0.035))
    egri = bpy.data.curves.new(f'tutam_{govde.name}', 'CURVE'); egri.dimensions = '3D'
    egri.bevel_depth = 1.0; egri.bevel_resolution = 2; egri.resolution_u = 5; egri.use_fill_caps = True
    def tutam(p, n, uzun, kalin, alan_fn, adim=10, dalga=0.004):
        nok = [p.copy()]; d = (n * 0.55 + alan_fn(p, n) * 0.45).normalized(); faz = rnd.random() * 6.28
        for i in range(1, adim + 1):
            u = i / adim
            _, nn, _, _ = bvh.find_nearest(nok[-1])
            hedef = alan_fn(nok[-1], nn if nn is not None else n)
            d = (d * 0.65 + hedef * 0.35).normalized()
            q = nok[-1] + d * (uzun / adim)
            yer, nor, _, _ = bvh.find_nearest(q)
            if yer is not None:
                en_az = 0.004 + 0.012 * u * (1.4 if bicim == 'topuz' else 1.0)
                if (q - yer).dot(nor) < en_az: q = yer + nor * en_az
                yan = nor.cross(d).normalized()
                q += yan * math.sin(faz + i * 0.9) * dalga
            nok.append(q)
        sp = egri.splines.new('BEZIER'); sp.bezier_points.add(len(nok) - 1)
        for i, (bp, q) in enumerate(zip(sp.bezier_points, nok)):
            bp.co = q; bp.handle_left_type = bp.handle_right_type = 'AUTO'
            u = i / (len(nok) - 1); bp.radius = kalin * (1 - u ** 1.6) + 0.0012
    def yuzeyde(v, n): return (v - n * v.dot(n)).normalized() if (v - n * v.dot(n)).length > 1e-6 else n
    for _ in range(adet):
        p, n = kok_sec(); r = p - c
        if bicim == 'daginik':
            ust = max(0.0, min(1.0, (p.z - (goz + 0.06)) / 0.07))
            yon_ust = Vector((rnd.uniform(-0.5, 0.5), -1.0, 0.35 + rnd.uniform(-0.2, 0.3)))
            yon_yan = Vector((r.x * 0.3, 0.45, -1.0))
            alan = lambda q, nn, a=yon_ust, b=yon_yan, w=ust: yuzeyde((a * w + b * (1 - w)).normalized(), nn)
            uzun = (0.06 + 0.06 * ust) * rnd.uniform(0.8, 1.2)
            tutam(p, n, uzun, 0.011 * rnd.uniform(0.8, 1.25), alan, dalga=0.005 * ust + 0.001)
        else:
            alan = lambda q, nn: yuzeyde((topuz - q).normalized(), nn)
            uzun = min(0.26, (topuz - p).length * 1.05)
            tutam(p, n, uzun, 0.012 * rnd.uniform(0.8, 1.2), alan, adim=12, dalga=0.0015)
    if bicim == 'topuz':
        eksen = Vector((0, 1, -0.25)).normalized(); u1 = eksen.cross(Vector((1, 0, 0))).normalized(); u2 = eksen.cross(u1)
        for k in range(26):   # topuz: eksen çevresinde sarmal tutamlar
            a0 = rnd.random() * 6.28; rr = rnd.uniform(0.028, 0.045)
            nok = [topuz + (u1 * math.cos(a0 + t * 0.5) + u2 * math.sin(a0 + t * 0.5)) * rr * (1 - t * 0.04) + eksen * (t * 0.004 - 0.01) for t in range(12)]
            sp = egri.splines.new('BEZIER'); sp.bezier_points.add(len(nok) - 1)
            for i, (bp, q) in enumerate(zip(sp.bezier_points, nok)):
                bp.co = q; bp.handle_left_type = bp.handle_right_type = 'AUTO'; bp.radius = 0.014 * (1 - (i / 11) ** 2) + 0.002
        for s in (1, -1):    # yüzü çerçeveleyen iki perçem
            for j in range(3):
                p0 = c + Vector((s * (0.058 + j * 0.006), -0.045 + j * 0.008, goz + 0.065 - c.z))
                yer, nor, _, _ = bvh.find_nearest(p0)
                if yer is None: continue
                nok = [yer + nor * 0.006 + Vector((s * 0.012 * math.sin(t * 0.5), -0.004 * t, -0.016 * t)) for t in range(10)]
                sp = egri.splines.new('BEZIER'); sp.bezier_points.add(len(nok) - 1)
                for i, (bp, q) in enumerate(zip(sp.bezier_points, nok)):
                    bp.co = q; bp.handle_left_type = bp.handle_right_type = 'AUTO'; bp.radius = 0.008 * (1 - (i / 9) ** 1.5) + 0.0012
    eo = bpy.data.objects.new('tmp', egri); bpy.context.scene.collection.objects.link(eo); guncelle()
    tm = bpy.data.meshes.new_from_object(eo.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(eo, do_unlink=True)
    tm.materials.append(malz)
    to = bpy.data.objects.new(f'sacTutam_{govde.name}', tm); _bagla(to, rig)
    yaz('saç', govde.name, bicim, len(egri.splines), 'tutam', len(tm.vertices), 'köşe')
    return taban, to
