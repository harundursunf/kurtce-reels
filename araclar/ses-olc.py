"""Render edilmiş videonun sesini saniye saniye ölçer (kural.md → Teknik: sessiz saniye ve kısık efekt kalmaz).
Kullanım: .venv/Scripts/python araclar/ses-olc.py ciktilar/<video>.mp4
Her saniye için ortalama (RMS) ve tepe seviyesi dBFS olarak yazılır.
  SESSİZ: ortalama -40 dB'den düşük (müzik de yok demektir)
  KISIK : tepe -20 dB'den düşük (o saniyedeki efekt ya da ses duyulmuyor olabilir)
  TAŞMA : tepe -0.3 dB'den yüksek (cızırtı riski)
Son saniye müziğin bilinçli kısılmasıdır; SESSİZ/KISIK sayılmaz (yalnızca TAŞMA denetlenir).
--ozet: yalnızca sorunlu saniyeler ve genel satır yazılır (token tasarrufu; araclar/render.mjs bunu kullanır).
"""
import subprocess, sys, tempfile, wave
from pathlib import Path

import numpy as np

SR = 22050
# Remotion'ın kendi ffmpeg'i (ayrı kurulum gerekmez). npx üzerinden çağırınca ikili çıktı bozuluyor, doğrudan çalıştırılır.
FFMPEG = Path(__file__).resolve().parent.parent / 'node_modules' / '@remotion' / 'compositor-win32-x64-msvc' / 'ffmpeg.exe'
OZET = '--ozet' in sys.argv
ARG = [a for a in sys.argv[1:] if a != '--ozet']
if not ARG:
    sys.exit(__doc__)
# Bu ffmpeg sade bir derleme (ham PCM çıktısı yok); geçici WAV'a yazılıp okunur
with tempfile.TemporaryDirectory() as gecici:
    wav = Path(gecici) / 'ses.wav'
    cikti = subprocess.run([str(FFMPEG), '-v', 'error', '-y', '-i', ARG[0], '-vn', '-ac', '1', '-ar', str(SR), '-c:a', 'pcm_s16le', str(wav)], capture_output=True)
    if cikti.returncode:
        sys.exit(f'ffmpeg hatası: {cikti.stderr.decode(errors="replace")[:400]}')
    with wave.open(str(wav)) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(float) / 32768
if not len(x):
    sys.exit('ses okunamadı')
db = lambda v: 20 * np.log10(max(v, 1e-9))
sorun = 0
if not OZET:
    print(' sn   ort dB  tepe dB')
saniye = int(np.ceil(len(x) / SR))
for s in range(saniye):
    p = x[s * SR:(s + 1) * SR]
    ort, tepe = db(np.sqrt(np.mean(p ** 2))), db(np.abs(p).max())
    son = s >= saniye - 1 - (len(x) % SR == 0) and len(x) / SR - s <= 1.2
    notlar = [ad for ad, kosul in (('SESSİZ', ort < -40 and not son), ('KISIK', tepe < -20 and not son), ('TAŞMA', tepe > -0.3)) if kosul]
    notlar += ['(kapanış)'] if son else []
    kotu = any(n != '(kapanış)' for n in notlar)
    sorun += kotu
    if OZET and not kotu:
        continue
    cubuk = '#' * max(0, int((ort + 50) / 1.5))
    print(f'{s:3d}  {ort:6.1f}  {tepe:7.1f}  {cubuk:<34} {" ".join(notlar)}')
print(f'\n{len(x) / SR:.1f} sn, genel ortalama {db(np.sqrt(np.mean(x ** 2))):.1f} dB, sorunlu saniye: {sorun}')
