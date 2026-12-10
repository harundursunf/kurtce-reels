# Oyunculuk motoru: poz poz vuruşlar (kelimelere oturur) + yay fiziği (hazırlık, hedefi geçip geri yaylanma, durulma),
# parçalar arası gecikme (göz → kaş → baş → gövde → kol → parmak), jest sözlüğü (göğüs çerçevesine göre; yüzün önünden geçmez),
# bakış (gözler başa öncülük eder), nefes ve durağan anlarda küçük hareket, kahkaha sarsıntısı, baş sallama.
# Her kare bağımsız kurulur: kanallar bütün süre için bir kez benzetilir, kare kendi anını okur (paralel çizime uygun).
# Kullanan: blender/ev.py. Yay ve kanal kısmı Blender olmadan da sınanabilir.
import math, random
import numpy as np
try:
    from mathutils import Vector, Matrix, Quaternion
    import mh, carpisma
    from mh import dondur, yonlendir, guncelle, _uygula
except ImportError:
    Vector = None

HZ = 120
class Yay:
    """İkinci derece dinamik: f frekans (Hz), z sönüm (<1 hedefi geçer), r tepki (<0 önce ters yöne: hazırlık)."""
    def __init__(self, f, z, r, x0):
        self.k1 = z / (math.pi * f); self.k2 = 1 / ((2 * math.pi * f) ** 2); self.k3 = r * z / (2 * math.pi * f)
        self.xp = np.array(x0, float); self.y = np.array(x0, float); self.yd = np.zeros_like(self.y)
    def adim(self, T, x):
        x = np.asarray(x, float); xd = (x - self.xp) / T; self.xp = x
        k2s = max(self.k2, T * T / 2 + T * self.k1 / 2, T * self.k1)
        self.y = self.y + T * self.yd
        self.yd = self.yd + T * (x + self.k3 * xd - self.y - self.k1 * self.yd) / k2s
        return self.y

def benzet(anahtar, sure, f, z, r, gecikme=0.0):
    """[(zaman, değer)] basamak hedeflerinin yaylı izi: dizi [adım, boyut] (adım = 1/HZ sn)."""
    anahtar = sorted(((t + gecikme, np.atleast_1d(np.array(v, float))) for t, v in anahtar), key=lambda a: a[0])
    y = Yay(f, z, r, anahtar[0][1]); n = int(sure * HZ) + 2; out = np.zeros((n, len(anahtar[0][1]))); k = 0; hedef = anahtar[0][1]
    for i in range(n):
        while k + 1 < len(anahtar) and anahtar[k + 1][0] <= i / HZ: k += 1; hedef = anahtar[k][1]
        out[i] = y.adim(1 / HZ, hedef)
    return out

#        tür: (frekans, sönüm, tepki, gecikme sn)  ·  gecikme: göz ve kaş önce, kol ve parmak sonra varır (üst üste binen hareket)
YAYLAR = {'govde': (1.5, 0.62, -0.2, 0.0), 'gogus': (1.8, 0.6, 0.0, 0.0), 'omuz': (2.6, 0.5, -0.2, 0.03), 'bas': (2.6, 0.5, -0.25, -0.04),
          'goz': (7.0, 0.95, 0.0, -0.10), 'el': (2.3, 0.6, -0.3, 0.05), 'parmak': (3.0, 0.55, 0.0, 0.12), 'kas': (4.0, 0.45, 0.0, -0.06),
          'gul': (2.2, 0.7, 0.0, -0.02), 'gozac': (5.0, 0.7, 0.0, -0.05), 'agiz': (5.0, 0.6, 0.0, 0.0)}
JEST = ('dinlen', 'sun', 'gogus', 'isaret', 'parmak', 'savur', 'agiz', 'ac', 'sakin', 'teklif')
BAKIS = ('karsi', 'elR', 'elL', 'yukari', 'asagi', 'uzak', 'masa')
TEMAS = ('gogus', 'agiz')                    # yüzeye yakın jestler: hedefi geçmez (gövdeye/yüze girmesin)
ILK = {'govde': [0, 0, 0], 'gogus': [0], 'omuz': [0, 0], 'bas': [0, 0, 0], 'kas': [0, 0], 'gul': [0.15, 0.15], 'gozac': [0], 'agiz': [0]}

def tek(ad, liste):
    v = [0.0] * len(liste); v[liste.index(ad)] = 1.0; return v

def kanallari_kur(vuruslar, sure):
    """Vuruş listesi [(t, {kanal: değer, olay: …})] → yaylı kanal izleri + olay listeleri."""
    anahtar = {k: [(0.0, v)] for k, v in ILK.items()}
    anahtar['goz'] = [(0.0, tek('karsi', BAKIS))]
    for y in 'RL': anahtar['el' + y] = [(0.0, tek('dinlen', JEST))]
    olay = {k: [] for k in ('kirp', 'vurR', 'vurL', 'kahkaha', 'salla', 'savurR', 'savurL', 'gozkirp', 'evet')}
    for t, d in sorted(vuruslar, key=lambda a: a[0]):
        for k, v in d.items():
            if k in olay: olay[k].append((t, v))
            elif k == 'goz': anahtar['goz'].append((t, tek(v, BAKIS))); olay['kirp'].append((t - 0.06, 0.6))   # bakış değişirken yarım kırpma
            elif k in ('elR', 'elL'): anahtar[k].append((t, tek(v, JEST)))
            elif k == 'gul': anahtar[k].append((t, [v, v] if np.isscalar(v) else list(v)))
            elif k in anahtar: anahtar[k].append((t, list(np.atleast_1d(v))))
            else: raise KeyError(f'bilinmeyen kanal: {k}')
    iz = {}
    for k, a in anahtar.items():
        tur = 'el' if k.startswith('el') else k
        iz[k] = benzet(a, sure, *YAYLAR[tur])
        if tur == 'el': iz['parmak' + k[2]] = benzet(a, sure, *YAYLAR['parmak'])
    return iz, olay

def zarf(t, t0, sure, gir=0.12, cik=0.35):
    """Olay zarfı: hızlı girer, sure boyunca sürer, yumuşak söner."""
    if t < t0 or t > t0 + sure + cik: return 0.0
    a = min(1.0, (t - t0) / gir); b = 1.0 if t < t0 + sure else max(0.0, 1 - (t - t0 - sure) / cik)
    return (a * a * (3 - 2 * a)) * (b * b * (3 - 2 * b))

def darbe(olaylar, t, sure=0.16):
    v = 0.0
    for a, _ in olaylar:
        u = (t - a) / sure
        if 0 <= u <= 1: v = max(v, math.sin(math.pi * u))
    return v

PARMAK = lambda yan: {n: [f'finger{n}-{j}.{yan}' for j in (1, 2, 3)] for n in range(1, 6)}
def parmaklar(rig, yan, kivrim):
    """kivrim: {1: başparmak, 2: işaret, 3, 4, 5} 0 düz – 1 kapalı (o anki duruşa eklenir)."""
    for n, adlar in PARMAK(yan).items():
        k = kivrim.get(n, 0.0)
        if abs(k) < 1e-3: continue
        for j, ad in enumerate(adlar): mh.yerel(rig, ad, (1, 0, 0), k * (35 if n == 1 and j == 0 else 62), False)
    guncelle()

ACIK = {1: 0.0, 2: 0.0, 3: 0.03, 4: 0.06, 5: 0.1}
GEVSEK = {1: 0.15, 2: 0.12, 3: 0.18, 4: 0.24, 5: 0.3}
ISARET = {1: 0.6, 2: 0.0, 3: 0.92, 4: 0.95, 5: 0.95}

class Oyuncu:
    """Bir kişinin oyunculuğu. yon: +1 karşıdaki kişi bu kişinin solunda (iskelet +x), -1 sağında.
    dinlen: {'R': (avuç, parmak yönü, serçe→işaret, kutup), 'L': …} dünya uzayında (uyluktaki el).
    gogus_yerel: göğüs yüzey noktası spine01 kemik uzayında; agiz_dinlenme: ağız noktası iskelet dinlenme uzayında."""
    def __init__(self, ad, rig, karsi, yon, vuruslar, sure, dinlen, gogus_yerel, agiz_dinlenme, masa, tohum=1):
        self.ad, self.rig, self.karsi, self.yon, self.sure = ad, rig, karsi, yon, sure
        self.dinlen, self.gogus_yerel, self.agiz_dinlenme, self.masa = dinlen, gogus_yerel, agiz_dinlenme, masa
        self.iz, self.olay = kanallari_kur(vuruslar, sure)
        self.faz = tohum * 1.7; self.tohum = tohum
        self.duzelt = {}                                   # (jest, yan) → (yüzeyden ek uzaklık m, dirsek öne-dışa 0…1): ayarla() doldurur
        rr = random.Random(tohum * 13 + 5); t = rr.uniform(1.0, 2.5)
        while t < sure: self.olay['kirp'].append((t, 1.0)); t += rr.uniform(2.2, 4.6)       # kendiliğinden göz kırpma
    def d(self, kanal, t):
        a = self.iz[kanal]; return a[max(0, min(len(a) - 1, int(t * HZ)))]

    # ── gövde, omuz ──
    def kahkaha(self, t):
        """(zarf, sarsıntı -1…1): kahkaha olayları [(t, (süre, güç))]."""
        e = b = 0.0
        for t0, (sure, guc) in self.olay['kahkaha']:
            z = zarf(t, t0, sure) * guc
            if z > e: e = z; b = math.sin(2 * math.pi * 5.3 * (t - t0))
        return e, b
    def govde_uygula(self, t):
        r, s = self.rig, self.yon
        g = self.d('govde', t); e, b = self.kahkaha(t)
        nefes = 0.7 * math.sin(2 * math.pi * 0.27 * t + self.faz)
        egim = g[0] + 0.5 * math.sin(2 * math.pi * 0.19 * t + self.faz * 2) + e * (1.8 * b - 2.0)
        for ad, w in (('spine05', .25), ('spine04', .2), ('spine03', .2), ('spine02', .2), ('spine01', .15)): dondur(r, ad, (1, 0, 0), egim * w)
        for ad, w in (('spine04', .15), ('spine03', .25), ('spine02', .3), ('spine01', .3)): dondur(r, ad, (0, 0, 1), g[1] * s * w)
        for ad, w in (('spine05', .3), ('spine03', .4), ('spine01', .3)): dondur(r, ad, (0, 1, 0), g[2] * s * w)
        dondur(r, 'spine01', (1, 0, 0), -(self.d('gogus', t)[0] * 6 + nefes))                 # göğüs kabarır / nefes
        om = self.d('omuz', t) + e * (0.35 + 0.3 * b) + 0.04 * nefes
        dondur(r, 'clavicle.L', (0, 1, 0), -13 * om[0]); dondur(r, 'clavicle.R', (0, 1, 0), 13 * om[1])
        return e, b

    # ── bakış ve baş ──
    def goz_ortasi(self, rig=None):
        rig = rig or self.rig; M = rig.matrix_world; pb = rig.pose.bones
        return (M @ pb['eye.L'].head + M @ pb['eye.R'].head) / 2
    def bas_cercevesi(self):
        guncelle(); M = self.rig.matrix_world; pb = self.rig.pose.bones['head']
        hu = ((M @ pb.tail) - (M @ pb.head)).normalized(); e = self.goz_ortasi() - M @ pb.head
        hf = (e - hu * e.dot(hu)).normalized()
        return hf, hu
    def agiz_noktasi(self):
        pb = self.rig.pose.bones['head']
        return self.rig.matrix_world @ pb.matrix @ pb.bone.matrix_local.inverted() @ Vector(self.agiz_dinlenme)
    def bakis_noktasi(self, t):
        guncelle(); w = np.clip(self.d('goz', t), 0, None); w = w / max(w.sum(), 1e-6)
        g = self.goz_ortasi(); kg = self.goz_ortasi(self.karsi)
        R3 = self.rig.matrix_world.to_3x3(); ileri = (R3 @ Vector((0, -1, 0))).normalized(); yuk = Vector((0, 0, 1))
        p = (kg - g); p.z = 0; p.normalize()
        nok = {'karsi': kg, 'elR': carpisma.avuc(self.rig, 'R'), 'elL': carpisma.avuc(self.rig, 'L'),
               'yukari': g + ileri * 1.0 + yuk * 0.45 + p * 0.25, 'asagi': g + ileri * 0.7 - yuk * 0.45 + p * 0.2,
               'uzak': g + ileri * 1.0 - p * 0.55, 'masa': Vector(self.masa)}
        P = Vector()
        for i, ad in enumerate(BAKIS):
            if w[i] > 1e-4: P += nok[ad] * float(w[i])
        return P
    def bas_uygula(self, t, vurgu, kah):
        r, s = self.rig, self.yon; e, b = kah
        P = self.bakis_noktasi(t)
        mh.bak(r, P, 0.7)
        ba = self.d('bas', t)
        sal = 0.0
        for t0, (sure, gen) in self.olay['salla']: sal += gen * math.sin(2 * math.pi * 2.9 * (t - t0)) * zarf(t, t0, sure, 0.08, 0.2)
        evet = 0.0
        for t0, (sure, gen) in self.olay['evet']: evet += gen * (0.5 - 0.5 * math.cos(2 * math.pi * 2.4 * (t - t0))) * zarf(t, t0, sure, 0.06, 0.2)
        egim = ba[0] + 0.7 * math.sin(2 * math.pi * 0.31 * t + self.faz) + 3.0 * vurgu + evet + e * (2.2 * math.sin(2 * math.pi * 5.3 * t - 0.5) - 7.0)
        donus = (ba[1] + sal) * s + 0.8 * math.sin(2 * math.pi * 0.17 * t + self.faz * 3)
        for ad, w in (('neck02', 0.4), ('head', 0.6)):
            dondur(r, ad, (1, 0, 0), egim * w); dondur(r, ad, (0, 0, 1), donus * w)
        dondur(r, 'head', (0, 1, 0), ba[2] * s)
        self.gozleri_cevir(P, t)
    def gozleri_cevir(self, P, t):
        """Baş oynadıktan sonra gözler yine hedefe bakar (+ küçük kaçamaklar)."""
        r = self.rig; guncelle(); h = r.matrix_world.inverted() @ P
        rr = random.Random(self.tohum * 7 + 3); tt, o = 0.0, (0.0, 0.0)
        while tt <= t: o = (rr.uniform(-2.5, 2.5), rr.uniform(-1.5, 1.5)); tt += rr.uniform(0.5, 1.5)
        for yan in ('L', 'R'):
            pb = r.pose.bones[f'eye.{yan}']; yonlendir(r, f'eye.{yan}', h - pb.head)
            dondur(r, f'eye.{yan}', (0, 0, 1), o[0]); dondur(r, f'eye.{yan}', (1, 0, 0), o[1])
    def kirpma(self, t):
        """0…1 göz kapağı: olaylar (t, güç); tek göz kırpma ayrı döner {'L': v, 'R': v}."""
        v = 0.0
        for t0, guc in self.olay['kirp']:
            u = (t - t0) / 0.17
            if 0 <= u <= 1:
                k = (u / 0.3) if u < 0.3 else (1.0 if u < 0.45 else 1 - (u - 0.45) / 0.55)
                v = max(v, guc * k * k * (3 - 2 * k))
        tekgoz = {'L': 0.0, 'R': 0.0}
        for t0, yan in self.olay['gozkirp']:
            u = (t - t0) / 0.34
            if 0 <= u <= 1: tekgoz[yan] = max(tekgoz[yan], math.sin(math.pi * u) ** 0.6)
        return v, tekgoz

    # ── eller ──
    def cerceve(self):
        """Göğüs çerçevesi (dünya): C göğüs ortası, s kişinin solu, u yukarı, f ileri; p karşıya yatay yön."""
        guncelle(); r = self.rig; M = r.matrix_world; pb = r.pose.bones
        sL, sR = M @ pb['upperarm01.L'].head, M @ pb['upperarm01.R'].head
        s = (sL - sR).normalized(); u = (M @ pb['neck01'].head - M @ pb['spine02'].head).normalized()
        f = s.cross(u).normalized(); u = f.cross(s).normalized()
        C = (sL + sR) / 2 - u * 0.09
        kM = self.karsi.matrix_world; kpb = self.karsi.pose.bones
        kg = (kM @ kpb['upperarm01.L'].head + kM @ kpb['upperarm01.R'].head) / 2 - Vector((0, 0, 0.06))
        p = (kg - C); p.z = 0; p.normalize()
        hf, hu = self.bas_cercevesi()
        return dict(C=C, s=s, u=u, f=f, sL=sL, sR=sR, p=p, kg=kg, ky=self.goz_ortasi(self.karsi), hf=hf, hu=hu,
                    Gs=M @ pb['spine01'].matrix @ Vector(self.gogus_yerel), Mo=self.agiz_noktasi())
    def jest(self, ad, yan, c):
        """(avuç hedefi, parmak yönü, serçe→işaret ekseni, parmak kıvrımı, dirsek kutbu) dünya uzayında."""
        e = 1.0 if yan == 'L' else -1.0; o = c['s'] * e; C, u, f, p = c['C'], c['u'], c['f'], c['p']
        sh = c['sL'] if yan == 'L' else c['sR']
        A_ = (lambda F, N: N.cross(F).normalized()) if yan == 'L' else (lambda F, N: F.cross(N).normalized())   # avuç normali N'den eksen
        kt = o * 0.6 - u * 1.0 - f * 0.25
        if ad == 'dinlen':
            P, F, A, KT = self.dinlen[yan]; return P.copy(), F.copy(), A.copy(), {}, KT.copy()
        if ad == 'sun':        # açık avuç, önde, karşıya sunar gibi
            F = (f * 0.75 + p * 0.45 - u * 0.1).normalized(); N = (u * 0.85 + p * 0.25 + f * 0.1).normalized()
            return C + f * 0.30 + o * 0.10 - u * 0.17, F, A_(F, N), ACIK, kt
        ek, dis = self.duzelt.get((ad, yan), (0.0, 0.0))
        if ad == 'gogus':      # el göğüste ("ben", "yemin ederim"); dirsek ayarla() ile gövdeden uzak tutulur
            F = (-o * 0.8 + u * 0.55).normalized(); N = -f
            return (c['Gs'] + f * (0.024 + ek) + o * 0.03, F, A_(F, N), {1: 0.12, 2: 0.06, 3: 0.06, 4: 0.08, 5: 0.1},
                    o * 1.0 - u * 0.5 + f * 0.2 + (f * 1.0 + u * 0.4) * dis)
        if ad == 'isaret':     # karşıdakini işaret (yakın elle)
            d_ = (c['ky'] - Vector((0, 0, 0.1)) - sh).normalized(); N = (-u * 0.85 - o * 0.3).normalized()
            return sh + d_ * 0.31 - u * 0.05, d_, A_(d_, N), ISARET, o * 0.5 - u * 1.0
        if ad == 'parmak':     # işaret parmağı havada ("bak şimdi")
            F = (u * 0.95 + f * 0.25).normalized(); N = (p * 0.55 + f * 0.65).normalized()
            return C + f * 0.26 + o * 0.20 + u * 0.05, F, A_(F, N), ISARET, kt
        if ad == 'savur':      # elini savurur ("hadi oradan")
            F = (f * 0.5 + u * 0.6 + p * 0.4).normalized(); N = (p * 0.6 + f * 0.5 - u * 0.2).normalized()
            return C + f * 0.30 + o * 0.14 - u * 0.02, F, A_(F, N), ACIK, kt
        if ad == 'agiz':       # gülerken el ağzın önünde (parmaklar yatay, yüzden 6 cm uzakta)
            hf, hu = c['hf'], c['hu']; F = (-o * 0.9 + hu * 0.25).normalized(); N = -hf
            return (c['Mo'] + hf * (0.068 + ek) - hu * 0.018 + o * 0.035, F, A_(F, N), {1: 0.2, 2: 0.1, 3: 0.14, 4: 0.18, 5: 0.24},
                    o * 0.9 - u * 0.7 + f * 0.3 + f * 0.6 * dis)
        if ad == 'ac':         # avuç yukarı, yana açık ("işte böyle")
            F = (f * 0.7 + o * 0.55).normalized(); N = (u * 0.9 - o * 0.2).normalized()
            return C + f * 0.26 + o * 0.26 - u * 0.14, F, A_(F, N), ACIK, kt
        if ad == 'sakin':      # avuç aşağı ("tamam, peki")
            F = (f * 0.85 + p * 0.3).normalized(); N = -u
            return C + f * 0.28 + o * 0.12 - u * 0.12, F, A_(F, N), {1: 0.05, 2: 0.05, 3: 0.06, 4: 0.08, 5: 0.1}, kt
        if ad == 'teklif':     # tokalaşmaya uzatılmış el (başparmak yukarı)
            F = (p * 0.8 + f * 0.45).normalized()
            return sh + p * 0.24 + f * 0.16 - u * 0.24, F, (u - F * u.dot(F)).normalized(), {1: 0.0, 2: 0.05, 3: 0.08, 4: 0.1, 5: 0.14}, o * 0.4 - u * 1.0
        raise KeyError(ad)
    def el_uygula(self, yan, t, vurgu):
        w = self.d('el' + yan, t); wp = self.d('parmak' + yan, t)
        if abs(w[0] - 1) < 0.004 and np.abs(w[1:]).max() < 0.004:        # dinlenmede: uyluktaki yerinde
            P, F, A, KT = self.dinlen_hedef(yan, t)
            return carpisma.el_hedefle(self.rig, yan, P, F, A, KT, tekrar=3, egil=0)
        c = self.cerceve(); b = (*self.dinlen_hedef(yan, t)[:3], {}, self.dinlen_hedef(yan, t)[3])
        P, F, A, KT = b[0].copy(), b[1].copy(), b[2].copy(), b[4].copy(); K = {n: 0.0 for n in range(1, 6)}
        sh = c['sL'] if yan == 'L' else c['sR']; uzak = (b[0] - sh).length * max(0.0, float(w[0])); wt = max(0.0, float(w[0]))
        for i, ad in enumerate(JEST):
            if i == 0 or (abs(w[i]) < 1e-3 and abs(wp[i]) < 1e-3): continue
            wi = float(min(w[i], 1.0) if ad in TEMAS else w[i]); p_, f_, a_, k_, kt_ = self.jest(ad, yan, c)
            P += (p_ - b[0]) * wi; F += (f_ - b[1]) * wi; A += (a_ - b[2]) * wi; KT += (kt_ - b[4]) * wi
            uzak += (p_ - sh).length * max(0.0, wi); wt += max(0.0, wi)
            for n in K: K[n] += k_.get(n, 0.0) * float(wp[i])
        etkin = max(0.0, 1 - float(w[0]))
        if wt > 0.5 and etkin > 0.2:                                      # yay boyunca: omuz çevresinde kavis (düz çizgi değil)
            yon = (P - sh); kav = uzak / wt
            if yon.length > 1e-4: P = sh + yon.normalized() * (yon.length * 0.5 + kav * 0.5)
        wk = np.clip(w, 0, 1); karisim = 1 - float((wk ** 2).sum()) / max(float(wk.sum()) ** 2, 1e-6)   # 0 tek jest … 0,5 iki jest yarı yarıya
        P += (c['f'] * 0.17 + c['u'] * 0.03) * (2 * karisim)                                    # geçişte el öne kavis çizer (gövdenin içinden geçmez)
        P += (c['f'] * 0.5 - c['u'] * 0.85).normalized() * (0.016 * vurgu * etkin)             # vurgulu hecede küçük el vuruşu
        if w[JEST.index('gogus')] > 0.5: P += c['f'] * 0.024 * darbe(self.olay['vur' + yan], t)   # göğse vurma: kalkıp iner
        for t0, sure in self.olay['savur' + yan]:
            z = zarf(t, t0, sure, 0.05, 0.15)
            if z > 0:
                a = math.radians(28) * math.sin(2 * math.pi * 3.8 * (t - t0)) * z
                N = A.cross(F).normalized(); F = (Quaternion(N, a) @ F); P += c['p'] * (0.03 * math.sin(2 * math.pi * 3.8 * (t - t0)) * z)
        kalan = carpisma.el_hedefle(self.rig, yan, P, F.normalized(), A.normalized(), KT, tekrar=3, egil=0)
        parmaklar(self.rig, yan, {n: max(-0.2, min(1.0, v)) for n, v in K.items()})
        return kalan

    def dinlen_hedef(self, yan, t):
        """Uyluktaki el: gövde öne eğilince el uyluk boyunca dize doğru kayar, dirsek dışa açılır (ön kol karna girmesin)."""
        P, F, A, KT = self.dinlen[yan]; r = self.rig; M = r.matrix_world
        egim = float(self.d('govde', t)[0]) + max(0.0, self.kahkaha(t)[0]) * 0.0
        uyl = (M @ r.pose.bones[f'lowerleg01.{yan}'].head - M @ r.pose.bones[f'upperleg01.{yan}'].head).normalized()
        o = (M.to_3x3() @ Vector((1.0 if yan == 'L' else -1.0, 0, 0))).normalized()
        kay = max(-0.02, min(0.06, egim * 0.004))
        return P + uyl * kay, F.copy(), A.copy(), KT + o * (0.06 * max(0.0, egim))
    def jest_kur(self, ad, yan):
        """Tek jesti tam ağırlıkla kurar (ayar ve poz denetimi için)."""
        c = self.cerceve(); P, F, A, K, KT = self.jest(ad, yan, c)
        kalan = carpisma.el_hedefle(self.rig, yan, P, F, A, KT, tekrar=4, egil=0); parmaklar(self.rig, yan, K)
        return kalan
    def ayarla(self, sifirla, olc):
        """Yüzeye değen jestleri (göğüs, ağız) ölçerek ayarlar: ön kol + el kendi gövdesine/yüzüne girmeyene kadar el yüzeyden
        uzaklaşır, dirsek öne-dışa açılır. sifirla(): taban poz; olc(rig, yan) → (girme derinliği m, elin en küçük uzaklığı m)."""
        for yan in 'LR':
            for ad in TEMAS:
                secim, en_iyi = None, None
                for ek in (0.0, 0.006, 0.012, 0.02, 0.03, 0.042):          # önce el yakın kalsın; dirsek açılarak çözülsün
                    for dis in (0.0, 0.4, 0.8, 1.2, 1.7):
                        self.duzelt[(ad, yan)] = (ek, dis); sifirla(); self.jest_kur(ad, yan)
                        d, bos = olc(self.rig, yan)
                        if en_iyi is None or d < en_iyi[0]: en_iyi = (d, ek, dis)
                        if d < 0.0012 and bos > 0.002: secim = (ek, dis, d, bos); break
                    if secim: break
                if secim: self.duzelt[(ad, yan)] = secim[:2]
                else: self.duzelt[(ad, yan)] = en_iyi[1:]
                mh.yaz('jest ayarı', self.ad, ad, yan, 'ek %.0f mm dirsek %.2f' % (self.duzelt[(ad, yan)][0] * 1000, self.duzelt[(ad, yan)][1]),
                       ('girme %.1f mm boşluk %.1f mm' % (secim[2] * 1000, secim[3] * 1000)) if secim else ('ÇÖZÜLEMEDİ, en az girme %.1f mm' % (en_iyi[0] * 1000)))
        sifirla()
