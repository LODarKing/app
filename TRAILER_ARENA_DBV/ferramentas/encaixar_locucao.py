"""Encaixa a locução real na montagem, frase por frase, sem mudar a velocidade da leitura.

A locução entregue (44,8 s) é mais curta que a narração estimada que serviu de base para a montagem (~68 s).
Em vez de esticar a voz ou espremer o trailer abaixo de 65 s, cada frase começa exatamente no instante em que a
montagem espera a palavra-âncora dela (o nome do jogo no corte, "Arena DBV" no toque, etc.). A sobra de cada
frase vira respiro de música e efeitos antes da próxima. A ordem do texto nunca muda e nenhuma frase se sobrepõe.

Os cortes entre frases caem no ponto de menor energia entre a última palavra de uma e a primeira da outra,
com rampas de 12 ms.
Entrada: audio/narracao_original.wav + audio/narracao_bruta_alinhamento.json (ferramentas/alinhar_locucao.py)
         + audio/narracao_estimada.json (posições-alvo das âncoras)
Saída: audio/narracao.wav (48 kHz mono, já na linha do tempo do vídeo) e audio/narracao_alinhamento.json
Uso: python3 ferramentas/encaixar_locucao.py
"""
import json, os, re
import numpy as np
import soundfile as sf

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO = os.path.join(RAIZ, 'audio')
SR = 48000
RAMPA = 0.012
# palavra-âncora de cada frase (índice dentro da frase): o resto da frase segue o ritmo real da leitura
ANCORA_ESPECIAL = {1: 'Arena', 5: 'Jornada'}  # "...vem pra Arena Dê Bê Vê." → "Arena" no toque da home; "E na Jornada..." → "Jornada" na subida da trilha


def frases(pal):
    fr, cur = [], []
    for i, w in enumerate(pal):
        cur.append(i)
        if re.search(r'[.?!]$', w['texto']):
            fr.append(cur); cur = []
    return fr


def main():
    x, sr = sf.read(os.path.join(AUDIO, 'narracao_original.wav'), dtype='float32')
    assert sr == SR
    if x.ndim > 1: x = x.mean(axis=1)
    real = json.load(open(os.path.join(AUDIO, 'narracao_bruta_alinhamento.json'), encoding='utf-8'))
    est = json.load(open(os.path.join(AUDIO, 'narracao_estimada.json'), encoding='utf-8'))['palavras']
    pr = real['palavras']
    assert [w['texto'] for w in pr] == [w['texto'] for w in est]
    FR = frases(pr)

    # energia em janelas de 5 ms para achar o ponto de corte mais silencioso entre frases
    h = int(SR * 0.005)
    n = len(x) // h
    en = np.sqrt(np.mean(x[:n * h].reshape(n, h) ** 2, axis=1))

    def corte(a, z):
        k0, k1 = max(int(a * SR / h), 0), min(int(z * SR / h) + 1, n)
        if k1 <= k0: return (a + z) / 2
        return (k0 + int(np.argmin(en[k0:k1]))) * h / SR + h / SR / 2

    limites = [0.0]
    for f, g in zip(FR, FR[1:]):
        fim, ini = pr[f[-1]]['fim'], pr[g[0]]['inicio']
        limites.append(corte(min(fim, ini) - 0.03, max(fim, ini) + 0.03))
    limites.append(len(x) / SR)

    dur_total = est[-1]['fim'] + 12.0  # o mix.py corta no fim exato do vídeo
    saida = np.zeros(int((dur_total + 1) * SR), dtype=np.float32)
    novas = []
    fim_anterior = -1.0
    print('frase                                             real            → no vídeo')
    for k, f in enumerate(FR):
        a_seg, z_seg = limites[k], limites[k + 1]
        anc = f[0]
        if k in ANCORA_ESPECIAL:
            anc = next(i for i in f if pr[i]['texto'].startswith(ANCORA_ESPECIAL[k]))
        desloc = est[anc]['inicio'] - pr[anc]['inicio']
        ini_v = pr[f[0]]['inicio'] + desloc
        assert ini_v > fim_anterior + 0.15, f'frase {k} encostaria na anterior'
        seg = x[int(a_seg * SR):int(z_seg * SR)].copy()
        r = int(RAMPA * SR)
        seg[:r] *= np.linspace(0, 1, r); seg[-r:] *= np.linspace(1, 0, r)
        p0 = int(round((a_seg + desloc) * SR))
        assert p0 >= 0
        saida[p0:p0 + len(seg)] += seg
        for i in f:
            novas.append(dict(texto=pr[i]['texto'], inicio=round(pr[i]['inicio'] + desloc, 3), fim=round(pr[i]['fim'] + desloc, 3)))
        fim_anterior = pr[f[-1]]['fim'] + desloc
        txt = ' '.join(pr[i]['texto'] for i in f)
        print(f'{txt[:48]:48s}  {pr[f[0]]["inicio"]:5.2f}–{pr[f[-1]]["fim"]:5.2f}  → {ini_v:5.2f}–{fim_anterior:5.2f}')
    sf.write(os.path.join(AUDIO, 'narracao.wav'), saida, SR, subtype='FLOAT')
    json.dump(dict(origem='elevenlabs (arquivo do usuário)', alinhamento=real.get('alinhamento'),
                   encaixe='frases nas âncoras da montagem, velocidade original', palavras=novas),
              open(os.path.join(AUDIO, 'narracao_alinhamento.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f'voz encaixada: {novas[0]["inicio"]:.2f} → {novas[-1]["fim"]:.2f} s')


if __name__ == '__main__':
    main()
