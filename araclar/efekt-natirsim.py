"""Ez ji te natirsim efektleri (numpy, telif yok): su (suya düşüş, sıçrama + köpük + kabarcık), krak (kuru kemik/odun kırılması).
Kullanım: python -I araclar/efekt-natirsim.py → public/efekt/su.wav, krak.wav (44,1 kHz, 16 bit, mono)."""
import wave
from pathlib import Path
import numpy as np

SR = 44100
KOK = Path(__file__).resolve().parent.parent
rng = np.random.default_rng(11)


def yaz(ad, x):
    x = x / max(1e-9, np.abs(x).max()) * 0.9
    with wave.open(str(KOK / 'public' / 'efekt' / f'{ad}.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())


def alcak(x, a):  # tek kutuplu alçak geçiren (a küçük = daha boğuk)
    y = np.empty_like(x); s = 0.0
    for i, v in enumerate(x):
        s += a * (v - s); y[i] = s
    return y


# su: gövdenin suya çarpması (alçak gürültü patlaması) + sıçrama (yüksek gürültü) + köpük kuyruğu + birkaç kabarcık
n = int(2.6 * SR); t = np.arange(n) / SR
gurultu = rng.standard_normal(n)
govde = alcak(gurultu, 0.03) * np.exp(-t * 7) * 3.0
sicrama = (gurultu - alcak(gurultu, 0.2)) * np.exp(-t * 4.5) * (t < 1.2) * 0.8
kopuk = alcak(rng.standard_normal(n), 0.12) * np.exp(-t * 1.6) * 0.35
kabarcik = np.zeros(n)
for _ in range(14):
    b = rng.uniform(0.15, 2.0); f = rng.uniform(500, 1300); m = (t >= b)
    kabarcik += m * np.sin(2 * np.pi * (f + 900 * (t - b)) * (t - b)) * np.exp(-(t - b) * 40) * 0.25
yaz('su', govde + sicrama + kopuk + kabarcik)

# krak: kuru, kısa çatırtı (birkaç keskin tık) + alçak gövde yankısı
n = int(0.9 * SR); t = np.arange(n) / SR
x = np.zeros(n)
for b, g in [(0.0, 1.0), (0.012, 0.7), (0.03, 0.85), (0.055, 0.45), (0.09, 0.3)]:
    i = int(b * SR); L = int(0.006 * SR); x[i:i + L] += rng.standard_normal(L) * np.exp(-np.arange(L) / (0.0015 * SR)) * g
x += alcak(rng.standard_normal(n), 0.05) * np.exp(-t * 18) * 0.6
x += np.sin(2 * np.pi * 95 * t) * np.exp(-t * 22) * 0.5
yaz('krak', x)
print('su.wav, krak.wav')
