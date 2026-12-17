"""Mixagem final: trilha + efeitos + locução, -14 LUFS integrado, pico verdadeiro <= -1 dBTP.

- Se audio/narracao.wav existir (locução real da ElevenLabs), a música abaixa 9 dB sob a voz
  (envelope pelas palavras do alinhamento, com ataque de 120 ms e soltura de 350 ms) e a
  narração entra no instante 0 do filme.
- Sem a locução (voz bloqueada), a prévia sai só com trilha e efeitos, sem ducking.
- O cartão final sobe: a música volta ao nível cheio assim que a última palavra termina.
Saídas: audio/mix.wav (48 kHz estéreo) e remotion/public/audio/mix.wav
Uso: python3 ferramentas/mix.py
"""
import json, os, shutil
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy.signal import resample_poly

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
ALVO_LUFS = -14.0
TETO_DBTP = -1.0


def ler(p):
    x, sr = sf.read(p, always_2d=True)
    if sr != SR:
        x = resample_poly(x, SR, sr, axis=0)
    if x.shape[1] == 1:
        x = np.repeat(x, 2, axis=1)
    return x


def suavizar(env, ataque, soltura, bloco=24):
    """Envelope de ganho com ataque/soltura assimétricos, calculado em blocos de 0,5 ms (mínimo do bloco)
    e interpolado de volta — rápido e sem perder picos."""
    nb = int(np.ceil(len(env) / bloco))
    pad = np.pad(env, (0, nb * bloco - len(env)), constant_values=env[-1])
    blocos = pad.reshape(nb, bloco).min(axis=1)
    sr_b = SR / bloco
    a, r = np.exp(-1 / (ataque * sr_b)), np.exp(-1 / (soltura * sr_b))
    out = np.empty(nb)
    y = blocos[0]
    for i, v in enumerate(blocos):
        c = a if v < y else r
        y = c * y + (1 - c) * v
        out[i] = min(y, v) if v < y and ataque < 0.005 else y
    return np.interp(np.arange(len(env)), np.arange(nb) * bloco + bloco / 2, out)


def limitar(x, teto_db):
    from scipy.ndimage import minimum_filter1d
    teto = 10 ** (teto_db / 20)
    up = resample_poly(x, 4, 1, axis=0)
    pk = np.abs(up).max(axis=1)[:len(x) * 4].reshape(-1, 4).max(axis=1)
    pk = np.maximum(pk, np.abs(x).max(axis=1))
    g = np.minimum(1.0, teto / np.maximum(pk, 1e-9))
    L = int(0.004 * SR)
    g = minimum_filter1d(g, size=2 * L + 1)
    g = np.convolve(np.pad(g, (L, L), mode='edge'), np.ones(L) / L, mode='same')[L:-L]
    g = suavizar(g, 0.0001, 0.06, bloco=8)
    return x * g[:, None]


def pico_verdadeiro(x):
    up = resample_poly(x, 4, 1, axis=0)
    return 20 * np.log10(np.abs(up).max() + 1e-12)


def main():
    tl = json.load(open(os.path.join(RAIZ, 'remotion', 'src', 'dados', 'timeline.json'), encoding='utf-8'))
    n = int(tl['duracao'] * SR)
    trilha = ler(os.path.join(RAIZ, 'audio', 'trilha.wav'))[:n]
    efeitos = ler(os.path.join(RAIZ, 'audio', 'efeitos.wav'))[:n]
    trilha = np.pad(trilha, ((0, n - len(trilha)), (0, 0)))
    efeitos = np.pad(efeitos, ((0, n - len(efeitos)), (0, 0)))
    voz_p = os.path.join(RAIZ, 'audio', 'narracao.wav')
    tem_voz = os.path.exists(voz_p) and os.path.exists(os.path.join(RAIZ, 'audio', 'narracao_alinhamento.json'))
    ganho_mus = np.ones(n)
    if tem_voz:
        voz = ler(voz_p)[:n]
        voz = np.pad(voz, ((0, n - len(voz)), (0, 0)))
        pal = json.load(open(os.path.join(RAIZ, 'audio', 'narracao_alinhamento.json'), encoding='utf-8'))['palavras']
        alvo = np.ones(n)
        baixo = 10 ** (-9 / 20)
        for p in pal:
            a, z = int((p['inicio'] - 0.05) * SR), int((p['fim'] + 0.12) * SR)
            alvo[max(a, 0):min(z, n)] = baixo
        # pausas curtas entre palavras não devolvem a música (evita "bombear")
        fala = alvo < 1
        i = 0
        while i < n:
            if not fala[i]:
                j = i
                while j < n and not fala[j]:
                    j += 1
                if 0 < i and j < n and (j - i) < int(0.45 * SR):
                    alvo[i:j] = baixo
                i = j
            else:
                i += 1
        ganho_mus = suavizar(alvo, 0.12, 0.35)
        voz_g = 10 ** (1.5 / 20)
    else:
        voz = np.zeros((n, 2))
        voz_g = 0.0
    mix = trilha * ganho_mus[:, None] * 0.9 + efeitos * 0.8 + voz * voz_g
    med = pyln.Meter(SR)
    # normaliza para -14 LUFS e passa num limitador com antecipação (pico verdadeiro por sobreamostragem 4x);
    # repete o ajuste fino porque o limitador tira um pouco de volume dos picos
    for _ in range(4):
        mix *= 10 ** ((ALVO_LUFS - med.integrated_loudness(mix)) / 20)
        mix = limitar(mix, TETO_DBTP - 0.4)
    lufs_f = med.integrated_loudness(mix)
    tp_f = pico_verdadeiro(mix)
    # fade de 40 ms nas pontas para não estalar
    f = int(0.04 * SR)
    mix[:f] *= np.linspace(0, 1, f)[:, None]
    mix[-f:] *= np.linspace(1, 0, f)[:, None]
    destino = os.path.join(RAIZ, 'audio', 'mix.wav')
    sf.write(destino, mix.astype(np.float32), SR, subtype='PCM_24')
    os.makedirs(os.path.join(RAIZ, 'remotion', 'public', 'audio'), exist_ok=True)
    shutil.copy(destino, os.path.join(RAIZ, 'remotion', 'public', 'audio', 'mix.wav'))
    print(f"mix: {'com locução + ducking' if tem_voz else 'SEM locução (voz bloqueada): trilha + efeitos'} | "
          f"{lufs_f:.2f} LUFS | pico verdadeiro {tp_f:.2f} dBTP | {n / SR:.2f} s")


if __name__ == '__main__':
    main()
