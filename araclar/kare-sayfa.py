"""Kontrol karelerini temas sayfalarına dizer (araclar/kareler.mjs çağırır; elle de çalışır).
Kullanım: .venv/Scripts/python araclar/kare-sayfa.py <klasör> <Kompozisyon> <sayfa başı kare> <kare:etiket> ...
Her sayfa en çok ~1,15 MP: Claude bir görseli bu boyuta indirerek okur; büyüğü fazladan token harcamaz ama netlik de kazandırmaz.
6 kare/sayfa → kare başı ~310×550 px: yerleşim, taşma, üst üste binme, balon okunur. İnce harf kontrolü için tam boy kareye bakılır.
"""
import math
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

klasor, komp, basi = Path(sys.argv[1]), sys.argv[2], int(sys.argv[3])
ogeler = [a.split(':', 1) for a in sys.argv[4:]]
ETIKET, ARA, UST = 30, 8, 1_150_000
try:
    yazi = ImageFont.truetype('arial.ttf', 20)
except OSError:
    yazi = ImageFont.load_default()

for s in range(math.ceil(len(ogeler) / basi)):
    parca = ogeler[s * basi:(s + 1) * basi]
    resimler = [Image.open(klasor / f'{komp}-{kare}.png').convert('RGB') for kare, _ in parca]
    oran = resimler[0].height / resimler[0].width
    sut = min(len(parca), 3 if basi <= 6 else 4)
    sat = math.ceil(len(parca) / sut)
    g = 400
    while (sut * g + (sut + 1) * ARA) * (sat * (round(g * oran) + ETIKET) + (sat + 1) * ARA) > UST:
        g -= 2
    h = round(g * oran)
    sayfa = Image.new('RGB', (sut * g + (sut + 1) * ARA, sat * (h + ETIKET) + (sat + 1) * ARA), (32, 32, 32))
    ciz = ImageDraw.Draw(sayfa)
    for i, ((kare, ad), resim) in enumerate(zip(parca, resimler)):
        x = ARA + (i % sut) * (g + ARA)
        y = ARA + (i // sut) * (h + ETIKET + ARA)
        ciz.text((x + 4, y + 4), f'{kare}  {ad}', fill=(255, 220, 90), font=yazi)
        sayfa.paste(resim.resize((g, h), Image.LANCZOS), (x, y + ETIKET))
    yol = klasor / f'{komp}-sayfa-{s + 1}.png'
    sayfa.save(yol, optimize=True)
    print(f'sayfa {s + 1}: {yol}  ({len(parca)} kare, {sayfa.width}x{sayfa.height})')
