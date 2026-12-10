# Oyunculuk: poz poz anahtarlar (kelimelere oturur) + yay fiziği (hazırlık, hedefi geçip geri yaylanma, durulma).
# Kanallar basamak hedeflerdir; her kare t=0'dan o ana kadar yay benzetimiyle bulunur (kareler bağımsız çizilebilir).
# El biçimleri (dinlen, açık avuç, göğüs, işaret, havada) o karedeki gövdeye göre kurulur, ağırlıkları yayla karışır.
import math
import numpy as np
from mathutils import Vector, Matrix
import mh, carpisma
from mh import guncelle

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

def basamak(anahtar, t, ilk):
    v = ilk
    for z, d in anahtar:
        if z <= t: v = d
        else: break
    return v

def kanal(anahtar, t, ilk, f=2.2, z=0.55, r=-0.25, adim_sn=1 / 120):
    """Basamak anahtarlarının t anındaki yaylı değeri."""
    ilk = np.atleast_1d(np.array(ilk, float)); y = Yay(f, z, r, ilk); out = ilk
    for i in range(int(t / adim_sn) + 1):
        out = y.adim(adim_sn, np.atleast_1d(np.array(basamak(anahtar, i * adim_sn, ilk), float)))
    return out

def darbe(anlar, t, sure=0.16):
    """Kısa vuruş darbeleri (0→1→0): göğse vurma gibi."""
    v = 0.0
    for a in anlar:
        u = (t - a) / sure
        if 0 <= u <= 1: v = max(v, math.sin(math.pi * u))
    return v

PARMAK = lambda yan: {n: [f'finger{n}-{j}.{yan}' for j in (1, 2, 3)] for n in range(1, 6)}
def parmaklar(rig, yan, kivrim):
    """kivrim: {1: başparmak, 2: işaret, 3, 4, 5} 0 düz – 1 kapalı (o anki duruşa eklenir)."""
    for n, adlar in PARMAK(yan).items():
        k = kivrim.get(n, 0.0)
        if not k: continue
        for j, ad in enumerate(adlar):
            mh.yerel(rig, ad, (1, 0, 0), k * (35 if n == 1 and j == 0 else 62), False)
    guncelle()

class El:
    """Bir elin oyunculuğu: biçim ağırlıkları (yaylı) → avuç hedefi, yön ve parmak kıvrımı; kol IK ile."""
    BICIM = ('dinlen', 'acik', 'gogus', 'isaret', 'havada')
    def __init__(self, rig, yan, karsi_bas, gogus_yerel, dinlen):
        self.rig, self.yan, self.karsi_bas, self.gogus_yerel, self.dinlen = rig, yan, karsi_bas, gogus_yerel, dinlen
    def hedefler(self):
        r = self.rig; M = r.matrix_world; R3 = M.to_3x3(); guncelle()
        ileri = (R3 @ Vector((0, -1, 0))).normalized(); sol = (R3 @ Vector((1, 0, 0))).normalized(); yuk = Vector((0, 0, 1))
        omuz = M @ r.pose.bones[f'upperarm01.{self.yan}'].head
        yon = (self.karsi_bas() - omuz).normalized()
        pb = r.pose.bones['spine05']; gogus = M @ pb.matrix @ self.gogus_yerel
        def a_(f, n): return f.cross(n).normalized()          # sağ el: n = a × f  ⇒  a = f × n
        h = {}
        h['dinlen'] = (self.dinlen[0], self.dinlen[1], self.dinlen[2], {1: 0.3, 2: 0.15, 3: 0.2, 4: 0.25, 5: 0.3})
        f = (yon + yuk * 0.7).normalized(); n = (yon * 0.35 + yuk * 0.65).normalized()
        h['acik'] = (omuz + yon * 0.3 - yuk * 0.1 + ileri * 0.06, f, a_(f, n), {1: 0.0, 2: 0.0, 3: 0.05, 4: 0.08, 5: 0.12})
        f = (sol * 0.75 + yuk * 0.6).normalized(); n = -ileri
        h['gogus'] = (gogus + ileri * 0.024 + sol * 0.02, f, a_(f, n), {1: 0.15, 2: 0.08, 3: 0.08, 4: 0.1, 5: 0.12})
        f = yon; n = Vector((0, 0, -1))
        h['isaret'] = (omuz + yon * 0.4 - yuk * 0.03, f, a_(f, n), {1: 0.55, 2: 0.0, 3: 0.92, 4: 0.95, 5: 0.95})
        f = yuk; n = (ileri * 0.7 + yon * 0.3).normalized()
        h['havada'] = (omuz + yuk * 0.12 + ileri * 0.24 - sol * 0.06, f, a_(f, n), {1: 0.0, 2: 0.0, 3: 0.0, 4: 0.05, 5: 0.1})
        return h, ileri
    def uygula(self, agirlik, vurus=0.0, kutup=None):
        h, ileri = self.hedefler()
        b = h['dinlen']; P, F, A = b[0].copy(), b[1].copy(), b[2].copy(); K = dict(b[3])
        for i, ad in enumerate(self.BICIM):
            if ad == 'dinlen': continue
            w = float(agirlik[i])
            if ad == 'gogus': w = min(w, 1.0)                  # göğse doğru hedefi geçmesin (göğse girmesin)
            p, f, a, k = h[ad]
            P += (p - b[0]) * w; F += (f - b[1]) * w; A += (a - b[2]) * w
            for n in K: K[n] += (k[n] - b[3][n]) * w
        P += ileri * (0.022 * vurus)                            # göğse vurma: el göğüsten kalkıp geri iner
        carpisma.el_hedefle(self.rig, self.yan, P, F.normalized(), A.normalized(), kutup, tekrar=3, egil=0)
        parmaklar(self.rig, self.yan, {n: max(0.0, min(1.0, v)) for n, v in K.items()})
