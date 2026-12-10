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
    # yüz ifadesi birimleri paketi (faceunits01, CC0) sistem varlıklarının yanındaysa aynı veri klasörüne açılır
    yuz_zip = os.path.join(os.path.dirname(varlik_zip), 'faceunits01.zip') if varlik_zip else ''
    if yuz_zip and os.path.exists(yuz_zip) and not os.path.isdir(os.path.join(veri, 'targets', 'faceunits')):
        with zipfile.ZipFile(yuz_zip) as z: z.extractall(veri)
        yaz('yüz birimleri paketi açıldı')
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
    hi['eyes_material_type'] = 'PROCEDURAL_EYES' if k.get('goz') else 'MAKESKIN'
    if k.get('goz'): hi['eyes_material_settings'] = k['goz']   # iris rengi, iris/ak oranı, göz bebeği (MPFB procedural_eyes)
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
    if k.get('goz'):
        for o in parcalar(rig, govde):
            for s in o.material_slots:
                if not (s.material and s.material.node_tree): continue
                for n in s.material.node_tree.nodes:
                    if n.type == 'GROUP' and 'IrisMinorColor' in n.inputs:   # ayarları kendimiz de yazarız (soket sınıf adları sürüme göre değişebilir)
                        for ad_, v in k['goz'].items():
                            if ad_ in n.inputs: n.inputs[ad_].default_value = v
                        _kornea_saydam(n.node_tree)
                        yaz('göz malzemesi', o.name, s.material.name, 'iris', list(n.inputs['IrisMajorColor'].default_value)[:3])
    return govde, rig

def _kornea_saydam(gt):
    """MPFB göz grubunda kornea katmanı kırılan camdır (Transmission 1): kırılan ışık (caustics) kapalıyken arkasındaki iris ve ak
    ışık alamaz, göz kapkara çıkar. Kornea bölgesi kırılma yerine saydam (alpha 0) yapılır; parıltıyı irisin üstündeki cila (coat) verir."""
    if gt.get('kornea_saydam'): return
    p = next((x for x in gt.nodes if x.type == 'BSDF_PRINCIPLED'), None)
    if not p: yaz('göz grubunda principled yok'); return
    tw = p.inputs['Transmission Weight']
    if not tw.links: yaz('kornea bağı yok'); return
    kaynak = tw.links[0].from_socket
    gt.links.remove(tw.links[0]); tw.default_value = 0.0
    if p.inputs['Alpha'].links: gt.links.remove(p.inputs['Alpha'].links[0])
    ters = gt.nodes.new('ShaderNodeMath'); ters.operation = 'SUBTRACT'; ters.inputs[0].default_value = 1.0
    gt.links.new(kaynak, ters.inputs[1]); gt.links.new(ters.outputs[0], p.inputs['Alpha'])
    gt['kornea_saydam'] = True
    yaz('kornea saydam yapıldı', gt.name)

def yanak_isaretle(govde, rig, yaricap=0.032):
    """Gövdeye 'yanak' köşe niteliği yazar (göz bebeğinin altında ve biraz dışında yumuşak leke). Abartıdan sonra, pozdan önce."""
    import numpy as np
    subs = [m for m in govde.modifiers if m.type in ('SUBSURF', 'MASK') and m.show_viewport]   # köşe dizini bozulmasın
    for m in subs: m.show_viewport = False
    guncelle(); dg = bpy.context.evaluated_depsgraph_get(); ev = govde.evaluated_get(dg); me = ev.to_mesh()
    n = len(me.vertices); co = np.empty(n * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
    ev.to_mesh_clear()
    for m in subs: m.show_viewport = True
    if n != len(govde.data.vertices): yaz('yanak: köşe sayısı tutmadı', n, len(govde.data.vertices)); return
    w = np.zeros(n, np.float32)
    for yan, sg in (('L', 1), ('R', -1)):
        g = rig.data.bones[f'eye.{yan}'].head_local
        c = np.array([g.x + sg * 0.014, g.y - 0.012, g.z - 0.04])
        d = np.linalg.norm(co - c, axis=1); w = np.maximum(w, np.clip(1 - d / yaricap, 0, 1) ** 1.5)
    at = govde.data.attributes.get('yanak') or govde.data.attributes.new('yanak', 'FLOAT', 'POINT')
    at.data.foreach_set('value', w)
    yaz('yanak', govde.name, int((w > 0.05).sum()), 'köşe')

# ───────────── stilize ten: dokunun lekeleri bastırılır, sıcak düz bir tonla karışır, gözenek kabartısı kalkar ─────────────
def ten_stilize(govde, ton, duzle=0.55, puruz=0.48, normal=0.2, sss=None, yanak=0.0):
    """ENHANCED_SSS ten grubunu kopyalayıp temel rengi `ton` ile `duzle` oranında karıştırır (dudak, yanak izleri kısmen kalır)."""
    for s in govde.material_slots:
        m = s.material
        if not m or not m.node_tree: continue
        g = next((n for n in m.node_tree.nodes if n.type == 'GROUP' and n.node_tree and 'colorMixIn' in n.inputs), None)
        if not g: yaz('ten grubu yok:', m.name); continue
        g.node_tree = g.node_tree.copy(); gt = g.node_tree
        for ad, v in (('Pore strength', 0.0), ('Roughness', puruz), ('Clearcoat', 0.0), ('colorMixInStrength', 0.0)):
            if ad in g.inputs: g.inputs[ad].default_value = v
        if sss is not None and 'SSS strength' in g.inputs: g.inputs['SSS strength'].default_value = sss
        bc = gt.nodes.get('Bright/Contrast'); p = next(n for n in gt.nodes if n.type == 'BSDF_PRINCIPLED')
        mx = gt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MIX'; mx.inputs['Factor'].default_value = duzle
        a = [x for x in mx.inputs if x.name == 'A' and x.type == 'RGBA'][0]; b = [x for x in mx.inputs if x.name == 'B' and x.type == 'RGBA'][0]
        gt.links.new(bc.outputs['Color'], a); b.default_value = (*ton, 1)
        cikis = [x for x in mx.outputs if x.name == 'Result' and x.type == 'RGBA'][0]
        if yanak and 'yanak' in govde.data.attributes:   # yanaklarda sıcak kızarıklık (Pixar yüzlerindeki canlılık)
            at = gt.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'yanak'
            ca = gt.nodes.new('ShaderNodeMath'); ca.operation = 'MULTIPLY'; ca.inputs[1].default_value = yanak
            gt.links.new(at.outputs['Fac'], ca.inputs[0])
            my = gt.nodes.new('ShaderNodeMix'); my.data_type = 'RGBA'; my.blend_type = 'MULTIPLY'
            gt.links.new(ca.outputs[0], my.inputs['Factor'])
            gt.links.new(cikis, [x for x in my.inputs if x.name == 'A' and x.type == 'RGBA'][0])
            [x for x in my.inputs if x.name == 'B' and x.type == 'RGBA'][0].default_value = (1.0, 0.6, 0.52, 1)
            cikis = [x for x in my.outputs if x.name == 'Result' and x.type == 'RGBA'][0]
        gt.links.new(cikis, p.inputs['Base Color'])
        nm = gt.nodes.get('Normal Map')
        if nm: nm.inputs['Strength'].default_value = normal
        yaz('ten', govde.name, m.name, 'düzlendi')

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

def yerel(rig, ad, eksen, derece, yenile=True):
    """Kemiğin kendi yerel ekseninde ek dönüş (parmak bükme gibi)."""
    pb = rig.pose.bones.get(ad)
    if not pb: return
    q = pb.matrix_basis.to_quaternion() @ Quaternion(Vector(eksen), math.radians(derece))
    pb.matrix_basis = Matrix.LocRotScale(pb.matrix_basis.to_translation(), q, pb.matrix_basis.to_scale())
    if yenile: guncelle()

def el_kapa(rig, yan, oran, basparmak=0.5):
    if not oran: return
    for n in (2, 3, 4, 5):
        for j in (1, 2, 3): yerel(rig, f'finger{n}-{j}.{yan}', (1, 0, 0), oran * 60, False)
    for j in (2, 3): yerel(rig, f'finger1-{j}.{yan}', (1, 0, 0), oran * 60 * basparmak, False)
    guncelle()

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

# ───────────── stilize saç: kafa derisinden kesilen taban + yüzeye yatık YASSI tutamlar (elips kesitli şerit) ─────────────
import bmesh, random
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree

def _sac_malz(ad, renk, parlak=0.72, cila=0.0):
    m = bpy.data.materials.new(ad)
    try: m.use_nodes = True
    except Exception: pass
    nt = m.node_tree; p = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'
    nt.links.new(geo.outputs['Random Per Island'], mx.inputs['Factor'])
    a = [x for x in mx.inputs if x.name == 'A' and x.type == 'RGBA'][0]; b = [x for x in mx.inputs if x.name == 'B' and x.type == 'RGBA'][0]
    a.default_value = (*[c * 0.75 for c in renk], 1); b.default_value = (*[min(1, c * 1.45) for c in renk], 1)
    nt.links.new([x for x in mx.outputs if x.name == 'Result' and x.type == 'RGBA'][0], p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = parlak
    try: p.inputs['Coat Weight'].default_value = cila; p.inputs['Coat Roughness'].default_value = 0.4; p.inputs['Sheen Weight'].default_value = 0.25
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
    def cizgi_fn(q):
        r = q - c; az = math.atan2(r.x, -r.y)
        return goz + on * max(0, math.cos(az)) ** 2 + yan * math.sin(az) ** 2 + arka * max(0, -math.cos(az)) ** 2
    adaylar = [v for v in bm.verts if dw and v[dw].get(gi, 0) > 0.5 and v.co.z > goz + 0.03]
    yaricap = sorted(abs((v.co - c).x) for v in adaylar)[int(len(adaylar) * 0.9)] * 1.08 if adaylar else 0.1
    sec = set()
    for v in bm.verts:
        if not dw or v[dw].get(gi, 0) < 0.5: continue
        r = v.co - c
        az = math.atan2(r.x, -r.y)
        if v.co.z > cizgi_fn(v.co) and abs(r.x) < yaricap: sec.add(v)
    sil = [f for f in bm.faces if not all(v in sec for v in f.verts)]
    bmesh.ops.delete(bm, geom=sil, context='FACES')
    bm.normal_update()
    for v in bm.verts: v.co += v.normal * ofset
    yeni = bpy.data.meshes.new('sacTaban'); bm.to_mesh(yeni); bm.free()
    return yeni, c, goz, cizgi_fn

def _bagla(o, rig):
    """Nesneyi kafa kemiğiyle birlikte hareket ettirir (tüm köşeler 'head' grubunda, iskelet değiştiricisi)."""
    bpy.context.scene.collection.objects.link(o)
    o.parent = rig
    g = o.vertex_groups.new(name='head'); g.add(list(range(len(o.data.vertices))), 1.0, 'REPLACE')
    m = o.modifiers.new('iskelet', 'ARMATURE'); m.object = rig
    try: o.data.shade_smooth()
    except Exception: pass

def _bagla_yakin(o, govde, rig, haric=()):
    """Köşe ağırlıklarını gövdenin en yakın köşesinden kopyalar (kaş kemiği kalkınca kaş da kalkar)."""
    guncelle()
    dg = bpy.context.evaluated_depsgraph_get(); ev = govde.evaluated_get(dg); me = ev.to_mesh()
    bm = bmesh.new(); bm.from_mesh(me); ev.to_mesh_clear(); bm.verts.ensure_lookup_table()
    dw = bm.verts.layers.deform.active
    if not dw:   # ağırlık bilgisi yoksa yalnızca kafaya bağla
        bm.free(); yaz('ağırlık katmanı yok, kafaya bağlanıyor', o.name); _bagla(o, rig); return
    kd = KDTree(len(bm.verts))
    for v in bm.verts: kd.insert(v.co, v.index)
    kd.balance()
    adlar = {g.index: g.name for g in govde.vertex_groups}
    bpy.context.scene.collection.objects.link(o); o.parent = rig
    gruplar = {}
    for v in o.data.vertices:
        _, i, _ = kd.find(v.co)
        for gi, w in bm.verts[i][dw].items():
            if w < 0.02 or gi not in adlar: continue
            ad = adlar[gi]
            if any(h in ad for h in haric): continue
            if ad not in gruplar: gruplar[ad] = o.vertex_groups.new(name=ad)
            gruplar[ad].add([v.index], w, 'REPLACE')
    bm.free()
    m = o.modifiers.new('iskelet', 'ARMATURE'); m.object = rig
    try: o.data.shade_smooth()
    except Exception: pass
    yaz('ağırlık kopyalandı', o.name, sorted(gruplar)[:12])

def _serit_mesh(ad, seritler, K=6):
    """seritler: [(noktalar, yüzey normalleri, yarı genişlikler, yarı kalınlıklar)] → yassı (elips kesitli), uçta sivrilen tutam ağı."""
    kv, yz = [], []
    for nok, nor, gen, kal in seritler:
        n = len(nok); b0 = len(kv)
        for i in range(n):
            t = (nok[min(i + 1, n - 1)] - nok[max(i - 1, 0)]).normalized()
            nn = nor[i] - t * nor[i].dot(t)
            nn = nn.normalized() if nn.length > 1e-6 else Vector((0, 0, 1))
            bb = t.cross(nn)
            for k in range(K):
                a = 2 * math.pi * k / K
                kv.append(nok[i] + bb * (math.cos(a) * gen[i]) + nn * (math.sin(a) * kal[i]))
        for i in range(n - 1):
            for k in range(K):
                a0 = b0 + i * K + k; a1 = b0 + i * K + (k + 1) % K
                yz.append((a0, a1, a1 + K, a0 + K))
        yz.append(tuple(b0 + k for k in range(K - 1, -1, -1)))
        uc = len(kv); kv.append(nok[-1] + (nok[-1] - nok[-2]).normalized() * gen[-1])
        son = b0 + (n - 1) * K
        for k in range(K): yz.append((son + k, son + (k + 1) % K, uc))
    me = bpy.data.meshes.new(ad); me.from_pydata([tuple(v) for v in kv], [], yz); me.update()
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    return me

def sac_kur(govde, rig, bicim, renk, tohum=1, adet=200):
    """Saç = kütle + tutam. Kütle: kafa derisinden kesilen yüzey, yere göre değişen kalınlıkta kabuğa çevrilir (Pixar saçı gibi dolu biçim,
    saç çizgisinde incelir). Tutamlar: kütlenin üstüne yatan yassı şeritler; komşular aynı yöne akar (tarama yönü okunur).
    bicim: 'daginik' (erkek: sol yanda ayrım, üstü yana-geriye taranmış, önde kabarık; yanlar kısa) |
           'topuz' (kadın: geriye taranmış, ensede topuz, yüzün iki yanında kaçak tutamlar). Kişi dinlenme duruşundayken çağrılır."""
    rnd = random.Random(tohum)
    if bicim == 'daginik': me, c, goz, cizgi = _deri_kes(govde, rig, 0.075, 0.03, -0.045, 0.002)
    else: me, c, goz, cizgi = _deri_kes(govde, rig, 0.065, 0.015, -0.06, 0.002)
    def sinirla(x): return max(0.0, min(1.0, x))
    def kalinlik(q):
        kenar = 0.3 + 0.7 * sinirla((q.z - cizgi(q)) / 0.03)          # saç çizgisinde incelir
        ust = sinirla((q.z - (goz + 0.05)) / 0.08); on = sinirla((c.y - q.y) / 0.09)
        if bicim == 'daginik': return kenar * (0.005 + 0.013 * ust + 0.01 * ust * on)
        return kenar * (0.003 + 0.004 * ust)
    malz = _sac_malz(f'sac_{govde.name}', renk)
    bvh = BVHTree.FromPolygons([v.co.copy() for v in me.vertices], [list(p.vertices) for p in me.polygons])
    yuzler = [(p.area, p) for p in me.polygons]; toplam = sum(a for a, _ in yuzler)
    def kok_sec():
        x = rnd.random() * toplam
        for a, p in yuzler:
            x -= a
            if x <= 0: break
        vs = [me.vertices[i].co for i in p.vertices]
        w = [rnd.random() for _ in vs]; s_ = sum(w)
        return sum((v * (wi / s_) for v, wi in zip(vs, w)), Vector()), p.normal.copy()
    # kütle: taban + kalınlık ağırlıklı kalınlaştırma (dışa), kenarı kapalı, yumuşatılmış
    taban = bpy.data.objects.new(f'sacKutle_{govde.name}', me); me.materials.append(malz); _bagla(taban, rig)
    enb = max(kalinlik(v.co) for v in me.vertices)
    vg = taban.vertex_groups.new(name='kalinlik')
    for v in me.vertices: vg.add([v.index], kalinlik(v.co) / enb, 'REPLACE')
    so = taban.modifiers.new('kalin', 'SOLIDIFY'); so.thickness = enb; so.offset = 1.0; so.vertex_group = 'kalinlik'
    so.use_rim = True; so.use_even_offset = True; so.thickness_vertex_group = 0.0
    sub = taban.modifiers.new('yum', 'SUBSURF'); sub.levels = 1; sub.render_levels = 2
    topuz = c + Vector((0, 0.115, -0.035))
    seritler = []
    def tutam(p, n, uzun, gen, kal, alan_fn, adim=10, dalga=0.002, kabar=0.003, serbest=False):
        nok = [p.copy()]; nor = [n.copy()]
        d = (n * 0.25 + alan_fn(p, n) * 0.75).normalized(); faz = rnd.random() * 6.28
        for i in range(1, adim + 1):
            u = i / adim
            _, nn, _, _ = bvh.find_nearest(nok[-1])
            nn = nn if nn is not None else n
            d = (d * 0.6 + alan_fn(nok[-1], nn) * 0.4).normalized()
            q = nok[-1] + d * (uzun / adim)
            yer, nr, _, _ = bvh.find_nearest(q)
            if yer is not None:
                en_az = (0.0 if serbest else kalinlik(yer)) + 0.0015 + kabar * math.sin(min(1.0, u * 1.4) * math.pi / 2)
                if (q - yer).dot(nr) < en_az: q = yer + nr * en_az
                q += nr.cross(d).normalized() * math.sin(faz + i * 0.9) * dalga
                nn = nr
            nok.append(q); nor.append(nn.copy())
        m = len(nok)
        gl = [gen * (0.7 + 0.3 * min(1.0, i / (m - 1) * 4)) * (1 - 0.78 * (i / (m - 1)) ** 1.6) + 0.0008 for i in range(m)]
        kl = [kal * (1 - 0.55 * (i / (m - 1)) ** 2) + 0.0006 for i in range(m)]
        seritler.append((nok, nor, gl, kl))
    def yuzeyde(v, n): return (v - n * v.dot(n)).normalized() if (v - n * v.dot(n)).length > 1e-6 else n
    if bicim == 'daginik':
        ayrim = c.x + 0.035   # saç ayrımı kişinin solunda (+x)
        for _ in range(adet):
            p, n = kok_sec(); r = p - c
            ust = sinirla((p.z - (goz + 0.06)) / 0.07); on = sinirla((c.y - p.y) / 0.08)
            if p.x < ayrim: a = Vector((-0.8 + rnd.uniform(-0.08, 0.08), 0.35 - 0.25 * on, 0.15 * on))   # sağa ve geriye; önde kalkık
            else: a = Vector((0.8, 0.3 + rnd.uniform(-0.06, 0.06), -0.35))                                # ayrımın öbür yanı: sola, aşağı
            b = Vector((r.x * 0.3, 0.6, -1.0))                                                              # yanlar ve ense: aşağı, geriye
            alan = lambda q, nn, a=a, b=b, w=ust: yuzeyde((a * w + b * (1 - w)).normalized(), nn)
            uzun = (0.05 + 0.075 * ust) * rnd.uniform(0.85, 1.15)
            tutam(p, n, uzun, 0.015 * rnd.uniform(0.8, 1.2), 0.0035, alan, dalga=0.0012 * ust + 0.0005, kabar=0.002 + 0.004 * ust * on)
    else:
        for _ in range(adet):
            p, n = kok_sec()
            alan = lambda q, nn: yuzeyde((topuz - q).normalized(), nn)
            uzun = min(0.26, (topuz - p).length * 1.05)
            tutam(p, n, uzun, 0.0135 * rnd.uniform(0.85, 1.15), 0.0028, alan, adim=12, dalga=0.0008, kabar=0.001)
        eksen = Vector((0, 1, -0.25)).normalized(); u1 = eksen.cross(Vector((1, 0, 0))).normalized(); u2 = eksen.cross(u1)
        for k in range(22):   # topuz: eksen çevresinde sarmal yassı tutamlar
            a0 = rnd.random() * 6.28; rr = rnd.uniform(0.026, 0.042); z0 = rnd.uniform(-0.012, 0.012)
            nok, nor = [], []
            for t in range(14):
                yon = u1 * math.cos(a0 + t * 0.45) + u2 * math.sin(a0 + t * 0.45)
                nok.append(topuz + yon * rr * (1 - t * 0.03) + eksen * (z0 + t * 0.0015)); nor.append(yon.copy())
            m = len(nok)
            seritler.append((nok, nor, [0.013 * (1 - 0.8 * (i / (m - 1)) ** 2) + 0.001 for i in range(m)],
                             [0.0045 * (1 - 0.5 * (i / (m - 1)) ** 2) + 0.0005 for i in range(m)]))
        for s in (1, -1):   # yüzün iki yanında kaçak ince tutamlar (canlılık)
            for j in range(2):
                tahmin = Vector((c.x + s * (0.068 + 0.004 * j), c.y - 0.045 + 0.012 * j, goz + 0.045 - 0.006 * j))
                yer, nr, _, _ = bvh.find_nearest(tahmin)
                if yer is None: continue
                alan = lambda q, nn, s=s: Vector((s * 0.18, -0.3, -1.0)).normalized()
                tutam(yer, nr, 0.085 + 0.015 * j, 0.0045, 0.0014, alan, adim=10, dalga=0.003, kabar=0.004)
    # tel tel: her kılavuz tutamın çevresine ince teller (kalın şerit yerine)
    import tel
    np_ = __import__('numpy')
    kil = [(np_.array([list(v) for v in nok]), np_.array([list(v) for v in nor])) for nok, nor, gen, kal in seritler]
    ana, topuz_, kacak = kil[:adet], kil[adet:adet + 22] if bicim == 'topuz' else [], kil[adet + 22:] if bicim == 'topuz' else []
    teller = tel.cocuklar(ana, 115, 0.0075, toplama=0.3, kabarma=0.35, tohum=tohum)
    teller += tel.cocuklar(topuz_, 95, 0.0065, toplama=0.35, kabarma=0.6, tohum=tohum + 1)
    teller += tel.cocuklar(kacak, 28, 0.0016, toplama=0.5, kabarma=0.5, tohum=tohum + 2, dalga=0.0008)
    to = tel.nesne(f'sacTel_{govde.name}', teller, 0.00028, 0.00008, tel.malzeme(f'sacTel_{govde.name}', 0.82, 0.45, 0.4), rig, 'head')
    yaz('saç', govde.name, bicim, len(seritler), 'kılavuz', len(teller), 'tel', f'kütle en kalın {enb * 1000:.0f} mm')
    return taban, to

def kas_kur(govde, rig, renk, kalin=1.0, tohum=3):
    """MakeHuman kaş kartının orta çizgisi boyunca kalın, dışa doğru sivrilen stilize kaş (Pixar'daki gibi belirgin biçim).
    Ağırlıklar gövdeden kopyalanır (kaş kemikleri onu da kaldırır); kart gizlenir. Abartıdan sonra, pozdan önce çağrılır."""
    kart = next((o for o in parcalar(rig, govde) if 'eyebrow' in o.name.lower()), None)
    if not kart: yaz('kaş kartı yok', govde.name); return None
    guncelle(); dg = bpy.context.evaluated_depsgraph_get(); ev = kart.evaluated_get(dg); me = ev.to_mesh()
    M = rig.matrix_world.inverted() @ kart.matrix_world
    noktalar = [M @ v.co for v in me.vertices]; ev.to_mesh_clear()
    hb = rig.data.bones['head']; c = (hb.head_local + hb.tail_local) / 2
    rnd = random.Random(tohum); seritler = []
    for s in (1, -1):
        yan = [p for p in noktalar if (p.x - c.x) * s > 0.004]
        if len(yan) < 8: continue
        dx = [abs(p.x - c.x) for p in yan]; a0, a1 = min(dx), max(dx)
        merkez = []
        for i in range(8):
            lo, hi = a0 + (a1 - a0) * i / 8, a0 + (a1 - a0) * (i + 1) / 8
            grp = [p for p, d in zip(yan, dx) if lo <= d <= hi]
            if grp: merkez.append(sum(grp, Vector()) / len(grp))
        if len(merkez) < 4: continue
        for j, (oz, kat) in enumerate(((0.0, 1.0), (0.0016, 0.6), (-0.0014, 0.6))):   # ana biçim + iki ince şerit (doku)
            nok = [m + Vector((0, 0, oz)) + (m - c).normalized() * 0.0012 for m in merkez]
            nor = [(m - c).normalized() for m in merkez]
            k = len(nok)
            gen = [kalin * kat * (0.005 * (1 - i / (k - 1)) ** 0.7 + 0.0016) * rnd.uniform(0.9, 1.1) for i in range(k)]
            seritler.append((nok, nor, gen, [kalin * 0.0016] * k))
    if not seritler: yaz('kaş çizgisi çıkmadı', govde.name); return None
    # tel tel kaş: kaş bandı içinde rastgele kökler, iç uçta yukarı, dışa doğru yatık kısa teller (deriye yakın)
    import tel
    np_ = __import__('numpy'); rng = np_.random.default_rng(tohum)
    nesneler = []
    for s, yan in ((1, 'L'), (-1, 'R')):
        ana = [sr for sr in seritler[::3] if (sr[0][0].x - c.x) * s > 0]
        if not ana: continue
        nok, nor, gen, _ = ana[0]
        P = np_.array([list(v) for v in nok]); NN = np_.array([list(v) for v in nor]); G = np_.array(gen) * 1.15 * min(1.0, 0.4 + 0.45 * kalin)   # ince kaşta bant dar
        k = len(P); teller = []
        for _ in range(int(950 * kalin)):
            u = rng.random() ** 0.85 * (k - 1); i = int(min(k - 2, u)); f = u - i
            m = P[i] * (1 - f) + P[i + 1] * f; n_ = NN[i] * (1 - f) + NN[i + 1] * f; n_ /= np_.linalg.norm(n_)
            tg = P[i + 1] - P[i]; tg /= np_.linalg.norm(tg)
            dik = np_.cross(n_, tg); dik /= np_.linalg.norm(dik)
            if dik[2] < 0: dik = -dik
            v = rng.uniform(-1, 1); kok = m + dik * v * (G[i] * (1 - f) + G[i + 1] * f) - n_ * 0.0003
            ic = 1 - u / (k - 1)                                                   # iç uçta teller yukarı bakar
            yon = tg * (0.85 - 0.6 * ic) + dik * (0.25 + 0.6 * ic) + rng.normal(0, 0.12, 3); yon /= np_.linalg.norm(yon)
            uz = rng.uniform(0.005, 0.0095) * min(1.0, kalin) ** 0.4
            teller.append(np_.array([kok + yon * uz * t + n_ * (0.0011 * math.sin(math.pi * t * 0.8) + 0.0003) for t in (0, 0.35, 0.7, 1.0)]))
        nesneler.append(tel.nesne(f'kasTel_{govde.name}_{yan}', teller, 0.00016 * kalin ** 0.5, 0.00005,
                                  tel.malzeme(f'kas_{govde.name}', 0.92, 0.35, 0.45), rig, f'oculi01.{yan}'))
    kart.hide_render = True; kart.hide_viewport = True
    yaz('kaş', govde.name, 'tel tel', len(nesneler), 'yan')
    return nesneler

# ───────────── canlandırma: göz kırpma, çene, kaş (kemiklerle; iskelet uzayı x ekseni) ─────────────
def kirp(rig, oran, ust=24.0, alt=-5.0):
    """0 açık, 1 kapalı. Üst kapak kemiği öne-aşağı, alt kapak hafif yukarı döner (gülerken alt kapak: ust=0, alt<0)."""
    if not oran: return
    for yan in ('L', 'R'):
        if ust: dondur(rig, f'orbicularis03.{yan}', (1, 0, 0), ust * oran)
        if alt: dondur(rig, f'orbicularis04.{yan}', (1, 0, 0), alt * oran)

def cene(rig, oran, derece=12.0):
    if oran: dondur(rig, 'jaw', (1, 0, 0), derece * oran)

def kas_kaldir(rig, oran, derece=-7.0):
    if oran:
        for yan in ('L', 'R'): dondur(rig, f'oculi01.{yan}', (1, 0, 0), derece * oran)

def taban_kaydet(rig): return {pb.name: pb.matrix_basis.copy() for pb in rig.pose.bones}
def taban_yukle(rig, t):
    for pb in rig.pose.bones: pb.matrix_basis = t[pb.name]


# ───────────── yüz ifadesi birimleri (ARKit 52): dudak şekilleri, yanak, göz kapağı ─────────────
YUZ_ADLARI = ('jawOpen', 'mouthClose', 'mouthFunnel', 'mouthPucker', 'mouthSmileLeft', 'mouthSmileRight', 'mouthStretchLeft',
              'mouthStretchRight', 'mouthPressLeft', 'mouthPressRight', 'mouthRollLower', 'mouthRollUpper', 'mouthUpperUpLeft',
              'mouthUpperUpRight', 'mouthLowerDownLeft', 'mouthLowerDownRight', 'mouthShrugUpper', 'mouthShrugLower', 'mouthDimpleLeft',
              'mouthDimpleRight', 'cheekSquintLeft', 'cheekSquintRight', 'eyeSquintLeft', 'eyeSquintRight', 'browInnerUp',
              'mouthFrownLeft', 'mouthFrownRight', 'noseSneerLeft', 'noseSneerRight', 'eyeWideLeft', 'eyeWideRight',
              'browDownLeft', 'browDownRight', 'browOuterUpLeft', 'browOuterUpRight')
def yuz_birimleri(govde):
    """ARKit yüz birimlerini gövdeye şekil anahtarı olarak yükler ve kirpik/diş gibi alt ağlara aktarır. Döndürür: {ad: [anahtarlar]}."""
    fs = importlib.import_module(PAKET + '.services.faceservice').FaceService
    try:
        if not fs.is_faceunits01_installed(force_recheck=True): yaz('yüz birimleri paketi yok'); return {}
    except Exception as e: yaz('yüz birimi denetimi', e)
    fs.load_targets(govde, load_microsoft_visemes=False, load_meta_visemes=False, load_arkit_faceunits=True)
    try: fs.interpolate_targets(govde)
    except Exception as e: yaz('yüz birimleri alt ağlara aktarılamadı', e)
    guncelle()
    out = {}
    for o in [govde] + [c for c in bpy.data.objects if c.type == 'MESH' and c.parent in (govde, govde.parent) and c != govde]:
        if not o.data.shape_keys: continue
        for kb in o.data.shape_keys.key_blocks:
            if kb.name in YUZ_ADLARI: out.setdefault(kb.name, []).append(kb)
    yaz('yüz birimleri', govde.name, len(out), 'birim', sum(len(v) for v in out.values()), 'anahtar')
    return out
