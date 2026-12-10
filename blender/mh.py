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
