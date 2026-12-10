# Stilize (Pixar benzeri) deneme: Kürt evinde sedirde oturan bir erkek ve bir kadın, sohbet ederken.
# Kişiler MakeHuman (mh.py) + abartılı yüz oranları + yüz ifadesi birimleri + kemik pozu; mekân koddan; Cycles (bulut).
# Bulutta: node araclar/bulut.mjs blender blender/ev.py "--kamera ikili,erkek,kadin --ornek 48 --yuzde 50" 5.2.5 evet 3
# Sesli diyalog (blender/ev-diyalog.json, araclar/ev-diyalog-zaman.py): "--diyalog 0-379 --ornek 32 --yuzde 70" … 20
# Oyunculuk: blender/oyun.py (motor) + blender/gerew_oyun.py (oyun planı). Hızlı bakış: "--diyalog 0-379 --adim 3 --onizleme" … 10
#   (saçsız, düşük çözünürlük, kare başına birkaç sn). Poz denetimi: "--sahne test --kamera ikili --an 1.8,3.8,5.8,7.8,9.8,11.8 --onizleme"
# Duran kare diyalogun bir anında: "--kamera oto --an 3.5,14.5" (oto = o andaki çekimin kamerası; içe geçme ölçümü sureler-N.json'a)
import bpy, bmesh, sys, os, math, time, random, json
from mathutils import Vector, Matrix
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
import mh, carpisma, heykel, sac2, oyun, gerew_oyun
import numpy as np
from mh import yaz, yonlendir, dondur, el_kapa, avuc, bak, dunya, boya, boya_duz, abart, sac_kur, kas_kur, ten_stilize, kirp, cene, kas_kaldir

arg = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def sec(ad, v): return arg[arg.index(f'--{ad}') + 1] if f'--{ad}' in arg else v
KAMERALAR = [k for k in sec('kamera', 'ikili,erkek,kadin').split(',') if k]
ORNEK = int(sec('ornek', '128'))
YUZDE = int(sec('yuzde', '100'))
DIYALOG = sec('diyalog', '')                 # 'a-b': diyalog kareleri (24 kare/sn); boşsa duran kareler
AN = [float(x) for x in sec('an', '').split(',') if x]   # duran kareler için diyalog zamanları (sn)
ONIZLEME = '--onizleme' in arg                             # hızlı bakış: saç telleri yok, az örnek, küçük kare
ADIM = int(sec('adim', '1'))                               # diyalogda her ADIM karede bir çiz (önizleme)
SAHNE = sec('sahne', 'gerew')                              # oyun planı: gerew | test (poz denetimi)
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
        # karikatür (kodla yontulacak: burun, kulak, kaş kemeri, uzun alt yüz — heykel.heykel): burada yalnız kafa biçimi
        'head-oval': 0.4, 'head-scale-vert-incr': 0.3, 'head-scale-horiz-decr': 0.1,
        'l-eye-scale-incr': 0.6, 'r-eye-scale-incr': 0.6, 'nose-point-width-incr': 0.6, 'nose-flaring-incr': 0.4,
        'l-ear-flap-incr': 0.5, 'r-ear-flap-incr': 0.5, 'chin-prominent-incr': 0.3,
        'mouth-lowerlip-volume-incr': 0.3, 'eyebrows-trans-down': 0.25,
        # ifade: hafif gülümseme, ağır göz kapakları, tek kaş hafif yukarıda
        'mouth-corner-puller': 0.28, 'eye-left-slit': 0.1, 'eye-right-slit': 0.1, 'eyebrows-left-up': 0.3,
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
abart(g_e, {'l-eye-scale-incr': 1.15, 'r-eye-scale-incr': 1.15})
abart(g_k, {'l-eye-scale-incr': 1.8, 'r-eye-scale-incr': 1.8, 'head-round': 0.9, 'l-cheek-volume-incr': 0.9, 'r-cheek-volume-incr': 0.9,
            'nose-scale-vert-decr': 0.6, 'nose-scale-horiz-decr': 0.4})
yaz('abartıldı', f'{time.time() - t0:.0f} sn')
# kodla heykel: kaydırıcı sınırının ötesinde karikatür biçim (gönderilen örnekteki gibi uzun iri burun, büyük kulak, ağır kaş)
N_E = heykel.heykel(g_e, r_e, burun=(2.2, 1.2, 1.0, 10), burun_ucu=0.0, yumru=0.7, kulak=1.4, kas_cikinti=0.005, yuz_uzun=1.08)
N_K = heykel.heykel(g_k, r_k, burun=(1.5, 1.05, 1.0, 3), burun_ucu=0.0, yumru=0.35, kulak=1.15, dudak=0.003)
# yüz ifadesi birimleri (ARKit 52, CC0 faceunits01): dudak şekilleri, yanak, göz kısma; kirpik/diş gibi alt ağlara da aktarılır
YB = {'ferzende': mh.yuz_birimleri(g_e), 'nesrin': mh.yuz_birimleri(g_k)}
# ten: dokunun lekeleri bastırılır, sıcak düz ton (doğrusal renk), gözenek kabartısı yok
mh.yanak_isaretle(g_e, r_e); mh.yanak_isaretle(g_k, r_k)
# mat ten (kil gibi, parlamaz): doku büyük ölçüde düz sıcak tona karışır
ten_stilize(g_e, (0.56, 0.31, 0.2), duzle=0.65, puruz=0.62, yanak=0.4)
ten_stilize(g_k, (0.76, 0.46, 0.33), duzle=0.65, puruz=0.58, yanak=0.5)
heykel.sakal_isaretle(g_e, r_e, N_E); heykel.sakal_golgesi(g_e, 0.85, (0.24, 0.22, 0.25)); heykel.sakal_tel(g_e, r_e, N_E, adet=22000 if not ONIZLEME else 1500)
heykel.burun_topu(g_e, r_e, N_E, 0.0155); heykel.burun_topu(g_k, r_k, N_K, 0.0105)   # iri yuvarlak burun ucu
# saç (mat): Ferzende kıvırcık, Nesrîn topuz; kaşlar kalın; Ferzende'ye gür bıyık
sac2.tara(g_e, r_e, 'geri_dalgali', (0.92, 0.12), kilavuz=400 if not ONIZLEME else 60, cocuk=115 if not ONIZLEME else 12, tohum=4)   # kabarık, dalgalı, geriye
sac2.tara(g_k, r_k, 'kut_dalgali', (0.82, 0.45), kilavuz=440 if not ONIZLEME else 70, cocuk=120 if not ONIZLEME else 12, tohum=5)    # çene hizasında hacimli küt
kas_kur(g_e, r_e, (0.025, 0.017, 0.011), 1.25)
kas_kur(g_k, r_k, (0.05, 0.025, 0.015), 0.42)
heykel.biyik_kur(g_e, r_e, N_E, (0.025, 0.017, 0.011))
yaz('saç ve kaş', f'{time.time() - t0:.0f} sn')
for o in mh.parcalar(r_e, g_e):
    if 'casualsuit' in o.name: boya_duz(o, (0.05, 0.055, 0.07), 0.12)   # koyu düz gömlek, çizgisiz
for o in mh.parcalar(r_k, g_k):
    if 'elegantsuit' in o.name: boya_duz(o, (0.42, 0.07, 0.09), 0.12)  # kadının bluz ve eteği: düz nar kırmızısı


# Pixar oranı: baş büyük (saç, kaş, göz kafa kemiğiyle birlikte büyür)
for r, b in ((r_e, 1.1), (r_k, 1.18)):
    pb = r.pose.bones.get('head')
    if pb: pb.scale = (b, b, b)

# köşe → kemik etiketleri dinlenme duruşunda (kollar gövdeden ayrıkken) bir kez çıkarılır; bütün içe geçme ölçümleri bunu kullanır
mh.guncelle(); carpisma.etiketleri_kaydet(r_e); carpisma.etiketleri_kaydet(r_k)

# ───────────────────────── pozlar (iskelet uzayı: x sol, -y ön, z yukarı) ─────────────────────────
def oturt(r, ac_L, ac_R):
    """ac_L / ac_R: sol / sağ uyluğun yana açıklığı (+ dışa). Karşıdakine yakın bacak içe dönük tutulur (ayaklar çarpışmasın)."""
    r['bacak_ac_L'], r['bacak_ac_R'] = ac_L, ac_R; r['govde'] = (g_e if r == r_e else g_k).name
    for yan, s, ac in (('L', 1, ac_L), ('R', -1, ac_R)): yonlendir(r, f'upperleg01.{yan}', (s * ac, -1, -0.06))
    carpisma.bacak(r, 'L', 0.3); carpisma.bacak(r, 'R', 0.3)
    dondur(r, 'spine05', (1, 0, 0), -6)   # sırt minderlere hafif yaslı
    dondur(r, 'spine03', (1, 0, 0), 4)
oturt(r_e, -0.1, 0.14)      # sol (Nesrîn'e yakın) bacak içe, sağ dışa
# eller yerleştirmeden sonra uyluklara konur (ölçerek); jestler oyunculuk motorundan gelir
oturt(r_k, 0.05, -0.01)     # bacaklar neredeyse paralel (etek ağı gerilip açılmasın), hafifçe Ferzende'den uzağa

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
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.05, location=(-0.05, 0.1, 0.47)); o = bpy.context.active_object; o.name = 'caydanlikKapak'; o.data.materials.append(BAKIR)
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


# ───────────────────────── kişileri sedire yerleştir, içe geçmeleri ölçerek çöz ─────────────────────────
OTURAK = 0.43
def yerlestir(r, x, aci):
    r.rotation_euler = (0, 0, math.radians(aci)); mh.guncelle()
    kalca = (dunya(r, 'upperleg01.L') + dunya(r, 'upperleg01.R')) / 2
    r.location += Vector((x, 0.84, OTURAK + 0.09)) - kalca; mh.guncelle()
yerlestir(r_e, -0.47, 31)      # birbirlerine dönük (yüzler profilden üç çeyreğe); dizler arasında pay kalsın
yerlestir(r_k, 0.46, -33)
MINDER, SEDIR = bpy.data.objects['minder'], bpy.data.objects['sedir']
YASTIKLAR = [o for o in bpy.data.objects if o.name.startswith('yastik')]
ZEMINLER = [bpy.data.objects['zemin'], bpy.data.objects['halı']]
RAPOR = {'oturma': {}, 'el': {}}
for r in (r_e, r_k): RAPOR['oturma'][r.name] = carpisma.oturma_coz(r, MINDER, SEDIR, YASTIKLAR, ZEMINLER)
# sini (alçak masa) kişilere değiyorsa geri çekilir
MASA = [o for o in bpy.data.objects if o.name.startswith(('sini', 'istikan', 'caydanlik'))]
for _ in range(5):
    d = 0.0
    sm = bpy.data.objects['sini'].matrix_world.translation
    for r in (r_e, r_k):
        co, _ = carpisma.kisi_ag(r)
        for rr, z0, z1 in ((0.355, 0.26, 0.32), (0.11, 0.0, 0.27)):
            ic, der = carpisma.silindir_ic(co, sm, rr, z0, z1)
            if len(der): d = max(d, float(der.max()))
    if d < 0.001: break
    for o in MASA: o.location.y -= d + 0.01
    mh.guncelle()
RAPOR['masa_geri_mm'] = round((-0.05 - bpy.data.objects['sini'].location.y) * 1000, 1)
# eller uylukta (dört el de; oyunculukta "dinlen" duruşu budur; her karede buraya sabitlenir ya da jest yapar)
ELLER = ((r_e, 'L'), (r_e, 'R'), (r_k, 'L'), (r_k, 'R'))
for r, yan in ELLER: RAPOR['el'][f'{r.name}.{yan}'] = round(carpisma.el_dize(r, yan) * 1000, 2)
mh.guncelle()
TE, TK = mh.taban_kaydet(r_e), mh.taban_kaydet(r_k)
DINLEN = {r_e.name: {}, r_k.name: {}}
for r, yan in ELLER:
    s_ = 1 if yan == 'L' else -1
    DINLEN[r.name][yan] = (carpisma.avuc(r, yan), *carpisma.el_cercevesi(r, yan)[:2], r.matrix_world.to_3x3() @ Vector((s_ * 0.6, 0.4, -1)))
def gogus_noktasi(r):
    """Göğüs kemiği üstündeki yüzey noktası (kıyafetin üstü), spine01 kemik uzayında: "el göğüste" jestinin hedefi."""
    co, tr = carpisma.kisi_ag(r); kol = carpisma.kol_maskesi(carpisma.etiketle(r, co))
    bvh = carpisma.bvh_yap(co, tr, ~kol); pb = r.pose.bones['spine01']; Mw = r.matrix_world
    ileri = (Mw.to_3x3() @ Vector((0, -1, 0))).normalized(); bas_ = Mw @ pb.head + Vector((0, 0, 0.085))
    vur = bvh.ray_cast(bas_ + ileri * 0.45, -ileri, 0.7)[0] if bvh else None
    if vur is None: vur = bas_ + ileri * 0.12
    return (Mw @ pb.matrix).inverted() @ vur
GOGUS = {r.name: gogus_noktasi(r) for r in (r_e, r_k)}
def taban():
    mh.taban_yukle(r_e, TE); mh.taban_yukle(r_k, TK); mh.guncelle()
# iki kişi arasındaki en küçük uzaklık (bacaklar, ayaklar birbirine girmesin)
_ce, _ = carpisma.kisi_ag(r_e); _ck, _ = carpisma.kisi_ag(r_k)
from mathutils.kdtree import KDTree as _KD
_kd = _KD(len(_ck[::3]))
for _i, _p in enumerate(_ck[::3]): _kd.insert(_p, _i)
_kd.balance()
_en = min(((_kd.find(_p)[2], _p) for _p in _ce[::3]), key=lambda a: a[0])
RAPOR['kisiler_arasi_mm'] = round(_en[0] * 1000, 1); RAPOR['kisiler_arasi_yer'] = [round(float(v), 2) for v in _en[1]]
yaz('yerleşim ve çarpışma', f'{time.time() - t0:.0f} sn', json.dumps(RAPOR, ensure_ascii=False))

# ───────────────────────── diyalog verisi, oyun planı, çizilecek anlar ─────────────────────────
D = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ev-diyalog.json'), encoding='utf8'))
FPS = D['fps']; EL = D['el']
PLAN = gerew_oyun.test_plani() if SAHNE == 'test' else gerew_oyun.plan(D)
if DIYALOG:
    _a, _b = map(int, DIYALOG.split('-')); _sec = [int(x) for x in sec('kareler', '').split(',') if x]
    KARELER = _sec or list(range(_a, _b + 1, ADIM))
    ZAMANLAR = [f / FPS for f in KARELER]
else: KARELER, ZAMANLAR = [], list(AN)
SIKIS_GEREK = SAHNE != 'test' and any(t >= EL['uzan'] - 0.05 for t in ZAMANLAR)

# ───────────────────────── el sıkışma: iki sağ el ortada buluşur, avuçlar birbirine bakar, içe geçmez ─────────────────────────
Z = Vector((0, 0, 1))
U = Vector((1.0, -0.12, 0)).normalized()       # Ferzende'den Nesrîn'e
S_ = Z.cross(U)                               # Ferzende'nin avucu bu yöne bakar, Nesrîn'inki tersine
RE, RK = r_e.matrix_world.to_3x3(), r_k.matrix_world.to_3x3()
KUTUP_E, KUTUP_K = RE @ Vector((-0.6, 0.2, -1)), RK @ Vector((-0.2, 0.5, -1))
def sikis_govde(o):
    dondur(r_e, 'spine03', (0, 0, 1), 24 * o); dondur(r_e, 'spine03', (1, 0, 0), 8 * o)     # Ferzende'nin sağ omzu uzakta: belden ona döner
    dondur(r_k, 'spine03', (0, 0, 1), -10 * o); dondur(r_k, 'spine03', (1, 0, 0), 4 * o)
def ara(a, b, e):
    p = a[0].lerp(b[0], e) + Z * (0.05 * math.sin(math.pi * e))
    q0 = Matrix((a[1], a[2], a[1].cross(a[2]))).transposed().to_quaternion()
    q1 = Matrix((b[1], b[2], b[1].cross(b[2]))).transposed().to_quaternion()
    q = q0.slerp(q1, e)
    return p, q @ Vector((1, 0, 0)), q @ Vector((0, 1, 0))
def sikis_uygula(M, h, kapa, e=1.0, bas_e=None, bas_k=None):
    hE, hK = (M - S_ * h, U, Z), (M + S_ * h, -U, Z)
    if e < 1: hE, hK = ara(bas_e, hE, e), ara(bas_k, hK, e)
    dE = carpisma.el_hedefle(r_e, 'R', *hE, KUTUP_E); dK = carpisma.el_hedefle(r_k, 'R', *hK, KUTUP_K)
    if kapa: el_kapa(r_e, 'R', kapa, 0.6); el_kapa(r_k, 'R', kapa, 0.6)
    return dE, dK
EL_KEMIK = ('wrist', 'metacarpal', 'finger')
def el_el():
    """İki sağ elin birbirine girme derinliği (iki yönde, kemik eksenine göre) ve en yakın uzaklık (temas)."""
    coE, trE = carpisma.kisi_ag(r_e); elE = carpisma.el_maskesi(carpisma.etiketle(r_e, coE), 'R', r_e)
    coK, trK = carpisma.kisi_ag(r_k); elK = carpisma.el_maskesi(carpisma.etiketle(r_k, coK), 'R', r_k)
    bE, bK = carpisma.bvh_yap(coE, trE, elE), carpisma.bvh_yap(coK, trK, elK)
    d1, _ = carpisma.ic_derinlik_eksen(coE[elE], bK, *carpisma.kemik_parcalari(r_k, EL_KEMIK, 'R'))
    d2, _ = carpisma.ic_derinlik_eksen(coK[elK], bE, *carpisma.kemik_parcalari(r_e, EL_KEMIK, 'R'))
    yak = min([(bK.find_nearest(Vector(p), 0.2)[3] or 1.0) for p in coE[elE][::5]] or [1.0]) if bK else 1.0
    return max(d1, d2), yak
taban(); sikis_govde(1)
gE, gK = dunya(r_e, 'spine01'), dunya(r_k, 'spine01')              # göğüsler: eller ikisinin ORTASINDA, önde, göğüs altı hizasında buluşur
M = (gE + gK) / 2 + Vector((-0.05, -0.33, -0.06))
SIKIS = dict(kapa=0.2, h=0.03, derinlik_mm=-1, bosluk_mm=-1)
if SIKIS_GEREK:
    for _ in range(5):   # buluşma noktası: iki kolun da erişebileceği yer
        taban(); sikis_govde(1); dE, dK = sikis_uygula(M, 0.014, 0)
        if dE < 0.003 and dK < 0.003: break
        M += -U * (dE * 0.9) + U * (dK * 0.9)
    SIKIS = None; denenen = []
    for kapa in (0.45, 0.35, 0.25, 0.15, 0.05):
        def dene(h):
            taban(); sikis_govde(1); sikis_uygula(M, h, kapa); return el_el()
        lo, hi = 0.004, 0.05
        d_hi, _ = dene(hi)
        if d_hi > 0.0015: denenen.append((kapa, None)); continue
        for _ in range(6):
            orta_ = (lo + hi) / 2; d, _ = dene(orta_)
            if d <= 0.0015: hi = orta_
            else: lo = orta_
        d, yak = dene(hi); denenen.append((kapa, round(hi, 4)))
        aday = dict(kapa=kapa, h=hi, derinlik_mm=round(d * 1000, 2), bosluk_mm=round(yak * 1000, 2))
        if SIKIS is None or hi < SIKIS['h'] - 0.004: SIKIS = aday
        if hi <= 0.026: break
    if SIKIS is None: SIKIS = dict(kapa=0.0, h=0.05, derinlik_mm=-1, bosluk_mm=-1)
    RAPOR['sikis'] = dict(SIKIS, M=[round(v, 3) for v in M], denenen=denenen, erisim_mm=[round(dE * 1000, 1), round(dK * 1000, 1)])
    yaz('el sıkışma', json.dumps(RAPOR['sikis']))
taban()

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
def goz_orta(r): return (dunya(r, 'eye.L') + dunya(r, 'eye.R')) / 2
yuz_e, yuz_k = goz_orta(r_e), goz_orta(r_k); orta = (yuz_e + yuz_k) / 2
def alan_isik(ad, konum, hedef, enerji, boyut, renk):
    d = bpy.data.lights.new(ad, 'AREA'); d.energy = enerji; d.size = boyut; d.color = renk
    o = bpy.data.objects.new(ad, d); sc.collection.objects.link(o); o.location = konum
    o.rotation_euler = (Vector(hedef) - Vector(konum)).to_track_quat('-Z', 'Y').to_euler(); return o
# film ışığı bağlama: ana ve arka ışıklar YALNIZ kişileri aydınlatır (duvarda leke yok, arka plan yüzlerden koyu kalır)
KISILER = bpy.data.collections.new('kisiler')
for o in bpy.data.objects:
    if o.type in ('MESH', 'CURVES') and (o in (g_e, g_k) or o.parent in (r_e, r_k, g_e, g_k)): KISILER.objects.link(o)
yaz('ışık bağlanan nesne', len(KISILER.objects))
for lo_ in (alan_isik('ana', (-1.3, -1.25, 2.15), orta + Vector((0, 0, -0.2)), 95, 0.9, (1.0, 0.84, 0.68)),
            alan_isik('arkaE', (-1.15, 1.05, 1.95), yuz_e, 35, 0.4, (1.0, 0.8, 0.6)),
            alan_isik('arkaK', (1.45, 1.1, 1.85), yuz_k, 30, 0.4, (0.78, 0.86, 1.0))):
    try: lo_.light_linking.receiver_collection = KISILER
    except Exception as e: yaz('ışık bağlama olmadı', e)
alan_isik('dolgu', (1.2, -2.2, 1.0), orta, 6, 2.0, (0.8, 0.87, 1.0))
alan_isik('oda', (0.1, -1.2, 2.6), (0.1, -0.6, 0.0), 45, 2.5, (1.0, 0.8, 0.6))   # odaya yumuşak tavan ışığı

# ───────────────────────── kameralar ─────────────────────────
def kamera(ad, konum, hedef, mm, odak, f=2.2):
    cd = bpy.data.cameras.new(ad); cd.lens = mm; cd.sensor_fit = 'AUTO'
    cd.dof.use_dof = not ONIZLEME; cd.dof.focus_distance = (Vector(odak) - Vector(konum)).length; cd.dof.aperture_fstop = f
    o = bpy.data.objects.new(ad, cd); sc.collection.objects.link(o); o.location = konum
    o.rotation_euler = (Vector(hedef) - Vector(konum)).to_track_quat('-Z', 'Y').to_euler()
    return o
el_bak = M + Z * 0.2
KAM = {
    # ikili: dizden başın üstüne, jestler kadrajda; yakın çekimler karşıdakinin yanından (yüz üç çeyrek), göğüs ve eller görünür
    'ikili': kamera('ikili', (orta.x, orta.y - 1.95, orta.z - 0.1), orta + Vector((0, 0, -0.36)), 30, orta, 2.8),
    'erkek': kamera('erkek', yuz_k + Vector((0.16, -0.98, -0.02)), yuz_e + Vector((0, 0, -0.17)), 52, yuz_e, 2.2),
    'kadin': kamera('kadin', yuz_e + Vector((-0.2, -0.98, -0.02)), yuz_k + Vector((0, 0, -0.17)), 52, yuz_k, 2.2),
    'el': kamera('el', (orta.x, orta.y - 1.72, orta.z - 0.14), orta + Vector((0, 0, -0.3)), 30, M, 3.2),   # el sıkışma: ikisi de kadrajda, eller ortada
    'elyakin': kamera('elyakin', M + Vector((0.1, -0.42, 0.14)), M, 50, M, 5.6),
    'bacak': kamera('bacak', (1.55, -0.55, 0.55), (0.1, 0.55, 0.38), 30, (0.35, 0.55, 0.4), 8),
    'erkekyan': kamera('erkekyan', yuz_e + RE @ Vector((-0.72, -0.85, 0.02)), yuz_e + Vector((0, 0, -0.1)), 50, yuz_e, 2.8),
}

# ───────────────────────── oyunculuk (oyun.py) + yüz ─────────────────────────
SURE = (12.5 if SAHNE == 'test' else D['sure']) + 0.6
_masa = bpy.data.objects['sini'].matrix_world.translation + Vector((0, 0, 0.12))
OY = {'ferzende': oyun.Oyuncu('ferzende', r_e, r_k, +1, PLAN['ferzende'], SURE, DINLEN[r_e.name], GOGUS[r_e.name],
                              [float(x) for x in (N_E['dudak'] + np.array([0, 0.004, -0.008]))], _masa, tohum=3),
      'nesrin': oyun.Oyuncu('nesrin', r_k, r_e, -1, PLAN['nesrin'], SURE, DINLEN[r_k.name], GOGUS[r_k.name],
                            [float(x) for x in (N_K['dudak'] + np.array([0, 0.004, -0.008]))], _masa, tohum=9)}
GOVDE_EKSEN = ('spine', 'neck', 'head', 'upperleg', 'lowerleg')
def kendi_olc(r, yan):
    """Ön kol + el derisinin kendi gövdesine/başına/bacağına girme derinliği ve elin en küçük uzaklığı (m)."""
    co, tr = carpisma.kisi_ag(r); et = carpisma.etiketle(r, co)
    bvh = carpisma.bvh_yap(co, tr, ~carpisma.kol_maskesi(et)); A, B = carpisma.kemik_parcalari(r, GOVDE_EKSEN)
    d, _ = carpisma.ic_derinlik_eksen(co[carpisma.onkol_maskesi(et, yan, r)], bvh, A, B, 0.06)
    el = co[carpisma.el_maskesi(et, yan, r)]
    bos = min([(bvh.find_nearest(Vector(p), 0.1)[3] or 0.1) for p in el[::4]] or [0.1])
    return d, bos
for _oy in OY.values(): _oy.ayarla(taban, kendi_olc)
yaz('jest ayarı bitti', f'{time.time() - t0:.0f} sn')
AGLAR = [o for o in bpy.data.objects if o.type in ('MESH', 'CURVES') and (o in (g_e, g_k) or o.parent in (r_e, r_k, g_e, g_k))]
def aglar(gorunur):
    """Poz kurarken ağlar görünümde kapalı tutulur (her kemik adımında yeniden hesaplanmasınlar); ölçüm ve çizimden önce açılır."""
    for o in AGLAR:
        if o.hide_viewport == gorunur: o.hide_viewport = not gorunur
    mh.guncelle()
S = lambda f, t, faz=0.0: math.sin(2 * math.pi * f * t + faz)
def yumusak(g): g = max(0.0, min(1.0, g)); return g * g * (3 - 2 * g)
def tepe(t, t0, t1, y=0.18):
    if t <= t0 or t >= t1: return 0.0
    return yumusak(min((t - t0) / y, (t1 - t) / y))
def yuz(kim, oy, t, i, kah):
    """Bu karenin yüzü: dudak şekilleri (sesten), gülümseme (sol/sağ ayrı) + yanak, göz açma/kısma, kaşlar, göz kırpma, çene."""
    r = oy.rig; du = D['dudak'][kim] if SAHNE != 'test' else None
    deg = {ad: 0.0 for ad in YB[kim]}
    if du:
        for ad, e in du['birim'].items():
            if ad in deg: deg[ad] = e[min(i, len(e) - 1)]
    g = oy.d('gul', t); ac = float(oy.d('gozac', t)[0]); e = kah[0]
    for yan, gv in (('Left', float(g[0])), ('Right', float(g[1]))):
        gv = max(0.0, min(1.0, gv + 0.8 * e))
        deg[f'mouthSmile{yan}'] = deg.get(f'mouthSmile{yan}', 0.0) + gv
        deg[f'cheekSquint{yan}'] = 0.55 * gv; deg[f'mouthDimple{yan}'] = 0.25 * gv
        deg[f'eyeSquint{yan}'] = 0.15 * gv + 0.45 * e + 0.7 * max(0.0, -ac)
        deg[f'eyeWide{yan}'] = 0.85 * max(0.0, ac)
    for ad, v in deg.items():
        for kb in YB[kim].get(ad, []): kb.value = max(0.0, min(1.0, v))
    vurgu = du['vurgu'][min(i, len(du['vurgu']) - 1)] if du else 0.0
    cene(r, (du['cene'][min(i, len(du['cene']) - 1)] if du else 0.0) + float(oy.d('agiz', t)[0]) + 0.35 * e * (0.5 + 0.5 * kah[1]), 16)
    ka = oy.d('kas', t)
    for yan, v in (('L', float(ka[0])), ('R', float(ka[1]))):
        v += 0.4 * vurgu + 0.3 * e
        dondur(r, f'oculi01.{yan}', (1, 0, 0), -8 * v if v > 0 else -5 * v)        # v>0 kaş kalkar, v<0 iner (çatık)
    kv, tekgoz = oy.kirpma(t)
    kirp(r, max(kv, 0.55 * max(0.0, -ac - 0.5)), 26)
    for yan, v in tekgoz.items():
        if v > 0.01: dondur(r, f'orbicularis03.{yan}', (1, 0, 0), 26 * v); dondur(r, f'orbicularis04.{yan}', (1, 0, 0), -6 * v)
    return vurgu
def poz(t):
    """t anının tam pozu: gövde → (el sıkışma dönüşü) → baş/bakış → yüz → eller → el sıkışma tutuşu."""
    aglar(False); taban()
    i = int(round(t * FPS)); r_ = 0.0
    if SAHNE != 'test' and t > EL['uzan']: r_ = yumusak((t - EL['uzan']) / (EL['temas'] - EL['uzan']))
    kah = {kim: oy.govde_uygula(t) for kim, oy in OY.items()}
    if r_ > 0: sikis_govde(r_)
    vurgu = {}
    for kim, oy in OY.items():
        v0 = D['dudak'][kim]['vurgu'][min(i, len(D['dudak'][kim]['vurgu']) - 1)] if SAHNE != 'test' else 0.0
        oy.bas_uygula(t, v0, kah[kim]); vurgu[kim] = yuz(kim, oy, t, i, kah[kim])
    kalan = {}
    for kim, oy in OY.items():
        for yan in ('L', 'R'): kalan[f'{kim}.{yan}'] = round(oy.el_uygula(yan, t, vurgu[kim]) * 1000, 1)
    if r_ > 0:   # el sıkışma: sağ eller o anki yerlerinden ortaya gelir, tutuşur, iki kez sallanır
        bas_e = (carpisma.avuc(r_e, 'R'), *carpisma.el_cercevesi(r_e, 'R')[:2])
        bas_k = (carpisma.avuc(r_k, 'R'), *carpisma.el_cercevesi(r_k, 'R')[:2])
        pomp = 0.014 * S(2.0, t - EL['temas']) * tepe(t, EL['temas'], EL['temas'] + 1.5, 0.25)
        kap = yumusak((t - (EL['temas'] - 0.25)) / 0.35)
        kayit = [(rr, carpisma.dondurmeler_kaydet(rr, carpisma.KOL('R'))) for rr in (r_e, r_k)]
        h_ = SIKIS['h']
        for _ in range(4):   # bu karede eller birbirine giriyorsa arayı açıp yeniden kur
            sikis_uygula(M + Z * pomp, h_, SIKIS['kapa'] * kap, e=r_, bas_e=bas_e, bas_k=bas_k)
            if r_ < 0.6: break
            aglar(True); d_, _ = el_el(); aglar(False)
            if d_ <= 0.0012: break
            h_ += d_ * 0.5 + 0.0005   # h her elin yarı uzaklığı: ara iki katı açılır
            for rr, kk in kayit: carpisma.dondurmeler_yukle(rr, kk)
    aglar(True)
    return r_, kalan
TABAN_KAM = {ad: (o.location.copy(), (o.matrix_world.to_3x3() @ Vector((0, 0, -1))).normalized(), o.data.dof.focus_distance) for ad, o in KAM.items()}
TABAN_DON = {ad: o.rotation_euler.copy() for ad, o in KAM.items()}
_yakin = oyun.benzet([(0, [0.0]), (PLAN['vurgu_yakin'], [1.0])], SURE, 1.8, 0.65, 0.0)
def kamera_ayar(t):
    """O anın çekimi (oyun planından): yavaş ileri itme, vurguda hızlı yaklaşma, hafif elde çekim titreşimi."""
    gec = [c for c in PLAN['cekim'] if c[0] <= t]; bas, ad, itme = gec[-1]
    son = next((c[0] for c in PLAN['cekim'] if c[0] > t), SURE)
    konum, yon, odak = TABAN_KAM[ad]; it = itme * (t - bas) / max(0.5, son - bas)
    if ad == 'ikili': it += 0.14 * float(_yakin[min(len(_yakin) - 1, int(t * oyun.HZ))][0])
    e = TABAN_DON[ad]
    KAM[ad].rotation_euler = (e.x + math.radians(0.2 * S(0.37, t, 1.1) + 0.1 * S(1.13, t)), e.y + math.radians(0.08 * S(0.53, t, 2.0)),
                              e.z + math.radians(0.18 * S(0.29, t, 0.4) + 0.09 * S(0.91, t, 3.0)))
    KAM[ad].location = konum + yon * it; KAM[ad].data.dof.focus_distance = odak - it
    sc.camera = KAM[ad]
    return ad
def olcum(t, sikis):
    """Bu karedeki içe geçmeler (mm): mobilya/zemin; ön kol + elin kendi gövdesine/başına/bacağına ve karşıdakine girmesi; el sıkışma."""
    o = {}; veri = {}
    for r in (r_e, r_k):
        co, tr = carpisma.kisi_ag(r); et = carpisma.etiketle(r, co); en = {}
        for ad_, liste in (('minder', [MINDER]), ('sedir', [SEDIR]), ('yastik', YASTIKLAR), ('zemin', ZEMINLER)):
            for e in liste:
                ic, yuz_, der = carpisma.kutu_ic(co, e)
                if len(der): en[ad_] = max(en.get(ad_, 0), round(float(der.max()) * 1000, 1))
        bvh = carpisma.bvh_yap(co, tr, ~carpisma.kol_maskesi(et)); A, B = carpisma.kemik_parcalari(r, GOVDE_EKSEN)
        kollar = {yan: co[carpisma.onkol_maskesi(et, yan, r)] for yan in ('L', 'R')}
        veri[r.name] = (bvh, A, B, kollar); o[r.name] = en
    for r, k_ in ((r_e, r_e), (r_k, r_k), (r_e, r_k), (r_k, r_e)):   # ön kol + el: kendi gövdesine (kol…) ve karşıdakine (karsi…)
        bvh, A, B, _ = veri[k_.name]
        for yan in ('L', 'R'):
            d, _ = carpisma.ic_derinlik_eksen(veri[r.name][3][yan], bvh, A, B, 0.06)
            if d > 0.0005: o[r.name][('kol' if r == k_ else 'karsi') + yan] = round(d * 1000, 1)
    if sikis > 0.5: d, yak = el_el(); o['el_el'] = round(d * 1000, 2); o['el_bosluk'] = round(yak * 1000, 2)
    return o

# ───────────────────────── çizim ─────────────────────────
r = sc.render
r.engine = 'CYCLES'; r.resolution_x, r.resolution_y, r.resolution_percentage = 1080, 1920, (30 if ONIZLEME and '--yuzde' not in arg else YUZDE)
r.image_settings.file_format = 'PNG'
cy = sc.cycles
cy.device = 'CPU'; cy.samples = 6 if ONIZLEME and '--ornek' not in arg else ORNEK
cy.use_adaptive_sampling = not ONIZLEME; cy.adaptive_threshold = 0.015
cy.use_denoising = True
try: cy.denoiser = 'OPENIMAGEDENOISE'
except Exception: pass
if ONIZLEME: cy.max_bounces, cy.diffuse_bounces, cy.glossy_bounces, cy.transmission_bounces = 3, 1, 1, 2
else: cy.max_bounces, cy.diffuse_bounces, cy.glossy_bounces, cy.transmission_bounces = 10, 4, 3, 8
cy.transparent_max_bounces = 16 if ONIZLEME else 48; cy.caustics_reflective = cy.caustics_refractive = False; cy.blur_glossy = 1.0
sc.view_settings.view_transform = 'AgX'
for gor in ('AgX - Medium High Contrast', 'Medium High Contrast', 'AgX - Punchy'):
    try: sc.view_settings.look = gor; break
    except Exception: pass
sc.view_settings.exposure = 0.0
r.use_persistent_data = True
try: sc.cycles_curves.shape = 'RIBBONS' if ONIZLEME else 'THICK'; sc.cycles_curves.subdivisions = 2
except Exception as e: yaz('saç eğrisi ayarı', e)
yaz('sahne hazır', f'{time.time() - t0:.0f} sn')
sureler, olcumler = {}, {}
def ciz(t, dosya, kamera_adi=None):
    t1 = time.time(); s_, kalan = poz(t); t2 = time.time()
    ad = kamera_ayar(t) if kamera_adi in (None, 'oto') else kamera_adi
    sc.camera = KAM[ad]
    ol = olcum(t, s_) if (not ONIZLEME or '--olc' in arg) else {}
    if any(v > 15 for v in kalan.values()): ol['erisim_mm'] = {k: v for k, v in kalan.items() if v > 15}
    t3 = time.time(); r.filepath = os.path.join(CIKTI, dosya); bpy.ops.render.render(write_still=True)
    return ol, (round(t2 - t1, 1), round(t3 - t2, 1), round(time.time() - t3, 1)), ad
if not DIYALOG:
    isler = [(t, ad) for t in (AN or [0.0]) for ad in KAMERALAR]
    for t, ad in isler[PI::PN]:
        ol, sn, kam = ciz(t, f'ev-{ad}-{t:g}.png', ad); olcumler[f'{t}'] = ol; sureler[f'{ad}-{t}'] = sn
        yaz(f'{ad} {t}: poz/ölçüm/çizim {sn} sn', ol)
else:
    for f in KARELER[PI::PN]:
        ol, sn, kam = ciz(f / FPS, f'kare_{f:04d}.png'); olcumler[f] = ol; sureler[f] = sn
        yaz(f'kare {f} ({kam}): poz/ölçüm/çizim {sn} sn', ol)
json.dump({'sn': sureler, 'ornek': cy.samples, 'yuzde': r.resolution_percentage, 'olcum': olcumler, 'rapor': RAPOR},
          open(os.path.join(CIKTI, f'sureler-{PI}.json'), 'w'), ensure_ascii=False)
yaz('bitti', f'{time.time() - t0:.0f} sn')
