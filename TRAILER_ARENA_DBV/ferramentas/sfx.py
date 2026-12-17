"""Efeitos sonoros sintetizados em código (sem amostras), posicionados pela linha do tempo.

Cada evento de remotion/src/dados/timeline.json → 'sfx' já vem encaixado na grade medida
(batida ou semicolcheia). Saída: audio/efeitos.wav (48 kHz, estéreo).
Uso: python3 ferramentas/sfx.py
"""
import json, os
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000


def mulberry32(a):
    """Mesmo gerador da composição: ruído sempre com semente."""
    def nxt():
        nonlocal a
        a = (a + 0x6D2B79F5) & 0xFFFFFFFF
        t = a
        t = ((t ^ (t >> 15)) * (t | 1)) & 0xFFFFFFFF
        t ^= (t + (((t ^ (t >> 7)) * (t | 61)) & 0xFFFFFFFF)) & 0xFFFFFFFF
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296
    return nxt


def ruido(n, semente):
    """mulberry32 vetorizado: a_k = semente + k·0x6D2B79F5 (mod 2^32), mesma sequência do gerador acima."""
    with np.errstate(over='ignore'):
        a = (np.uint64(semente) + np.arange(1, n + 1, dtype=np.uint64) * np.uint64(0x6D2B79F5)) & np.uint64(0xFFFFFFFF)
        m = np.uint64(0xFFFFFFFF)
        t = a
        t = ((t ^ (t >> np.uint64(15))) * (t | np.uint64(1))) & m
        t = t ^ ((t + (((t ^ (t >> np.uint64(7))) * (t | np.uint64(61))) & m)) & m)
        v = ((t ^ (t >> np.uint64(14))) & m).astype(np.float64) / 4294967296
    return v * 2 - 1


def t_(d):
    return np.arange(int(d * SR)) / SR


def env_exp(d, tau, ataque=0.002):
    t = t_(d)
    e = np.exp(-t / tau)
    a = int(ataque * SR)
    if a > 1:
        e[:a] *= np.linspace(0, 1, a)
    return e


def filtro(x, tipo, f):
    sos = butter(2, f, btype=tipo, fs=SR, output='sos')
    return sosfilt(sos, x)


def toque():  # tique suave de dedo na tela
    d = 0.06
    x = np.sin(2 * np.pi * 2300 * t_(d)) * env_exp(d, 0.008) * 0.5
    x += filtro(ruido(len(x), 11), 'highpass', 3000) * env_exp(d, 0.004) * 0.25
    return x


def dado_rolar():  # cliques de dado quicando, cada vez mais próximos (0,6 s)
    out = np.zeros(int(0.62 * SR))
    r = mulberry32(7)
    t, gap = 0.0, 0.16
    k = 0
    while t < 0.58 and k < 12:
        n = int(0.03 * SR)
        f = 1400 + r() * 900
        c = np.sin(2 * np.pi * f * t_(0.03)) * env_exp(0.03, 0.006)
        c += filtro(ruido(n, 100 + k), 'bandpass', [1800, 6000]) * env_exp(0.03, 0.004) * 0.7
        i = int(t * SR)
        out[i:i + n] += c[:len(out) - i] * (0.55 + 0.3 * r())
        t += gap
        gap *= 0.72
        k += 1
    return out * 0.7


def dado_baque():  # o dado assenta: baque grave de madeira + clique
    d = 0.35
    t = t_(d)
    f = 180 * np.exp(-t / 0.05) + 95
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, 0.07) * 0.9
    x += filtro(ruido(len(t), 21), 'bandpass', [900, 3500]) * env_exp(d, 0.012) * 0.45
    return x


def passo():  # peão de madeira tocando a casa
    d = 0.12
    t = t_(d)
    x = np.sin(2 * np.pi * 620 * t) * env_exp(d, 0.025) * 0.6 + np.sin(2 * np.pi * 1240 * t) * env_exp(d, 0.012) * 0.25
    return x


def pista():  # virada de papel + tique brilhante
    d = 0.42
    n = int(d * SR)
    papel = filtro(ruido(n, 31), 'bandpass', [1500, 7000])
    t = t_(d)
    papel *= np.clip(t / 0.08, 0, 1) * np.exp(-np.clip(t - 0.08, 0, None) / 0.06)
    tique = np.zeros(n)
    i = int(0.13 * SR)
    m = int(0.25 * SR)
    tique[i:i + m] = np.sin(2 * np.pi * 1975.5 * t_(0.25)) * env_exp(0.25, 0.06) * 0.45
    return papel * 0.5 + tique


def sino(freqs, d, tau, ganho=1.0, fm=0.0):
    t = t_(d)
    x = np.zeros(len(t))
    for k, (f, g) in enumerate(freqs):
        mod = fm * np.sin(2 * np.pi * f * 1.4 * t) * np.exp(-t / 0.15)
        x += g * np.sin(2 * np.pi * f * t + mod) * np.exp(-t / (tau / (1 + 0.6 * k)))
    a = int(0.003 * SR)
    x[:a] *= np.linspace(0, 1, a)
    return x * ganho


def selo():  # sino FM: o selo chega
    return sino([(880.0, 1.0), (1318.5, 0.45), (1760.0, 0.25)], 1.4, 0.55, 0.55, fm=1.6)


def acerto():  # carrilhão ascendente (Ré maior)
    d = 0.9
    out = np.zeros(int(d * SR))
    for k, f in enumerate((587.33, 739.99, 880.0, 1174.66)):
        s = sino([(f, 1.0), (f * 2, 0.2)], 0.6, 0.25, 0.32)
        i = int(k * 0.07 * SR)
        out[i:i + len(s)] += s[:len(out) - i]
    return out


def lenco():  # tecido: ruído filtrado que varre (swoosh macio)
    d = 0.75
    n = int(d * SR)
    t = t_(d)
    x = ruido(n, 41)
    lo = filtro(x, 'bandpass', [300, 1500])
    hi = filtro(x, 'bandpass', [1500, 5000])
    curva = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2
    mistura = lo * (1 - t / d) + hi * (t / d)
    return mistura * curva * 0.55


def brasao():  # baque leve + brilho curto
    d = 0.5
    t = t_(d)
    x = np.sin(2 * np.pi * (140 * np.exp(-t / 0.06) + 70) * t) * env_exp(d, 0.09) * 0.6
    x += sino([(1174.66, 0.6), (1760.0, 0.3)], d, 0.18, 0.35)
    return x


def fogos():  # estalos discretos de fogos
    d = 0.3
    n = int(d * SR)
    x = filtro(ruido(n, 51), 'highpass', 2500) * env_exp(d, 0.02) * 0.6
    x += filtro(ruido(n, 52), 'bandpass', [400, 1200]) * env_exp(d, 0.08) * 0.25
    return x


def salto():  # o marcador do selo salta na trilha: "plim" curto subindo
    d = 0.22
    t = t_(d)
    f = 700 + 900 * np.clip(t / 0.1, 0, 1)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, 0.05) * 0.35


def final():  # prato invertido curto + brilho no cartão final
    d = 2.2
    n = int(d * SR)
    t = t_(d)
    x = filtro(ruido(n, 61), 'highpass', 4000) * np.exp(-t / 0.7) * 0.35
    x += sino([(587.33, 0.6), (880.0, 0.4), (1174.66, 0.3), (1479.98, 0.2)], d, 1.1, 0.5)
    return x


SONS = dict(toque=toque, dado_rolar=dado_rolar, dado_baque=dado_baque, passo=passo, pista=pista, selo=selo,
            acerto=acerto, lenco=lenco, brasao=brasao, fogos=fogos, salto=salto, final=final)
PAN = dict(toque=0.1, dado_rolar=-0.15, dado_baque=0.0, passo=0.2, pista=-0.1, selo=0.0, acerto=0.1, lenco=-0.3,
           brasao=0.0, fogos=0.35, salto=0.25, final=0.0)


def main():
    tl = json.load(open(os.path.join(RAIZ, 'remotion', 'src', 'dados', 'timeline.json'), encoding='utf-8'))
    dur = tl['duracao']
    out = np.zeros((int(dur * SR) + SR, 2))
    cache = {}
    for i, ev in enumerate(tl['sfx']):
        if ev['tipo'] not in cache:
            cache[ev['tipo']] = SONS[ev['tipo']]()
        x = cache[ev['tipo']] * ev['ganho']
        # os fogos alternam de lado
        pan = PAN[ev['tipo']] * (-1 if (ev['tipo'] == 'fogos' and i % 2) else 1)
        gl, gr = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        a = int(ev['t'] * SR)
        m = min(len(x), len(out) - a)
        out[a:a + m, 0] += x[:m] * gl
        out[a:a + m, 1] += x[:m] * gr
    out = out[:int(dur * SR)]
    pico = np.abs(out).max()
    sf.write(os.path.join(RAIZ, 'audio', 'efeitos.wav'), out.astype(np.float32), SR, subtype='FLOAT')
    print(f'efeitos: {len(tl["sfx"])} eventos, {len(cache)} sons, pico {pico:.2f}')


if __name__ == '__main__':
    main()
