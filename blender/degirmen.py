# Blender denemesi: "Ez ji te natirsim" boğazı (gece, taş değirmen, su çarkı, ırmak, kepenekli ve meşaleli Miro).
# Her şey koddan kurulur (hazır model yok), Cycles (işlemci) ile çizilir. Remotion'daki three.js hâliyle karşılaştırmak için.
# Çalıştırmak:
#   blender -b -P blender/degirmen.py -- --kamera genis,yakin --ornek 128 --yuzde 100 --cikti out/blender
#   --anim 1-48   → seçilen kameraların kare dizisi (yoksa yalnız --kare)
#   --blend out/blender/degirmen.blend → sahneyi ayrıca kaydet (Blender'da açıp bakmak için)
import bpy, bmesh, math, random, sys, time, os, json
from mathutils import Vector, noise

arg = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def sec(ad, vars_):
    return arg[arg.index(f'--{ad}') + 1] if f'--{ad}' in arg else vars_
KAMERALAR = [k for k in sec('kamera', 'genis,yakin').split(',') if k]
ORNEK = int(sec('ornek', '128'))
YUZDE = int(sec('yuzde', '100'))
CIKTI = os.path.abspath(sec('cikti', 'out/blender'))
KARE = int(sec('kare', '1'))
ANIM = sec('anim', '')
BLEND = sec('blend', '')
MOTOR = sec('motor', 'cycles')   # cycles | eevee
os.makedirs(CIKTI, exist_ok=True)
t0 = time.time()

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
KOL = sc.collection

# ───────────────────────── yardımcılar ─────────────────────────
def soket(n, ad, cikis=False):
    liste = n.outputs if cikis else n.inputs
    acik = lambda s: getattr(s, 'enabled', True) and not getattr(s, 'is_unavailable', False)
    for s in liste:
        if s.identifier == ad and acik(s): return s
    for s in liste:
        if s.name == ad and acik(s): return s
    for s in liste:
        if s.name == ad: return s
    raise KeyError(f'{n.bl_idname}: {ad} yok ({[x.name for x in liste]})')

def cik(n, ad=None):
    if ad is None:
        return next(s for s in n.outputs if getattr(s, 'enabled', True))
    return soket(n, ad, True)

def bagla(nt, n, ad, v):
    s = soket(n, ad)
    if isinstance(v, bpy.types.NodeSocket):
        nt.links.new(v, s)
    elif isinstance(v, bpy.types.Node):
        nt.links.new(cik(v), s)
    else:
        if isinstance(v, (tuple, list)) and len(v) == 3 and len(s.default_value) == 4:
            v = (*v, 1.0)
        s.default_value = v

def N(nt, tur, oz=None, **gir):
    n = nt.nodes.new(tur)
    for k, v in (oz or {}).items(): setattr(n, k, v)
    for k, v in gir.items(): bagla(nt, n, k.replace('__', ' '), v)
    return n

def rampa(nt, fac, duraklar, interp='LINEAR'):
    r = nt.nodes.new('ShaderNodeValToRGB')
    r.color_ramp.interpolation = interp
    el = r.color_ramp.elements
    while len(el) < len(duraklar): el.new(0.5)
    for e, (p, c) in zip(el, duraklar):
        e.position = p
        e.color = (*c, 1.0) if len(c) == 3 else c
    bagla(nt, r, 'Fac', fac)
    return r

def mat(nt, islem, a, b=None):
    n = nt.nodes.new('ShaderNodeMath'); n.operation = islem
    ins = [s for s in n.inputs]
    for s, v in zip(ins, [a, b]):
        if v is None: continue
        if isinstance(v, bpy.types.NodeSocket): nt.links.new(v, s)
        elif isinstance(v, bpy.types.Node): nt.links.new(cik(v), s)
        else: s.default_value = v
    return cik(n)

def aralik(nt, deger, a, b):
    """deger a'dan b'ye giderken 0'dan 1'e yumuşak geçiş (a > b de olabilir)."""
    n = nt.nodes.new('ShaderNodeMapRange'); n.interpolation_type = 'SMOOTHSTEP'
    bagla(nt, n, 'Value', deger)
    n.inputs[1].default_value, n.inputs[2].default_value = a, b
    n.inputs[3].default_value, n.inputs[4].default_value = 0.0, 1.0
    return cik(n, 'Result')

def karistir(nt, fac, a, b):
    n = nt.nodes.new('ShaderNodeMix'); n.data_type = 'RGBA'
    bagla(nt, n, 'Factor', fac); bagla(nt, n, 'A', a); bagla(nt, n, 'B', b)
    return cik(n, 'Result')

def malzeme(ad):
    m = bpy.data.materials.new(ad)
    try: m.use_nodes = True
    except Exception: pass
    nt = m.node_tree
    nt.nodes.clear()
    return m, nt, nt.nodes.new('ShaderNodeOutputMaterial')

def prensip(nt, cikis, **gir):
    p = N(nt, 'ShaderNodeBsdfPrincipled', **gir)
    nt.links.new(cik(p), soket(cikis, 'Surface'))
    return p

def tampon(nt, yukseklik, guc=0.5, mesafe=0.1):
    return cik(N(nt, 'ShaderNodeBump', Strength=guc, Distance=mesafe, Height=yukseklik))

def baglan(ob):
    KOL.objects.link(ob); return ob

def nesne(ad, verts, faces, malz=None, yumusak=True):
    me = bpy.data.meshes.new(ad)
    me.from_pydata([tuple(v) for v in verts], [], faces)
    me.update()
    if malz: me.materials.append(malz)
    if yumusak:
        try: me.shade_smooth()
        except Exception: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    return baglan(bpy.data.objects.new(ad, me))

def ilkel(tur, malz=None, yumusak=True, **k):
    getattr(bpy.ops.mesh, f'primitive_{tur}_add')(**k)
    ob = bpy.context.active_object
    if malz: ob.data.materials.append(malz)
    if yumusak:
        try: ob.data.shade_smooth()
        except Exception: ob.data.polygons.foreach_set('use_smooth', [True] * len(ob.data.polygons))
    return ob

def silindir(p0, p1, r, malz, v=16, **k):
    p0, p1 = Vector(p0), Vector(p1)
    d = p1 - p0
    return ilkel('cylinder', malz, vertices=v, radius=r, depth=d.length, location=(p0 + p1) / 2,
                 rotation=d.to_track_quat('Z', 'Y').to_euler(), **k)

def kutu(merkez, boyut, malz, rot=(0, 0, 0), pah=0.0):
    ob = ilkel('cube', malz, yumusak=False, size=1, location=merkez, rotation=rot)
    ob.scale = boyut
    if pah:
        m = ob.modifiers.new('pah', 'BEVEL'); m.width = pah; m.segments = 2
    return ob

def bak(ob, hedef, yukari='Y'):
    ob.rotation_euler = (Vector(hedef) - ob.location).to_track_quat('-Z', yukari).to_euler()

def surucu(ob, yol, ifade, indeks=-1):
    fc = ob.driver_add(yol, indeks) if indeks >= 0 else ob.driver_add(yol)
    fc.driver.type = 'SCRIPTED'; fc.driver.expression = ifade
    return fc

def fbm(x, y, z=0.0, okt=5):
    t, a, f = 0.0, 1.0, 1.0
    for i in range(okt):
        t += a * noise.noise(Vector((x * f, y * f, z * f + i * 13.7)))
        a *= 0.5; f *= 2.0
    return t

# ───────────────────────── boğaz (yükseklik alanı) ─────────────────────────
SU = -0.22  # ırmağın yüzeyi
def duvar_taban(y, taraf):
    return 6.4 + 1.6 * fbm(y * 0.05 + (10 if taraf > 0 else 0), 7.7, okt=3)

def yukseklik(x, y):
    ax = abs(x)
    kenar = 1.95 + 0.35 * fbm(y * 0.07, 3.1, okt=2)
    duvar = duvar_taban(y, x)
    if ax < kenar:
        h = -0.6 + 0.3 * (ax / kenar) ** 2
    else:
        t = min(1.0, (ax - kenar) / 1.3)
        h = -0.3 + 0.75 * t * t * (3 - 2 * t) + 0.07 * (ax - kenar)
    if ax > duvar - 1.0:     # duvarın dibinde döküntü yamacı (duvarın kendisi ayrı kaya perdesi)
        d = ax - duvar + 1.0
        h += 0.35 * d * d + 0.3 * d * fbm(x * 0.4, y * 0.4, 1.7, okt=3)
    h += 0.13 * fbm(x * 0.55, y * 0.55, 0.0, okt=4)
    if y > 72: h += (y - 72) ** 1.35 * 0.55
    return h

def egim(x, y, e=0.15):
    return math.hypot(yukseklik(x + e, y) - yukseklik(x - e, y), yukseklik(x, y + e) - yukseklik(x, y - e)) / (2 * e)

# ───────────────────────── malzemeler ─────────────────────────
def kaya_dugumleri(nt, tc, olcek=1.0, yosun=True):
    """Kaya rengi ve yükseklik çıkışlarını verir (zemin malzemesi de kullanır)."""
    v = cik(tc, 'Object')
    n1 = N(nt, 'ShaderNodeTexNoise', Vector=v, Scale=0.35 * olcek, Detail=8.0, Roughness=0.62)
    n2 = N(nt, 'ShaderNodeTexNoise', Vector=v, Scale=3.5 * olcek, Detail=6.0, Roughness=0.55)
    vor = N(nt, 'ShaderNodeTexVoronoi', {'feature': 'DISTANCE_TO_EDGE'}, Vector=v, Scale=0.9 * olcek)
    catlak = rampa(nt, cik(vor, 'Distance'), [(0.0, (0, 0, 0)), (0.06, (1, 1, 1))])
    renk = rampa(nt, cik(n1, 'Fac'), [(0.3, (0.13, 0.12, 0.11)), (0.5, (0.27, 0.25, 0.22)), (0.68, (0.38, 0.35, 0.31))])
    renk2 = karistir(nt, mat(nt, 'MULTIPLY', cik(n2, 'Fac'), 0.6), cik(renk, 'Color'), (0.1, 0.09, 0.08))
    renk3 = karistir(nt, mat(nt, 'SUBTRACT', 1.0, cik(catlak, 'Color')), renk2, (0.03, 0.03, 0.03))
    yuk = mat(nt, 'ADD', mat(nt, 'MULTIPLY', cik(n2, 'Fac'), 0.6), mat(nt, 'MULTIPLY', cik(catlak, 'Color'), 0.5))
    if yosun:
        geo = N(nt, 'ShaderNodeNewGeometry')
        nz = N(nt, 'ShaderNodeSeparateXYZ', Vector=cik(geo, 'Normal'))
        dz = rampa(nt, cik(nz, 'Z'), [(0.65, (0, 0, 0)), (0.9, (1, 1, 1))])
        m2 = N(nt, 'ShaderNodeTexNoise', Vector=v, Scale=1.4 * olcek, Detail=5.0)
        maske = mat(nt, 'MULTIPLY', cik(dz, 'Color'), cik(rampa(nt, cik(m2, 'Fac'), [(0.45, (0, 0, 0)), (0.6, (1, 1, 1))]), 'Color'))
        renk3 = karistir(nt, maske, renk3, (0.06, 0.08, 0.035))
    return renk3, yuk

def m_kaya(ad='kaya', olcek=1.0):
    m, nt, o = malzeme(ad)
    tc = N(nt, 'ShaderNodeTexCoord')
    renk, yuk = kaya_dugumleri(nt, tc, olcek)
    prensip(nt, o, Base__Color=renk, Roughness=0.88, Normal=tampon(nt, yuk, 0.7, 0.08))
    return m

def m_zemin():
    m, nt, o = malzeme('zemin')
    tc = N(nt, 'ShaderNodeTexCoord')
    renk, yuk = kaya_dugumleri(nt, tc, 0.8, yosun=False)
    v = cik(tc, 'Object')
    t1 = N(nt, 'ShaderNodeTexNoise', Vector=v, Scale=1.2, Detail=6.0)
    t2 = N(nt, 'ShaderNodeTexNoise', Vector=v, Scale=9.0, Detail=4.0)
    toprak = rampa(nt, cik(t1, 'Fac'), [(0.35, (0.09, 0.065, 0.045)), (0.65, (0.2, 0.16, 0.11))])
    ot = rampa(nt, cik(t2, 'Fac'), [(0.35, (0.16, 0.13, 0.06)), (0.65, (0.3, 0.25, 0.12))])
    otmaske = rampa(nt, cik(t1, 'Fac'), [(0.45, (0, 0, 0)), (0.6, (1, 1, 1))])
    duz = karistir(nt, cik(otmaske, 'Color'), cik(toprak, 'Color'), cik(ot, 'Color'))
    geo = N(nt, 'ShaderNodeNewGeometry')
    nz = N(nt, 'ShaderNodeSeparateXYZ', Vector=cik(geo, 'Normal'))
    dik = rampa(nt, cik(nz, 'Z'), [(0.55, (1, 1, 1)), (0.8, (0, 0, 0))])
    # ırmak yatağı: ıslak, koyu, çakıllı
    pz = N(nt, 'ShaderNodeSeparateXYZ', Vector=cik(tc, 'Object'))
    islak = aralik(nt, cik(pz, 'Z'), SU + 0.12, SU - 0.05)
    cakil = N(nt, 'ShaderNodeTexVoronoi', Vector=v, Scale=14.0)
    renkS = karistir(nt, cik(dik, 'Color'), duz, renk)
    renkS = karistir(nt, islak, renkS, karistir(nt, cik(cakil, 'Distance'), (0.03, 0.03, 0.028), (0.09, 0.085, 0.075)))
    yukS = mat(nt, 'ADD', mat(nt, 'MULTIPLY', yuk, cik(dik, 'Color')), mat(nt, 'MULTIPLY', cik(t2, 'Fac'), 0.25))
    pr = mat(nt, 'SUBTRACT', 0.95, mat(nt, 'MULTIPLY', islak, 0.55))
    prensip(nt, o, Base__Color=renkS, Roughness=pr, Normal=tampon(nt, yukS, 0.6, 0.06))
    return m

def m_ucurum():
    """Boğaz duvarı: katmanlı kireç taşı; yatay tabakalar, ince çatlaklar, aşağı akan su izleri, çıkıntılarda yosun."""
    m, nt, o = malzeme('ucurum')
    tc = N(nt, 'ShaderNodeTexCoord')
    v = cik(tc, 'Object')
    ana = N(nt, 'ShaderNodeTexNoise', Vector=v, Scale=0.12, Detail=6.0, Roughness=0.6)
    renk = rampa(nt, cik(ana, 'Fac'), [(0.3, (0.2, 0.19, 0.17)), (0.55, (0.36, 0.34, 0.3)), (0.75, (0.48, 0.45, 0.4))])
    katman = N(nt, 'ShaderNodeTexWave', {'wave_type': 'BANDS', 'bands_direction': 'Z'}, Vector=v, Scale=0.45, Distortion=3.5, Detail=4.0, Detail__Scale=1.5)
    katR = aralik(nt, cik(katman, 'Fac'), 0.55, 0.95)
    renk2 = karistir(nt, mat(nt, 'MULTIPLY', katR, 0.55), cik(renk, 'Color'), (0.1, 0.095, 0.085))
    iz_v = N(nt, 'ShaderNodeMapping', Vector=v, Scale=(3.0, 3.0, 0.12))
    iz = N(nt, 'ShaderNodeTexNoise', Vector=cik(iz_v), Scale=1.0, Detail=3.0)
    renk3 = karistir(nt, mat(nt, 'MULTIPLY', aralik(nt, cik(iz, 'Fac'), 0.5, 0.75), 0.6), renk2, (0.07, 0.07, 0.065))
    bozuk = N(nt, 'ShaderNodeTexNoise', Vector=v, Scale=0.5, Detail=2.0)
    cv = N(nt, 'ShaderNodeVectorMath', {'operation': 'ADD'}, Vector=v)
    nt.links.new(cik(bozuk, 'Color'), cv.inputs[1])
    catlak = N(nt, 'ShaderNodeTexVoronoi', {'feature': 'DISTANCE_TO_EDGE'}, Vector=cik(cv), Scale=0.5)
    catR = aralik(nt, cik(catlak, 'Distance'), 0.012, 0.0)
    renk4 = karistir(nt, mat(nt, 'MULTIPLY', catR, 0.8), renk3, (0.03, 0.03, 0.03))
    ince = N(nt, 'ShaderNodeTexNoise', Vector=v, Scale=6.0, Detail=8.0, Roughness=0.6)
    geo = N(nt, 'ShaderNodeNewGeometry')
    nz = N(nt, 'ShaderNodeSeparateXYZ', Vector=cik(geo, 'Normal'))
    yosun = mat(nt, 'MULTIPLY', aralik(nt, cik(nz, 'Z'), 0.35, 0.75), aralik(nt, cik(ince, 'Fac'), 0.42, 0.55))
    renk5 = karistir(nt, yosun, renk4, (0.07, 0.085, 0.04))
    yuk = mat(nt, 'ADD', mat(nt, 'MULTIPLY', katR, 0.8), mat(nt, 'ADD', mat(nt, 'MULTIPLY', cik(ince, 'Fac'), 0.6), mat(nt, 'MULTIPLY', catR, -0.6)))
    prensip(nt, o, Base__Color=renk5, Roughness=0.9, Normal=tampon(nt, yuk, 0.8, 0.12))
    return m

def m_duvar():
    """Moloz taş duvar: Voronoi hücreleri taş, kenarları harç. Duvarın yatay ekseni x+y, dikey z."""
    m, nt, o = malzeme('duvar')
    tc = N(nt, 'ShaderNodeTexCoord')
    p = N(nt, 'ShaderNodeSeparateXYZ', Vector=cik(tc, 'Object'))
    yat = mat(nt, 'ADD', cik(p, 'X'), cik(p, 'Y'))
    bozan = N(nt, 'ShaderNodeTexNoise', Vector=cik(tc, 'Object'), Scale=2.0, Detail=2.0)
    v2 = N(nt, 'ShaderNodeCombineXYZ', X=yat, Y=mat(nt, 'MULTIPLY', cik(p, 'Z'), 1.7), Z=mat(nt, 'MULTIPLY', cik(bozan, 'Fac'), 0.25))
    tas = N(nt, 'ShaderNodeTexVoronoi', Vector=cik(v2), Scale=2.4, Randomness=0.85)
    kenar = N(nt, 'ShaderNodeTexVoronoi', {'feature': 'DISTANCE_TO_EDGE'}, Vector=cik(v2), Scale=2.4, Randomness=0.85)
    harc = rampa(nt, cik(kenar, 'Distance'), [(0.025, (1, 1, 1)), (0.09, (0, 0, 0))])
    ince = N(nt, 'ShaderNodeTexNoise', Vector=cik(tc, 'Object'), Scale=12.0, Detail=6.0)
    tasR = rampa(nt, cik(tas, 'Color'), [(0.0, (0.2, 0.18, 0.15)), (0.5, (0.34, 0.3, 0.25)), (1.0, (0.46, 0.41, 0.34))])
    kir = karistir(nt, mat(nt, 'MULTIPLY', cik(ince, 'Fac'), 0.7), cik(tasR, 'Color'), (0.08, 0.07, 0.06))
    renk = karistir(nt, cik(harc, 'Color'), kir, (0.36, 0.33, 0.27))
    yuk = mat(nt, 'ADD', mat(nt, 'MULTIPLY', mat(nt, 'SUBTRACT', 1.0, cik(harc, 'Color')), 1.0), mat(nt, 'MULTIPLY', cik(ince, 'Fac'), 0.35))
    prensip(nt, o, Base__Color=renk, Roughness=0.9, Normal=tampon(nt, yuk, 0.9, 0.06))
    return m

def m_tahta(ad='tahta', koyu=1.0, islak=False):
    m, nt, o = malzeme(ad)
    tc = N(nt, 'ShaderNodeTexCoord')
    w = N(nt, 'ShaderNodeTexWave', {'wave_type': 'BANDS', 'bands_direction': 'Z'}, Vector=cik(tc, 'Object'), Scale=6.0, Distortion=7.0, Detail=3.0)
    n = N(nt, 'ShaderNodeTexNoise', Vector=cik(tc, 'Object'), Scale=4.0, Detail=6.0)
    r = rampa(nt, cik(w, 'Fac'), [(0.0, tuple(c * koyu for c in (0.07, 0.045, 0.028))), (1.0, tuple(c * koyu for c in (0.2, 0.135, 0.08)))])
    renk = karistir(nt, mat(nt, 'MULTIPLY', cik(n, 'Fac'), 0.6), cik(r, 'Color'), (0.05, 0.045, 0.04))
    prensip(nt, o, Base__Color=renk, Roughness=0.45 if islak else 0.8, Normal=tampon(nt, cik(w, 'Fac'), 0.35, 0.02))
    return m

def m_su():
    m, nt, o = malzeme('su')
    tc = N(nt, 'ShaderNodeTexCoord')
    akis = N(nt, 'ShaderNodeMapping', Vector=cik(tc, 'Object'), Scale=(1.0, 0.3, 1.0))
    fc = soket(akis, 'Location').driver_add('default_value', 1)
    fc.driver.type = 'SCRIPTED'; fc.driver.expression = 'frame*0.03'
    dalga = N(nt, 'ShaderNodeTexNoise', {'noise_dimensions': '4D'}, Vector=cik(akis), Scale=2.2, Detail=6.0, Roughness=0.55)
    fw = soket(dalga, 'W').driver_add('default_value')
    fw.driver.type = 'SCRIPTED'; fw.driver.expression = 'frame*0.02'
    prensip(nt, o, Base__Color=(0.012, 0.025, 0.03), Roughness=0.04, IOR=1.333, Transmission__Weight=0.85,
            Normal=tampon(nt, cik(dalga, 'Fac'), 0.22, 0.03))
    return m

def m_kece():
    """Kepenek: koyu, tüylü keçe."""
    m, nt, o = malzeme('kece')
    tc = N(nt, 'ShaderNodeTexCoord')
    n = N(nt, 'ShaderNodeTexNoise', Vector=cik(tc, 'Object'), Scale=25.0, Detail=8.0)
    n2 = N(nt, 'ShaderNodeTexNoise', Vector=cik(tc, 'Object'), Scale=3.0, Detail=3.0)
    renk = karistir(nt, cik(n2, 'Fac'), (0.035, 0.028, 0.022), (0.075, 0.06, 0.045))
    prensip(nt, o, Base__Color=renk, Roughness=0.95, Sheen__Weight=0.6, Sheen__Tint=(0.5, 0.42, 0.35),
            Normal=tampon(nt, cik(n, 'Fac'), 0.4, 0.005))
    return m

def m_dama():
    """Puşî: siyah-beyaz dama yazma."""
    m, nt, o = malzeme('pusi')
    tc = N(nt, 'ShaderNodeTexCoord')
    d = N(nt, 'ShaderNodeTexChecker', Vector=cik(tc, 'Object'), Scale=55.0, Color1=(0.5, 0.48, 0.44), Color2=(0.02, 0.02, 0.02))
    prensip(nt, o, Base__Color=cik(d, 'Color'), Roughness=0.9, Sheen__Weight=0.4)
    return m

def m_duz(ad, renk, pr=0.8, **ek):
    m, nt, o = malzeme(ad)
    prensip(nt, o, Base__Color=renk, Roughness=pr, **ek)
    return m

def m_isik(ad, renk, guc, alt=None):
    m, nt, o = malzeme(ad)
    if alt:
        tc = N(nt, 'ShaderNodeTexCoord')
        z = N(nt, 'ShaderNodeSeparateXYZ', Vector=cik(tc, 'Generated'))
        renk = karistir(nt, cik(z, 'Z'), alt, renk)
    e = N(nt, 'ShaderNodeEmission', Color=renk, Strength=guc)
    nt.links.new(cik(e), soket(o, 'Surface'))
    return m

def m_alev():
    m, nt, o = malzeme('alev')
    tc = N(nt, 'ShaderNodeTexCoord')
    z = N(nt, 'ShaderNodeSeparateXYZ', Vector=cik(tc, 'Generated'))
    r = rampa(nt, cik(z, 'Z'), [(0.0, (1.0, 0.85, 0.55)), (0.35, (1.0, 0.6, 0.15)), (0.8, (0.9, 0.22, 0.03)), (1.0, (0.4, 0.05, 0.0))])
    lw = N(nt, 'ShaderNodeLayerWeight', Blend=0.35)
    kenar = rampa(nt, cik(lw, 'Facing'), [(0.15, (0, 0, 0)), (0.75, (1, 1, 1))])
    e = N(nt, 'ShaderNodeEmission', Color=cik(r, 'Color'), Strength=30.0)
    sf = N(nt, 'ShaderNodeBsdfTransparent')
    mx = N(nt, 'ShaderNodeMixShader', Fac=cik(kenar, 'Color'))
    nt.links.new(cik(e), mx.inputs[1]); nt.links.new(cik(sf), mx.inputs[2])
    nt.links.new(cik(mx), soket(o, 'Surface'))
    return m

def m_ay():
    m, nt, o = malzeme('ay')
    tc = N(nt, 'ShaderNodeTexCoord')
    n = N(nt, 'ShaderNodeTexNoise', Vector=cik(tc, 'Object'), Scale=0.35, Detail=4.0)
    r = rampa(nt, cik(n, 'Fac'), [(0.4, (0.75, 0.78, 0.85)), (0.6, (1.0, 1.0, 0.97))])
    e = N(nt, 'ShaderNodeEmission', Color=cik(r, 'Color'), Strength=14.0)
    nt.links.new(cik(e), soket(o, 'Surface'))
    return m

def m_sis(yogunluk=0.006):
    m, nt, o = malzeme('sis')
    v = N(nt, 'ShaderNodeVolumePrincipled', Color=(0.62, 0.7, 0.85), Density=yogunluk, Anisotropy=0.4)
    nt.links.new(cik(v), soket(o, 'Volume'))
    return m

def m_ot():
    m, nt, o = malzeme('ot')
    tc = N(nt, 'ShaderNodeTexCoord')
    n = N(nt, 'ShaderNodeTexNoise', Vector=cik(tc, 'Object'), Scale=0.8, Detail=3.0)
    renk = rampa(nt, cik(n, 'Fac'), [(0.35, (0.16, 0.12, 0.05)), (0.65, (0.36, 0.28, 0.12))])
    p = N(nt, 'ShaderNodeBsdfPrincipled', Base__Color=cik(renk, 'Color'), Roughness=0.7)
    t = N(nt, 'ShaderNodeBsdfTranslucent', Color=cik(renk, 'Color'))
    mx = N(nt, 'ShaderNodeMixShader', Fac=0.3)
    nt.links.new(cik(p), mx.inputs[1]); nt.links.new(cik(t), mx.inputs[2])
    nt.links.new(cik(mx), soket(o, 'Surface'))
    return m

M = dict(ucurum=m_ucurum(), kaya=m_kaya(), zemin=m_zemin(), duvar=m_duvar(), tahta=m_tahta(), cark=m_tahta('cark', 0.7, True),
         su=m_su(), kece=m_kece(), pusi=m_dama(), alev=m_alev(), ay=m_ay(), sis=m_sis(), ot=m_ot(),
         sac=m_duz('sac', (0.025, 0.018, 0.012), 0.55), ten=m_duz('ten', (0.42, 0.26, 0.18), 0.5, Subsurface__Weight=0.2),
         sal=m_duz('sal', (0.07, 0.065, 0.055), 0.9), kumas=m_duz('kumas', (0.05, 0.04, 0.03), 0.9),
         kapi=m_isik('kapi', (1.0, 0.5, 0.17), 5.0, alt=(0.6, 0.22, 0.05)), pencere=m_isik('pencere', (1.0, 0.45, 0.15), 2.0),
         kabuk=m_kaya('kabuk', 4.0), kul=m_duz('kul', (0.02, 0.018, 0.016), 0.9),
         toprakdam=m_zemin())

# ───────────────────────── arazi ─────────────────────────
def ucurum(taraf):
    """Boğazın bir yanı: (y, z) ızgarası, x yönünde gürültüyle itilir; tabakalar çıkıntı, tepe geriye yuvarlanır."""
    ys = [-20 + 0.3 * i for i in range(int(120 / 0.3) + 1)]
    zs = [-1.5 + 0.3 * j for j in range(int(30 / 0.3) + 1)]
    nz = len(zs)
    tohum = 0 if taraf < 0 else 40
    verts, faces = [], []
    for y in ys:
        taban = duvar_taban(y, taraf)
        tepe = 17 + 6 * fbm(y * 0.035, tohum, 2.0, okt=3)
        for z in zs:
            n = 1.5 * fbm(y * 0.09, z * 0.09, tohum + 5, okt=5)
            kat = 0.22 * math.sin(z * 2.1 + 1.2 * fbm(y * 0.08, z * 0.08, tohum + 9, okt=2))
            x = taban + 0.18 * max(z, 0) + n + kat + 2.5 * max(0.0, z - tepe)
            verts.append((taraf * x, y, z))
    for i in range(len(ys) - 1):
        for j in range(nz - 1):
            a = i * nz + j
            f = (a, a + nz, a + nz + 1, a + 1)
            faces.append(f if taraf < 0 else f[::-1])
    return nesne(f'ucurum{taraf:+d}', verts, faces, M['ucurum'])

def arazi():
    x0, x1, dx = -10.0, 10.0, 0.1
    y0, y1, dy = -20.0, 100.0, 0.25
    nx, ny = int((x1 - x0) / dx) + 1, int((y1 - y0) / dy) + 1
    verts, faces = [], []
    for i in range(nx):
        x = x0 + i * dx
        for j in range(ny):
            y = y0 + j * dy
            verts.append((x, y, yukseklik(x, y)))
    for i in range(nx - 1):
        for j in range(ny - 1):
            a = i * ny + j
            faces.append((a, a + ny, a + ny + 1, a + 1))
    return nesne('arazi', verts, faces, M['zemin'])
arazi()
ucurum(-1); ucurum(1)

su = ilkel('plane', M['su'], yumusak=False, size=1, location=(0, 40, SU))
su.scale = (6.5, 120, 1)

# ───────────────────────── kayalar ─────────────────────────
def kaya(ad, konum, boyut, tohum, gom=0.3):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1.0)
    s = Vector((tohum * 1.37, tohum * 2.11, tohum * 0.73))
    for v in bm.verts:
        c = v.co
        d = 1 + 0.32 * fbm(c.x * 0.9 + s.x, c.y * 0.9 + s.y, c.z * 0.9 + s.z, okt=4) + 0.08 * noise.noise(c * 4 + s)
        c *= d
        if c.z < -0.25: c.z = -0.25 + (c.z + 0.25) * 0.3
    me = bpy.data.meshes.new(ad); bm.to_mesh(me); bm.free()
    me.materials.append(M['kaya'])
    try: me.shade_smooth()
    except Exception: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    ob = baglan(bpy.data.objects.new(ad, me))
    sx, sy, sz = boyut
    ob.scale = (sx, sy, sz)
    ob.rotation_euler = (0, 0, tohum * 2.3)
    x, y = konum
    ob.location = (x, y, yukseklik(x, y) + sz * (0.25 - gom))
    return ob

rnd = random.Random(7)
for k in range(14):   # ırmağın içi
    x, y = rnd.uniform(-1.6, 1.6), rnd.uniform(-8, 40)
    s = rnd.uniform(0.18, 0.5)
    kaya(f'irmak{k}', (x, y), (s * rnd.uniform(1, 1.6), s, s * 0.7), rnd.random() * 100, gom=0.1)
for k in range(30):   # kıyılar
    x = rnd.choice([-1, 1]) * rnd.uniform(2.0, 5.8)
    y = rnd.uniform(-9, 45)
    if 1.6 < x < 5.8 and 1.6 < y < 6.4: continue
    s = rnd.uniform(0.25, 0.9)
    kaya(f'kiyi{k}', (x, y), (s * rnd.uniform(1, 1.7), s, s * rnd.uniform(0.5, 0.9)), rnd.random() * 100)
for k in range(12):   # duvar dibindeki iri kayalar
    x = rnd.choice([-1, 1]) * rnd.uniform(5.6, 7.2)
    y = rnd.uniform(-6, 55)
    if x > 0 and 0 < y < 8: continue
    s = rnd.uniform(1.0, 2.4)
    kaya(f'iri{k}', (x, y), (s * 1.3, s, s * 0.9), rnd.random() * 100)

# ───────────────────────── değirmen ─────────────────────────
DX, DY = 3.55, 4.1          # değirmenin merkezi (sağ kıyı, ırmağa yaslı)
DG, DD, DZ = 3.1, 3.7, 3.3  # genişlik (x), derinlik (y), yükseklik
taban = -0.7
kutu((DX, DY, taban + DZ / 2), (DG, DD, DZ), M['duvar'], pah=0.05)
ust = taban + DZ
kutu((DX, DY, ust + 0.13), (DG + 0.4, DD + 0.4, 0.26), M['toprakdam'], pah=0.04)       # toprak dam
for i in range(7):                                                                    # kirişlerin uçları
    x = DX - DG / 2 + 0.22 + i * (DG - 0.44) / 6
    silindir((x, DY - DD / 2 - 0.25, ust - 0.07), (x, DY - DD / 2 + 0.05, ust - 0.07), 0.07, M['tahta'], v=10)
for i in range(6):
    y = DY - DD / 2 + 0.25 + i * (DD - 0.5) / 5
    silindir((DX - DG / 2 - 0.25, y, ust - 0.07), (DX - DG / 2 + 0.05, y, ust - 0.07), 0.07, M['tahta'], v=10)
on = DY - DD / 2                                                                      # ön yüzün y'si
kx, kz0 = DX + 0.45, yukseklik(DX + 0.45, on - 0.4) - 0.05
kapi = ilkel('plane', M['kapi'], yumusak=False, size=1, location=(kx, on - 0.012, kz0 + 0.9), rotation=(math.pi / 2, 0, 0))
kapi.scale = (0.9, 1.8, 1)
kutu((kx, on - 0.1, kz0 + 1.88), (1.3, 0.22, 0.17), M['tahta'], pah=0.02)               # lento
aci = math.radians(200)                                                               # dışa açılmış kapı kanadı (menteşe solda)
kanat = kutu((kx - 0.47 + 0.45 * math.cos(aci), on - 0.05 + 0.45 * math.sin(aci), kz0 + 0.88), (0.9, 0.06, 1.75), M['tahta'], rot=(0, 0, aci), pah=0.01)
pen = ilkel('plane', M['pencere'], yumusak=False, size=1, location=(DX - DG / 2 - 0.012, DY - 0.4, 1.7), rotation=(math.pi / 2, 0, math.pi / 2))
pen.scale = (0.4, 0.34, 1)
for i in range(3):
    silindir((DX - DG / 2 - 0.03, DY - 0.55 + i * 0.15, 1.53), (DX - DG / 2 - 0.03, DY - 0.55 + i * 0.15, 1.87), 0.015, M['tahta'], v=6)
deg_tasi = silindir((kx + 1.05, on - 0.25, kz0 + 0.05), (kx + 1.0, on - 0.47, kz0 + 0.55), 0.48, M['kaya'], v=40)  # duvara dayalı değirmen taşı
deg_tasi.data.materials.clear(); deg_tasi.data.materials.append(M['duvar'])

# ───────────────────────── su çarkı ─────────────────────────
CX, CY, CZ, CR = DX - DG / 2 - 0.42, DY + 0.5, 0.95, 1.38
cark = bpy.data.objects.new('cark', None); baglan(cark); cark.location = (CX, CY, CZ)
def cark_parca(ob):
    ob.parent = cark
    ob.location = Vector(ob.location) - Vector((CX, CY, CZ))
    return ob
for sx in (-0.24, 0.24):
    t = ilkel('torus', M['cark'], major_radius=CR, minor_radius=0.045, major_segments=64, minor_segments=8,
              location=(CX + sx, CY, CZ), rotation=(0, math.pi / 2, 0))
    cark_parca(t)
    for i in range(8):
        a = i / 8 * math.tau
        u = Vector((0, math.cos(a), math.sin(a)))
        cark_parca(silindir(Vector((CX + sx, CY, CZ)), Vector((CX + sx, CY, CZ)) + u * CR, 0.035, M['cark'], v=6))
for i in range(16):
    a = i / 16 * math.tau
    p = Vector((CX, CY + math.cos(a) * (CR - 0.1), CZ + math.sin(a) * (CR - 0.1)))
    k = kutu(p, (0.6, 0.04, 0.34), M['cark'], rot=(a, 0, 0))
    cark_parca(k)
cark_parca(silindir((CX - 0.32, CY, CZ), (CX + 0.32, CY, CZ), 0.17, M['cark'], v=16))
silindir((CX - 0.45, CY, CZ), (DX - DG / 2 + 0.1, CY, CZ), 0.06, M['tahta'], v=10)       # mil
surucu(cark, 'rotation_euler', '-frame*0.035', 0)

# ───────────────────────── ağaçlar (deri değiştirici ile dal iskeleti) ─────────────────────────
def agac(ad, konum, tohum, boy=5.0, egik=(0.15, 0.0)):
    r = random.Random(tohum)
    verts, edges, yar = [Vector((0, 0, -0.4))], [], [0.26]
    def dal(i0, yon, uzun, rad, der):
        i, p, d = i0, verts[i0].copy(), yon.normalized()
        for k in range(4):
            d = (d + Vector((r.uniform(-.28, .28), r.uniform(-.28, .28), r.uniform(-.08, .15)))).normalized()
            p = p + d * uzun / 4
            verts.append(p.copy()); yar.append(max(0.012, rad * (1 - (k + 1) / 4 * 0.45)))
            edges.append((i, len(verts) - 1)); i = len(verts) - 1
            if der > 0 and k in (1, 2) and r.random() < 0.6:
                dal(i, d + Vector((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(0.1, 0.7))), uzun * r.uniform(0.45, 0.65), yar[i] * 0.55, der - 1)
        if der > 0:
            for _ in range(2):
                dal(i, d + Vector((r.uniform(-.9, .9), r.uniform(-.9, .9), r.uniform(0.15, 0.6))), uzun * r.uniform(0.55, 0.72), yar[i] * 0.72, der - 1)
    dal(0, Vector((egik[0], egik[1], 1)), boy * 0.45, 0.24, 4)
    me = bpy.data.meshes.new(ad); me.from_pydata([tuple(v) for v in verts], edges, []); me.update()
    ob = baglan(bpy.data.objects.new(ad, me))
    ob.modifiers.new('deri', 'SKIN')
    if len(me.skin_vertices) == 0: me.skin_vertices.new()
    sk = me.skin_vertices[0].data
    for k, rr in enumerate(yar): sk[k].radius = (rr, rr)
    sk[0].use_root = True
    ob.modifiers.new('yumusat', 'SUBSURF').levels = 1
    ob.modifiers['yumusat'].render_levels = 1
    me.materials.append(M['kabuk'])
    x, y = konum
    ob.location = (x, y, yukseklik(x, y))
    return ob
agac('agac1', (-4.3, 1.5), 11, 5.5, (0.35, 0.1))
agac('agac2', (-3.6, 17.0), 23, 4.5, (0.2, -0.1))
agac('agac3', (5.6, 13.0), 5, 4.0, (-0.3, 0.0))

# ───────────────────────── kuru otlar ─────────────────────────
def otlar(adet=7000):
    r = random.Random(3)
    verts, faces = [], []
    n = 0
    while n < adet:
        x = r.choice([-1, 1]) * r.uniform(1.9, 6.2)
        y = -14 + 50 * r.random() ** 1.7
        if 1.7 < x < 5.6 and 1.8 < y < 6.4: continue
        h = yukseklik(x, y)
        if h < SU + 0.04 or egim(x, y) > 0.9: continue
        if noise.noise(Vector((x * 0.6, y * 0.6, 5.0))) < -0.15: continue
        a = r.uniform(0, math.tau); w = r.uniform(0.008, 0.016); boy = r.uniform(0.18, 0.5)
        ex, ey = math.cos(a) * w, math.sin(a) * w
        lx, ly = r.uniform(-0.12, 0.12), r.uniform(-0.12, 0.12)
        i = len(verts)
        verts += [(x - ex, y - ey, h - 0.02), (x + ex, y + ey, h - 0.02), (x + lx * 0.4 + ex * 0.5, y + ly * 0.4 + ey * 0.5, h + boy * 0.6),
                  (x + lx * 0.4 - ex * 0.5, y + ly * 0.4 - ey * 0.5, h + boy * 0.6), (x + lx, y + ly, h + boy)]
        faces += [(i, i + 1, i + 2, i + 3), (i + 3, i + 2, i + 4)]
        n += 1
    nesne('otlar', verts, faces, M['ot'])
otlar()

# ───────────────────────── Miro: kepenek, puşî, meşale (arkadan) ─────────────────────────
FX, FY = -2.75, -4.4
YUZ = math.atan2(3.55 + 0.45 - FX, 2.25 - FY)   # Miro kapıya döner (z ekseninde)
FZ = yukseklik(FX, FY) - 0.03
miro = bpy.data.objects.new('miro', None); baglan(miro); miro.location = (FX, FY, FZ)
def miro_parca(ob):
    ob.parent = miro; ob.location = Vector(ob.location) - Vector((FX, FY, FZ)); return ob
def P(x, y, z): return Vector((FX + x, FY + y, FZ + z))
for sx in (-0.1, 0.1):
    miro_parca(silindir(P(sx, 0, 0.06), P(sx * 1.05, 0, 0.5), 0.065, M['sal'], v=14))
    miro_parca(kutu(P(sx, 0.05, 0.04), (0.1, 0.24, 0.08), M['kul'], pah=0.03))
kep = ilkel('cone', M['kece'], vertices=40, radius1=0.44, radius2=0.2, depth=1.1, location=P(0, 0, 0.92))
kep.scale = (1, 0.78, 1)
kep.modifiers.new('yumusat', 'SUBSURF').levels = 2
miro_parca(kep)
omuz = kutu(P(0, 0, 1.44), (0.66, 0.3, 0.13), M['kece'], pah=0.05)                      # kepeneğin dik omuzları
miro_parca(omuz)
miro_parca(silindir(P(0, 0, 1.45), P(0, 0.01, 1.58), 0.055, M['ten'], v=12))           # boyun
bas = ilkel('uv_sphere', M['sac'], segments=32, ring_count=16, radius=0.115, location=P(0, 0.01, 1.66))
bas.scale = (0.92, 1.0, 1.08); miro_parca(bas)
miro_parca(ilkel('cylinder', M['kece'], vertices=24, radius=0.108, depth=0.09, location=P(0, 0.01, 1.76)))  # kum
sar = ilkel('torus', M['pusi'], major_radius=0.112, minor_radius=0.038, major_segments=32, minor_segments=10, location=P(0, 0.01, 1.73))
sar.scale = (1, 1, 0.8); miro_parca(sar)
el = P(0.36, 0.32, 1.74)
miro_parca(silindir(P(0.26, 0.0, 1.42), el, 0.055, M['kumas'], v=12))                  # meşaleli kol
miro_parca(ilkel('uv_sphere', M['ten'], segments=16, ring_count=8, radius=0.045, location=el))
sap0, sap1 = P(0.35, 0.28, 1.6), P(0.42, 0.44, 2.12)
miro_parca(silindir(sap0, sap1, 0.024, M['tahta'], v=8))
miro_parca(silindir(sap1 - (sap1 - sap0).normalized() * 0.1, sap1 + (sap1 - sap0).normalized() * 0.03, 0.045, M['kul'], v=10))
alev_m = (sap1 + (sap1 - sap0).normalized() * 0.16)
bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1.0)
for v in bm.verts:
    z = v.co.z
    daral = 1.0 if z < 0 else max(0.05, 1 - z * 0.85)
    v.co.x *= daral * (1 + 0.25 * noise.noise(v.co * 2.3)); v.co.y *= daral * (1 + 0.25 * noise.noise(v.co * 2.3 + Vector((5, 0, 0))))
    v.co.z += 0.12 * noise.noise(v.co * 3 + Vector((0, 9, 0)))
me = bpy.data.meshes.new('alev'); bm.to_mesh(me); bm.free(); me.materials.append(M['alev'])
alev = baglan(bpy.data.objects.new('alev', me))
alev.location = alev_m; alev.scale = (0.065, 0.065, 0.17)
for g in ('visible_shadow', 'visible_diffuse', 'visible_volume_scatter'):
    if hasattr(alev, g): setattr(alev, g, False)
miro_parca(alev)
surucu(alev, 'scale', '0.17*(1+0.12*sin(frame*1.9)+0.07*sin(frame*4.3+1))', 2)

# ───────────────────────── ışıklar, gök, sis ─────────────────────────
KAM_Y = -10.0
ay_yon = Vector((-0.12, 1.0, 0.5)).normalized()
ay_ld = bpy.data.lights.new('ay', 'SUN'); ay_ld.energy = 1.1; ay_ld.color = (0.58, 0.7, 1.0); ay_ld.angle = math.radians(0.8)
ay_l = baglan(bpy.data.objects.new('ay', ay_ld))
ay_l.rotation_euler = (-ay_yon).to_track_quat('-Z', 'Y').to_euler()
ay = ilkel('uv_sphere', M['ay'], segments=48, ring_count=24, radius=6.5, location=Vector((0, KAM_Y, 1)) + ay_yon * 430)
for g in ('visible_shadow', 'visible_diffuse', 'visible_volume_scatter'):
    if hasattr(ay, g): setattr(ay, g, False)

ms_ld = bpy.data.lights.new('mesale', 'POINT'); ms_ld.energy = 260; ms_ld.color = (1.0, 0.48, 0.15)
ms_ld.shadow_soft_size = 0.05
ms = baglan(bpy.data.objects.new('mesale', ms_ld)); ms.location = alev_m + Vector((0, 0, 0.02)); miro_parca(ms)
miro.rotation_euler = (0, 0, -YUZ)
bpy.context.view_layer.update()
ALEV = alev.matrix_world.translation.copy()
fc = ms_ld.driver_add('energy'); fc.driver.type = 'SCRIPTED'
fc.driver.expression = '260*(1+0.14*sin(frame*1.7)+0.09*sin(frame*3.9+1.3)+0.05*sin(frame*7.1))'

kp_ld = bpy.data.lights.new('kapi', 'AREA'); kp_ld.energy = 90; kp_ld.color = (1.0, 0.52, 0.2); kp_ld.size = 0.8
kp = baglan(bpy.data.objects.new('kapi_isigi', kp_ld)); kp.location = (kx, on - 0.15, kz0 + 0.95)
kp.rotation_euler = (math.radians(90), 0, 0)

dunya = bpy.data.worlds.new('gece'); sc.world = dunya
try: dunya.use_nodes = True
except Exception: pass
wt = dunya.node_tree; wt.nodes.clear()
wo = wt.nodes.new('ShaderNodeOutputWorld')
tc = N(wt, 'ShaderNodeTexCoord')
yon = cik(tc, 'Generated')
zz = N(wt, 'ShaderNodeSeparateXYZ', Vector=yon)
gok = rampa(wt, cik(zz, 'Z'), [(0.0, (0.03, 0.04, 0.07)), (0.35, (0.012, 0.018, 0.04)), (1.0, (0.004, 0.006, 0.014))])
yil = N(wt, 'ShaderNodeTexVoronoi', Vector=yon, Scale=420.0)
yildiz = rampa(wt, cik(yil, 'Distance'), [(0.0, (1, 1, 1)), (0.035, (0, 0, 0))])
parlak = mat(wt, 'MULTIPLY', cik(yildiz, 'Color'), mat(wt, 'POWER', cik(yil, 'Color'), 3.0))
ayp = N(wt, 'ShaderNodeVectorMath', {'operation': 'DOT_PRODUCT'}, Vector=yon)
soket(ayp, 'Vector').default_value = (0, 0, 0)
ayp.inputs[1].default_value = ay_yon
hale = mat(wt, 'MULTIPLY', mat(wt, 'POWER', mat(wt, 'MAXIMUM', cik(ayp, 'Value'), 0.0), 60.0), 0.08)
renk = N(wt, 'ShaderNodeMix', {'data_type': 'RGBA', 'blend_type': 'ADD'}, Factor=1.0, A=cik(gok, 'Color'), B=(0.0, 0.0, 0.0))
toplam = mat(wt, 'ADD', mat(wt, 'MULTIPLY', parlak, 0.6), hale)
renk2 = N(wt, 'ShaderNodeMix', {'data_type': 'RGBA', 'blend_type': 'ADD'}, Factor=1.0, A=cik(renk, 'Result'),
          B=cik(N(wt, 'ShaderNodeCombineColor', Red=toplam, Green=toplam, Blue=mat(wt, 'MULTIPLY', toplam, 1.15))))
bg = N(wt, 'ShaderNodeBackground', Color=cik(renk2, 'Result'), Strength=1.0)
wt.links.new(cik(bg), soket(wo, 'Surface'))

sis = kutu((0, 38, 4), (32, 120, 12), M['sis'])
sis.display_type = 'BOUNDS'

# ───────────────────────── kameralar ─────────────────────────
def kamera(ad, konum, hedef, mm, odak=None, f=2.8):
    cd = bpy.data.cameras.new(ad); cd.lens = mm; cd.sensor_fit = 'AUTO'; cd.clip_end = 1000
    if odak:
        cd.dof.use_dof = True; cd.dof.focus_distance = odak; cd.dof.aperture_fstop = f
    ob = baglan(bpy.data.objects.new(ad, cd)); ob.location = konum; bak(ob, hedef)
    return ob
# omuz üstü: Miro'nun arkasında, kapıya giden çizgide, biraz sağda
_ileri = Vector((math.sin(YUZ), math.cos(YUZ), 0)); _sag = Vector((_ileri.y, -_ileri.x, 0))
OTS = Vector((FX, FY, 0)) - _ileri * 1.8 + _sag * 0.38
OTS.z = yukseklik(OTS.x, OTS.y) + 1.85
OTS_H = Vector((kx + 0.4, on, 1.4))
KAM = {
    'genis': kamera('genis', (-1.9, KAM_Y, 0.85), (0.6, 12, 4.4), 24),
    'yakin': kamera('yakin', OTS, OTS_H, 32, odak=(OTS_H - OTS).length, f=2.0),
    'cark': kamera('cark', (0.1, 0.6, 0.15), (CX, CY, CZ + 0.2), 28),
}

# ───────────────────────── çizim ayarları ─────────────────────────
r = sc.render
r.engine = 'CYCLES'
r.resolution_x, r.resolution_y, r.resolution_percentage = 1080, 1920, YUZDE
r.fps = 24
r.use_persistent_data = True
r.image_settings.file_format = 'PNG'
if MOTOR == 'eevee':
    for ad in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
        try: r.engine = ad; break
        except Exception: pass
    ee = sc.eevee
    for k, v in dict(taa_render_samples=ORNEK, use_raytracing=True, use_shadows=True, shadow_ray_count=2, shadow_step_count=8,
                     use_volumetric_shadows=True, volumetric_tile_size='4', volumetric_samples=96, volumetric_end=160.0,
                     use_fast_gi=True, fast_gi_method='GLOBAL_ILLUMINATION').items():
        try: setattr(ee, k, v)
        except Exception as e: print('[eevee] ayar yok:', k, e)
    for m in bpy.data.materials:
        if m.name == 'su':
            for k, v in dict(surface_render_method='BLENDED', use_raytrace_refraction=True).items():
                try: setattr(m, k, v)
                except Exception: pass
cy = sc.cycles
cy.device = 'CPU'
cy.samples = ORNEK
cy.use_adaptive_sampling = True
cy.adaptive_threshold = 0.02
cy.use_denoising = True
try: cy.denoiser = 'OPENIMAGEDENOISE'
except Exception: pass
cy.max_bounces, cy.diffuse_bounces, cy.glossy_bounces = 6, 2, 3
cy.transmission_bounces, cy.volume_bounces, cy.transparent_max_bounces = 4, 0, 8
cy.caustics_reflective = cy.caustics_refractive = False
cy.blur_glossy = 1.0
try: cy.use_guiding = True
except Exception: pass
sc.view_settings.view_transform = 'AgX'
for gor in ('AgX - Medium High Contrast', 'Medium High Contrast'):
    try: sc.view_settings.look = gor; break
    except Exception: pass
sc.frame_set(KARE)
print(f'[sahne] kuruldu: {time.time() - t0:.1f} sn · motor {r.engine}')

if BLEND:
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(BLEND))

sureler = {}
for ad in KAMERALAR:
    sc.camera = KAM[ad]
    t = time.time()
    if ANIM:
        a, b = map(int, ANIM.split('-'))
        sc.frame_start, sc.frame_end = a, b
        r.filepath = os.path.join(CIKTI, f'{ad}_####')
        bpy.ops.render.render(animation=True)
        sureler[ad] = round((time.time() - t) / (b - a + 1), 1)
    else:
        r.filepath = os.path.join(CIKTI, f'{ad}.png')
        bpy.ops.render.render(write_still=True)
        sureler[ad] = round(time.time() - t, 1)
    print(f'[cizim] {ad}: {sureler[ad]} sn/kare')
with open(os.path.join(CIKTI, 'sureler.json'), 'w') as f:
    json.dump({'kare_basina_sn': sureler, 'ornek': ORNEK, 'yuzde': YUZDE, 'motor': r.engine}, f)
print(f'[bitti] toplam {time.time() - t0:.1f} sn')
