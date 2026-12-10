# MakeHuman (MPFB 2) ile karakter: gerçek insan oranları, CC0 ten / saç / kaş / göz / kıyafet, 163 kemikli iskelet
# (çene, göz kapakları, dudaklar, parmaklar). Model three.js'te (Remotion) kullanılmak üzere GLB'ye aktarılır.
# Çıktılar (--cikti klasörü): <ad>.glb, dokular/ (modeldeki resimler), <ad>-yuz.png, <ad>-boy.png (önizleme),
#   <ad>-dolap.png (sistem paketindeki erkek kıyafetleri aynı bedende yan yana), bilgi.json (kemikler, parçalar, varlık listeleri).
# Bulutta çalıştırmak: node araclar/bulut.mjs blender blender/insan.py "--karakter miro" 5.2.5 evet
import bpy, sys, os, json, zipfile, shutil, time, math, importlib, re
from mathutils import Vector

arg = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def sec(ad, vars_):
    return arg[arg.index(f'--{ad}') + 1] if f'--{ad}' in arg else vars_
KARAKTER = sec('karakter', 'miro')
VARLIK = sec('varlik', '')
CIKTI = os.path.abspath(sec('cikti', 'out/blender'))
DOLAP = sec('dolap', 'kiyafet')   # kiyafet | sac | hayir
GLB = sec('glb', 'evet') == 'evet'
ORNEK = int(sec('ornek', '48'))
INCELT = int(sec('incelt', '1'))   # yüzey inceltme (subdivision) katı, GLB'ye işlenir
os.makedirs(CIKTI, exist_ok=True)
t0 = time.time()
def yaz(*a): print('[insan]', *a, flush=True)

# ───────────── kişiler ─────────────
# phenotype: MakeHuman makro değerleri (yaş 0.1875 ≈ 11, 0.5 = 25 yaş). Hedefler: data/targets altındaki adlar.
KARAKTERLER = {
    'miro': dict(
        ad='Miro',
        phenotype=dict(gender=1.0, age=0.3, muscle=0.45, weight=0.4, proportions=0.6, height=0.62, cupsize=0.5, firmness=0.5,
                       race=dict(caucasian=0.72, asian=0.08, african=0.2)),
        targets={'nose-hump-incr': 0.3, 'nose-scale-vert-incr': 0.15, 'eyebrows-angle-up': 0.25, 'eyebrows-trans-down': 0.15},
        skin=('young_caucasian_male', 'young_', 'male'),
        eyes=('high-poly', 'low-poly'), eyebrows=('eyebrow001',), eyelashes=('eyelashes01',),
        teeth=('teeth_base', 'teeth'), tongue=('tongue01', 'tongue'), hair=('short02', 'short'),
        clothes=[('male_casualsuit05', 'male_casualsuit'), ('shoes01', 'shoes0')],
    ),
}
K = KARAKTERLER[KARAKTER]

# ───────────── 1. sistem varlıkları (CC0) eklentinin kullanıcı klasörüne ─────────────
PAKET = 'bl_ext.user_default.mpfb'
ev = bpy.utils.extension_path_user(PAKET, create=True)
veri = os.path.join(ev, 'data')
if VARLIK and not os.path.isdir(os.path.join(veri, 'skins')):
    gecici = os.path.join(os.path.dirname(VARLIK), '_acik')
    if not os.path.isdir(gecici):
        with zipfile.ZipFile(VARLIK) as z: z.extractall(gecici)
    kok = next((d for d, alt, _ in os.walk(gecici) if 'skins' in alt and 'clothes' in alt), None)
    if not kok: raise RuntimeError(f'sistem paketinde skins/clothes bulunamadı: {os.listdir(gecici)}')
    os.makedirs(veri, exist_ok=True)
    for ad in os.listdir(kok):
        k, h = os.path.join(kok, ad), os.path.join(veri, ad)
        if os.path.isdir(k): shutil.copytree(k, h, dirs_exist_ok=True)
        else: shutil.copy2(k, h)
yaz('kullanıcı verisi:', veri, sorted(os.listdir(veri)) if os.path.isdir(veri) else 'YOK')

# ───────────── 2. eklenti ─────────────
bpy.ops.preferences.addon_enable(module=PAKET)
mpfb = importlib.import_module(PAKET)
HS = importlib.import_module(PAKET + '.services.humanservice').HumanService
mpfb_veri = os.path.join(os.path.dirname(mpfb.__file__), 'data')
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)

def listele(alt, uz):
    out = set()
    for kok in (veri, mpfb_veri):
        for d, _, fs in os.walk(os.path.join(kok, alt)):
            out.update(f for f in fs if f.endswith(uz))
    return sorted(out)
VARLIKLAR = {alt: listele(alt, uz) for alt, uz in [('skins', '.mhmat'), ('eyes', '.mhclo'), ('eyebrows', '.mhclo'), ('eyelashes', '.mhclo'),
                                                     ('teeth', '.mhclo'), ('tongue', '.mhclo'), ('hair', '.mhclo'), ('clothes', '.mhclo'), ('proxymeshes', '.mhclo')]}
for k, v in VARLIKLAR.items(): yaz(f'{k} ({len(v)}):', ' '.join(v))
def bul(alt, tercih):
    """Önce tam ad, sonra ad başı, en son içerme (male_ ≠ female_)."""
    l = VARLIKLAR[alt]
    for t in tercih:
        for kosul in (lambda f: os.path.splitext(f)[0] == t, lambda f: f.startswith(t), lambda f: t in f):
            for f in l:
                if kosul(f): return f
    return l[0] if l else ''

def insan_kur(k, kiyafet=None, ad=None, sac=None):
    hi = HS._create_default_human_info_dict()
    hi['phenotype'] = k['phenotype']
    hi['targets'] = [{'target': t, 'value': v} for t, v in k['targets'].items()]
    hi['rig'] = 'default'
    for p in ('eyes', 'eyebrows', 'eyelashes', 'teeth', 'tongue', 'hair'):
        hi[p] = bul(p, k[p])
    if sac: hi['hair'] = bul('hair', (sac,))
    hi['clothes'] = [bul('clothes', c) for c in (kiyafet if kiyafet is not None else k['clothes'])]
    hi['clothes'] = [c for c in hi['clothes'] if c]
    hi['skin_mhmat'] = bul('skins', k['skin'])
    hi['skin_material_type'] = 'MAKESKIN'
    hi['eyes_material_type'] = 'MAKESKIN'
    hi['clothes_material_type'] = 'MAKESKIN'
    hi['name'] = ad or k['ad']
    ayar = HS.get_default_deserialization_settings()
    ayar.update(subdiv_levels=INCELT, material_instances='NEVER', load_clothes=True)
    yaz('kuruluyor:', json.dumps({x: hi[x] for x in ('eyes', 'eyebrows', 'eyelashes', 'teeth', 'tongue', 'hair', 'clothes', 'skin_mhmat')}))
    govde = HS.deserialize_from_dict(hi, ayar)
    iskelet = govde.parent if govde.parent and govde.parent.type == 'ARMATURE' else None
    return govde, iskelet, hi

def parcalar(iskelet, govde):
    kok = iskelet or govde
    return [o for o in bpy.data.objects if o.type == 'MESH' and (o == govde or o.parent in (kok, govde) or o.parent == iskelet)]

def pisir(ob):
    """Şekil anahtarlarını (MakeHuman hedefleri) gövdeye işler, iskelet dışındaki değiştiricileri uygular."""
    bpy.context.view_layer.objects.active = ob
    with bpy.context.temp_override(object=ob, active_object=ob, selected_objects=[ob], selected_editable_objects=[ob]):
        if ob.data.shape_keys:
            bpy.ops.object.shape_key_remove(all=True, apply_mix=True)
        for m in list(ob.modifiers):
            if m.type == 'ARMATURE': continue
            if m.type == 'SUBSURF': m.levels = max(m.levels, m.render_levels)
            try: bpy.ops.object.modifier_apply(modifier=m.name)
            except Exception as e:
                yaz('değiştirici uygulanamadı, siliniyor:', ob.name, m.name, e); ob.modifiers.remove(m)

# ───────────── 3. kişiyi kur, pişir, GLB'ye aktar (--glb hayir: yalnız dolap) ─────────────
govde, iskelet, hi = insan_kur(K)
meshler = parcalar(iskelet, govde)
zmax = max((m.matrix_world @ Vector(c)).z for m in meshler for c in m.bound_box)
sc = bpy.context.scene
if GLB:
    yaz('parçalar:', [m.name for m in meshler], 'iskelet:', iskelet.name if iskelet else None, f'{time.time() - t0:.0f} sn')
    for m in meshler: pisir(m)

    dokular = os.path.join(CIKTI, 'dokular'); os.makedirs(dokular, exist_ok=True)
    malz = {}
    for m in meshler:
        for s in m.material_slots:
            if not s.material or not s.material.node_tree: continue
            resimler = []
            for n in s.material.node_tree.nodes:
                if n.type == 'TEX_IMAGE' and n.image:
                    yol = bpy.path.abspath(n.image.filepath)
                    hedef = os.path.basename(yol)
                    if os.path.isfile(yol): shutil.copy2(yol, os.path.join(dokular, hedef))
                    bag = [l.to_socket.name for o in n.outputs for l in o.links]
                    resimler.append({'dosya': hedef, 'renk_uzayi': n.image.colorspace_settings.name, 'bag': bag})
            malz[s.material.name] = {'parca': m.name, 'resimler': resimler}

    def disa_aktar(yol):
        bpy.ops.object.select_all(action='DESELECT')
        for o in meshler: o.select_set(True)
        if iskelet: iskelet.select_set(True); bpy.context.view_layer.objects.active = iskelet
        kw = dict(filepath=yol, export_format='GLB', use_selection=True, export_apply=False, export_skins=True, export_animations=False,
                  export_morph=False, export_yup=True, export_image_format='JPEG', export_jpeg_quality=88)
        for _ in range(len(kw)):
            try:
                bpy.ops.export_scene.gltf(**kw); return
            except TypeError as e:
                bilinmeyen = re.findall(r'"(\w+)"', str(e))
                dus = [b for b in bilinmeyen if b in kw and b not in ('filepath', 'export_format')]
                if not dus: raise
                yaz('glTF ayarı yok, çıkarıldı:', dus)
                for b in dus: kw.pop(b)
    glb = os.path.join(CIKTI, f'{KARAKTER}.glb')
    disa_aktar(glb)
    yaz('GLB:', glb, f'{os.path.getsize(glb) / 1e6:.1f} MB')

    # bilgi: kemikler (dinlenme konumu, metre), parçalar, boy
    kemikler = {}
    if iskelet:
        for b in iskelet.data.bones:
            h, t = iskelet.matrix_world @ b.head_local, iskelet.matrix_world @ b.tail_local
            kemikler[b.name] = {'ust': b.parent.name if b.parent else None, 'bas': [round(x, 4) for x in h], 'uc': [round(x, 4) for x in t]}
    zmax = max((m.matrix_world @ Vector(c)).z for m in meshler for c in m.bound_box)
    bilgi = {'karakter': KARAKTER, 'boy_m': round(zmax, 3), 'human_info': {k: v for k, v in hi.items() if k not in ('alternative_materials',)},
             'parcalar': [{'ad': m.name, 'kose': len(m.data.vertices), 'malzeme': [s.material.name for s in m.material_slots if s.material]} for m in meshler],
             'malzemeler': malz, 'kemikler': kemikler, 'varliklar': VARLIKLAR}
    with open(os.path.join(CIKTI, 'bilgi.json'), 'w') as f: json.dump(bilgi, f, indent=1, ensure_ascii=False, default=str)
    yaz('boy', round(zmax, 3), 'm · kemik', len(kemikler))

    # ───────────── 4. önizleme (Cycles): meşale ışığı önden, ay arkadan ─────────────
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = ORNEK
    sc.cycles.use_denoising = True
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, 50
    sc.view_settings.view_transform = 'AgX'
    if not sc.world: sc.world = bpy.data.worlds.new('dunya')
    try: sc.world.use_nodes = True
    except Exception: pass
    bg = next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND')
    bg.inputs[0].default_value = (0.012, 0.016, 0.03, 1); bg.inputs[1].default_value = 1.0
    def isik(ad, tur, konum, enerji, renk, boyut=0.1):
        d = bpy.data.lights.new(ad, tur); d.energy = enerji; d.color = renk
        if tur == 'AREA': d.size = boyut
        else: d.shadow_soft_size = boyut
        o = bpy.data.objects.new(ad, d); sc.collection.objects.link(o); o.location = konum; return o
    def bak(o, hedef):
        o.rotation_euler = (Vector(hedef) - o.location).to_track_quat('-Z', 'Y').to_euler()
    bas = Vector((0, 0, zmax - 0.12))
    if iskelet and 'head' in iskelet.data.bones:
        b = iskelet.data.bones['head']; bas = iskelet.matrix_world @ ((b.head_local + b.tail_local) / 2)
    mes = isik('mesale', 'POINT', bas + Vector((0.45, -0.55, 0.25)), 60, (1.0, 0.5, 0.18), 0.05)
    ay = isik('ay', 'AREA', bas + Vector((-1.2, 1.4, 1.2)), 120, (0.55, 0.68, 1.0), 1.0); bak(ay, bas)
    dol = isik('dolgu', 'AREA', bas + Vector((-1.0, -1.6, 0.2)), 12, (0.5, 0.6, 0.9), 1.5); bak(dol, bas)
    zemin = bpy.data.meshes.new('zemin'); zemin.from_pydata([(-20, -20, 0), (20, -20, 0), (20, 20, 0), (-20, 20, 0)], [], [(0, 1, 2, 3)])
    sc.collection.objects.link(bpy.data.objects.new('zemin', zemin))
    def kamera(ad, konum, hedef, mm):
        d = bpy.data.cameras.new(ad); d.lens = mm
        o = bpy.data.objects.new(ad, d); sc.collection.objects.link(o); o.location = konum; bak(o, hedef); return o
    for ad, kam in (('yuz', kamera('yuz', bas + Vector((0.28, -0.95, 0.02)), bas + Vector((0, 0, -0.02)), 85)),
                    ('boy', kamera('boy', Vector((0.6, -4.2, zmax * 0.55)), Vector((0, 0, zmax * 0.5)), 50))):
        sc.camera = kam; sc.render.filepath = os.path.join(CIKTI, f'{KARAKTER}-{ad}.png')
        t = time.time(); bpy.ops.render.render(write_still=True); yaz(f'önizleme {ad}: {time.time() - t:.0f} sn')

# ───────────── 5. dolap: aynı bedende sistem paketindeki erkek kıyafetleri ─────────────
def isik(ad, tur, konum, enerji, renk, boyut=0.1):
    d = bpy.data.lights.new(ad, tur); d.energy = enerji; d.color = renk
    if tur == 'AREA': d.size = boyut
    else: d.shadow_soft_size = boyut
    o = bpy.data.objects.new(ad, d); sc.collection.objects.link(o); o.location = konum; return o
def bak(o, hedef):
    o.rotation_euler = (Vector(hedef) - o.location).to_track_quat('-Z', 'Y').to_euler()
def kamera(ad, konum, hedef, mm):
    d = bpy.data.cameras.new(ad); d.lens = mm
    o = bpy.data.objects.new(ad, d); sc.collection.objects.link(o); o.location = konum; bak(o, hedef); return o
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = True
if not sc.world: sc.world = bpy.data.worlds.new('dunya')
if DOLAP == 'sac':   # saç seçenekleri: aynı yüz, önden ve yandan (iki sıra)
    saclar = [os.path.splitext(c)[0] for c in VARLIKLAR['hair'] if c.startswith('short')] + ['']
    for o in parcalar(iskelet, govde) + ([iskelet] if iskelet else []): bpy.data.objects.remove(o, do_unlink=True)
    for i, sc_ad in enumerate(saclar):
        g, isk, _ = insan_kur(K, ad=f'sac{i}', sac=sc_ad or None)
        if sc_ad == '':
            for o in parcalar(isk, g):
                if 'short' in o.name: bpy.data.objects.remove(o, do_unlink=True)
        (isk or g).location.x = i * 0.45
        yazi = bpy.data.curves.new(f'ad{i}', 'FONT'); yazi.body = sc_ad or 'saçsız (kum altı)'; yazi.size = 0.035; yazi.align_x = 'CENTER'
        yo = bpy.data.objects.new(f'ad{i}', yazi); sc.collection.objects.link(yo); yo.location = (i * 0.45, -0.2, zmax - 0.36)
    n = len(saclar)
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1920, 700, 100
    orta = Vector(((n - 1) * 0.45 / 2, 0, zmax - 0.15))
    d = kamera('sackam', orta + Vector((0, -3.4, 0.05)), orta, 85)
    genel = isik('genel', 'AREA', orta + Vector((0.8, -3, 1.5)), 300, (1, 0.92, 0.85), 3); bak(genel, orta)
    arka = isik('arka', 'AREA', orta + Vector((-1, 2, 1.5)), 150, (0.6, 0.7, 1.0), 3); bak(arka, orta)
    sc.camera = d; sc.cycles.samples = 24; sc.render.filepath = os.path.join(CIKTI, f'{KARAKTER}-saclar.png')
    t = time.time(); bpy.ops.render.render(write_still=True); yaz(f'saç dolabı ({n}): {time.time() - t:.0f} sn')

if DOLAP == 'kiyafet':
    secenekler = [os.path.splitext(c)[0] for c in VARLIKLAR['clothes'] if c.startswith('male_')]
    ayakkabi = [os.path.splitext(c)[0] for c in VARLIKLAR['clothes'] if c.startswith('shoes')][:1]
    for i, c in enumerate(secenekler):
        g, isk, _ = insan_kur(K, [(c,)] + [(a,) for a in ayakkabi], ad=f'dolap{i}')
        (isk or g).location.x = (i + 1) * 0.75
        yazi = bpy.data.curves.new(f'ad{i}', 'FONT'); yazi.body = c.replace('.mhclo', ''); yazi.size = 0.07; yazi.align_x = 'CENTER'
        yo = bpy.data.objects.new(f'ad{i}', yazi); sc.collection.objects.link(yo); yo.location = ((i + 1) * 0.75, -0.3, 0.02)
    n = len(secenekler) + 1
    sc.render.resolution_x, sc.render.resolution_y = 1920, 1080
    orta = Vector((n * 0.75 / 2 - 0.375, 0, zmax * 0.5))
    d = kamera('dolapkam', orta + Vector((0, -n * 0.75 * 1.05, 0.15)), orta, 50)
    genel = isik('genel', 'AREA', orta + Vector((0, -6, 4)), 900, (1, 0.95, 0.9), 6); bak(genel, orta)
    sc.camera = d; sc.cycles.samples = 24; sc.render.filepath = os.path.join(CIKTI, f'{KARAKTER}-dolap.png')
    t = time.time(); bpy.ops.render.render(write_still=True); yaz(f'dolap ({len(secenekler)} kıyafet): {time.time() - t:.0f} sn')

yaz(f'bitti: {time.time() - t0:.0f} sn')
