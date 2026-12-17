"""Tira de revisão de um clipe: quadros nos tempos pedidos (ou a cada N s), com o tempo escrito embaixo.
Uso: python3 ferramentas/tira.py capturas/clipes/<nome>.mp4 saida.jpg [passo|t1,t2,...] [colunas]"""
import subprocess, sys, json, os
from PIL import Image, ImageDraw, ImageFont
mp4, saida = sys.argv[1], sys.argv[2]
arg = sys.argv[3] if len(sys.argv) > 3 else '1'
cols = int(sys.argv[4]) if len(sys.argv) > 4 else 8
dur = float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',mp4],capture_output=True,text=True).stdout)
ts = [float(x) for x in arg.split(',')] if ',' in arg else [i*float(arg) for i in range(int(dur/float(arg))+1)]
W, H = 206, 457
fonte = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
linhas = (len(ts)+cols-1)//cols
folha = Image.new('RGB', (cols*W, linhas*(H+26)), (20,20,20))
for i, t in enumerate(ts):
    t = min(t, dur-0.05)
    png = subprocess.run(['ffmpeg','-v','error','-ss',f'{t:.3f}','-i',mp4,'-frames:v','1','-vf',f'scale={W}:{H}','-f','image2pipe','-vcodec','png','-'],capture_output=True).stdout
    from io import BytesIO
    im = Image.open(BytesIO(png))
    x, y = (i%cols)*W, (i//cols)*(H+26)
    folha.paste(im, (x, y))
    ImageDraw.Draw(folha).text((x+6, y+H+3), f'{t:.1f}s', fill=(255,220,90), font=fonte)
folha.save(saida, quality=85)
print(saida, len(ts), 'quadros')
