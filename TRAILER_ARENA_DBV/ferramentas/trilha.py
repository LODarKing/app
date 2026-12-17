"""Trilha instrumental original, sintetizada em código (numpy), e a grade de batidas MEDIDA no áudio gerado.

Estrutura (110 bpm, Ré dórico, fecha em Ré maior):
  gancho      percussão leve + pulso de baixo, já no primeiro quadro
  arena       subida curta até o acerto do brasão
  jogos       groove de aventura: bumbo, palmas leves, chocalho, baixo em colcheias, arpejo de marimba
  rpg         a "subida": arpejo de onda quadrada que abre o filtro, tons e mais energia
  aprender    respiro: sem bumbo, chocalho, marimba e pad
  distrito    groove volta, moderado
  conquista   rufar crescente
  final       acorde de Ré maior, a música sobe e termina com cauda de reverberação

Os pontos de virada vêm das palavras da locução (estimada ou real), arredondados para a batida.
Saídas: audio/trilha.wav (48 kHz, estéreo), audio/trilha_percussao.wav, audio/beats.json
Uso: python3 ferramentas/trilha.py
"""
import json, os
import numpy as np
import soundfile as sf
from scipy import signal

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
BPM = 110.0
BAT = 60.0 / BPM
rng = np.random.default_rng(20270117)  # semente fixa: a trilha sai idêntica a cada execução


def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def alinhamento():
    real = os.path.join(RAIZ, 'audio', 'narracao_alinhamento.json')
    est = os.path.join(RAIZ, 'audio', 'narracao_estimada.json')
    return json.load(open(real if os.path.exists(real) else est, encoding='utf-8'))


def ancora(pal, texto, depois=0.0):
    for p in pal:
        if p['texto'].strip('.,?!').lower() == texto.lower() and p['inicio'] >= depois:
            return p['inicio']
    raise KeyError(texto)


def adsr(n, a, d, s, r, sus_len):
    a, d, r = int(a * SR), int(d * SR), int(r * SR)
    sl = max(int(sus_len * SR), 0)
    env = np.concatenate([np.linspace(0, 1, max(a, 1)), np.linspace(1, s, max(d, 1)), np.full(sl, s), np.linspace(s, 0, max(r, 1))])
    out = np.zeros(n); m = min(n, len(env)); out[:m] = env[:m]
    return out


class Pista:
    def __init__(self, dur):
        self.n = int(dur * SR)
        self.l = np.zeros(self.n); self.r = np.zeros(self.n)

    def put(self, t, x, g=1.0, pan=0.0):
        i = int(round(t * SR))
        if i >= self.n or i + len(x) <= 0: return
        if i < 0: x = x[-i:]; i = 0
        m = min(len(x), self.n - i)
        gl, gr = g * np.cos((pan + 1) * np.pi / 4) * 1.414, g * np.sin((pan + 1) * np.pi / 4) * 1.414
        self.l[i:i + m] += x[:m] * gl; self.r[i:i + m] += x[:m] * gr

    def st(self):
        return np.stack([self.l, self.r], 1)


# ---------- instrumentos ----------
def bumbo(forte=1.0):
    n = int(0.42 * SR); t = np.arange(n) / SR
    f = 46 + 84 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * np.exp(-t * 7.5) + 0.25 * np.sin(ph * 2) * np.exp(-t * 30)
    clic = rng.standard_normal(n) * np.exp(-t * 400) * 0.25
    return np.tanh((x + clic) * 1.4) * forte


def palma():
    n = int(0.3 * SR); t = np.arange(n) / SR
    ruido = rng.standard_normal(n)
    b, a = signal.butter(2, [900 / (SR / 2), 4200 / (SR / 2)], 'band')
    ruido = signal.lfilter(b, a, ruido)
    env = np.zeros(n)
    for k, d in enumerate([0, 0.008, 0.017]):
        i = int(d * SR); env[i:] += np.exp(-(t[: n - i]) * (90 if k < 2 else 22)) * (0.7 if k < 2 else 1)
    return ruido * env * 0.6


def chocalho(acento):
    n = int(0.09 * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n)
    b, a = signal.butter(2, 6500 / (SR / 2), 'high')
    x = signal.lfilter(b, a, x) * np.exp(-t * (55 if acento else 85))
    return x * (0.5 if acento else 0.28)


def tom(freq, forte=1.0):
    n = int(0.5 * SR); t = np.arange(n) / SR
    f = freq * (1 + 0.6 * np.exp(-t * 18))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6)
    return np.tanh(x * 1.2) * forte


def caixa_rufo():
    n = int(0.16 * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n)
    b, a = signal.butter(2, [1500 / (SR / 2), 7000 / (SR / 2)], 'band')
    x = signal.lfilter(b, a, x) * np.exp(-t * 30) + 0.4 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 40)
    return x * 0.5


def prato(dur=3.0):
    n = int(dur * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n)
    b, a = signal.butter(2, 5000 / (SR / 2), 'high')
    return signal.lfilter(b, a, x) * np.exp(-t * 1.6) * 0.35


def baixo(nota, dur, forte=1.0):
    n = int((dur + 0.08) * SR); t = np.arange(n) / SR
    f = midi(nota)
    x = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) + 0.12 * signal.sawtooth(2 * np.pi * f * t)
    env = adsr(n, 0.005, 0.12, 0.6, 0.07, dur - 0.13)
    b, a = signal.butter(2, 700 / (SR / 2))
    return signal.lfilter(b, a, np.tanh(x * env * 1.3)) * forte


def marimba(nota, forte=1.0):
    n = int(0.9 * SR); t = np.arange(n) / SR
    f = midi(nota)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 6) + 0.22 * np.sin(2 * np.pi * 3.93 * f * t) * np.exp(-t * 22) + 0.08 * np.sin(2 * np.pi * 9.2 * f * t) * np.exp(-t * 45)
    return x * np.minimum(1, t * 900) * forte


def quadrada(nota, dur, corte, forte=1.0):
    n = int((dur + 0.05) * SR); t = np.arange(n) / SR
    f = midi(nota)
    x = signal.square(2 * np.pi * f * t, duty=0.25) * adsr(n, 0.003, 0.05, 0.55, 0.04, dur - 0.09)
    b, a = signal.butter(2, min(corte, 18000) / (SR / 2))
    return signal.lfilter(b, a, x) * forte


def pad(notas, dur, corte=1100, forte=1.0):
    n = int((dur + 0.6) * SR); t = np.arange(n) / SR
    x = np.zeros(n)
    for nota in notas:
        for dc in (-7, 0, 7):
            f = midi(nota) * 2 ** (dc / 1200)
            x += signal.sawtooth(2 * np.pi * f * t + rng.uniform(0, 6.28))
    x /= len(notas) * 3
    b, a = signal.butter(2, corte / (SR / 2))
    return signal.lfilter(b, a, x) * adsr(n, 0.35, 0.3, 0.8, 0.55, dur - 0.65) * forte


def subida(dur):
    n = int(dur * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n)
    sos = signal.butter(2, [800 / (SR / 2), 9000 / (SR / 2)], 'band', output='sos')
    x = signal.sosfilt(sos, x)
    return x * (t / dur) ** 2.2 * 0.5


def reverb(x, seg=1.4, mix=0.22):
    n = int(seg * SR); t = np.arange(n) / SR
    ir = rng.standard_normal(n) * np.exp(-t * 4.2)
    b, a = signal.butter(1, 5000 / (SR / 2)); ir = signal.lfilter(b, a, ir); ir /= np.sqrt(np.sum(ir ** 2))
    out = np.stack([signal.fftconvolve(x[:, c], np.roll(ir, c * 37))[: len(x)] for c in range(2)], 1)
    return x + out * mix


# ---------- arranjo ----------
PROG = [(38, [62, 65, 69]), (34, [58, 62, 65]), (41, [65, 69, 72]), (36, [60, 64, 67])]  # Dm Bb F C
FINAL = (38, [62, 66, 69])  # Ré maior


def main():
    pal = alinhamento()['palavras']
    off = 0.0
    a_arena = ancora(pal, 'Arena') + off
    a_jogos = ancora(pal, 'Na') + off
    a_rpg = ancora(pal, 'Jornada') + off - 0.6
    a_aprender = ancora(pal, 'Quer') + off - 0.3
    a_distrito = ancora(pal, 'Você', a_aprender) + off - 0.3
    a_conquista = ancora(pal, 'Esse') + off - 0.3
    a_final = ancora(pal, 'Escolha') + off - 0.3
    b = lambda t: int(round(t / BAT))  # índice de batida
    B = {'arena': b(a_arena), 'jogos': b(a_jogos), 'rpg': b(a_rpg), 'aprender': b(a_aprender), 'distrito': b(a_distrito),
         'conquista': b(a_conquista), 'final': b(a_final)}
    fim_bat = B['final'] + 10  # cartão final: 10 batidas (~5,5 s) de música cheia
    dur = (fim_bat + 6) * BAT
    mus, perc = Pista(dur), Pista(dur)

    def secao(i):
        nome = 'gancho'
        for k in ('arena', 'jogos', 'rpg', 'aprender', 'distrito', 'conquista', 'final'):
            if i >= B[k]: nome = k
        return nome

    for i in range(fim_bat + 1):
        t = i * BAT; s = secao(i); compasso = i // 4; tempo = i % 4
        raiz, acorde = PROG[compasso % 4] if s != 'final' else FINAL
        if s == 'final' and i > B['final']: continue
        # ---- percussão
        if s in ('gancho', 'jogos', 'rpg', 'distrito', 'conquista') or (s == 'arena' and i < B['arena']):
            if tempo in (0, 2) or (s in ('rpg', 'conquista') and tempo in (1, 3)):
                perc.put(t, bumbo(0.9 if tempo == 0 else 0.75), 0.9)
            if s in ('jogos', 'distrito', 'rpg') and tempo == 2:
                perc.put(t + 0.75 * BAT, bumbo(0.5), 0.6)
            if s in ('jogos', 'rpg', 'distrito') and tempo in (1, 3):
                perc.put(t, palma(), 0.55 if s != 'rpg' else 0.7, 0.1)
        for q in range(4):  # chocalho em semicolcheias
            if s == 'final': break
            ac = q == 2
            g = {'gancho': 0.8, 'arena': 0.8, 'aprender': 0.55, 'conquista': 0.9}.get(s, 0.75)
            perc.put(t + q * BAT / 4, chocalho(ac), g, 0.35 if q % 2 else -0.25)
        # tons de virada no último tempo antes de cada seção
        if i + 1 in B.values() and i + 1 != B['final']:
            for q, f in enumerate((180, 150, 125, 100)):
                perc.put(t + q * BAT / 4, tom(f, 0.8), 0.7, -0.4 + q * 0.25)
        if s == 'conquista' and i >= B['final'] - 4:  # rufar crescente
            for q in range(4):
                perc.put(t + q * BAT / 4, caixa_rufo(), 0.35 + 0.15 * (i - B['final'] + 4) + q * 0.04, 0.1)
        # ---- baixo
        if s == 'aprender':
            if tempo == 0: mus.put(t, baixo(raiz, BAT * 3.8, 0.55), 0.8)
        elif s != 'final':
            for q in range(2):
                nota = raiz + (12 if q == 1 and tempo % 2 == 1 else 0)
                mus.put(t + q * BAT / 2, baixo(nota, BAT / 2 * 0.9, 0.8 if q == 0 else 0.6), 0.75)
        # ---- pad (um por compasso)
        if tempo == 0 and s != 'final':
            corte = {'aprender': 1500, 'rpg': 1400, 'gancho': 900}.get(s, 1100)
            mus.put(t, pad(acorde, BAT * 4, corte, 0.5 if s != 'gancho' else 0.35), 0.55)
        # ---- marimba: arpejo em colcheias
        if s in ('jogos', 'aprender', 'distrito', 'conquista', 'arena'):
            seq = [acorde[0] + 12, acorde[1] + 12, acorde[2] + 12, acorde[1] + 12]
            for q in range(2):
                mus.put(t + q * BAT / 2, marimba(seq[(tempo * 2 + q) % 4], 0.9 if q == 0 else 0.6), 0.32, 0.3)
        # ---- RPG: arpejo de onda quadrada com filtro abrindo (a subida)
        if s == 'rpg':
            prog = (i - B['rpg']) / max(B['aprender'] - B['rpg'], 1)
            corte = 1500 + 6000 * prog
            seq = [acorde[0] + 12, acorde[1] + 12, acorde[2] + 12, acorde[0] + 24]
            for q in range(4):
                mus.put(t + q * BAT / 4, quadrada(seq[q], BAT / 4 * 0.8, corte, 0.22 + 0.18 * prog), 0.5, -0.3 if q % 2 else 0.3)
            if i == B['aprender'] - 4:
                mus.put(t, subida(4 * BAT), 0.6)
        if s == 'conquista' and i == B['final'] - 4:
            mus.put(t, subida(4 * BAT), 0.7)
        if s == 'arena' and i == B['arena'] - 2:
            mus.put(t, subida(2 * BAT), 0.45)

    # ---- acertos fixos
    perc.put(B['arena'] * BAT, bumbo(1.0), 1.0); perc.put(B['arena'] * BAT, prato(2.0), 0.5)
    tf = B['final'] * BAT
    perc.put(tf, bumbo(1.0), 1.1); perc.put(tf, prato(4.0), 0.7)
    mus.put(tf, baixo(FINAL[0], BAT * 9, 0.9), 0.9)
    mus.put(tf, pad(FINAL[1] + [74], BAT * 9, 2200, 0.9), 0.9)
    for q in range(16):  # marimba brilhante em Ré maior sobre o cartão final
        nota = [74, 78, 81, 86][q % 4]
        mus.put(tf + q * BAT / 2, marimba(nota, 0.9 - q * 0.03), 0.38, 0.25 if q % 2 else -0.25)
    tfim = (fim_bat) * BAT
    perc.put(tfim, bumbo(1.0), 0.9); perc.put(tfim, tom(90, 1.0), 0.6); perc.put(tfim, prato(3.0), 0.5)
    mus.put(tfim, pad(FINAL[1] + [50], BAT * 4, 1600, 0.8), 0.7)

    m = reverb(mus.st(), 1.6, 0.28)
    p = reverb(perc.st(), 0.8, 0.10)
    mix = m + p
    # o cartão final sobe ~3 dB em relação ao corpo da música
    t = np.arange(len(mix)) / SR
    sobe = 1 + (10 ** (3 / 20) - 1) * np.clip((t - (tf - 0.6)) / 0.6, 0, 1)
    mix *= sobe[:, None]
    pico = np.max(np.abs(mix)); mix = mix / pico * 0.89; p = p / pico * 0.89
    sf.write(os.path.join(RAIZ, 'audio', 'trilha.wav'), mix.astype(np.float32), SR)
    sf.write(os.path.join(RAIZ, 'audio', 'trilha_percussao.wav'), p.astype(np.float32), SR)
    json.dump({'bpm_composto': BPM, 'secoes_batida': B, 'fim_batida': fim_bat, 'duracao': round(dur, 3)},
              open(os.path.join(RAIZ, 'audio', 'trilha_secoes.json'), 'w'), indent=1)
    medir(mix, dur)


def medir(mix, dur):
    """Mede a grade no áudio: ataques dos graves -> período por autocorrelação -> período e fase refinados juntos -> cada batida ajustada ao pico mais próximo."""
    x = mix.mean(1)
    hop = 256
    # envelope de energia dos graves (< 120 Hz), onde está o bumbo; derivada retificada = força de ataque
    sos = signal.butter(4, 120 / (SR / 2), output='sos')
    g = signal.sosfilt(sos, x) ** 2
    env = np.sqrt(np.add.reduceat(g, np.arange(0, len(g), hop)) / hop)
    fluxo = np.maximum(np.diff(env, prepend=env[0]), 0)
    fluxo = (fluxo - fluxo.mean()) / (fluxo.std() + 1e-9)
    fps = SR / hop
    ac = np.correlate(fluxo, fluxo, 'full')[len(fluxo) - 1:]
    lo, hi = int(fps * 60 / 160), int(fps * 60 / 70)
    lag = lo + int(np.argmax(ac[lo:hi]))
    # refinamento sub-quadro pela parábola
    y0, y1, y2 = ac[lag - 1], ac[lag], ac[lag + 1]
    lagf = lag + 0.5 * (y0 - y2) / (y0 - 2 * y1 + y2)
    periodo = lagf / fps
    # refinamento conjunto de período e fase: o erro de 0,1 % no período vira 0,1 s no fim do filme
    def pont(per, fa):
        tt = np.arange(fa, dur, per) * fps
        return np.interp(tt, np.arange(len(fluxo)), fluxo).sum()
    melhor = (-1e18, periodo, 0.0)
    for per in np.linspace(periodo * 0.99, periodo * 1.01, 401):
        for fa in np.linspace(0, per, 96, endpoint=False):
            v = pont(per, fa)
            if v > melhor[0]: melhor = (v, per, fa)
    _, periodo, fase = melhor
    batidas = []
    for tb in np.arange(fase, dur - 0.05, periodo):
        c = int(tb * fps); j0, j1 = max(c - 3, 0), min(c + 4, len(fluxo))
        j = j0 + int(np.argmax(fluxo[j0:j1]))
        batidas.append(round(j / fps, 4) if fluxo[j] > 0.5 else round(tb, 4))
    json.dump({'origem': 'medida no áudio audio/trilha.wav (ataques dos graves + autocorrelação)',
               'bpm_medido': round(60 / periodo, 2), 'fase_s': round(float(fase), 4), 'batidas': batidas},
              open(os.path.join(RAIZ, 'audio', 'beats.json'), 'w'), indent=1)
    print(f'trilha {dur:.2f} s | bpm medido {60 / periodo:.2f} | fase {fase:.3f} s | {len(batidas)} batidas')


if __name__ == '__main__':
    main()
