"""Quadros de clipes em escala CSS (412 px) com grade a cada 50 px, lado a lado.
Uso: python3 ferramentas/grade.py saida.jpg clipe:t [clipe:t ...]"""
import subprocess, sys
from io import BytesIO
from PIL import Image, ImageDraw, ImageFont
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 11)
ims = []
for arg in sys.argv[2:]:
    c, t = arg.rsplit(':', 1)
    png = subprocess.run(['ffmpeg','-v','error','-ss',t,'-i',f'capturas/clipes/{c}.mp4','-frames:v','1','-vf','scale=412:915','-f','image2pipe','-vcodec','png','-'],capture_output=True).stdout
    im = Image.open(BytesIO(png)).convert('RGB'); d = ImageDraw.Draw(im)
    for y in range(0, 915, 50):
        d.line([(0,y),(412,y)], fill=(255,0,255) if y % 100 == 0 else (0,200,255), width=1)
        d.text((2,y+1), str(y), fill=(255,0,255), font=f)
    for x in range(0, 412, 50):
        d.line([(x,0),(x,915)], fill=(0,200,255), width=1)
    d.text((300, 2), f'{c[:10]}@{t}', fill=(255,255,0), font=f)
    ims.append(im)
W = Image.new('RGB', (412*len(ims), 915))
for i, im in enumerate(ims): W.paste(im, (412*i, 0))
W.save(sys.argv[1], quality=88)
