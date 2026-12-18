"""Alinha a locução real (arquivo entregue pelo usuário, gerado na ElevenLabs) ao texto aprovado.

1. A transcrição com tempos por palavra vem de ferramentas/transcrever.py (faster-whisper large-v3, local, sem
   texto de apoio, para conferir o que foi falado de verdade).
2. Este script casa as 144 palavras aprovadas com as palavras transcritas (difflib, sem acento e sem pontuação).
   Diferenças só de grafia do reconhecedor ("para" ↔ "pra", "DBV" ↔ "Dê Bê Vê") são aceitas. Qualquer outra
   diferença é listada e interrompe, porque a narração tem de ser exatamente o texto aprovado.
3. O fim de cada palavra é refinado pela energia do áudio: o reconhecedor costuma esticar a última palavra da frase
   para dentro da pausa.

Saída: audio/narracao_bruta_alinhamento.json (tempos no arquivo original, origem "elevenlabs (arquivo do usuário)").
Uso: python3 ferramentas/alinhar_locucao.py audio/transcricao_whisper.json
"""
import difflib, json, os, re, sys, unicodedata
import numpy as np
import soundfile as sf

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO = os.path.join(RAIZ, 'audio')


def norm(w):
    w = unicodedata.normalize('NFD', w.lower())
    w = ''.join(c for c in w if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9]', '', w)


def aprovadas():
    p = json.load(open(os.path.join(AUDIO, 'narracao_texto.json'), encoding='utf-8'))['paragrafos']
    return ' '.join(p).split()


def envelope_db(x, sr, passo=0.01):
    h = int(sr * passo)
    n = len(x) // h
    e = np.sqrt(np.mean(x[:n * h].reshape(n, h) ** 2, axis=1) + 1e-12)
    return 20 * np.log10(e), passo


def main():
    asr = json.load(open(sys.argv[1], encoding='utf-8'))['palavras']
    ap = aprovadas()
    A = [norm(w) for w in ap]
    T = [norm(w['texto']) for w in asr]
    # equivalências de grafia do reconhecedor
    T = ['pra' if t == 'para' else t for t in T]
    sm = difflib.SequenceMatcher(a=A, b=T, autojunk=False)
    tempos = [None] * len(ap)
    problemas = []
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == 'equal':
            for k in range(i2 - i1):
                w = asr[j1 + k]; tempos[i1 + k] = [w['inicio'], w['fim']]
        elif A[i1:i2] == ['de', 'be', 've'] and T[j1:j2] == ['dbv']:
            w = asr[j1]; d = (w['fim'] - w['inicio']) / 3
            for k in range(3):
                tempos[i1 + k] = [w['inicio'] + k * d, w['inicio'] + (k + 1) * d]
        elif op == 'insert' and T[j1:j2] == ['a'] and A[i1 - 1] == 'pra':
            tempos[i1 - 1][1] = asr[j2 - 1]['fim']  # "para a próxima" ouvido onde se lê "pra próxima"
        else:
            problemas.append((op, ap[i1:i2], [w['texto'] for w in asr[j1:j2]]))
    if problemas or any(t is None for t in tempos):
        for p in problemas: print('DIFERENÇA', p)
        sys.exit('A locução não bate com o texto aprovado. Nada foi gravado.')
    # refina pelas pausas medidas no áudio: o reconhecedor costuma pôr o começo da palavra dentro da pausa anterior
    # e esticar o fim da palavra para dentro da pausa seguinte. Pausa = energia 35 dB abaixo da fala por ≥ 120 ms.
    x, sr = sf.read(os.path.join(AUDIO, 'narracao_original.wav'))
    if x.ndim > 1: x = x.mean(axis=1)
    db, passo = envelope_db(x, sr)
    quieto = db < np.percentile(db, 95) - 35
    pausas, k = [], 0
    while k < len(quieto):
        if quieto[k]:
            j = k
            while j < len(quieto) and quieto[j]: j += 1
            if (j - k) * passo >= 0.12: pausas.append((k * passo, j * passo))
            k = j
        else:
            k += 1
    abre = [i == 0 or bool(re.search(r'[.?!]$', ap[i - 1])) for i in range(len(ap))]   # palavra que abre frase
    antes = [bool(re.search(r'[.,?!]$', w)) for w in ap]                                # pausa natural depois dela
    for a, z in pausas:
        for i, t in enumerate(tempos):
            if not (t[0] < z and t[1] > a):
                continue
            if abre[i] and t[0] < z:          # a frase começa quando a voz volta
                t[0] = z
                if i > 0 and tempos[i - 1][1] < a: tempos[i - 1][1] = a
            elif antes[i] and t[1] > a:       # a palavra antes da pontuação termina quando a voz para
                t[1] = a
            else:                             # pausa curta no meio da frase: só apara as bordas
                if a <= t[0] < z: t[0] = z
                if a < t[1] <= z: t[1] = a
    # sobreposições criadas pelo ajuste: o trecho comum é dividido pelo tamanho das palavras
    for i in range(len(tempos) - 1):
        t, u = tempos[i], tempos[i + 1]
        if t[1] > u[0] or t[1] < t[0] + 0.04:
            ini, fim = t[0], max(u[1], t[0] + 0.1)
            c1, c2 = len(norm(ap[i])), len(norm(ap[i + 1]))
            meio = ini + (fim - ini) * c1 / (c1 + c2)
            t[1], u[0] = meio, meio
            u[1] = fim
    print(f'{len(pausas)} pausas medidas no áudio')
    pal = [dict(texto=w, inicio=round(t[0], 3), fim=round(t[1], 3)) for w, t in zip(ap, tempos)]
    json.dump(dict(origem='elevenlabs (arquivo do usuário)', alinhamento='faster-whisper large-v3 + texto aprovado',
                   palavras=pal), open(os.path.join(AUDIO, 'narracao_bruta_alinhamento.json'), 'w', encoding='utf-8'),
              ensure_ascii=False, indent=1)
    print(f'{len(pal)} palavras alinhadas; fala de {pal[0]["inicio"]:.2f} a {pal[-1]["fim"]:.2f} s')


if __name__ == '__main__':
    main()
