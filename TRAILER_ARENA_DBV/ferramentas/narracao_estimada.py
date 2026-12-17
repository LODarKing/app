"""Tempos ESTIMADOS da locução, usados só enquanto a voz aprovada não existe.
Modelo: sílabas do português a 5,2 por segundo (ritmo de convite, sem pressa), pausas de pontuação e de parágrafo.
Saída: audio/narracao_estimada.json, no mesmo formato de narracao_alinhamento.json (origem "estimada")."""
import json, os, re

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIL_POR_S = 5.2
INICIO = 0.45
PAUSA = {',': 0.20, '.': 0.42, '?': 0.48, '!': 0.40}
PAUSA_PARAGRAFO = 0.55
# palavras que a regra de grupos vocálicos erra
EXCECOES = {'pixel': 2, 'art': 1, 'dê': 1, 'bê': 1, 'vê': 1, 'icaraí': 4, 'bíblia': 3, 'próxima': 3, 'próprio': 3,
            'experiências': 5, 'aprender': 3, 'galera': 3, 'site': 2, 'guia': 2, 'desbravadores': 5}


def silabas(p):
    w = re.sub(r'[^a-záéíóúâêôãõàüç]', '', p.lower())
    if w in EXCECOES: return EXCECOES[w]
    grupos = re.findall(r'[aeiouáéíóúâêôãõàü]+', w)
    n = 0
    for g in grupos:
        n += 2 if len(g) >= 2 and ('í' in g or 'ú' in g) else 1  # acento em i/u marca hiato
    return max(n, 1)


def main():
    par = json.load(open(os.path.join(RAIZ, 'audio', 'narracao_texto.json'), encoding='utf-8'))['paragrafos']
    t, saida = INICIO, []
    for i, p in enumerate(par):
        for w in p.split():
            d = silabas(w) / SIL_POR_S
            saida.append({'texto': w, 'inicio': round(t, 3), 'fim': round(t + d, 3)})
            t += d + PAUSA.get(w[-1], 0.03)
        t += PAUSA_PARAGRAFO
    json.dump({'origem': 'estimada', 'nota': 'Tempos aproximados. Serão trocados pelas marcações reais da ElevenLabs.', 'palavras': saida},
              open(os.path.join(RAIZ, 'audio', 'narracao_estimada.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f'{len(saida)} palavras, fala termina em {saida[-1]["fim"]:.2f} s')


if __name__ == '__main__':
    main()
