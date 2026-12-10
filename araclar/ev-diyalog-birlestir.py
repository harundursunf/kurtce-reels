# Stilize diyalog klibi: bulutta çizilen kareler (ciktilar/blender/klip2/kare_*.png) + ses (ciktilar/blender/klip/ev-diyalog.wav)
# + altyazı (Kürtçe büyük, altında küçük Türkçe, konuşanın adı; y 1170–1500 arası, Instagram alt örtüsünün üstünde).
# Kullanım: python -I araclar/ev-diyalog-birlestir.py [kare klasörü]  → ciktilar/blender/klip/ev-diyalog.mp4
import json, os, re, subprocess, sys

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KARE = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(KOK, 'ciktilar', 'blender', 'klip2')
CIKTI = os.path.join(KOK, 'ciktilar', 'blender', 'klip')
D = json.load(open(os.path.join(KOK, 'blender', 'ev-diyalog.json'), encoding='utf8'))
js = open(os.path.join(KOK, 'src', 'senaryo', 'ev-diyalog.js'), encoding='utf8').read()
TR = {m.group(1): m.group(2) for m in re.finditer(r"id: '(\w+)'.*?tr: '([^']*)'", js)}
ISIM = {'ferzende': 'FERZENDE', 'nesrin': 'NESRÎN'}
RENK = {'ferzende': '0x6FB7FF', 'nesrin': '0xFF7FA0'}
FONT = 'C\\:/Windows/Fonts/segoeuib.ttf'; FONT_I = 'C\\:/Windows/Fonts/segoeuii.ttf'
gecici = os.path.join(CIKTI, '_altyazi'); os.makedirs(gecici, exist_ok=True)

def dosya(ad, metin):
    yol = os.path.join(gecici, ad); open(yol, 'w', encoding='utf8', newline='\n').write(metin)   # \r satır arası açar
    return yol.replace('\\', '/').replace(':', '\\:')

def sar(metin, en=26):
    satir, out = '', []
    for k in metin.split():
        if len(satir) + len(k) + 1 > en and satir: out.append(satir); satir = k
        else: satir = (satir + ' ' + k).strip()
    out.append(satir); return '\n'.join(out)

f = []
SAT = D['satirlar']
for i, s in enumerate(SAT):
    a = s['bas'] - 0.05
    b = min(s['son'] + 0.25, SAT[i + 1]['bas'] - 0.12) if i + 1 < len(SAT) else s['son'] + 0.6   # bir sonrakiyle üst üste binmesin
    en = f"enable='between(t,{a:.2f},{b:.2f})'"
    ku = sar(s['metin'], 30); tr = sar(TR.get(s['id'], ''), 40)
    n_ku = ku.count('\n') + 1
    y0 = 1250
    f.append(f"drawtext=fontfile='{FONT}':textfile='{dosya(s['id'] + '-ad.txt', ISIM[s['kim']])}':fontsize=30:fontcolor={RENK[s['kim']]}:"
             f"x=(w-tw)/2:y={y0 - 50}:box=1:boxcolor=black@0.55:boxborderw=10:{en}")
    f.append(f"drawtext=fontfile='{FONT}':textfile='{dosya(s['id'] + '-ku.txt', ku)}':fontsize=54:fontcolor=white:line_spacing=10:"
             f"x=(w-tw)/2:y={y0}:box=1:boxcolor=black@0.5:boxborderw=16:text_align=center:{en}")
    f.append(f"drawtext=fontfile='{FONT_I}':textfile='{dosya(s['id'] + '-tr.txt', tr)}':fontsize=36:fontcolor=0xF2E6D8:line_spacing=8:"
             f"x=(w-tw)/2:y={y0 + n_ku * 70 + 28}:box=1:boxcolor=black@0.35:boxborderw=12:text_align=center:{en}")
vf = 'scale=1080:1920:flags=lanczos,' + ','.join(f)
cikis = os.path.join(CIKTI, 'ev-diyalog.mp4')
komut = ['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-framerate', str(D['fps']), '-i', os.path.join(KARE, 'kare_%04d.png'),
         '-i', os.path.join(CIKTI, 'ev-diyalog.wav'), '-vf', vf, '-c:v', 'libx264', '-crf', '17', '-preset', 'slow', '-pix_fmt', 'yuv420p',
         '-c:a', 'aac', '-b:a', '192k', '-shortest', cikis]
subprocess.run(komut, check=True)
# yazısız sürüm de (karşılaştırma ve kapak için)
subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-framerate', str(D['fps']), '-i', os.path.join(KARE, 'kare_%04d.png'),
                '-i', os.path.join(CIKTI, 'ev-diyalog.wav'), '-vf', 'scale=1080:1920:flags=lanczos', '-c:v', 'libx264', '-crf', '17',
                '-preset', 'slow', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest',
                os.path.join(CIKTI, 'ev-diyalog-yazisiz.mp4')], check=True)
print('hazır:', cikis)
