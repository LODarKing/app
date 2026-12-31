#!/usr/bin/env python3
"""originais/ + dados/clipes.json -> public/clipes/*.mp4 (1080x1920, 30 fps, sem audio) e public/fotos/*.jpg
uso: preparar_clipes.py [id ...]   (sem argumentos refaz tudo, 4 em paralelo). Nunca escreve em originais/."""
import json, os, subprocess, sys, numpy as np, cv2
from multiprocessing import Pool
cv2.setNumThreads(1)
W, H, FPS = 1080, 1920, 30
CFG = json.load(open('dados/clipes.json'))
HDR = ("zscale=tin=arib-std-b67:min=bt2020nc:pin=bt2020:rin=tv:t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,"
       "tonemap=mobius:param=0.45:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p")

# ---------- leitura ----------
def ler(c):
    src = 'originais/' + c['src']; mov = src.endswith('.mov')
    w, h = (1440, 2560) if mov else (720, 1280)
    vf = f"fps={FPS}," + (f"scale={w}:{h}:flags=lanczos,{HDR}" if mov else f"scale={w}:{h}")
    p = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(c['in']), '-i', src, '-t', str(c['out'] - c['in']), '-an',
                        '-vf', vf + ',format=bgr24', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE, check=True)
    return np.frombuffer(p.stdout, np.uint8).reshape(-1, h, w, 3), w / 720

# ---------- @ gravado: mascara medida pelo minimo temporal em fundo escuro ----------
def mascara(tipo):
    src, t, box = {'dir': ('04.mp4', 42.2, (480, 270, 700, 390)), 'esq': ('06.mp4', 14.2, (30, 750, 240, 860)),
                   'flavio': ('03.mp4', 4.3, (480, 270, 700, 390))}[tipo]
    c = cv2.VideoCapture('originais/' + src); c.set(0, t * 1000)
    m = None
    for _ in range(60):
        f = c.read()[1]; m = f if m is None else np.minimum(m, f)
    x0, y0, x1, y1 = box; M = np.zeros(m.shape[:2], np.uint8)
    M[y0:y1, x0:x1] = (m[y0:y1, x0:x1].max(2) > 95) * 255
    return cv2.dilate(M, np.ones((5, 5), np.uint8))

def limpar(fr, M):
    ys, xs = np.where(M); a, b, c, d = ys.min() - 14, ys.max() + 14, xs.min() - 14, xs.max() + 14
    c = max(c, 0); out = fr.copy()
    for f in out: f[a:b, c:d] = cv2.inpaint(f[a:b, c:d], M[a:b, c:d], 4, cv2.INPAINT_TELEA)
    return out

# ---------- estabilizacao: suaviza a trajetoria, com zoom fixo pra nao abrir borda ----------
def estabilizar(fr, forca):
    n = len(fr); g = [cv2.cvtColor(cv2.resize(f, None, fx=.5, fy=.5), cv2.COLOR_BGR2GRAY) for f in fr]
    tr = [np.zeros(3)]
    for a, b in zip(g, g[1:]):
        p = cv2.goodFeaturesToTrack(a, 300, .01, 12); q, s, _ = cv2.calcOpticalFlowPyrLK(a, b, p, None)
        A, _ = cv2.estimateAffinePartial2D(p[s == 1], q[s == 1], ransacReprojThreshold=2)
        tr.append(np.array([A[0, 2] * 2, A[1, 2] * 2, np.arctan2(A[1, 0], A[0, 0])]) if A is not None else np.zeros(3))
    T = np.cumsum(tr, 0); k = 15; ker = np.hanning(2 * k + 3)[1:-1]; ker /= ker.sum()
    S = np.stack([np.convolve(np.pad(T[:, i], k, mode='reflect', reflect_type='odd'), ker, 'valid') for i in range(3)], 1)
    D = (S - T) * forca; h, w = fr[0].shape[:2]; z = 1.05
    lim = np.array([w * .024, h * .024, .012]); D = np.clip(D, -lim, lim); out = []
    for f, (dx, dy, da) in zip(fr, D):
        M = cv2.getRotationMatrix2D((w / 2, h / 2), -np.degrees(da), z); M[:, 2] += (dx, dy)
        out.append(cv2.warpAffine(f, M, (w, h), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE))
    return np.array(out)

# ---------- camera lenta por fluxo optico ----------
def retime(fr, vel):
    if abs(vel - 1) < 1e-3: return fr
    n = int((len(fr) - 1) / vel) + 1; dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    h, w = fr[0].shape[:2]; gx, gy = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32)); cache = {}; out = []
    for k in range(n):
        s = k * vel; i = int(s); u = s - i
        if u < .03 or i + 1 >= len(fr): out.append(fr[min(i, len(fr) - 1)]); continue
        if u > .97: out.append(fr[i + 1]); continue
        if i not in cache:
            a, b = (cv2.cvtColor(fr[j], cv2.COLOR_BGR2GRAY) for j in (i, i + 1)); cache = {i: (dis.calc(a, b, None), dis.calc(b, a, None))}
        F, B = cache[i]
        A = cv2.remap(fr[i], gx - F[..., 0] * u, gy - F[..., 1] * u, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        C = cv2.remap(fr[i + 1], gx - B[..., 0] * (1 - u), gy - B[..., 1] * (1 - u), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        out.append(cv2.addWeighted(A, 1 - u, C, u, 0))
    return np.array(out)

# ---------- cor: ajuste por clipe + olhar unico do filme, num LUT 3D ----------
def lut(cor, n=33):
    v = np.linspace(0, 1, n); b, g, r = np.meshgrid(v, v, v, indexing='ij'); x = np.stack([r, g, b], -1)
    x = x ** cor.get('gama', 1.0)
    t = cor.get('temp', 0.0) + 0.018; x = x * np.array([1 + t, 1 + t * .15, 1 - t])                       # levemente quente
    L = (x @ [.2126, .7152, .0722])[..., None]
    hsv = cv2.cvtColor(np.clip(x, 0, 1).astype(np.float32).reshape(-1, 1, 3), cv2.COLOR_RGB2HSV).reshape(*x.shape); hue = hsv[..., 0]
    janela = lambda c, w: np.clip(1 - np.abs((hue - c + 180) % 360 - 180) / w, 0, 1) ** .6
    s = cor.get('sat', 1.0) * (1 - (1 - cor.get('azul', .88)) * janela(212, 55)) * (1 - .14 * janela(290, 45)) * (1 - .16 * janela(75, 35))
    x = L + (x - L) * s[..., None]
    x = np.clip(x, 0, 1.2); x = x + .055 * np.sin((np.clip(x, 0, 1) - .5) * 2 * np.pi) * .9                # contraste suave em S
    x = .022 + x * .955                                                                                 # pretos levantados, ombro suave
    L2 = np.clip(x @ [.2126, .7152, .0722], 0, 1)[..., None]
    x = x + (1 - L2) ** 3 * np.array([.004, .0, .010]) + L2 ** 2 * np.array([.014, .004, -.016])          # sombra neutra, luz quente
    return np.clip(x, 0, 1)

def cube(cor, path):
    x = lut(cor).reshape(-1, 3)
    with open(path, 'w') as f: f.write('LUT_3D_SIZE 33\n'); np.savetxt(f, x, '%.5f')

def fazer(c):
    os.makedirs('out/lut', exist_ok=True); lp = f"out/lut/{c['id']}.cube"; cube(c.get('cor', {}), lp)
    fr, k = ler(c)
    if c.get('marca'): fr = limpar(fr, mascara(c['marca']))
    if c.get('estab'): fr = estabilizar(fr, c['estab'])
    fr = retime(fr, c['vel'])
    x, y, h = (round(v * k) for v in c['crop']); w = round(h * 9 / 16); x = min(x, fr.shape[2] - w)
    hd = k > 1
    vf = ("hqdn3d=1.2:1.0:3:3," if hd else "hqdn3d=2:1.5:4:4,") + f"scale={W}:{H}:flags=lanczos," + ("cas=0.15," if hd else "cas=0.32,") + f"lut3d={lp}:interp=tetrahedral,format=yuv420p"
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{w}x{h}', '-r', str(FPS), '-i', '-', '-an', '-vf', vf,
        '-c:v', 'libx264', '-crf', '13', '-preset', 'medium', '-threads', '2', '-g', '15', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', f"public/clipes/{c['id']}.mp4"], stdin=subprocess.PIPE)
    for f in fr: p.stdin.write(np.ascontiguousarray(f[y:y + h, x:x + w]).tobytes())
    p.stdin.close(); p.wait(); return c['id'], round(len(fr) / FPS, 2)

# ---------- fotografias: so ampliacao, cor e respiro de cortina acima; rostos intocados ----------
def fotos():
    def cor(im, c):
        X = lut(c); n = 33; f = im[..., ::-1].astype(np.float32) / 255 * (n - 1); i = np.clip(f.astype(int), 0, n - 2); u = f - i; out = 0
        for a in (0, 1):
            for b in (0, 1):
                for d in (0, 1):
                    wt = (u[..., 0] if a else 1 - u[..., 0]) * (u[..., 1] if b else 1 - u[..., 1]) * (u[..., 2] if d else 1 - u[..., 2])
                    out = out + wt[..., None] * X[i[..., 2] + d, i[..., 1] + b, i[..., 0] + a]
        return (np.clip(out, 0, 1)[..., ::-1] * 255 + .5).astype(np.uint8)
    a = cv2.imread('originais/familia_selfie.jpg')[:1148]                       # tira a faixa preta de baixo do arquivo
    a = cv2.resize(a, None, fx=1920 / 1148, fy=1920 / 1148, interpolation=cv2.INTER_LANCZOS4)
    cv2.imwrite('public/fotos/familia_selfie.jpg', cor(a, dict(sat=.94, temp=.015, gama=.92)), [1, 95])
    b = cv2.imread('originais/familia_final.jpg'); h, w = b.shape[:2]; E = 150
    B = b.astype(np.float32); ext = B[1:E + 1][::-1].copy()                        # respiro: a propria cortina, espelhada pra cima (mantem a trama)
    # faixa azul atras do Paulo: o espelho traria a cabeca, entao usa so o tecido vizinho, esticado na vertical
    x1 = 208; lin = B[0:3, :x1].mean(0); h0, h1 = 60, 152                          # cada coluna continua a cor da propria borda; h0..h1 = cabelo
    viz = B[0:5, 156:202].mean(0); tecido = np.concatenate([viz[::-1], viz, viz[::-1]])[:h1 - h0]
    p = np.clip(np.minimum(np.arange(h0, h1) - h0, h1 - 1 - np.arange(h0, h1)) / 10, 0, 1)[:, None]
    lin[h0:h1] = tecido * p + (np.linspace(0, 1, h1 - h0)[:, None] * lin[h1] + np.linspace(1, 0, h1 - h0)[:, None] * lin[h0 - 1]) * (1 - p)
    col = np.repeat(lin[None].astype(np.float32), E, 0); suave = cv2.GaussianBlur(col, (0, 0), 2.6)
    sobe = np.clip((E - 1 - np.arange(E)) / 45, 0, 1)[:, None, None]; col = col * (1 - sobe) + suave * sobe     # perto da emenda, igual a foto; acima, desfoca
    trama = cv2.GaussianBlur(np.random.default_rng(7).normal(0, 1, (E, x1)).astype(np.float32), (0, 0), sigmaX=2.0, sigmaY=8); trama /= trama.std()
    dentro = np.clip(np.minimum(np.arange(x1) - 38, 200 - np.arange(x1)) / 6, 0, 1)
    col = col * (1 + (trama * dentro * .06)[..., None])
    m = np.clip((np.arange(w) - (x1 - 8)) / 8, 0, 1)[None, :, None]; tmp = ext.copy(); tmp[:, :x1] = col; ext = tmp * (1 - m) + ext * m
    # contorno do cabelo, cortado reto pela borda do arquivo: fecha com um arco de poucos px do proprio cabelo, borda macia
    escuro = np.clip((95 - cv2.GaussianBlur(B[0:2].mean((0, 2))[None], (0, 0), 1.2)[0]) / 45, 0, 1); escuro[:70] = 0; escuro[150:] = 0
    ii = np.where(escuro > .5)[0]; c, r = (ii[0] + ii[-1]) / 2, (ii[-1] - ii[0]) / 2 + 3; arco = 6.5 * np.clip(1 - ((np.arange(w) - c) / r) ** 2, 0, 1)
    A = (np.clip(arco[None] - np.arange(14)[:, None] + .5, 0, 1) * (arco > 0)).astype(np.float32); A = np.vstack([np.repeat(A[:1], 6, 0), A]); A = cv2.GaussianBlur(A, (0, 0), 1.1)[6:]
    cab = cv2.GaussianBlur(B[0:2].mean(0)[None], (0, 0), 2)[0]; cab[:] = cab[int(c)] * .5 + cab * .5
    for k in range(14): ext[E - 1 - k] = ext[E - 1 - k] * (1 - A[k][:, None]) + cab * A[k][:, None]
    ext *= (np.linspace(.84, 1, E) ** 1.0)[:, None, None]
    full = np.vstack([ext, B]); faixa = full[E - 5:E + 3, 50:200].copy()
    full[E - 5:E + 3, 50:200] = cv2.GaussianBlur(full[E - 9:E + 7, 46:204], (0, 0), 1.1)[4:12, 4:154]      # so a emenda
    f = cv2.resize(np.clip(full, 0, 255).astype(np.uint8), None, fx=1.62, fy=1.62, interpolation=cv2.INTER_LANCZOS4)
    f = cv2.fastNlMeansDenoisingColored(f, None, 2, 2, 5, 15); bl = cv2.GaussianBlur(f, (0, 0), 1.6); f = cv2.addWeighted(f, 1.35, bl, -.35, 0)
    cv2.imwrite('public/fotos/familia_final.jpg', cor(f, dict(sat=.95, temp=.02)), [1, 96]); return f.shape

if __name__ == '__main__':
    ids = sys.argv[1:]; os.makedirs('public/clipes', exist_ok=True)
    if not ids or 'fotos' in ids: print('fotos', fotos())
    if ids == ['fotos']: sys.exit()
    with Pool(4) as p:
        for r in p.imap_unordered(fazer, [c for c in CFG['clipes'] if not ids or c['id'] in ids]): print(*r, flush=True)
