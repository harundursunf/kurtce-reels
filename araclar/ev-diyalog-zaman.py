# Stilize diyalog (blender/ev.py --diyalog) için zaman çizelgesi: cümleleri sıraya dizer, her karakterin ağız açıklığını kare kare
# (24 fps) sesin şiddetinden hesaplar, çekimleri ve el sıkışmayı yerleştirir. Çıktı: blender/ev-diyalog.json (bulut okur) +
# ciktilar/blender/klip/ev-diyalog.wav (videoya bağlanacak ses). Kullanım: python -I araclar/ev-diyalog-zaman.py
import json, os, re, sys, wave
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

# ───────────── dudak şekilleri (viseme): Kürtçe harf → ARKit yüz birimleri, sesin duraklarıyla hizalı ─────────────
V = {   # her ağız şekli: çene (0–1, kemik) + yüz birimleri
    'A': dict(cene=0.75, mouthLowerDownLeft=0.3, mouthLowerDownRight=0.3, mouthUpperUpLeft=0.12, mouthUpperUpRight=0.12),
    'E': dict(cene=0.45, mouthStretchLeft=0.4, mouthStretchRight=0.4, mouthUpperUpLeft=0.15, mouthUpperUpRight=0.15),
    'I': dict(cene=0.22, mouthStretchLeft=0.6, mouthStretchRight=0.6, mouthSmileLeft=0.15, mouthSmileRight=0.15),
    'O': dict(cene=0.5, mouthFunnel=0.6, mouthPucker=0.2),
    'U': dict(cene=0.22, mouthPucker=0.65, mouthFunnel=0.35),
    'W': dict(cene=0.12, mouthPucker=0.55, mouthFunnel=0.2),
    'M': dict(cene=0.0, mouthPressLeft=0.55, mouthPressRight=0.55, mouthRollLower=0.2, mouthRollUpper=0.12),
    'F': dict(cene=0.1, mouthRollLower=0.5, mouthUpperUpLeft=0.2, mouthUpperUpRight=0.2),
    'S': dict(cene=0.18, mouthFunnel=0.4, mouthPucker=0.2, mouthShrugUpper=0.2),
    'K': dict(cene=0.22, mouthStretchLeft=0.15, mouthStretchRight=0.15),
}
HARF = {}
for h in 'aâ': HARF[h] = 'A'
for h in 'eêé': HARF[h] = 'E'
for h in 'iîı': HARF[h] = 'I'
for h in 'oö': HARF[h] = 'O'
for h in 'uûü': HARF[h] = 'U'
HARF['w'] = 'W'
for h in 'mbp': HARF[h] = 'M'
for h in 'fv': HARF[h] = 'F'
for h in 'şçcj': HARF[h] = 'S'
for h in 'tdnlrszkgqxhyğ': HARF[h] = 'K'
AGIRLIK = dict(A=1.0, E=0.9, I=0.75, O=1.0, U=0.85, W=0.5, M=0.75, F=0.6, S=0.6, K=0.45)
BIRIMLER = sorted({k for v in V.values() for k in v if k != 'cene'})

def bolumler(x, sr, esik=0.06, en_az=0.11):
    """Sesli bölümler [(a, b)] sn: en az `en_az` sn süren sessizliklerden bölünür."""
    pen = sr // 100; r = np.array([np.sqrt(np.mean(x[i:i + pen] ** 2)) for i in range(0, len(x) - pen, pen)])
    ses = r > r.max() * esik; out, i = [], 0
    while i < len(ses):
        if ses[i]:
            j = i
            while j < len(ses):
                if not ses[j]:
                    k = j
                    while k < len(ses) and not ses[k]: k += 1
                    if (k - j) / 100 >= en_az or k >= len(ses): break
                    j = k
                else: j += 1
            out.append((i / 100, j / 100)); i = j
        i += 1
    return out

def dudak(kim):
    """Kare kare yüz birimi ve çene değerleri: metin parçaları (noktalama) ses bölümlerine (sessizlik) eşlenir, parça içinde
    harfler ağırlıklarıyla yayılır; komşu şekiller yumuşak geçişle karışır; çene sesin şiddetiyle ölçeklenir."""
    egriler = {k: np.zeros(N) for k in BIRIMLER}; cene = np.zeros(N)
    olaylar = []
    for s in satirlar:
        if s['kim'] != kim: continue
        x = sesler[s['id']]; bol = bolumler(x, sr0)
        metin = veri[s['id']].get('soz') or s['metin']
        parcalar = [p for p in re.split(r'[,.:;!?…]+', metin.lower()) if p.strip()]
        if len(parcalar) != len(bol) or not bol:
            bol = [(bol[0][0], bol[-1][1])] if bol else [(0.0, len(x) / sr0)]; parcalar = [' '.join(parcalar)]
        for (a, b), p in zip(bol, parcalar):
            dizi = [HARF[h] for h in p if h in HARF]
            if not dizi: continue
            w = np.array([AGIRLIK[v] for v in dizi]); kum = np.concatenate([[0], np.cumsum(w)]) / w.sum()
            for i, v in enumerate(dizi):
                t0 = s['bas'] + a + (b - a) * kum[i]; t1 = s['bas'] + a + (b - a) * kum[i + 1]
                olaylar.append(((t0 + t1) / 2, max(0.07, (t1 - t0)), v))
    t = np.arange(N) / FPS
    toplam = np.full(N, 1e-6)
    for mrk, gen, v in olaylar:
        k = np.exp(-0.5 * ((t - mrk) / (gen * 0.75)) ** 2)            # komşu harflerle karışma (ağız bir şekilden ötekine akar)
        toplam += k
        cene[:] += k * V[v]['cene']
        for b_, d in V[v].items():
            if b_ != 'cene': egriler[b_] += k * d
    etkin = np.clip(toplam, 0, 1)
    for b_ in egriler: egriler[b_] = egriler[b_] / np.maximum(toplam, 1) * etkin
    cene = cene / np.maximum(toplam, 1) * etkin
    ac = np.array(agiz(kim))                                           # sesin şiddeti (0–1): çene açıklığını ölçekler
    cene = cene * (0.35 + 0.65 * ac) + 0.12 * ac
    # vurgu: şiddet tepeleri (kaş kalkar, baş hafif öne iner)
    duz = np.convolve(ac, np.ones(5) / 5, 'same'); vurgu = np.zeros(N)
    for i in range(2, N - 2):
        if duz[i] > 0.55 and duz[i] == duz[i - 2:i + 3].max(): vurgu[i] = duz[i]
    vurgu = np.convolve(vurgu, np.exp(-0.5 * (np.arange(-12, 13) / 4.0) ** 2), 'same')
    return dict(cene=[round(float(v), 3) for v in cene], vurgu=[round(float(min(1, v)), 3) for v in vurgu],
                birim={k: [round(float(v), 3) for v in e] for k, e in egriler.items()})

def kelimeler():
    """Her cümlenin kelimeleri ve sesteki zamanları (dudak hizalamasıyla aynı: parça → ses bölümü, harf ağırlığıyla yayılır)."""
    out = {}
    for s in satirlar:
        x = sesler[s['id']]; bol = bolumler(x, sr0)
        metin = s['metin']
        parcalar = [p for p in re.split(r'[,.:;!?…]+', metin) if p.strip()]
        if len(parcalar) != len(bol) or not bol:
            bol = [(bol[0][0], bol[-1][1])] if bol else [(0.0, len(x) / sr0)]; parcalar = [' '.join(parcalar)]
        liste = []
        for (a, b), p in zip(bol, parcalar):
            ks = p.split(); w = [max(1, sum(AGIRLIK[HARF[h]] for h in k.lower() if h in HARF)) for k in ks]
            kum = np.concatenate([[0], np.cumsum(w)]) / sum(w)
            for i, k in enumerate(ks):
                liste.append([k, round(s['bas'] + a + (b - a) * kum[i], 3), round(s['bas'] + a + (b - a) * kum[i + 1], 3)])
        out[s['id']] = liste
    return out

cekimler = [[0.0, 'ikili']]
for s in satirlar[1:]: cekimler.append([round(s['bas'] - 0.2, 3), s['cekim']])
json.dump(dict(fps=FPS, sure=SURE, kare=N, satirlar=satirlar, agiz=dict(ferzende=agiz('ferzende'), nesrin=agiz('nesrin')),
               dudak=dict(ferzende=dudak('ferzende'), nesrin=dudak('nesrin')), kelime=kelimeler(),
               kahkaha=kahkaha, el=el, cekimler=cekimler),
          open(os.path.join(KOK, 'blender', 'ev-diyalog.json'), 'w', encoding='utf8'), ensure_ascii=False)
print(f'süre {SURE} sn, {N} kare; kahkaha {kahkaha}; el {el}')
for s in satirlar: print(f"  {s['bas']:6.2f}–{s['son']:6.2f}  {s['kim']:9s} {s['cekim']:6s} {s['metin']}")
