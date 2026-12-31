#!/usr/bin/env python3
"""Confere sem render: texto oficial palavra por palavra, tempo de leitura e se cada clipe cobre o seu plano."""
import json, re, subprocess
tl = json.load(open('dados/timeline.json')); B = json.load(open('dados/beats.json')); s = lambda b: B['fase'] + b * B['periodo']
L = [[(l if isinstance(l, str) else l[0]).replace('*', '') for l in t['linhas']] for t in tl['textos']]
n = lambda x: re.sub(r'\s+', ' ', x).strip()
a, o = n(' '.join(' '.join(x) for x in L)), n(open('dados/texto_oficial.txt').read())
print('TEXTO', 'IDENTICO ao oficial' if a == o else 'DIFERENTE!'); assert a == o
for t, l in zip(tl['textos'], L):
    d = s(t['sai']) - s(t['em']); w = len(' '.join(l).split()); print(f"{t['id']} {s(t['em']):6.2f}-{s(t['sai']):6.2f}  {d:4.1f}s {w/d:4.1f} pal/s {len(' '.join(l))/d:4.0f} car/s {'<<< RAPIDO' if w/d > 3 or len(' '.join(l))/d > 17 else ''} {' / '.join(l)}")
P = tl['planos']; m = lambda p: p.get('dur', 0) / 2 if p.get('trans', 'corte') != 'corte' else 0; ruim = 0
for i, p in enumerate(P):
    if 'clipe' not in p: continue
    a = 0 if p['em'] < 0 else s(p['em']) * 30 - m(p); b = s(P[i + 1]['em']) * 30 + m(P[i + 1]); nec = (b - a) / 30 + p.get('ini', 0)
    try: tem = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f"public/clipes/{p['clipe']}.mp4"], capture_output=True, text=True).stdout)
    except ValueError: tem = 0
    if tem < nec: ruim += 1; print(f"FALTA {p['clipe']}: precisa {nec:.2f}s, tem {tem:.2f}s")
print('clipes curtos:', ruim)
