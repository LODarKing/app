"""Som do filme: narração (ElevenLabs) montada com as pausas do config, efeitos sintetizados e fundo original discreto.
Saídas: narracao/CECS_narracao_sincronizada.wav, audio/mix.wav (−14 LUFS), audio/beats.json, audio/acertos.json."""
import json, subprocess, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.ndimage import minimum_filter1d, uniform_filter1d
from scipy.signal import find_peaks
from timbres import *
TL = json.load(open('audio/timeline.json')); EV = TL['ev']; DUR = TL['dur']; N = int(DUR * SR); BPM = TL['bpm']; B = 60 / BPM
def semi(x): return np.asarray(x, float)
class Faixa:
    def __init__(s): s.x = np.zeros((N + SR * 3, 2))
    def poe(s, t, y, g=1.0, pan=0.0):
        i = int(round(t * SR)); y = np.asarray(y)[: max(0, len(s.x) - i)]; a = (pan + 1) * np.pi / 4; s.x[i:i + len(y), 0] += y * g * np.cos(a) * 1.414; s.x[i:i + len(y), 1] += y * g * np.sin(a) * 1.414
# ------------------------------------------------------------ narração: cortes no meio dos silêncios; nada de acelerar
raw = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', 'narracao/CECS_narracao_elevenlabs_original.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
partes = [np.zeros(int(TL['inicioVoz'] * SR))]; c0 = 0
for c, d in TL['pausas'] + [[len(raw) / SR, 0]]:
    y = raw[int(round(c0 * SR)):int(round(c * SR))].copy(); f = int(0.012 * SR); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f); partes += [y, np.zeros(int(round(d * SR)))]; c0 = c
v = np.concatenate(partes); v = np.pad(v, (0, max(0, N - len(v))))[:N]; v = filt(v, 'highpass', 75)
rms = np.sqrt(uniform_filter1d(v ** 2, int(0.03 * SR)) + 1e-10); db = 20 * np.log10(rms); lim = np.percentile(db[db > -45], 55); gr = -np.maximum(0, db - lim) * 0.4; gr = uniform_filter1d(gr, int(0.05 * SR)); v = v * 10 ** (gr / 20)   # compressão leve
meter = pyln.Meter(SR); v = pyln.normalize.loudness(v, meter.integrated_loudness(v), -16.0)
sf.write('narracao/CECS_narracao_sincronizada.wav', np.clip(v, -0.98, 0.98).astype(np.float32), SR, subtype='PCM_24')
fala = uniform_filter1d((uniform_filter1d(v ** 2, int(0.05 * SR)) > 1e-5).astype(float), int(0.25 * SR)); fala = np.clip(fala * 1.4, 0, 1)
# ------------------------------------------------------------ efeitos (materiais da escola)
def bate(g=1.0, f=150): t = tv(0.28); return (np.sin(2 * np.pi * f * (1 + 0.5 * np.exp(-t * 60)) * t) * np.exp(-t * 26) * 0.7 + ruido(0.28, 300, 2600) * np.exp(-t * 60) * 0.55) * g
def pop(m=72, g=1.0): t = tv(0.13); f = hz(m) * (1 + 0.45 * (1 - np.exp(-t * 45))); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 34) * env(len(t), 0.002, 0.02) * 0.55 * g
def sopro(d=0.4, lo=350, hi=3200, g=1.0): t = tv(d); k = t / d; a = ruido(d, lo, hi * 0.5); b = ruido(d, hi * 0.4, hi); e = np.sin(np.pi * k ** 1.4) ** 2; return (a * (1 - k) + b * k) * e * 0.5 * g
def papel(d=0.22, g=1.0): t = tv(d); m = np.interp(t, np.linspace(0, d, 24), rng.uniform(0.2, 1, 24)); return ruido(d, 1500, 8500) * np.sin(np.pi * t / d) ** 0.8 * m * 0.42 * g
def risco(d=0.5, g=1.0, v=9): t = tv(d); return ruido(d, 2200, 7000) * (0.35 + 0.65 * np.abs(np.sin(np.pi * v * t))) * env(len(t), 0.02, 0.06) * 0.24 * g
def rasga(d=0.62):
    t = tv(d); y = ruido(d, 900, 9000) * 0.25; n = 150; x = np.zeros(len(t))
    for q in np.sort(rng.uniform(0, d * 0.95, n)): i = int(q * SR); k = np.exp(-np.arange(300) / 45) * rng.uniform(0.3, 1); s = min(300, len(x) - i); x[i:i + s] += (rng.standard_normal(300) * k)[:s]
    return (y + filt(x, 'bandpass', [1200, 9500]) * 0.5) * env(len(t), 0.03, 0.12) * 0.75
def amassa(d=0.8):
    x = np.zeros(int(d * SR))
    for c, w in ((0.08, 0.06), (0.3, 0.09), (0.55, 0.09)):
        for q in rng.normal(c, w, 70): i = int(np.clip(q, 0, d - 0.02) * SR); L = int(rng.uniform(60, 500)); y = rng.standard_normal(L) * np.exp(-np.arange(L) / (L / 4)) * rng.uniform(0.2, 1); x[i:i + L] += y[: len(x) - i]
    return filt(x, 'bandpass', [700, 7500]) * 0.42
def sino(ms, dt=0.0, g=1.0):
    out = np.zeros(int(1.1 * SR))
    for i, m in enumerate(ms): t = tv(0.9); y = (np.sin(2 * np.pi * hz(m) * t) + 0.28 * np.sin(2 * np.pi * hz(m) * 3.93 * t) * np.exp(-t * 14)) * np.exp(-t * 6.5) * env(len(t), 0.002, 0.05); a = int(i * dt * SR); out[a:a + len(y)] += y[: len(out) - a]
    return out * 0.3 * g
def nega(): t = tv(0.16); y = lambda m: (np.sin(2 * np.pi * hz(m) * t) + 0.3 * np.sin(4 * np.pi * hz(m) * t)) * env(len(t), 0.006, 0.07); return np.concatenate([y(55), np.zeros(int(0.09 * SR)) , y(51)]) * 0.36
def queda(d=0.45): t = tv(d); f = 900 * np.exp(-t * 3.2); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.02, 0.15) * 0.14
fx = Faixa(); hits = []
def E(nome, y, g=1.0, pan=0.0, dt=0.0, ant=0.0): t = EV[nome] + dt; hits.append((round(t, 4), nome)); fx.poe(t - ant, y, g, pan)
E('mascote', sopro(0.3, 300, 1800), 0.7, 0, ant=0.12); E('atencao', pop(67)); E('familias', pop(72)); E('regua', sopro(0.4, 500, 3000), 0.7, -0.4, ant=0.35); E('regua', bate(1, 210), 0.6)
E('cadernos1', bate(), 0.9, -0.5); E('cadernos1', bate(1, 170), 0.8, -0.4, 0.25); E('copo', bate(0.8, 260), 0.8, 0.5)
for i in range(3): E('copo', bate(0.5, 520 + i * 90), 0.6, 0.5, 0.25 + i * 0.125)
E('folhas1', papel(0.35), 0.8, -0.4); E('folhas1', papel(0.3), 0.7, 0.4, 0.125); E('qual', pop(69)); E('certo', pop(72)); E('para2027', pop(76)); E('mergulho', sopro(0.5, 250, 3500), 1.0)
E('chega', sopro(0.8, 250, 2600), 0.9, 0.3); E('pousa', bate(1, 130), 0.9); E('titulo2', pop(67)); E('titulo2', pop(71), dt=0.25); E('padrao2', risco(0.5)); E('ok2', sino([79, 84], 0.09))
E('abre2', papel(0.4), 0.8, -0.2)
for i in range(5): E('folheia', papel(0.16), 0.75, 0.3 - i * 0.15, i * 0.125)
E('pagina', sopro(0.4, 400, 4000), 0.8, ant=0.15)
E('titulo3', pop(69)); E('dupla', papel(0.3), 0.9); E('desce', papel(0.5), 0.6); E('pousaA', papel(0.14), 0.9, -0.4); E('pousaA', bate(0.6, 180), 0.7, -0.4); E('pousaB', papel(0.14), 0.9, 0.4); E('pousaB', bate(0.6, 200), 0.7, 0.4)
E('ok3', sino([79, 84], 0.09), 1, -0.3); E('nao3', nega(), 0.9, 0.2); E('vaiMenor', sopro(0.35), 0.45, 0.2, ant=0.2); E('sobra', risco(0.45)); E('setas', pop(74)); E('setas', pop(77), dt=0.125)
E('fecha', papel(0.45), 0.8); E('bate', bate(1.2, 110), 1.1); E('rasga', rasga(), 1.0, 0.2); E('amassa', amassa(), 1.0, 0.2); E('abreQuadro', sopro(0.4), 0.6, ant=0.1); E('mergulho4', sopro(0.45, 300, 3500), 0.8)
E('pers', pop(67)); E('pode', pop(72), 1.2); E('pode', sino([79, 84], 0.09), 0.9, 0.2, 0.25); E('capa1', papel(0.5), 1.0, -0.2); E('capa2', risco(0.5, 1.2, 14), 1.0); E('capa3', sopro(0.45, 400, 3000), 0.8); E('capa4', pop(76)); E('capa4', pop(79), dt=0.125)
E('menor4', bate(0.8, 210), 0.8, 0.5); E('dimin', pop(67)); E('dimin', risco(0.3), 0.8, 0.4); E('nao4', nega(), 1.0, 0.4); E('nao4', bate(0.9, 150), 0.7, 0.4); E('sai4', queda(), 1.0, 0.5); E('sai4', sino([79, 84], 0.09), 0.9, 0, 0.25); E('reguaPassa', sopro(0.45, 500, 3500), 0.9)
E('mochila', bate(1, 100), 0.9, -0.4)
for i in range(1, 5): E(f'guarda{i}', sopro(0.45, 400, 2200), 0.45, 0.2, ant=0.5); E(f'guarda{i}', bate(0.8, 120 + i * 18), 0.8, -0.3)
E('fechaMochila', bate(0.7, 320), 0.9, -0.3); E('fechaMochila', bate(0.7, 420), 0.7, -0.3, 0.125); E('agradece', pop(72)); E('compreensao', pop(76)); E('nucleo', pop(79)); E('nucleo', risco(0.35), 0.7, 0, 0.125)
E('vinheta', sopro(0.5, 300, 3200), 0.9); E('disco', papel(0.35), 0.7); E('anel', risco(0.5, 1.2, 7), 1.1)
for i, m in enumerate([72, 76, 79, 84]): E('letras', sino([m], 0, 0.55), 1, -0.3 + i * 0.2, i * 0.125)
E('fita', papel(0.25), 0.9); E('faixa', sopro(0.3, 500, 3000), 0.7); E('logo', bate(1.1, 110), 1.0); E('logo', sino([72, 76, 79, 84], 0.0), 1.1)
# ------------------------------------------------------------ fundo original (piano elétrico e pizzicato), só para dar chão à fala
mus = Faixa(); prg = [[48, 64, 67, 72], [45, 64, 69, 72], [41, 65, 69, 72], [43, 62, 67, 71]]; nb = int(DUR / B)
for b in range(nb):
    t = b * B; ch = prg[(b // 4) % 4] if t < EV['logo'] else prg[0]
    if t >= EV['logo'] + 0.01: continue
    if b % 2 == 0: mus.poe(t, baixo(hz(ch[0]), 0.8, 0.8), 0.55)
    for k, n in ((0, ch[1 + b % 3]), (0.5, ch[1 + (b + 1) % 3] + (12 if b % 8 == 7 else 0))): mus.poe(t + k * B, violao_r(hz(n), 0.7, 0.9) * env(int(0.7 * SR), 0.001, 0.4), 0.5, -0.25 if k else 0.25)
    if b % 4 == 0: mus.poe(t, sum(rhodes(hz(n), 2.0, 0.5) for n in ch[1:]), 0.22)
    mus.poe(t + 0.5 * B, chimbal(0.7), 0.5, 0.3)
mus.poe(EV['logo'], sum(rhodes(hz(n), 2.9, 0.7) for n in (48, 60, 64, 67, 72)), 0.5)
# batida medida no próprio fundo: ataques → ajuste de grade por mínimos quadrados
m1 = mus.x[:N].mean(1); h = 256; e = np.sqrt(uniform_filter1d(filt(m1, 'highpass', 200) ** 2, 512))[::h]; on = np.maximum(0, np.diff(np.log(e + 1e-4))); pk, _ = find_peaks(on, height=np.percentile(on, 90), distance=int(0.09 * SR / h)); to = pk * h / SR
to = to[to < EV['logo']]; g0 = B / 2; k = np.round(to / g0); ok = np.abs(to - k * g0) < 0.05; A = np.vstack([k[ok], np.ones(ok.sum())]).T; per, fase = np.linalg.lstsq(A, to[ok], rcond=None)[0]; res = to[ok] - A @ [per, fase]
json.dump({'bpm_medido': round(30 / per, 3), 'fase_s': round(float(fase), 4), 'residuo_max_ms': round(float(np.abs(res).max() * 1000), 1), 'ataques_na_grade': int(ok.sum()), 'batidas': [round(float(fase + i * per * 2), 3) for i in range(int(DUR / (per * 2)) + 1) if fase + i * per * 2 < DUR]}, open('audio/beats.json', 'w'), indent=1)
ac = [{'t': t, 'evento': n, 'desvio_ms': round(float((t - fase) - round((t - fase) / (per / 2)) * per / 2) * 1000, 1)} for t, n in sorted(hits)]; json.dump(ac, open('audio/acertos.json', 'w'), indent=0)
print('bpm', round(30 / per, 3), 'fase', round(float(fase) * 1000, 1), 'ms; desvio máx dos acertos', max(abs(a['desvio_ms']) for a in ac), 'ms;', len(ac), 'acertos')
# ------------------------------------------------------------ mixagem
M = reverb(mus.x[:N], dur=1.0, umido=0.12)[:N] if mus.x.ndim == 2 else mus.x[:N]; F = reverb(fx.x[:N], dur=0.6, umido=0.08)[:N]; V = np.stack([v, v], 1)
m = fala > 0.9; r = lambda x: np.sqrt(np.mean(x ** 2)) + 1e-12
gm = r(V[m]) / r(M[m]) * 10 ** (-23 / 20); M = M * gm * (1 + 0.9 * (1 - fala))[:, None]                  # fundo 23 dB abaixo da voz
pf = np.percentile(np.abs(F).max(1).reshape(-1, 480).max(1), 99); F = F / pf * 0.30 * (1 - 0.40 * fala)[:, None]   # efeitos recuam sob a fala
mix = V + F + M; fo = int(0.7 * SR); mix[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.2
def limitador(x, teto):
    pk = np.abs(x).max(1); g = minimum_filter1d(np.minimum(1, teto / np.maximum(pk, 1e-9)), int(0.005 * SR) * 2 + 1); return x * uniform_filter1d(g, int(0.004 * SR))[:, None]
for _ in range(4): mix = pyln.normalize.loudness(mix, meter.integrated_loudness(mix), -14.0); mix = limitador(mix, 10 ** (-1.8 / 20))
R = lambda x: 20 * np.log10(r(x[m]))
print(f"mix {meter.integrated_loudness(mix):.2f} LUFS, pico {20*np.log10(np.abs(mix).max()):.2f} dBFS | durante a fala: voz/fundo {R(V)-R(M):.1f} dB, voz/efeitos {R(V)-R(F):.1f} dB")
sf.write('audio/mix.wav', mix.astype(np.float32), SR, subtype='PCM_24')
