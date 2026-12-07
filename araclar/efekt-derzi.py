"""Derzî ses efektleri (numpy sentezi, telif yok). Çıktı: public/efekt/<ad>.wav (44,1 kHz, 16 bit, mono).
Kullanım: python -I araclar/efekt-derzi.py
ruzgar (uzun ortam sesi), gicirti (beşik), kapi (gıcırtı + kapanış), adim (karda ayak), darbe (alçak vuruş), tin (iğne parıltısı),
ates (tandır çıtırtısı), toynak (boğuk at nalı), pof (at soluması), vurus (bölüm sonu çarpması).
"""
import wave
from pathlib import Path

import numpy as np

SR = 44100
KOK = Path(__file__).resolve().parent.parent
CIKTI = KOK / 'public' / 'efekt'
rng = np.random.default_rng(42)


def yaz(ad, x, tepe=0.89):
    x = np.asarray(x, dtype=np.float64).copy()
    x /= (np.max(np.abs(x)) or 1)
    x *= tepe
    n = min(len(x) // 10, int(0.004 * SR))
    if n > 0:
        x[:n] *= np.linspace(0, 1, n)
        x[-n:] *= np.linspace(1, 0, n)
    CIKTI.mkdir(parents=True, exist_ok=True)
    with wave.open(str(CIKTI / f'{ad}.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype('<i2').tobytes())
    print(f'{ad}.wav {len(x) / SR:.2f} sn')


def zaman(sn):
    return np.arange(int(sn * SR)) / SR


def bant(x, alt, ust, egim=0.0):
    """FFT ile bant geçiren süzgeç (yumuşak kenarlı); egim > 0 alçak frekansları öne çıkarır (1/f^egim)."""
    n = len(x)
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(n, 1 / SR)
    disari = f - np.clip(f, alt, ust)
    g = np.exp(-(disari / (0.2 * (ust - alt) + 1)) ** 2) / np.maximum(f, 20) ** (egim / 2)
    y = np.fft.irfft(X * g, n)
    return y / (np.max(np.abs(y)) or 1)


def lfo(n, hizlar, tohum):
    r = np.random.default_rng(tohum)
    tt = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * h * tt + r.uniform(0, 6.28)) for h in hizlar)
    return (s - s.min()) / (s.max() - s.min())


def sonumlu(frek, sure, sonum):
    tt = zaman(sure)
    return np.sin(2 * np.pi * frek * tt) * np.exp(-tt * sonum)


def gicirti_motoru(sure, hizlar, frekler, tohum):
    """Tahta gıcırtısı: değişken hızda takılıp kayma darbeleri + kısa rezonans çekirdeği."""
    r = np.random.default_rng(tohum)
    n = int(sure * SR)
    darbe = np.zeros(n)
    t, i = 0.0, 0
    while t < sure:
        oran = np.interp(t / sure, np.linspace(0, 1, len(hizlar)), hizlar)
        darbe[int(t * SR)] = r.uniform(0.5, 1.0)
        t += (1 / oran) * r.uniform(0.85, 1.15)
        i += 1
    cekirdek = sum(sonumlu(fk, 0.035, 110 + 20 * j) / (j + 1) for j, fk in enumerate(frekler))
    y = np.convolve(darbe, cekirdek)[:n]
    zarf = np.sin(np.pi * np.clip(np.arange(n) / n, 0, 1)) ** 0.6
    return y * zarf


# 1) Rüzgâr: gövde + ıslık bantları + alçak uğultu; yavaş dalgalanır.
def ruzgar(sure=200):  # bölümler uzadıkça yetsin (Derzî 2: 97,5 sn; 3. bölüm daha uzun)
    n = int(sure * SR)
    govde = bant(rng.standard_normal(n), 150, 1100, 1.0) * (0.3 + 0.7 * lfo(n, [0.05, 0.11, 0.23], 1))
    islik = sum(bant(rng.standard_normal(n), c * 0.95, c * 1.05) * lfo(n, [0.06, 0.17], int(c)) ** 2 * 0.3 for c in (520, 780, 1150))
    ugultu = bant(rng.standard_normal(n), 35, 150, 1.0) * 0.45
    yaz('ruzgar', govde + islik + ugultu, 0.7)


def adim():
    n = int(0.34 * SR)
    zarf = np.zeros(n)
    for _ in range(240):
        p = int(min(abs(rng.normal(0, 0.055)), 0.25) * SR)
        m = min(90, n - p)
        zarf[p:p + m] += np.exp(-np.arange(m) / 22) * rng.uniform(0.3, 1)
    x = bant(rng.standard_normal(n) * zarf, 250, 4200)
    x[: int(0.12 * SR)] += 0.35 * sonumlu(85, 0.12, 30)
    yaz('adim', x, 0.8)


def darbe():
    tt = zaman(2.8)
    frek = 38 + 42 * np.exp(-tt * 6)
    x = np.sin(2 * np.pi * np.cumsum(frek) / SR) * np.exp(-tt * 1.6)
    x += 0.45 * bant(rng.standard_normal(len(tt)), 30, 220, 1.0) * np.exp(-tt * 3)
    yaz('darbe', x)


def tin():
    tt = zaman(1.5)
    vib = 1 + 0.002 * np.sin(2 * np.pi * 6 * tt)
    x = sum(a * np.sin(2 * np.pi * f * vib * tt) * np.exp(-tt * s) for f, a, s in ((2637, 1, 3.5), (3951, 0.5, 5), (5274, 0.25, 7)))
    x += 0.05 * bant(rng.standard_normal(len(tt)), 6000, 12000) * np.exp(-tt * 10)
    yaz('tin', x, 0.6)


def ates():
    sure = 5.5
    n = int(sure * SR)
    x = bant(rng.standard_normal(n), 60, 600, 1.0) * 0.25 * (0.6 + 0.4 * lfo(n, [0.4, 1.1], 5))
    banka = [bant(rng.standard_normal(int(r * SR)), 1500, 6000) * np.exp(-np.arange(int(r * SR)) / (0.0012 * SR)) for r in (0.004, 0.006, 0.009)]
    for _ in range(85):
        b = banka[rng.integers(3)]
        p = rng.integers(0, n - len(b))
        x[p:p + len(b)] += b * rng.uniform(0.2, 0.9)
    yaz('ates', x, 0.7)


def toynak():
    n = int(1.7 * SR)
    x = np.zeros(n)
    for t in (0.0, 0.21, 0.55, 0.77, 1.18):
        c = sonumlu(260, 0.14, 38) + 0.6 * sonumlu(540, 0.14, 60)
        c[:90] += rng.standard_normal(90) * np.exp(-np.arange(90) / 20) * 0.8
        p = int(t * SR)
        x[p:p + len(c)] += c * rng.uniform(0.7, 1)
    yaz('toynak', bant(x, 60, 1500), 0.8)


def pof():
    tt = zaman(0.9)
    zarf = np.minimum(1, tt / 0.03) * np.exp(-tt * 3.2)
    cirpinti = 0.45 + 0.55 * np.abs(np.sin(2 * np.pi * 14 * tt))
    x = bant(rng.standard_normal(len(tt)), 200, 2600) * zarf * cirpinti
    x += 0.3 * np.sin(2 * np.pi * 115 * tt) * zarf
    yaz('pof', x, 0.75)


def vurus():
    tt = zaman(3.6)
    zarf = np.minimum(1, tt / 0.008) * np.exp(-tt * 1.3)
    kume = sum(sum(np.sin(2 * np.pi * f * h * tt) / h for h in range(1, 7)) for f in (220, 233.08, 246.94, 329.63, 349.23, 466.16))
    x = kume / 6 * zarf
    frek = 40 + 50 * np.exp(-tt * 5)
    x += 1.2 * np.sin(2 * np.pi * np.cumsum(frek) / SR) * np.exp(-tt * 1.5)
    x += 0.35 * np.sin(2 * np.pi * 1800 * tt + 3 * np.sin(2 * np.pi * 2650 * tt)) * np.exp(-tt * 2.5)
    yaz('vurus', x)


def bilezik():
    """Altın bilezik şıngırtısı: uyumsuz yüksek kısmi tonlar, hızlı sönüm, 4 vuruş."""
    n = int(0.9 * SR)
    x = np.zeros(n)
    for zt, k in ((0.0, 1.0), (0.11, 0.7), (0.27, 0.85), (0.36, 0.5)):
        tt = zaman(0.5)
        c = sum(a * np.sin(2 * np.pi * f * tt + rng.uniform(0, 6.28)) for f, a in ((3200, 1), (4730, 0.7), (6120, 0.5), (7910, 0.3))) * np.exp(-tt * 32)
        c[:60] += rng.standard_normal(60) * 0.3
        i = int(zt * SR)
        m = min(len(c), n - i)
        x[i:i + m] += c[:m] * k
    yaz('bilezik', x, 0.6)


def tesi():
    """Teşinin (tahta iğ) yere düşmesi: tahta vuruşu, iki küçük sekme, kısa yuvarlanma takırtısı."""
    n = int(1.0 * SR)
    x = np.zeros(n)
    for zt, k in ((0.0, 1.0), (0.12, 0.45), (0.2, 0.25)):
        c = sonumlu(520, 0.12, 45) + 0.6 * sonumlu(1180, 0.12, 70) + 0.3 * sonumlu(2300, 0.12, 90)
        c[:80] += rng.standard_normal(80) * np.exp(-np.arange(80) / 15) * 0.7
        i = int(zt * SR)
        x[i:i + len(c)] += c[: n - i] * k
    t = 0.26
    while t < 0.85:
        c = sonumlu(1600 + rng.uniform(-200, 200), 0.02, 160) * 0.12 * (1 - (t - 0.26) / 0.6)
        i = int(t * SR)
        x[i:i + len(c)] += c[: n - i]
        t += 0.03 + (t - 0.26) * 0.08
    yaz('tesi', x, 0.8)


if __name__ == '__main__':
    ruzgar()
    yaz('gicirti', gicirti_motoru(0.75, [55, 85, 60], [820, 1310, 2100], 1), 0.7)
    k = gicirti_motoru(1.25, [25, 70, 40], [430, 690, 1150], 2)
    tud = np.zeros(int(1.7 * SR))
    tud[: len(k)] += k
    p = int(1.28 * SR)
    t2 = sonumlu(70, 0.4, 12) + 0.5 * bant(rng.standard_normal(int(0.4 * SR)), 40, 400) * np.exp(-zaman(0.4) * 14)
    tud[p:p + len(t2)] += t2[: len(tud) - p]
    yaz('kapi', tud, 0.8)
    adim(); darbe(); tin(); ates(); toynak(); pof(); vurus(); bilezik(); tesi()
    # balta: keskin vuruş + tahta gümlemesi + kısa çatırtı (avluda odun kırma, Derzî 3)
    n = int(0.7 * SR)
    b = np.zeros(n)
    b[:int(0.25 * SR)] += sonumlu(170, 0.25, 22) + 0.6 * sonumlu(410, 0.25, 35)
    b[:300] += bant(rng.standard_normal(300), 2000, 7000) * np.exp(-np.arange(300) / 60)
    c = bant(rng.standard_normal(int(0.2 * SR)), 1500, 5000) * np.exp(-zaman(0.2) * 25)
    i = int(0.03 * SR)
    b[i:i + len(c)] += 0.5 * c
    yaz('balta', b, 0.85)

    # tipi: güçlü, uğuldayan fırtına; ani rüzgâr darbeleri (Derzî 4)
    n = int(9 * SR)
    z = np.arange(n) / SR
    darbe_zarf = 0.45 + 0.55 * lfo(n, [0.35, 0.9, 1.7], 21) ** 2
    govde = bant(rng.standard_normal(n), 120, 1800, 0.6) * darbe_zarf
    islik = bant(rng.standard_normal(n), 900, 1300) * lfo(n, [0.5, 1.3], 22) ** 3 * 0.5
    ugultu = bant(rng.standard_normal(n), 30, 120, 1.0) * 0.6
    t9 = (govde + islik + ugultu) * np.minimum(1, z / 0.4) * np.minimum(1, (9 - z) / 1.5)
    yaz('tipi', t9, 0.85)

    # agustos: yaz öğlesi ağustos böceği vızıltısı (Dengê Dayikê) · 10 sn, kendi içinde dalgalanan
    n = int(10 * SR)
    z = np.arange(n) / SR
    tasiyici = np.sin(2 * np.pi * 4600 * z + 0.6 * np.sin(2 * np.pi * 37 * z))
    vizilti = tasiyici * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 180 * z))) * (0.55 + 0.45 * lfo(n, [0.23, 0.61], 31))
    kat = bant(rng.standard_normal(n), 3500, 7000) * 0.35 * (0.6 + 0.4 * lfo(n, [0.4, 1.1], 32))
    a = (vizilti * 0.6 + kat) * np.minimum(1, z / 0.8) * np.minimum(1, (10 - z) / 1.2)
    yaz('agustos', a, 0.6)

    # cirk: gece cırcır böceği (ritmik kısa cıvıltılar) · 8 sn
    n = int(8 * SR)
    c = np.zeros(n)
    for k, (f, aralik, faz) in enumerate([(4200, 0.62, 0.0), (3900, 0.71, 0.3), (4500, 0.83, 0.15)]):
        t0 = faz
        while t0 < 7.8:
            for j in range(3):
                i = int((t0 + j * 0.045) * SR)
                m = int(0.03 * SR)
                if i + m < n:
                    zz = np.arange(m) / SR
                    c[i:i + m] += np.sin(2 * np.pi * f * zz) * np.sin(np.pi * zz / 0.03) * (0.5 if k else 0.8)
            t0 += aralik + rng.uniform(-0.05, 0.05)
    yaz('cirk', c * np.minimum(1, np.arange(n) / SR / 0.5), 0.45)

    # ewtin: köpek havlaması (kangal): iki kalın "hav", perde düşüşlü, gırtlak sesi (Dengê Dayikê 2)
    n = int(1.3 * SR)
    h = np.zeros(n)
    for bas in (0.0, 0.42):
        m = int(0.26 * SR); zz = np.arange(m) / SR
        f = 420 - 160 * zz / 0.26
        faz = 2 * np.pi * np.cumsum(f) / SR
        ton = sum(np.sin(k * faz) / k ** 0.8 for k in range(1, 9))
        gurul = bant(rng.standard_normal(m), 300, 2600) * 0.9
        zarf = np.minimum(1, zz / 0.012) * np.exp(-zz * 9)
        i = int(bas * SR)
        h[i:i + m] += bant((ton * 0.6 + gurul) * zarf, 250, 3200)
    yaz('ewtin', h, 0.85)
