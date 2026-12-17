"""Converte os quadros do screencast (tempo variável) num MP4 a 30 q/s constantes.
Uso: python3 ferramentas/montar_clipe.py capturas/clipes/<nome> [crf]
Saída: capturas/clipes/<nome>.mp4 e <nome>.json (início, duração, toques e marcas em segundos do clipe)."""
import json, os, subprocess, sys
from PIL import Image
pasta = sys.argv[1].rstrip('/')
crf = sys.argv[2] if len(sys.argv) > 2 else '12'
nome = os.path.basename(pasta)
q = json.load(open(os.path.join(pasta, 'quadros.json')))
tq = json.load(open(os.path.join(pasta, 'toques.json')))
fr = q['quadros']
assert fr, 'sem quadros'
dil = sorted(tq.get('dilatacao', []) or [{'t': fr[0]['t'], 'k': 1}], key=lambda d: d['t'])
def virtual(t):
    # integra dt/k de fr[0].t até t, com k em degraus
    v, a = 0.0, fr[0]['t']
    k = 1
    for d in dil:
        if d['t'] <= a: k = d['k']
    for d in dil:
        if d['t'] <= a: continue
        if d['t'] >= t: break
        v += (d['t'] - a) / k; a = d['t']; k = d['k']
    return v + (t - a) / k if t > a else v - (a - t) / k
for a in fr: a['v'] = virtual(a['t'])
t0 = fr[0]['t']
w, h = Image.open(os.path.join(pasta, 'quadros', fr[0]['f'])).size
w2, h2 = w - w % 2, h - h % 2
lista = os.path.join(pasta, 'lista.txt')
# o último quadro fica na tela até 4 s depois do último toque/marca (telas paradas não geram quadros novos)
eventos = [virtual(x['t']) for x in tq['toques'] + tq['marcas']]
fim = max([fr[-1]['v'] + 0.5] + [e + 4.0 for e in eventos])
with open(lista, 'w') as f:
    for i, a in enumerate(fr):
        d = (fr[i + 1]['v'] - a['v']) if i + 1 < len(fr) else fim - a['v']
        f.write(f"file 'quadros/{a['f']}'\nduration {max(d, 0.001):.6f}\n")
    f.write(f"file 'quadros/{fr[-1]['f']}'\n")
saida = pasta + '.mp4'
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lista,
                '-vf', f'crop={w2}:{h2}:0:0,fps=30,format=yuv420p', '-c:v', 'libx264', '-crf', crf, '-preset', 'slow',
                '-movflags', '+faststart', saida], check=True)
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', saida], capture_output=True, text=True).stdout)
info = {'clipe': f'{nome}.mp4', 'largura': w2, 'altura': h2, 'dpr': q['viewport']['dpr'], 'css': q['viewport'], 'duracao': round(dur, 3),
        'toques': [{'t': round(virtual(x['t']), 3), 'x': x['x'], 'y': x['y'], 'rotulo': x.get('rotulo', '')} for x in tq['toques']],
        'marcas': [{'t': round(virtual(x['t']), 3), 'rotulo': x['rotulo']} for x in tq['marcas']]}
json.dump(info, open(pasta + '.json', 'w'), ensure_ascii=False, indent=1)
ks = sorted(set(d['k'] for d in dil))
print(saida, f'{w2}x{h2}', 'lento', ks, f'{dur:.2f}s', len(fr), 'quadros;', len(info['toques']), 'toques')
