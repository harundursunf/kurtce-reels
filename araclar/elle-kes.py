"""Bir karakterin ham kaydını (public/ses/<video>/_tamami-<kim>.wav) elle verilen yaklaşık sınırlardan böler.
Her sınır ±0,6 sn içindeki en uzun sessizliğin ortasına kayar (ses-dinle.mjs'in verdiği saniyeler yaklaşık olduğu için).
Klipler baştan/sondan sessizlikten kırpılır (fısıltı kaybolmasın diye eşik düşük), src/veri/<video>-ses.json güncellenir.

Kullanım: python -I araclar/elle-kes.py <video> <kim> <id1,id2,...> <s1,s2,...> [--kazanc id=dB,id=dB]
Örnek:    python -I araclar/elle-kes.py derzi-03 rojin k1,k3,f1 2.8,8.25
Ne zaman: ses-gemini-coklu.mjs'in sessizliğe göre bölmesi yanlışsa (uyum hatası > 1, ya da ses-dinle cümlenin kaydığını gösterirse).
"""
import json
import sys
import wave
from pathlib import Path

import numpy as np

KOK = Path(__file__).resolve().parent.parent
arg = sys.argv[1:]
kazanc = {}
if '--kazanc' in arg:
    i = arg.index('--kazanc')
    for p in arg[i + 1].split(','):
        k, v = p.split('=')
        kazanc[k] = float(v)
    del arg[i:i + 2]
video, kim, idler, sinirlar = arg[0], arg[1], arg[2].split(','), [float(x) for x in arg[3].split(',')] if len(arg) > 3 and arg[3] else []
if len(sinirlar) != len(idler) - 1:
    sys.exit(f'{len(idler)} klip için {len(idler) - 1} sınır gerekir, {len(sinirlar)} verildi')

w = wave.open(str(KOK / 'public' / 'ses' / video / f'_tamami-{kim}.wav'))
prm, sr = w.getparams(), w.getframerate()
x = np.frombuffer(w.readframes(w.getnframes()), dtype='<i2').astype(float) / 32768
w.close()
p = int(sr * 0.01)
n = len(x) // p
rms = np.sqrt((x[: n * p].reshape(n, p) ** 2).mean(1))


def kosular(maske):
    out, i = [], 0
    while i < len(maske):
        if not maske[i]:
            i += 1
            continue
        j = i
        while j < len(maske) and maske[j]:
            j += 1
        out.append((i, j))
        i = j
    return out


sessiz = rms < 0.01
kesimler = []
for b in sinirlar:
    a0, a1 = max(0, int((b - 0.6) * 100)), min(n, int((b + 0.6) * 100))
    adaylar = [(s + a0, e + a0) for s, e in kosular(sessiz[a0:a1])]
    if not adaylar:
        sys.exit(f'{b} sn çevresinde sessizlik yok')
    s, e = max(adaylar, key=lambda r: r[1] - r[0])
    kesimler.append((s + e) // 2)
sinir = [0] + kesimler + [n]

veri_yolu = KOK / 'src' / 'veri' / f'{video}-ses.json'
veri = json.loads(veri_yolu.read_text(encoding='utf8'))
for k, id in enumerate(idler):
    a, b = sinir[k], sinir[k + 1]
    sesli = [r for r in kosular(rms[a:b] > 0.006) if r[1] - r[0] >= 4]
    if not sesli:
        sys.exit(f'{id}: ses bulunamadı')
    bas = a + max(0, sesli[0][0] - 4)
    bit = a + min(b - a, sesli[-1][1] + 15)
    s = x[bas * p: bit * p].copy() * 10 ** (kazanc.get(id, 0) / 20)
    s = np.clip(s, -1, 1)
    r = int(0.01 * sr)
    s[:r] *= np.linspace(0, 1, r)
    s[-r:] *= np.linspace(1, 0, r)
    o = wave.open(str(KOK / 'public' / 'ses' / video / f'{id}.wav'), 'wb')
    o.setparams(prm)
    o.writeframes((s * 32767).astype('<i2').tobytes())
    o.close()
    m = len(s) // p
    ic = [q for q in kosular(np.sqrt((s[: m * p].reshape(m, p) ** 2).mean(1)) > 0.006) if q[1] - q[0] >= 4]
    duraklar = [[round(ic[q - 1][1] / 100, 2), round(ic[q][0] / 100, 2)] for q in range(1, len(ic)) if ic[q][0] - ic[q - 1][1] >= 8]
    kl = veri['klipler'].setdefault(id, {'dosya': f'{id}.wav', 'kim': kim})
    kl.update({'sure': round(len(s) / sr, 3), 'duraklar': duraklar, 'not': f'elle kesim (elle-kes.py): kayıt {bas / 100:.2f}-{bit / 100:.2f} sn'})
    print(f'{id:10} {bas / 100:6.2f}-{bit / 100:6.2f}  {len(s) / sr:5.2f} sn  duraklar {duraklar}')
veri_yolu.write_text(json.dumps(veri, ensure_ascii=False, indent=2), encoding='utf8')
