#!/usr/bin/env python3
"""Trilha do ElevenLabs -> public/audio/trilha_master.wav: curva de intensidade casada com os 4 atos e -14 LUFS / -1 dBTP."""
import json, subprocess, numpy as np, soundfile as sf, pyloudnorm as pl
from scipy.signal import resample_poly
B = json.load(open('dados/beats.json')); s = lambda b: B['fase'] + b * B['periodo']; sr = 48000; DUR = 92.0
y = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', 'trilha/trilha_original_elevenlabs.mp3', '-ar', str(sr), '-ac', '2', '-f', 'f32le', '-'], stdout=subprocess.PIPE).stdout, np.float32).reshape(-1, 2).astype(float)
n = int(DUR * sr); y = np.vstack([y, np.zeros((max(0, n - len(y)), 2))])[:n]; t = np.arange(n) / sr
#        tempo:   abertura       cordas        ato 2        ato 3 comeca baixo e sobe      foto da familia   fim
pts = [(0, 2.5), (s(14), 2.5), (s(18), 0.5), (s(47), 0.0), (s(64), -2.8), (s(80), -1.2), (s(87.5), 0.0), (s(96), 1.0), (s(103), 1.0), (DUR, 1.0)]
g = np.interp(t, *zip(*pts))
y *= 10 ** (g / 20)[:, None]
y[:int(.02 * sr)] *= np.linspace(0, 1, int(.02 * sr))[:, None]; f = int(1.2 * sr); y[-f:] *= (np.cos(np.linspace(0, np.pi, f)) * .5 + .5)[:, None]
m = pl.Meter(sr); y *= 10 ** ((-14 - m.integrated_loudness(y)) / 20)
def limita(y, teto):                                    # limitador com antecipacao de 5 ms, so nos picos reais (4x)
    pk = np.abs(resample_poly(y, 4, 1, axis=0)).max(1)[:len(y) * 4].reshape(-1, 4).max(1); r = np.minimum(1, teto / np.maximum(pk, 1e-9))
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    return y * uniform_filter1d(minimum_filter1d(r, 961), 481)[:, None], (r < 1).mean()
for _ in range(3): y, red = limita(y, 10 ** (-1.2 / 20)); y *= 10 ** ((-14 - m.integrated_loudness(y)) / 20)
y, _ = limita(y, 10 ** (-1.0 / 20))
sf.write('public/audio/trilha_master.wav', y, sr, subtype='PCM_24')
pk = 20 * np.log10(np.abs(resample_poly(y, 4, 1, axis=0)).max())
print(f'LUFS {m.integrated_loudness(y):.2f}  pico real {pk:.2f} dBTP  amostras limitadas {red*100:.2f}%')
print('dB a cada 4 s', [round(20 * np.log10(np.sqrt((y[i:i + 4 * sr] ** 2).mean()) + 1e-9), 1) for i in range(0, n, 4 * sr)])
