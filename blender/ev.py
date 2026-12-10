# Stilize (Pixar benzeri) deneme: Kürt evinde sedirde oturan bir erkek ve bir kadın, sohbet ederken.
# Kişiler MakeHuman (mh.py) + abartılı yüz oranları + yüz ifadesi birimleri + kemik pozu; mekân koddan; Cycles (bulut).
# Bulutta: node araclar/bulut.mjs blender blender/ev.py "--kamera ikili,erkek,kadin --ornek 128" 5.2.5 evet
import bpy, bmesh, sys, os, math, time, random, json
from mathutils import Vector, Matrix
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
import mh
from mh import yaz, yonlendir, dondur, el_kapa, avuc, bak, dunya, boya, boya_duz, abart, sac_kur, kas_kur, ten_stilize, kirp, cene, kas_kaldir

arg = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def sec(ad, v): return arg[arg.index(f'--{ad}') + 1] if f'--{ad}' in arg else v
KAMERALAR = [k for k in sec('kamera', 'ikili,erkek,kadin').split(',') if k]
ORNEK = int(sec('ornek', '128'))
YUZDE = int(sec('yuzde', '100'))
ANIM = sec('anim', '')                       # 'a-b': kare aralığı (24 kare/sn); boşsa duran kareler
PARCA = sec('parca', '0/1'); PI, PN = map(int, PARCA.split('/'))
CIKTI = os.path.abspath(sec('cikti', 'out/blender')); os.makedirs(CIKTI, exist_ok=True)
t0 = time.time()
mh.hazirla(sec('varlik', ''))
sc = bpy.context.scene

# ───────────────────────── kişiler ─────────────────────────
# koyu kahve iri iris, sıcak ak (MPFB procedural_eyes); Pixar gözü: iris büyük, ak az
GOZ_E = {'IrisMajorColor': [0.2, 0.085, 0.03, 1], 'IrisMinorColor': [0.07, 0.03, 0.012, 1], 'IrisSection4Color': [0.02, 0.01, 0.006, 1],
         'IrisToEyeWhiteRelation': 0.42, 'PupilSize': 0.34, 'EyeWhiteColor': [0.9, 0.86, 0.82, 1], 'Clearcoat': 1.0, 'Clearcoat Roughness': 0.02}
GOZ_K = dict(GOZ_E, IrisMajorColor=[0.3, 0.14, 0.045, 1], IrisMinorColor=[0.1, 0.045, 0.015, 1], IrisToEyeWhiteRelation=0.44)
ERKEK = dict(
    phenotype=dict(gender=1.0, age=0.5, muscle=0.45, weight=0.4, proportions=0.35, height=0.75, cupsize=0.5, firmness=0.5,
                   race=dict(caucasian=0.78, asian=0.08, african=0.14)),
    targets={
        # stil: güçlü geniş çene, büyük yuvarlak burun, iri göz, dolgun yanak (sıcak, güven veren "baba" yüzü)
        'head-round': 0.35, 'head-square': 0.25, 'head-scale-vert-incr': 0.2,
        'l-eye-scale-incr': 1.0, 'r-eye-scale-incr': 1.0,
        'nose-scale-vert-incr': 0.7, 'nose-scale-depth-incr': 0.6, 'nose-scale-horiz-incr': 0.5, 'nose-volume-incr': 0.9,
        'nose-point-width-incr': 0.9, 'nose-flaring-incr': 0.3, 'nose-hump-incr': 0.2,
        'l-ear-scale-incr': 0.7, 'r-ear-scale-incr': 0.7, 'l-ear-flap-incr': 0.4, 'r-ear-flap-incr': 0.4,
        'chin-width-incr': 0.5, 'chin-prominent-incr': 0.35, 'chin-height-incr': 0.2,
        'mouth-scale-horiz-incr': 0.3, 'mouth-lowerlip-volume-incr': 0.3, 'l-cheek-volume-incr': 0.3, 'r-cheek-volume-incr': 0.3,
        'eyebrows-angle-up': 0.2,
        # ifade: sıcak gülümseme, tek kaş biraz yukarıda (anlatıyor), göz açık
        'mouth-corner-puller': 0.5, 'eye-left-opened-up': 0.3, 'eye-right-opened-up': 0.3, 'eyebrows-left-up': 0.45, 'eyebrows-right-up': 0.2,
        'mouth-open': 0.12,
    },
    skin=('young_caucasian_male', 'middleage_caucasian_male'), eyes=('high-poly',), eyebrows=('eyebrow001',), eyelashes=('eyelashes01',),
    teeth=('teeth_base',), tongue=('tongue01',), hair=None, clothes=['male_casualsuit03', 'shoes01'], goz=GOZ_E,
)
KADIN = dict(
    phenotype=dict(gender=0.0, age=0.45, muscle=0.4, weight=0.5, proportions=0.6, height=0.4, cupsize=0.45, firmness=0.5,
                   race=dict(caucasian=0.78, asian=0.08, african=0.14)),
    targets={
        'head-round': 0.5, 'head-scale-vert-incr': 0.25, 'head-scale-horiz-incr': 0.15,
        'l-eye-scale-incr': 1.0, 'r-eye-scale-incr': 1.0,
        'nose-scale-vert-decr': 0.3, 'nose-scale-horiz-decr': 0.2, 'nose-point-up': 0.4,
        'l-cheek-volume-incr': 0.5, 'r-cheek-volume-incr': 0.5, 'chin-width-decr': 0.2,
        'mouth-upperlip-volume-incr': 0.3, 'mouth-lowerlip-volume-incr': 0.4,
        'mouth-corner-puller': 0.7, 'eye-left-opened-up': 0.25, 'eye-right-opened-up': 0.25, 'eyebrows-left-inner-up': 0.3, 'eyebrows-right-inner-up': 0.3,
    },
    skin=('young_caucasian_female',), eyes=('high-poly',), eyebrows=('eyebrow009', 'eyebrow006'), eyelashes=('eyelashes02',),
    teeth=('teeth_base',), tongue=('tongue01',), hair=None, clothes=['female_elegantsuit01', 'shoes02'], goz=GOZ_K,
)
g_e, r_e = mh.kur(ERKEK, 'Ferzende')
g_k, r_k = mh.kur(KADIN, 'Nesrin')
yaz('kişiler kuruldu', f'{time.time() - t0:.0f} sn')
# karikatür abartısı (MakeHuman sınırı 1'in ötesi), kıyafet/saç/göz yeniden oturtulur
abart(g_e, {'nose-volume-incr': 1.3, 'nose-point-width-incr': 1.4, 'nose-scale-vert-incr': 1.1, 'chin-width-incr': 0.9,
            'l-eye-scale-incr': 1.5, 'r-eye-scale-incr': 1.5})
abart(g_k, {'l-eye-scale-incr': 1.65, 'r-eye-scale-incr': 1.65, 'head-round': 0.9, 'l-cheek-volume-incr': 0.9, 'r-cheek-volume-incr': 0.9,
            'nose-scale-vert-decr': 0.6, 'nose-scale-horiz-decr': 0.4})
yaz('abartıldı', f'{time.time() - t0:.0f} sn')
# ten: dokunun lekeleri bastırılır, sıcak düz ton (doğrusal renk), gözenek kabartısı yok
ten_stilize(g_e, (0.6, 0.33, 0.2), duzle=0.55, puruz=0.5)
ten_stilize(g_k, (0.78, 0.47, 0.33), duzle=0.55, puruz=0.45)
# stilize saç ve kaş (MakeHuman saçı/kaş kartı yerine): dinlenme duruşunda kurulur
sac_kur(g_e, r_e, 'daginik', (0.035, 0.021, 0.013), tohum=1, adet=210)
sac_kur(g_k, r_k, 'topuz', (0.045, 0.02, 0.012), tohum=2, adet=200)
kas_kur(g_e, r_e, (0.03, 0.02, 0.012), 1.15)
kas_kur(g_k, r_k, (0.05, 0.025, 0.015), 0.7)
yaz('saç ve kaş', f'{time.time() - t0:.0f} sn')
for o in mh.parcalar(r_e, g_e):
    if 'casualsuit' in o.name: boya_duz(o, (0.05, 0.055, 0.07), 0.12)   # koyu düz gömlek, çizgisiz
for o in mh.parcalar(r_k, g_k):
    if 'elegantsuit' in o.name: boya_duz(o, (0.42, 0.07, 0.09), 0.12)  # kadının bluz ve eteği: düz nar kırmızısı

# Pixar oranı: baş biraz büyük
for r in (r_e, r_k):
    pb = r.pose.bones.get('head')
    if pb: pb.scale = (1.17, 1.17, 1.17)

# ───────────────────────── pozlar (iskelet uzayı: x sol, -y ön, z yukarı) ─────────────────────────
def oturt(r, bacak_ac=0.08):
    for yan, s in (('L', 1), ('R', -1)):
        yonlendir(r, f'upperleg01.{yan}', (s * bacak_ac, -1, -0.08))
        yonlendir(r, f'lowerleg01.{yan}', (s * 0.03, 0.08, -1))
        yonlendir(r, f'foot.{yan}', (s * 0.05, -0.9, -0.45))
    dondur(r, 'spine05', (1, 0, 0), -6)   # sırt minderlere hafif yaslı
    dondur(r, 'spine03', (1, 0, 0), 4)

oturt(r_e, 0.06)
# erkek: sağ eliyle anlatıyor (avuç dışa açık), sol ön kolu dizinde
yonlendir(r_e, 'upperarm01.R', (-0.35, -0.35, -0.87))
yonlendir(r_e, 'lowerarm01.R', (-0.2, -0.55, 0.81))
dondur(r_e, 'wrist.R', (0, 0, 1), -20)
el_kapa(r_e, 'R', 0.12, 0.3)
yonlendir(r_e, 'upperarm01.L', (0.18, -0.2, -0.96))
yonlendir(r_e, 'lowerarm01.L', (0.05, -0.95, -0.3))
el_kapa(r_e, 'L', 0.45)
dondur(r_e, 'spine03', (0, 1, 0), 4)   # anlatırken hafif yana eğik

oturt(r_k, 0.03)
# kadın: iki eliyle kucağında istikan tutuyor
yonlendir(r_k, 'upperarm01.L', (0.12, -0.32, -0.94))
yonlendir(r_k, 'lowerarm01.L', (-0.45, -0.88, 0.15))
yonlendir(r_k, 'upperarm01.R', (-0.12, -0.32, -0.94))
yonlendir(r_k, 'lowerarm01.R', (0.45, -0.88, 0.15))
el_kapa(r_k, 'L', 0.55); el_kapa(r_k, 'R', 0.55)

# ───────────────────────── mekân ─────────────────────────
def malz(ad):
    m = bpy.data.materials.new(ad)
    try: m.use_nodes = True
    except Exception: pass
    nt = m.node_tree; p = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    return m, nt, p
def duz(ad, renk, pr=0.7, **ek):
    m, nt, p = malz(ad); p.inputs['Base Color'].default_value = (*renk, 1); p.inputs['Roughness'].default_value = pr
    for k, v in ek.items(): p.inputs[k].default_value = v
    return m
def gurultulu(ad, r1, r2, olcek=3.0, pr=0.8, tampon=0.15):
    m, nt, p = malz(ad)
    tc = nt.nodes.new('ShaderNodeTexCoord'); n = nt.nodes.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value = olcek; n.inputs['Detail'].default_value = 8
    nt.links.new(tc.outputs['Object'], n.inputs['Vector'])
    r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*r1, 1); r.color_ramp.elements[1].color = (*r2, 1)
    nt.links.new(n.outputs['Fac'], r.inputs['Fac']); nt.links.new(r.outputs['Color'], p.inputs['Base Color'])
    b = nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = tampon
    nt.links.new(n.outputs['Fac'], b.inputs['Height']); nt.links.new(b.outputs['Normal'], p.inputs['Normal'])
    p.inputs['Roughness'].default_value = pr
    return m
def tahta(ad, r1, r2, olcek=2.0):
    m, nt, p = malz(ad)
    tc = nt.nodes.new('ShaderNodeTexCoord'); w = nt.nodes.new('ShaderNodeTexWave')
    w.wave_type = 'BANDS'; w.bands_direction = 'X'; w.inputs['Scale'].default_value = olcek; w.inputs['Distortion'].default_value = 6; w.inputs['Detail'].default_value = 4
    nt.links.new(tc.outputs['Object'], w.inputs['Vector'])
    r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*r1, 1); r.color_ramp.elements[1].color = (*r2, 1)
    nt.links.new(w.outputs['Fac'], r.inputs['Fac']); nt.links.new(r.outputs['Color'], p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = 0.55
    return m

def kilim_resmi(ad, en=256, boy=512, tohum=1):
    """Kilim deseni: kenar şeritleri, ortada iç içe baklavalar, zikzaklar (kırmızı, lacivert, krem, turuncu)."""
    import numpy as np
    R = [(0.55, 0.08, 0.06), (0.08, 0.1, 0.28), (0.9, 0.82, 0.66), (0.85, 0.42, 0.1), (0.2, 0.32, 0.18)]
    y, x = np.mgrid[0:boy, 0:en]
    u = x / en; v = y / boy
    img = np.zeros((boy, en, 3)); img[:] = R[0]
    kenar = (u < 0.08) | (u > 0.92) | (v < 0.05) | (v > 0.95)
    img[kenar] = R[1]
    zik = (np.abs(((v * 40) % 2) - 1) * 0.04 + 0.1 > u) & (u > 0.08) | (u > 0.9 - np.abs(((v * 40) % 2) - 1) * 0.04) & (u < 0.92)
    img[zik] = R[2]
    for i, vc in enumerate(np.linspace(0.2, 0.8, 3)):
        d = np.abs(u - 0.5) / 0.32 + np.abs(v - vc) / 0.13
        img[(d < 1.0) & (d > 0.78)] = R[2]
        img[(d < 0.78) & (d > 0.55)] = R[1 if i % 2 else 3]
        img[(d < 0.55) & (d > 0.35)] = R[2]
        img[d < 0.35] = R[4 if i % 2 else 1]
    gr = np.random.default_rng(tohum).random((boy, en, 1)) * 0.08 + 0.92
    img = img * gr
    rgba = np.concatenate([img, np.ones((boy, en, 1))], axis=2)[::-1].astype(np.float32)
    im = bpy.data.images.new(ad, en, boy); im.pixels.foreach_set(rgba.ravel())

    return im
def kilim_malz(ad, tohum=1, olcek=(1, 1)):
    m, nt, p = malz(ad)
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = kilim_resmi(ad + '_r', tohum=tohum); t.interpolation = 'Cubic'
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (*olcek, 1)
    nt.links.new(tc.outputs['UV'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], t.inputs['Vector'])
    nt.links.new(t.outputs['Color'], p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = 0.95
    try: p.inputs['Sheen Weight'].default_value = 0.6
    except Exception: pass
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 400
    b = nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = 0.25
    nt.links.new(n.outputs['Fac'], b.inputs['Height']); nt.links.new(b.outputs['Normal'], p.inputs['Normal'])
    return m

SIVA = gurultulu('siva', (0.3, 0.2, 0.12), (0.42, 0.29, 0.18), 2.5, 0.9, 0.12)
TAHTA = tahta('tahta', (0.22, 0.12, 0.06), (0.42, 0.26, 0.13), 1.5)
KIRIS = tahta('kiris', (0.12, 0.07, 0.04), (0.26, 0.16, 0.09), 0.8)
KILIM1, KILIM2, KILIM3 = kilim_malz('kilim1', 1), kilim_malz('kilim2', 2), kilim_malz('kilim3', 3, (1, 2))
BAKIR = duz('bakir', (0.78, 0.42, 0.24), 0.28, **{'Metallic': 1.0})
CAM = duz('cam', (0.95, 0.95, 0.95), 0.02, **{'Transmission Weight': 1.0, 'IOR': 1.45})
CAY = duz('cay', (0.55, 0.12, 0.03), 0.05, **{'Transmission Weight': 0.9, 'IOR': 1.33})
PERDE = duz('perde', (0.92, 0.86, 0.72), 0.9, **{'Transmission Weight': 0.0})

def kutu(ad, merkez, boyut, m, pah=0.0, yumusat=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=merkez)
    o = bpy.context.active_object; o.name = ad; o.scale = boyut
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(m)
    if pah: mm = o.modifiers.new('pah', 'BEVEL'); mm.width = pah; mm.segments = 3
    if yumusat: s = o.modifiers.new('yum', 'SUBSURF'); s.levels = s.render_levels = yumusat
    try: o.data.shade_smooth()
    except Exception: pass
    # kutu UV'si: her yüz 0-1 (kilim deseni minderlere oturur)
    return o
def silindir(ad, merkez, r, h, m, v=48):
    bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=h, location=merkez)
    o = bpy.context.active_object; o.name = ad; o.data.materials.append(m)
    try: o.data.shade_smooth()
    except Exception: pass
    return o

ODA = dict(x0=-2.2, x1=2.4, y0=-3.8, y1=1.25, h=2.75)
kutu('zemin', (0.1, -1.3, -0.05), (4.8, 5.3, 0.1), TAHTA)
kutu('tavan', (0.1, -1.3, ODA['h'] + 0.05), (4.8, 5.3, 0.1), SIVA)
kutu('arka', (0.1, ODA['y1'] + 0.08, 1.4), (4.8, 0.16, 2.9), SIVA)
kutu('sag', (ODA['x1'] + 0.08, -1.3, 1.4), (0.16, 5.3, 2.9), SIVA)
kutu('on', (0.1, ODA['y0'] - 0.08, 1.4), (4.8, 0.16, 2.9), SIVA)
# sol duvar: pencere boşluklu (pencere y -0.9…0.3, z 0.9…2.1)
PX = ODA['x0'] - 0.08
kutu('sol1', (PX, -2.35, 1.4), (0.16, 2.9, 2.9), SIVA)
kutu('sol2', (PX, 0.775, 1.4), (0.16, 0.95, 2.9), SIVA)
kutu('sol3', (PX, -0.3, 0.45), (0.16, 1.2, 0.9), SIVA)
kutu('sol4', (PX, -0.3, 2.43), (0.16, 1.2, 0.66), SIVA)
kutu('pervaz', (PX + 0.12, -0.3, 0.88), (0.12, 1.3, 0.05), TAHTA)
for yy in (-0.9, -0.3, 0.3): kutu(f'kayit{yy}', (PX, yy, 1.5), (0.06, 0.05, 1.2), TAHTA)
kutu('kayitY', (PX, -0.3, 1.5), (0.06, 1.2, 0.05), TAHTA)
kutu('perde', (PX + 0.15, 0.42, 1.55), (0.04, 0.32, 1.4), PERDE, yumusat=1)
for i in range(5): kutu(f'kiris{i}', (-1.9 + i * 1.0, -1.3, ODA['h'] - 0.08), (0.16, 5.3, 0.16), KIRIS, pah=0.02)
kutu('halı', (0.1, -0.6, 0.004), (3.2, 2.1, 0.008), KILIM3)
# sedir: tahta çerçeve + oturma minderi + arkalık minderleri
kutu('sedir', (0.1, 0.85, 0.17), (3.4, 0.75, 0.34), TAHTA, pah=0.02)
kutu('minder', (0.1, 0.85, 0.38), (3.36, 0.72, 0.1), KILIM1, pah=0.04, yumusat=2)
for i, x in enumerate((-1.2, -0.4, 0.4, 1.2)):
    k = kutu(f'yastik{i}', (x + 0.1, 1.12, 0.7), (0.78, 0.2, 0.52), KILIM2 if i % 2 else KILIM1, pah=0.08, yumusat=2)
    k.rotation_euler.x = math.radians(-8)
kutu('duvarKilimi', (0.1, ODA['y1'] - 0.005, 2.0), (1.1, 0.01, 0.6), KILIM2)
# sini (alçak sehpa) + istikanlar + çaydanlık
silindir('siniAyak', (0.0, -0.05, 0.14), 0.1, 0.28, TAHTA)
silindir('sini', (0.0, -0.05, 0.29), 0.34, 0.02, BAKIR, 64)
def istikan(ad, konum, dolu=True):
    x, y, z = konum
    silindir(ad + 'Tabak', (x, y, z + 0.005), 0.05, 0.008, BAKIR, 32).name = ad + 'Tabak'
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.026, depth=0.075, location=(x, y, z + 0.047))
    o = bpy.context.active_object; o.name = ad; o.data.materials.append(CAM)
    sm = o.modifiers.new('kalin', 'SOLIDIFY'); sm.thickness = 0.002
    parca = [bpy.data.objects[ad + 'Tabak'], o]
    if dolu: parca.append(silindir(ad + 'Cay', (x, y, z + 0.035), 0.023, 0.05, CAY, 32))
    return parca
istikan('istikan1', (-0.16, -0.12, 0.3)); istikan('istikan2', (0.12, 0.06, 0.3)); istikan('istikan3', (0.18, -0.18, 0.3), False)
caydanlik = silindir('caydanlik', (-0.05, 0.1, 0.385), 0.08, 0.15, BAKIR, 48)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.05, location=(-0.05, 0.1, 0.47)); o = bpy.context.active_object; o.data.materials.append(BAKIR)
# sağ duvarda raf ve bakır kaplar
kutu('raf', (ODA['x1'] - 0.12, -0.6, 1.6), (0.24, 1.4, 0.04), TAHTA)
for i in range(4): silindir(f'kap{i}', (ODA['x1'] - 0.12, -1.1 + i * 0.32, 1.7 + (i % 2) * 0.03), 0.07 + (i % 2) * 0.02, 0.16 + (i % 2) * 0.06, BAKIR)

LX, LZ = 1.3, 1.32
kutu('lambaRaf', (LX, ODA['y1'] - 0.09, LZ - 0.02), (0.36, 0.18, 0.03), TAHTA, pah=0.006)
PIRINC = duz('pirinc', (0.75, 0.52, 0.22), 0.3, **{'Metallic': 1.0})
silindir('lambaGovde', (LX, ODA['y1'] - 0.1, LZ + 0.03), 0.045, 0.06, PIRINC)
silindir('lambaSise', (LX, ODA['y1'] - 0.1, LZ + 0.13), 0.028, 0.14, CAM)
alev = duz('alev', (1.0, 0.6, 0.25), 0.5); ap = next(n for n in alev.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
ap.inputs['Emission Color'].default_value = (1.0, 0.55, 0.2, 1); ap.inputs['Emission Strength'].default_value = 40
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.009, location=(LX, ODA['y1'] - 0.1, LZ + 0.11)); o = bpy.context.active_object
o.scale = (1, 1, 1.9); o.data.materials.append(alev)
ld = bpy.data.lights.new('lamba', 'POINT'); ld.energy = 7; ld.color = (1.0, 0.62, 0.3); ld.shadow_soft_size = 0.02
lo = bpy.data.objects.new('lamba', ld); sc.collection.objects.link(lo); lo.location = (LX, ODA['y1'] - 0.14, LZ + 0.11)

# ───────────────────────── kişileri sedire yerleştir ─────────────────────────
OTURAK = 0.43
def yerlestir(r, x, aci):
    r.rotation_euler = (0, 0, math.radians(aci)); mh.guncelle()
    kalca = (dunya(r, 'upperleg01.L') + dunya(r, 'upperleg01.R')) / 2
    hedef = Vector((x, 0.86, OTURAK + 0.1))
    r.location += hedef - kalca; mh.guncelle()
yerlestir(r_e, -0.4, 26)
yerlestir(r_k, 0.42, -28)
# bakışlar: birbirlerinin yüzüne
yuz_e = dunya(r_e, 'head') + Vector((0, 0, 0.12)); yuz_k = dunya(r_k, 'head') + Vector((0, 0, 0.1))
bak(r_e, yuz_k, 0.75); bak(r_k, yuz_e, 0.7)
dondur(r_k, 'head', (0, 1, 0), -7)     # kadın başını hafif yana eğmiş
# istikan kadının avucunda
av = (avuc(r_k, 'L') + avuc(r_k, 'R')) / 2
for o in istikan('elistikan', (av.x, av.y, av.z - 0.03)):
    mh.guncelle(); w = o.matrix_world.copy()
    o.parent = r_k; o.parent_type = 'BONE'; o.parent_bone = 'wrist.L'; o.matrix_world = w
mh.guncelle()

# ───────────────────────── ışık ─────────────────────────
dunya_ = bpy.data.worlds.new('gok'); sc.world = dunya_
try: dunya_.use_nodes = True
except Exception: pass
bg = next(n for n in dunya_.node_tree.nodes if n.type == 'BACKGROUND')
bg.inputs[0].default_value = (0.55, 0.72, 1.0, 1); bg.inputs[1].default_value = 0.22
gunes = bpy.data.lights.new('gunes', 'SUN'); gunes.energy = 3.0; gunes.color = (1.0, 0.78, 0.55); gunes.angle = math.radians(1.5)
go = bpy.data.objects.new('gunes', gunes); sc.collection.objects.link(go)
go.rotation_euler = (Vector((0.9, -0.15, -0.55))).to_track_quat('-Z', 'Y').to_euler()   # pencereden içeri, aşağı doğru
portal = bpy.data.lights.new('portal', 'AREA'); portal.size = 1.2; portal.size_y = 1.2; portal.shape = 'RECTANGLE'
try: portal.cycles.is_portal = True
except Exception: pass
po = bpy.data.objects.new('portal', portal); sc.collection.objects.link(po)
po.location = (PX, -0.3, 1.5); po.rotation_euler = (0, math.radians(-90), 0)
# film ışığı: yüzlere sıcak yumuşak ana ışık, siluetleri ayıran iki arka ışık, soğuk hafif dolgu
yE = dunya(r_e, 'head') + Vector((0, 0, 0.08)); yK = dunya(r_k, 'head') + Vector((0, 0, 0.08)); yO = (yE + yK) / 2
def alan_isik(ad, konum, hedef, enerji, boyut, renk):
    d = bpy.data.lights.new(ad, 'AREA'); d.energy = enerji; d.size = boyut; d.color = renk
    o = bpy.data.objects.new(ad, d); sc.collection.objects.link(o); o.location = konum
    o.rotation_euler = (Vector(hedef) - Vector(konum)).to_track_quat('-Z', 'Y').to_euler(); return o
# film ışığı bağlama: ana ve arka ışıklar YALNIZ kişileri aydınlatır (duvarda leke yok, arka plan yüzlerden koyu kalır)
KISILER = bpy.data.collections.new('kisiler')
for o in bpy.data.objects:
    if o.type == 'MESH' and (o in (g_e, g_k) or o.parent in (r_e, r_k, g_e, g_k)): KISILER.objects.link(o)
yaz('ışık bağlanan nesne', len(KISILER.objects))
for lo_ in (alan_isik('ana', (-1.3, -1.25, 2.15), yO + Vector((0, 0, -0.15)), 95, 0.9, (1.0, 0.84, 0.68)),
            alan_isik('arkaE', (-1.15, 1.05, 1.95), yE, 35, 0.4, (1.0, 0.8, 0.6)),
            alan_isik('arkaK', (1.45, 1.1, 1.85), yK, 30, 0.4, (0.78, 0.86, 1.0))):
    try: lo_.light_linking.receiver_collection = KISILER
    except Exception as e: yaz('ışık bağlama olmadı', e)
alan_isik('dolgu', (1.2, -2.2, 1.0), yO, 6, 2.0, (0.8, 0.87, 1.0))
alan_isik('oda', (0.1, -1.2, 2.6), (0.1, -0.6, 0.0), 45, 2.5, (1.0, 0.8, 0.6))   # odaya yumuşak tavan ışığı

# ───────────────────────── kameralar ─────────────────────────
def kamera(ad, konum, hedef, mm, odak, f=2.2):
    cd = bpy.data.cameras.new(ad); cd.lens = mm; cd.sensor_fit = 'AUTO'
    cd.dof.use_dof = True; cd.dof.focus_distance = (Vector(odak) - Vector(konum)).length; cd.dof.aperture_fstop = f
    o = bpy.data.objects.new(ad, cd); sc.collection.objects.link(o); o.location = konum
    o.rotation_euler = (Vector(hedef) - Vector(konum)).to_track_quat('-Z', 'Y').to_euler()
    return o
yuz_e = dunya(r_e, 'head') + Vector((0, -0.03, 0.1)); yuz_k = dunya(r_k, 'head') + Vector((0, -0.03, 0.09))
orta = (yuz_e + yuz_k) / 2
KAM = {
    'ikili': kamera('ikili', (0.02, -1.8, 1.0), orta + Vector((0, 0, -0.26)), 33, orta, 2.8),
    'erkek': kamera('erkek', yuz_k + Vector((0.2, -0.85, -0.04)), yuz_e + Vector((0, 0, -0.08)), 55, yuz_e, 2.0),
    'kadin': kamera('kadin', yuz_e + Vector((-0.25, -0.85, -0.05)), yuz_k + Vector((0, 0, -0.08)), 55, yuz_k, 2.0),
}

# ───────────────────────── çizim ─────────────────────────
r = sc.render
r.engine = 'CYCLES'; r.resolution_x, r.resolution_y, r.resolution_percentage = 1080, 1920, YUZDE
r.image_settings.file_format = 'PNG'
cy = sc.cycles
cy.device = 'CPU'; cy.samples = ORNEK; cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.015
cy.use_denoising = True
try: cy.denoiser = 'OPENIMAGEDENOISE'
except Exception: pass
cy.max_bounces, cy.diffuse_bounces, cy.glossy_bounces, cy.transmission_bounces = 10, 4, 3, 8
cy.transparent_max_bounces = 48; cy.caustics_reflective = cy.caustics_refractive = False; cy.blur_glossy = 1.0
sc.view_settings.view_transform = 'AgX'
for gor in ('AgX - Medium High Contrast', 'Medium High Contrast', 'AgX - Punchy'):
    try: sc.view_settings.look = gor; break
    except Exception: pass
sc.view_settings.exposure = 0.0
yaz('sahne hazır', f'{time.time() - t0:.0f} sn')
sureler = {}
if not ANIM:
    for ad in KAMERALAR[PI::PN]:
        sc.camera = KAM[ad]; r.filepath = os.path.join(CIKTI, f'ev-{ad}.png')
        t = time.time(); bpy.ops.render.render(write_still=True); sureler[ad] = round(time.time() - t)
        yaz(f'{ad}: {sureler[ad]} sn')
else:
    # ───────────── canlandırma (24 kare/sn): üç çekim ─────────────
    # 0–2 sn ikili (Ferzende anlatıyor, el hareketi; Nesrin dinliyor) · 2–4 sn Ferzende yakın (kaş kalkar, göz kırpar)
    # 4–6 sn Nesrin yakın: kahkaha (çene, baş geriye, gözler kısılır). Her kare pozdan bağımsız kurulur: parçalar paralel çizilir.
    FPS = 24
    a, b = map(int, ANIM.split('-'))
    TE, TK = mh.taban_kaydet(r_e), mh.taban_kaydet(r_k)
    def yumusak(g): g = max(0.0, min(1.0, g)); return g * g * (3 - 2 * g)
    def tepe(t, t0, t1, y=0.18):
        if t <= t0 or t >= t1: return 0.0
        return yumusak(min((t - t0) / y, (t1 - t) / y))
    def kirpma(t, anlar, sure=0.17):
        for an in anlar:
            u = (t - an) / sure
            if 0 <= u <= 1: return yumusak(u / 0.3) if u < 0.3 else (1.0 if u < 0.45 else yumusak(1 - (u - 0.45) / 0.55))
        return 0.0
    S = lambda f, t, faz=0.0: math.sin(2 * math.pi * f * t + faz)
    def poz_e(t):
        konus = tepe(t, 0.15, 3.95, 0.2)
        hece = 0.5 + 0.5 * S(3.4, t, 1.2 * S(0.9, t))
        cene(r_e, konus * (0.2 + 0.8 * hece ** 1.5) + 0.3 * tepe(t, 4.4, 6.2) * (0.5 + 0.5 * S(4.5, t)), 13)
        dondur(r_e, 'spine03', (1, 0, 0), 1.0 * S(0.27, t) + 2.5 * konus)
        dondur(r_e, 'upperarm01.R', (0, 1, 0), 6 * S(0.6, t) * (0.3 + 0.7 * konus))
        dondur(r_e, 'lowerarm01.R', (1, 0, 0), -9 * S(0.6, t, 0.8) * konus)
        dondur(r_e, 'wrist.R', (0, 0, 1), 14 * S(1.2, t) * konus)
        dondur(r_e, 'neck02', (0, 0, 1), 3 * S(0.35, t, 0.5))
        dondur(r_e, 'head', (1, 0, 0), 2.5 * S(1.7, t) * konus - 3 * tepe(t, 4.4, 6.2))
        kas_kaldir(r_e, tepe(t, 0.9, 1.6) + tepe(t, 2.5, 3.2), -8)
        kirp(r_e, kirpma(t, [1.75, 3.45, 5.3]), 27)
    def poz_k(t):
        gul = tepe(t, 4.25, 6.6, 0.25)
        zip_ = 0.5 + 0.5 * S(4.5, t)
        dondur(r_k, 'spine03', (1, 0, 0), 0.8 * S(0.25, t, 1.0) + 1.6 * gul * S(4.5, t))
        dondur(r_k, 'head', (1, 0, 0), 5 * tepe(t, 2.0, 2.7) - 6 * gul)
        dondur(r_k, 'neck02', (0, 0, 1), -2 * S(0.3, t))
        cene(r_k, gul * (0.45 + 0.4 * zip_), 14)
        kas_kaldir(r_k, 0.6 * gul, -6)
        kirp(r_k, gul, 6, -10)                        # gülerken gözler kısılır (alt kapak yukarı)
        kirp(r_k, kirpma(t, [0.9, 3.1]), 26)
    CEKIM = [(0.0, 'ikili', 0.12), (2.0, 'erkek', 0.05), (4.0, 'kadin', 0.05)]   # (başlangıç, kamera, ileri itme m)
    TABAN_KAM = {ad: (KAM[ad].location.copy(), (KAM[ad].matrix_world.to_3x3() @ Vector((0, 0, -1))).normalized(), KAM[ad].data.dof.focus_distance)
                 for _, ad, _ in CEKIM}
    def kamera_ayar(t):
        bas, ad, it = [c for c in CEKIM if c[0] <= t][-1]
        u = yumusak((t - bas) / 2.0) * 0.6 + (t - bas) / 2.0 * 0.4
        konum, yon, odak = TABAN_KAM[ad]
        KAM[ad].location = konum + yon * (it * u); KAM[ad].data.dof.focus_distance = odak - it * u
        sc.camera = KAM[ad]
    r.use_persistent_data = True
    kareler = [f for f in range(a, b + 1) if (f - a) % PN == PI]
    yaz('kareler', kareler)
    for f in kareler:
        t = f / FPS
        mh.taban_yukle(r_e, TE); mh.taban_yukle(r_k, TK); mh.guncelle()
        poz_e(t); poz_k(t); kamera_ayar(t); mh.guncelle()
        r.filepath = os.path.join(CIKTI, f'kare_{f - a:04d}.png')
        t1 = time.time(); bpy.ops.render.render(write_still=True); sureler[f] = round(time.time() - t1)
        yaz(f'kare {f}: {sureler[f]} sn')
json.dump({'sn': sureler, 'ornek': ORNEK, 'yuzde': YUZDE}, open(os.path.join(CIKTI, f'sureler-{PI}.json'), 'w'))
yaz('bitti', f'{time.time() - t0:.0f} sn')
