# Stilize diyalog (blender/ev.py --diyalog) için zaman çizelgesi: cümleleri sıraya dizer, her karakterin ağız açıklığını kare kare
# (24 fps) sesin şiddetinden hesaplar, çekimleri ve el sıkışmayı yerleştirir. Çıktı: blender/ev-diyalog.json (bulut okur) +
# ciktilar/blender/klip/ev-diyalog.wav (videoya bağlanacak ses). Kullanım: python -I araclar/ev-diyalog-zaman.py
import json, os, sys, wave
import numpy as np

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS = 24
veri = json.load(open(os.path.join(KOK, 'src', 'veri', 'ev-diyalog-ses.json'), encoding='utf8'))['klipler']

def oku(yol):
    with wave.open(yol) as w:
        sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
        if w.getnchannels() == 2: x = x.reshape(-1, 2).mean(1)
    return x, sr

# sıra, cümleden önceki boşluk (sn), çekim
SIRA = [('f1', 0.45, 'ikili'), ('n2', 0.3, 'kadin'), ('f3', 0.3, 'erkek'), ('n4', 0.3, 'kadin'), ('f5', 0.35, 'el')]
SON_PAY = 2.3          # "Gerew!"den sonra el sıkışma sürer
sesler, satirlar, t = {}, [], 0.0
sr0 = None
for id_, bosluk, cekim in SIRA:
    x, sr = oku(os.path.join(KOK, 'public', 'ses', 'ev-diyalog', f'{id_}.wav')); sr0 = sr0 or sr
    t += bosluk
    satirlar.append(dict(id=id_, kim=veri[id_]['kim'], bas=round(t, 3), son=round(t + len(x) / sr, 3), cekim=cekim, metin=veri[id_]['metin']))
    sesler[id_] = x; t += len(x) / sr
SURE = round(t + SON_PAY, 3)
N = int(round(SURE * FPS))

# karışım
mix = np.zeros(int(SURE * sr0) + 1, np.float32)
for s in satirlar:
    a = int(s['bas'] * sr0); x = sesler[s['id']]; mix[a:a + len(x)] += x
tepe = np.abs(mix).max(); mix = mix / max(tepe, 1e-6) * 0.89
os.makedirs(os.path.join(KOK, 'ciktilar', 'blender', 'klip'), exist_ok=True)
with wave.open(os.path.join(KOK, 'ciktilar', 'blender', 'klip', 'ev-diyalog.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr0); w.writeframes((mix * 32767).astype(np.int16).tobytes())

# ağız: her karakterin kendi sesinden, kare başına RMS → 0..1 (hızlı açılır, biraz yavaş kapanır), sessizlikte kapalı
def agiz(kim):
    y = np.zeros(int(SURE * sr0) + 1, np.float32)
    for s in satirlar:
        if s['kim'] == kim:
            a = int(s['bas'] * sr0); x = sesler[s['id']]; y[a:a + len(x)] += x
    pen = sr0 // FPS
    rms = np.array([np.sqrt(np.mean(y[i * pen:(i + 1) * pen] ** 2)) if (i + 1) * pen <= len(y) else 0.0 for i in range(N)])
    ust = np.percentile(rms[rms > 1e-4], 92) if (rms > 1e-4).any() else 1
    v = np.clip((rms / ust - 0.08) / 0.92, 0, 1) ** 0.75
    out, o = [], 0.0
    for a in v:
        o = a if a > o else o * 0.55 + a * 0.45      # açılış anlık, kapanış yumuşak
        out.append(round(float(o), 3))
    return out

# n2'nin kahkaha kısmı: başından itibaren ilk uzun (>0.22 sn) sessizliğe kadar
x = sesler['n2']; pen = sr0 // 100
r = np.array([np.sqrt(np.mean(x[i:i + pen] ** 2)) for i in range(0, len(x) - pen, pen)])
sessiz = r < r.max() * 0.06
kahkaha_bit = None
i = 10
while i < len(sessiz):
    if sessiz[i]:
        j = i
        while j < len(sessiz) and sessiz[j]: j += 1
        if (j - i) / 100 > 0.22: kahkaha_bit = i / 100; break
        i = j
    i += 1
n2 = next(s for s in satirlar if s['id'] == 'n2')
kahkaha = [n2['bas'], round(n2['bas'] + 1.35, 3)]   # n2 kesildi (sessiz 0,3–2,15 çıkarıldı): kahkaha ilk ~1,35 sn

f5 = next(s for s in satirlar if s['id'] == 'f5')
el = dict(uzan=round(f5['bas'] - 0.25, 3), temas=round(f5['bas'] + 0.55, 3), birak=round(SURE - 0.2, 3))   # el uzanır, tutuşur, sallanır

cekimler = [[0.0, 'ikili']]
for s in satirlar[1:]: cekimler.append([round(s['bas'] - 0.2, 3), s['cekim']])
json.dump(dict(fps=FPS, sure=SURE, kare=N, satirlar=satirlar, agiz=dict(ferzende=agiz('ferzende'), nesrin=agiz('nesrin')),
               kahkaha=kahkaha, el=el, cekimler=cekimler),
          open(os.path.join(KOK, 'blender', 'ev-diyalog.json'), 'w', encoding='utf8'), ensure_ascii=False)
print(f'süre {SURE} sn, {N} kare; kahkaha {kahkaha}; el {el}')
for s in satirlar: print(f"  {s['bas']:6.2f}–{s['son']:6.2f}  {s['kim']:9s} {s['cekim']:6s} {s['metin']}")
