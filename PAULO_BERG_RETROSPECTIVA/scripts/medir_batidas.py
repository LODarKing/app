#!/usr/bin/env python3
"""Mede a grade de batidas da trilha escolhida -> dados/beats.json (andamento constante, fase por ajuste nos ataques)."""
import json, sys, numpy as np, librosa
f = sys.argv[1] if len(sys.argv) > 1 else 'trilha/trilha_original_elevenlabs.mp3'
y, sr = librosa.load(f, sr=22050, mono=True)
hop = 256
on = librosa.onset.onset_strength(y=y, sr=sr, hop_length=hop, aggregate=np.median)
on = on / np.percentile(on, 99)
t = np.arange(len(on)) * hop / sr
best = (0, 0, 0)
for bpm in np.arange(70.5, 73.5, 0.02):
    p = 60 / bpm
    for ph in np.arange(0, p, 0.01):
        g = np.arange(ph, 86, p)
        s = np.interp(g, t, on).sum() / len(g)
        if s > best[0]: best = (s, bpm, ph)
s, bpm, ph = best; p = 60 / bpm
g = np.arange(ph, len(y) / sr, p)
# tempo forte: a fase (0..3) com mais mudanca harmonica + energia
ch = librosa.feature.chroma_cqt(y=y, sr=sr, hop_length=512)
def flux(x):
    k = int(x * sr / 512); a = ch[:, max(0, k - 12):max(1, k - 1)].mean(1); b = ch[:, k + 2:k + 14].mean(1)
    return 1 - a @ b / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-9)
sc = [np.mean([flux(x) for x in g[k::4] if 1 < x < 85]) for k in range(4)]
k = int(np.argmax(sc))
json.dump(dict(arquivo=f, bpm=round(float(bpm), 3), periodo=round(p, 5), fase=round(float(ph), 4), tempo_forte=k,
  batidas=[round(float(x), 3) for x in g], compassos=[round(float(x), 3) for x in g[k::4]]), open('dados/beats.json', 'w'), indent=1)
print('bpm', round(bpm, 2), 'fase', round(ph, 3), 'score', round(s, 3), 'downbeat', [round(float(x), 3) for x in sc]); print('compassos', [round(float(x), 2) for x in g[k::4]])
