"""Monta as folhas de contato (um quadro por batida) a partir de revisao/folha/*.jpg.
Uso: python3 ferramentas/folha.py [colunas=8] [por_folha=40]"""
import glob, os, sys
from PIL import Image, ImageDraw, ImageFont
col = int(sys.argv[1]) if len(sys.argv) > 1 else 8
por = int(sys.argv[2]) if len(sys.argv) > 2 else 40
fs = sorted(glob.glob('revisao/folha/b*.jpg'))
fonte = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
TW, TH = 270, 480
for n in range(0, len(fs), por):
    grupo = fs[n:n + por]
    linhas = (len(grupo) + col - 1) // col
    W = Image.new('RGB', (col * TW, linhas * (TH + 30)), (12, 12, 12))
    d = ImageDraw.Draw(W)
    for i, f in enumerate(grupo):
        im = Image.open(f).resize((TW, TH))
        x, y = (i % col) * TW, (i // col) * (TH + 30)
        W.paste(im, (x, y + 30))
        nome = os.path.basename(f)[:-4]
        b, t = nome.split('_')
        d.text((x + 6, y + 3), f'{b[1:]} · {float(t):.2f}s', fill=(255, 220, 80), font=fonte)
    out = f'revisao/folha_{n // por + 1}.jpg'
    W.save(out, quality=82)
    print(out, W.size)
