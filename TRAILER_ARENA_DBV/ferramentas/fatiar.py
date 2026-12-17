# Junta fatias de uma captura de página inteira lado a lado, para olhar de uma vez.
import sys
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
h = int(sys.argv[3]) if len(sys.argv) > 3 else 2400
w_out = int(sys.argv[4]) if len(sys.argv) > 4 else 360
im = Image.open(src).convert('RGB')
W, H = im.size
n = (H + h - 1) // h
sc = w_out / W
cols = [im.crop((0, i*h, W, min(H, (i+1)*h))).resize((w_out, int(min(h, H-i*h)*sc))) for i in range(n)]
sheet = Image.new('RGB', (w_out*n + 6*(n-1), int(h*sc)), (40, 40, 40))
for i, c in enumerate(cols): sheet.paste(c, (i*(w_out+6), 0))
sheet.save(out)
print(out, sheet.size)
