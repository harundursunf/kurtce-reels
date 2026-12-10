# İçe geçme (çarpışma) denetimi ve çözümü + kol ters kinematiği (IK) + el yönlendirme. blender/ev.py kullanır.
# Ölçüm: kişinin değerlendirilmiş ağları (gövde, kıyafet, ayakkabı) dünya uzayında; engeller kutu (minder, sedir, yastık, zemin),
# silindir (sini) ya da BVH (başka bir kişinin eli, kişinin kendi bacağı). Derinlik metre; 0,0015'in altı "temas" sayılır.
import bpy, math
import numpy as np
from mathutils import Vector, Matrix, Quaternion
from mathutils.bvhtree import BVHTree
import mh
from mh import yaz, guncelle, _uygula

GOVDE_KEMIK = ('spine', 'neck', 'head', 'pelvis', 'root', 'upperleg', 'lowerleg', 'foot', 'toe', 'clavicle', 'shoulder',
               'upperarm', 'lowerarm', 'wrist', 'metacarpal', 'finger', 'breast')
ATLA = ('high-poly', 'teeth', 'tongue', 'eyelash', 'kas_')     # çarpışmada sayılmayan küçük parçalar

def nesneler(rig):
    return [o for o in bpy.data.objects if o.type == 'MESH' and (o.parent == rig or (o.parent and o.parent.parent == rig))
            and not any(a in o.name for a in ATLA)]

def ag(o):
    """Değerlendirilmiş ağ, dünya uzayında: köşeler (N×3), üçgenler (M×3)."""
    dg = bpy.context.evaluated_depsgraph_get(); ev = o.evaluated_get(dg); me = ev.to_mesh()
    n = len(me.vertices); co = np.empty(n * 3, np.float32); me.vertices.foreach_get('co', co)
    co = co.reshape(-1, 3).astype(np.float64)
    me.calc_loop_triangles(); m = len(me.loop_triangles)
    tr = np.empty(m * 3, np.int32); me.loop_triangles.foreach_get('vertices', tr); tr = tr.reshape(-1, 3)
    M = np.array(o.matrix_world); co = co @ M[:3, :3].T + M[:3, 3]
    ev.to_mesh_clear()
    return co, tr

DERI = {}
ETIKET = {}        # nesne adı → köşe başına kemik adı, DİNLENME duruşunda (kollar gövdeden ayrıkken) çıkarılır
SON_ETIKET = {}    # rig adı → son kisi_ag çağrısının birleşik etiketleri
def etiketleri_kaydet(rig):
    """Dinlenme duruşunda çağrılır. Pozda en yakın kemiğe bakmak yanıltır: el göğse gelince göğüs derisi 'ön kol' sayılır,
    el uyluktayken pantolon 'el' sayılır. Köşe sırası pozdan bağımsız olduğu için etiketler bir kez çıkarılıp saklanır."""
    for o in nesneler(rig):
        co, _ = ag(o); ETIKET[o.name] = _etiketle(rig, co)
    yaz('etiketler kaydedildi', rig.name, len([o for o in nesneler(rig)]), 'nesne')
def kisi_ag(rig):
    """Kişinin bütün çarpışma ağları birleşik: köşeler, üçgenler (birleşik dizinle). DERI[rig.name]: köşe gövdeye (deriye) mi ait."""
    cos, trs, deri, ets, n = [], [], [], [], 0
    for o in nesneler(rig):
        c, t = ag(o); cos.append(c); trs.append(t + n); n += len(c)
        deri.append(np.full(len(c), o.name.endswith('.body') or o.name == rig.get('govde', '')))
        e = ETIKET.get(o.name); ets.append(e if e is not None and len(e) == len(c) else None)
    DERI[rig.name] = np.concatenate(deri)
    SON_ETIKET[rig.name] = np.concatenate(ets) if all(e is not None for e in ets) else None
    return np.concatenate(cos), np.concatenate(trs)

def etiketle(rig, co):
    """Köşe etiketleri: dinlenme duruşunda saklananlar (varsa), yoksa o anki poza göre en yakın kemik."""
    e = SON_ETIKET.get(rig.name)
    if e is not None and len(e) == len(co): return e
    return _etiketle(rig, co)

def _etiketle(rig, co):
    """Her köşeye en yakın gövde kemiğinin adı (kemik parçalarına uzaklık, dünya uzayında)."""
    guncelle()
    ad, a, b = [], [], []
    for pb in rig.pose.bones:
        if not pb.name.startswith(GOVDE_KEMIK): continue
        ad.append(pb.name); a.append(rig.matrix_world @ pb.head); b.append(rig.matrix_world @ pb.tail)
    A = np.array([list(v) for v in a]); B = np.array([list(v) for v in b]); AB = B - A
    en = np.full(len(co), 1e9); idx = np.zeros(len(co), np.int32)
    for i in range(len(ad)):
        t = np.clip(((co - A[i]) @ AB[i]) / max(AB[i] @ AB[i], 1e-12), 0, 1)
        d = np.linalg.norm(co - (A[i] + t[:, None] * AB[i]), axis=1)
        k = d < en; en[k] = d[k]; idx[k] = i
    return np.array(ad, dtype=object)[idx]

def el_maskesi(et, yan, rig=None):
    """Elin köşeleri (bilek, tarak, parmak). rig verilirse yalnız deri (kıyafet kolu sayılmaz)."""
    m = np.array([(e.endswith('.' + yan) and e.startswith(('wrist', 'metacarpal', 'finger'))) for e in et])
    if rig is not None and rig.name in DERI and len(DERI[rig.name]) == len(m): m &= DERI[rig.name]
    return m
def onkol_maskesi(et, yan, rig=None):
    """Ön kol + el köşeleri; rig verilirse yalnız deri."""
    m = np.array([(e.endswith('.' + yan) and e.startswith(('lowerarm', 'wrist', 'metacarpal', 'finger'))) for e in et])
    if rig is not None and rig.name in DERI and len(DERI[rig.name]) == len(m): m &= DERI[rig.name]
    return m
def kol_maskesi(et):
    return np.array([e.startswith(('upperarm', 'lowerarm', 'wrist', 'metacarpal', 'finger')) for e in et])

def bvh_yap(co, tr, mask_kose=None):
    if mask_kose is not None: tr = tr[mask_kose[tr].all(1)]
    return BVHTree.FromPolygons([Vector(v) for v in co], [tuple(t) for t in tr]) if len(tr) else None

def ic_derinlik(noktalar, bvh, menzil=0.05):
    """Noktaların bir kapalı ağın içine ne kadar girdiği (en yakın üçgenin normaline göre). (en büyük derinlik, ortalama dışa yön)"""
    en, yon = 0.0, Vector()
    if bvh is None: return en, yon
    for p in noktalar:
        p = Vector(p); loc, n, _, _ = bvh.find_nearest(p, menzil)
        if loc is None: continue
        s = (p - loc).dot(n)
        if s < -0.0004:
            en = max(en, -s); yon += n * (-s)
    return en, (yon.normalized() if yon.length else yon)

def kemik_parcalari(rig, onekler, yan=None):
    """Seçilen kemiklerin dünya uzayındaki parçaları (baş, uç): ağın 'dışarı' yönü kemik ekseninden yüzeye doğrudur."""
    guncelle(); A, B = [], []
    for pb in rig.pose.bones:
        if not pb.name.startswith(onekler) or (yan and not pb.name.endswith('.' + yan)): continue
        A.append(list(rig.matrix_world @ pb.head)); B.append(list(rig.matrix_world @ pb.tail))
    return np.array(A), np.array(B)

def ic_derinlik_eksen(noktalar, bvh, A, B, menzil=0.05):
    """Noktaların bir uzvun (bvh: uzvun deri + kıyafet üçgenleri) içine ne kadar girdiği. Dışarı yönü üçgen sırasından değil,
    en yakın yüzey noktasının uzvun kemik ekseninden uzaklaşma yönünden alınır (ağ yönü ters/delik olsa da doğru)."""
    en, yon = 0.0, Vector()
    if bvh is None or not len(A): return en, yon
    AB = B - A; ab2 = np.maximum((AB * AB).sum(1), 1e-12)
    for p in noktalar:
        p = Vector(p); loc, _, _, _ = bvh.find_nearest(p, menzil)
        if loc is None: continue
        l = np.array(loc); t = np.clip(((l - A) * AB).sum(1) / ab2, 0, 1); c = A + t[:, None] * AB
        i = int(np.linalg.norm(l - c, axis=1).argmin()); dis = Vector(l - c[i])
        if dis.length < 1e-6: continue
        dn = dis.normalized(); s_ = (p - loc).dot(dn)
        # nokta eksene yüzeyden daha yakınsa içeridedir
        if s_ < -0.0004 and (p - Vector(c[i])).length < dis.length: en = max(en, -s_); yon += dn * (-s_)
    return en, (yon.normalized() if yon.length else yon)

def kutu_ic(co, o):
    """Kutu biçimli nesnenin (yerel sınır kutusu) içine giren köşeler: (maske, en yakın yüz 0..5 = -x +x -y +y -z +z, derinlik)."""
    Mi = np.array(o.matrix_world.inverted())
    l = co @ Mi[:3, :3].T + Mi[:3, 3]
    bb = np.array([list(v) for v in o.bound_box]); lo, hi = bb.min(0), bb.max(0)
    ic = np.all((l > lo) & (l < hi), axis=1)
    if not ic.any(): return ic, np.zeros(0, int), np.zeros(0)
    L = l[ic]
    d = np.stack([L[:, 0] - lo[0], hi[0] - L[:, 0], L[:, 1] - lo[1], hi[1] - L[:, 1], L[:, 2] - lo[2], hi[2] - L[:, 2]], 1)
    return ic, d.argmin(1), d.min(1)

def silindir_ic(co, merkez, r, z0, z1):
    d = np.linalg.norm(co[:, :2] - np.array(merkez[:2]), axis=1)
    ic = (d < r) & (co[:, 2] > z0) & (co[:, 2] < z1)
    return ic, (r - d)[ic]

# ───────────── kol IK ve el yönü (iskelet uzayında hesaplanır, hedefler dünya uzayında verilir) ─────────────
def kol_ik(rig, yan, bilek, dirsek_yonu):
    guncelle()
    Mi = rig.matrix_world.inverted(); W = Mi @ Vector(bilek); P = (Mi.to_3x3() @ Vector(dirsek_yonu)).normalized()
    pb = rig.pose.bones
    S = pb[f'upperarm01.{yan}'].head.copy(); E0 = pb[f'lowerarm01.{yan}'].head.copy(); W0 = pb[f'wrist.{yan}'].head.copy()
    L1, L2 = (E0 - S).length, (W0 - E0).length
    d = W - S; D = min(max(d.length, abs(L1 - L2) + 1e-4), (L1 + L2) * 0.999); dn = d.normalized()
    a = (L1 * L1 - L2 * L2 + D * D) / (2 * D); h = math.sqrt(max(0.0, L1 * L1 - a * a))
    kutup = P - dn * P.dot(dn)
    kutup = kutup.normalized() if kutup.length > 1e-6 else Vector((0, 0, -1))
    E = S + dn * a + kutup * h
    _uygula(pb[f'upperarm01.{yan}'], (E0 - S).rotation_difference(E - S).to_matrix().to_4x4())
    E1 = pb[f'lowerarm01.{yan}'].head.copy(); W1 = pb[f'wrist.{yan}'].head.copy()
    _uygula(pb[f'lowerarm01.{yan}'], (W1 - E1).rotation_difference((S + dn * D) - E1).to_matrix().to_4x4())

def el_cercevesi(rig, yan):
    """Dünya uzayında el çerçevesi: f (bilekten orta parmağa), a (serçeden işaret parmağına), n (avuç içinin baktığı yön)."""
    guncelle(); M = rig.matrix_world; pb = rig.pose.bones
    w = M @ pb[f'wrist.{yan}'].head
    f = (M @ pb[f'finger3-1.{yan}'].head - w).normalized()
    a = M @ pb[f'finger2-1.{yan}'].head - M @ pb[f'finger5-1.{yan}'].head; a = (a - f * a.dot(f)).normalized()
    n = a.cross(f) if yan == 'R' else f.cross(a)
    return f, a, n

def avuc(rig, yan):
    guncelle(); M = rig.matrix_world; pb = rig.pose.bones
    return (M @ pb[f'wrist.{yan}'].head).lerp(M @ pb[f'finger3-1.{yan}'].head, 0.55)

def el_yon(rig, yan, f_t, a_t):
    """Eli döndürüp parmak yönünü f_t'ye, serçe→işaret eksenini a_t'ye getirir (dünya uzayı). Ön kol ekseni çevresindeki
    bükülmenin %60'ı ön kolun ikinci kemiğine (lowerarm02) verilir: avuç yukarı/aşağı dönerken bilek kırık görünmez."""
    f_t = Vector(f_t).normalized(); a_t = Vector(a_t); a_t = (a_t - f_t * a_t.dot(f_t)).normalized()
    F1 = Matrix((f_t, a_t, f_t.cross(a_t))).transposed(); W3 = rig.matrix_world.to_3x3()
    def gereken():
        f, a, _ = el_cercevesi(rig, yan)
        F0 = Matrix((f, a, f.cross(a))).transposed()
        return W3.inverted() @ (F1 @ F0.transposed()) @ W3                      # iskelet uzayında uygulanacak dönüş
    R3 = gereken(); pb = rig.pose.bones; la = pb.get(f'lowerarm02.{yan}'); wr = pb[f'wrist.{yan}']
    if la is not None:
        d = (wr.head - la.head)
        if d.length > 1e-5:
            d.normalize(); q = R3.to_quaternion(); pr = d * Vector((q.x, q.y, q.z)).dot(d)
            tw = Quaternion((q.w, pr.x, pr.y, pr.z))
            if tw.magnitude > 1e-6:
                tw.normalize(); aci = tw.angle
                if aci > math.pi: aci -= 2 * math.pi
                if abs(aci) > 0.02:
                    _uygula(la, Quaternion(Vector(tw.axis), aci * 0.6).to_matrix().to_4x4()); R3 = gereken()
    _uygula(wr, R3.to_4x4())

def el_hedefle(rig, yan, avuc_hedef, f_t, a_t, dirsek_yonu, tekrar=4, egil=5):
    """Avucun ortasını dünyadaki bir noktaya, eli verilen yöne getirir (IK + bilek; birkaç turda yakınsar).
    Kol yetişmezse gövde (spine03) hedefe doğru adım adım eğilir: insan uzanırken öne eğilir."""
    hedef = Vector(avuc_hedef); w = hedef.copy()
    for e in range(egil + 1):
        for _ in range(tekrar):
            kol_ik(rig, yan, w, dirsek_yonu); el_yon(rig, yan, f_t, a_t)
            fark = hedef - avuc(rig, yan)
            if fark.length < 0.0008: break
            w = w + fark
        hata = (hedef - avuc(rig, yan)).length
        if hata < 0.004 or e == egil: break
        guncelle(); M = rig.matrix_world; pb = rig.pose.bones['spine03']; kok = M @ pb.head
        omuz = M @ rig.pose.bones[f'upperarm01.{yan}'].head
        q = (omuz - kok).rotation_difference(omuz + (hedef - avuc(rig, yan)) * 1.2 - kok)
        aci = min(q.angle, math.radians(7))
        R3 = M.to_3x3().inverted() @ Quaternion(q.axis, aci).to_matrix() @ M.to_3x3()
        _uygula(pb, R3.to_4x4())
    return (hedef - avuc(rig, yan)).length

def parmak_kapa(rig, yan, oran, basparmak=0.5):
    mh.el_kapa(rig, yan, oran, basparmak)

def dondurmeler_kaydet(rig, adlar): return {a: rig.pose.bones[a].matrix_basis.copy() for a in adlar if a in rig.pose.bones}
def dondurmeler_yukle(rig, d):
    for a, m in d.items(): rig.pose.bones[a].matrix_basis = m
    guncelle()

PARMAKLAR = lambda yan: [f'finger{n}-{j}.{yan}' for n in range(1, 6) for j in (1, 2, 3)]
KOL = lambda yan: [f'upperarm01.{yan}', f'upperarm02.{yan}', f'lowerarm01.{yan}', f'lowerarm02.{yan}', f'wrist.{yan}'] + PARMAKLAR(yan)

# ───────────── oturma: kalça minderin üstünde, sırt yastıktan önde, baldır sedirin önünde, ayak yerde ─────────────
def bacak(rig, yan, k, ayak=-0.2, diz=None):
    """Baldırı öne (k büyüdükçe öne uzanır), ayağı (ayak: eğim, küçüldükçe uç aşağı) yönlendirir; diz verilirse uyluk o kadar
    yukarı kalkar (uzun bacak alçak oturakta: dizler kalçadan yüksek). İskelet uzayı."""
    s = 1 if yan == 'L' else -1
    if diz is not None: mh.yonlendir(rig, f'upperleg01.{yan}', (s * rig.get('bacak_ac_' + yan, rig.get('bacak_ac', 0.06)), -1, diz))
    mh.yonlendir(rig, f'lowerleg01.{yan}', (s * 0.03, -k, -1))
    mh.yonlendir(rig, f'foot.{yan}', (s * 0.05, -1, ayak))

def _yerel_x(rig, co):
    Mi = np.array(rig.matrix_world.inverted()); return co @ Mi[0, :3] + Mi[0, 3]

def oturma_coz(rig, minder, sedir, yastiklar, zeminler, k0=0.22, tur=14):
    """Kişiyi engellerden ölçerek çıkarır: minder/sedir üst yüzüne giren → kaldır, yastık ön yüzüne giren → öne it,
    sedir ön yüzüne ya da yere giren bacak → baldırı öne aç. Sonra yerden yüksekte kalan ayağı indirir (girmeden)."""
    k = {'L': k0, 'R': k0}; dz_ = {'L': -0.06, 'R': -0.06}; ay = {'L': -0.2, 'R': -0.2}
    for y in k: bacak(rig, y, k[y], ay[y], dz_[y])
    on_y = float(np.array([list(v) for v in minder.bound_box])[:, 1].min() + minder.matrix_world.translation.y)
    for _ in range(4):   # dizler minderin ön yüzünden en az 11 cm önde olsun (baldır serbest sarksın)
        guncelle(); dz = max((rig.matrix_world @ rig.pose.bones[f'lowerleg01.{y}'].head).y for y in ('L', 'R'))
        fazla = dz - (on_y - 0.11)
        if fazla <= 0.002: break
        rig.location.y -= fazla
    def olc():
        co, _ = kisi_ag(rig); yx = _yerel_x(rig, co); et = etiketle(rig, co)
        kalca = np.array([not e.startswith(('foot', 'toe')) for e in et])     # dizler önde olduğu için üst yüze giren kalça/uyluk/etektir
        alt = np.array([e.startswith(('lowerleg', 'foot', 'toe')) for e in et])
        kaldir, it, bac = 0.0, Vector(), {'L': 0.0, 'R': 0.0}
        for o in (minder, sedir):
            ic, yuz, der = kutu_ic(co, o)
            if not len(der): continue
            x, k_, a_ = yx[ic], kalca[ic], alt[ic]
            m = (yuz == 5) & k_
            if m.any(): kaldir = max(kaldir, float(der[m].max()))
            for y, ms in (('L', x > 0), ('R', x <= 0)):
                mm = a_ & ms
                if mm.any(): bac[y] = max(bac[y], float(der[mm].max()))
        for o in yastiklar:
            ic, yuz, der = kutu_ic(co, o)
            if len(der) and (yuz == 2).any():
                d = float(der[yuz == 2].max())
                if d > it.length: it = (o.matrix_world.to_3x3() @ Vector((0, -1, 0))).normalized() * d
        for o in zeminler:
            ic, yuz, der = kutu_ic(co, o)
            if not len(der): continue
            x = yx[ic]
            for y, m in (('L', x > 0), ('R', x <= 0)):
                mm = (yuz == 5) & m
                if mm.any(): bac[y] = max(bac[y], float(der[mm].max()))
        return kaldir, it, bac, co, yx
    for i in range(tur):
        kaldir, it, bac, co, yx = olc()
        if kaldir < 0.001 and it.length < 0.001 and max(bac.values()) < 0.001: break
        if kaldir >= 0.001: rig.location.z += min(kaldir, 0.05) + 0.002
        if it.length >= 0.001: rig.location += it + it.normalized() * 0.003
        for y in k:
            if bac[y] < 0.001: continue
            if k[y] < 0.5: k[y] = min(0.5, k[y] + 0.06)
            elif dz_[y] < 0.6: dz_[y] += 0.07          # baldır yeterince açık: dizi kaldır
            bacak(rig, y, k[y], ay[y], dz_[y])
        guncelle()
    # ayak havada kalmasın: baldırı dikleştir, girme olursa geri al
    zemin_ust = max(float(np.array([list(v) for v in z.bound_box])[:, 2].max() + z.matrix_world.translation.z) for z in zeminler)
    for y in ('L', 'R'):
        for _ in range(8):
            co, _ = kisi_ag(rig); yx = _yerel_x(rig, co)
            m = (yx > 0) if y == 'L' else (yx <= 0)
            alt = float(co[m][:, 2].min()); bosluk = alt - zemin_ust
            if bosluk < 0.012 or k[y] <= -0.05: break
            onceki = k[y]; k[y] -= min(0.12, bosluk * 1.5); bacak(rig, y, k[y], ay[y], dz_[y])
            kaldir, it, bac, _, _ = olc()
            if bac[y] > 0.001 or kaldir > 0.001: k[y] = onceki; bacak(rig, y, k[y], ay[y], dz_[y]); break
        for _ in range(8):   # hâlâ havadaysa ayak ucu yere iner
            co, _ = kisi_ag(rig); yx = _yerel_x(rig, co)
            m = (yx > 0) if y == 'L' else (yx <= 0)
            bosluk = float(co[m][:, 2].min()) - zemin_ust
            if bosluk < 0.008 or ay[y] < -1.6: break
            onceki = ay[y]; ay[y] -= min(0.25, bosluk * 4); bacak(rig, y, k[y], ay[y], dz_[y])
            kaldir, it, bac, _, _ = olc()
            if bac[y] > 0.001: ay[y] = onceki; bacak(rig, y, k[y], ay[y], dz_[y]); break
    kaldir, it, bac, co, yx = olc()
    rapor = dict(tur=i + 1, kaldir_mm=round(kaldir * 1000, 1), yastik_mm=round(it.length * 1000, 1),
                 bacak_mm={y: round(v * 1000, 1) for y, v in bac.items()}, k={y: round(v, 3) for y, v in k.items()},
                 diz={y: round(v, 3) for y, v in dz_.items()}, ayak={y: round(v, 3) for y, v in ay.items()},
                 ayak_alt={y: round(float(co[(yx > 0) if y == 'L' else (yx <= 0)][:, 2].min()), 4) for y in k})
    yaz('oturma', rig.name, rapor)
    return rapor

# ───────────── el uylukta: avuç uyluğun üst yüzüne konur (yukarıdan ışınla bulunur), bacağa/kıyafete girmez ─────────────
BACAK = ('upperleg02', 'lowerleg')        # uyluğun dize yakın yarısı + baldır (kalça tarafında gömlek/ceket eteği kabuk gibi durur, onu sayma)
def bacak_bvh(rig, yan):
    co, tr = kisi_ag(rig); et = etiketle(rig, co)
    m = np.array([e.startswith(BACAK) and e.endswith('.' + yan) for e in et])
    return bvh_yap(co, tr, m), co, et

def el_girisim(rig, yan, bacak_yan):
    """Elin (yan) kendi bacağına (bacak_yan) girme derinliği, eksen tabanlı."""
    bvh, co, et = bacak_bvh(rig, bacak_yan)
    A, B = kemik_parcalari(rig, ('upperleg', 'lowerleg'), bacak_yan)
    return ic_derinlik_eksen(co[el_maskesi(et, yan, rig)], bvh, A, B)

def basparmak_duzle(rig, yan, acik=0.66, kalk=0.12):
    """Başparmağı avuç düzlemine yatırır (işaret parmağının yanında, hafif açık). MakeHuman'ın dinlenme elinde başparmak avucun
    3–4 cm altına sarkar: el bir yüzeye (uyluk, göğüs) konunca yüzeye girer, çözücü de bütün eli havaya kaldırır."""
    f, a, n = el_cercevesi(rig, yan)
    yon = (f * 0.75 + a * acik - n * kalk).normalized()                 # öne ve işaret tarafına, yüzeyden hafif uzak
    ya = (rig.matrix_world.to_3x3().inverted() @ yon).normalized()
    for j in (1, 2, 3): mh.yonlendir(rig, f'finger1-{j}.{yan}', ya)

def el_dize(rig, yan, kapa=0.08, oran=0.68):
    """El uyluğun üstünde, uyluğun eğimine yatık: parmaklar dize doğru (hafif içe), avuç yüzeye paralel ve yüzeyden ~1,3 cm
    (elin yarı kalınlığı). Girme ölçülür (eksen tabanlı), varsa el yüzey normali boyunca kaldırılır."""
    s = 1 if yan == 'L' else -1
    M = rig.matrix_world; R = M.to_3x3(); guncelle()
    kalca = M @ rig.pose.bones[f'upperleg01.{yan}'].head; diz = M @ rig.pose.bones[f'lowerleg01.{yan}'].head
    P = kalca.lerp(diz, oran); uyl = (diz - kalca).normalized()
    bvh, _, _ = bacak_bvh(rig, yan)
    def yuzey(q):                                                      # uyluğun (kumaşın) üst yüzü: yukarıdan ışın
        v = bvh.ray_cast(q + Vector((0, 0, 0.3)), Vector((0, 0, -1)), 0.6) if bvh else (None,)
        return v[0] if v and v[0] is not None else q + Vector((0, 0, 0.07))
    arka, on = yuzey(P - uyl * 0.07), yuzey(P + uyl * 0.09)            # avuç topuğunun ve parmak uçlarının altı
    ic = (R @ Vector((-s, 0, 0))).normalized()
    f_t = (on - arka).normalized()                                     # yüzeyin o bölgedeki eğimi (kumaş kıvrımına göre değil, iki noktaya göre)
    nrm = Vector((0, 0, 1)) - f_t * f_t.z; nrm.normalize()             # uyluğun üstü: eğime dik, yukarı
    f_t = (f_t + ic * 0.2); f_t = (f_t - nrm * f_t.dot(nrm)).normalized()
    ust = arka.lerp(on, 0.44)
    orta_y = yuzey(P + uyl * 0.01)
    if (orta_y - ust).dot(nrm) > 0: ust = ust + nrm * (orta_y - ust).dot(nrm)   # arada tümsek varsa onun üstüne
    n_avuc = -nrm
    a_t = (n_avuc.cross(f_t) if yan == 'L' else f_t.cross(n_avuc)).normalized()
    hedef = ust + nrm * 0.013
    kutup = R @ Vector((s * 0.6, 0.4, -1))
    mh.el_kapa(rig, yan, kapa, 0.0)
    kalan = el_hedefle(rig, yan, hedef, f_t, a_t, kutup)
    basparmak_duzle(rig, yan)
    d = 0.0; ilk = None
    for _ in range(10):
        d, _ = el_girisim(rig, yan, yan)
        if ilk is None: ilk = d
        if d < 0.0012: break
        hedef += nrm * (d + 0.0012)
        kalan = el_hedefle(rig, yan, hedef, f_t, a_t, kutup)
    yaz('el uylukta', rig.name, yan, f'girme {d * 1000:.1f} mm', f'hedefe {kalan * 1000:.1f} mm', f'yüzeyden {(hedef - ust).length * 1000:.0f} mm', f'ilk girme {ilk * 1000:.0f} mm')
    return d
