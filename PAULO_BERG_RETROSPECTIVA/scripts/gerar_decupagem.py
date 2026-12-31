#!/usr/bin/env python3
"""dados/clipes.json + timeline.json -> entrega/Decupagem_Paulo_Berg.{md,csv}"""
import json, csv, os
C = {c['id']: c for c in json.load(open('dados/clipes.json'))['clipes']}; T = json.load(open('dados/timeline.json')); B = json.load(open('dados/beats.json'))
s = lambda b: max(0, B['fase'] + b * B['periodo']); tc = lambda x: f'{int(x//60):02d}:{x%60:05.2f}'
nome = {f: os.path.basename(os.readlink('originais/' + f)) for f in os.listdir('originais')}
D = {  # descricao, conteudo, emocao 1-5, qualidade 1-5, relevancia 1-5
 'p01_sorriso': ('Sorriso aberto e joinha pra câmera, cesta nos braços', 'gratidão', 5, 4, 5), 'p02_abracados': ('Paulo abraçado com moradores à noite', 'comunidade', 5, 3, 5),
 'p03_moradoras': ('Paulo com moradoras diante das luzinhas', 'comunidade', 4, 4, 5), 'p04_igreja': ('Fachada azul da igreja contra o céu', 'fé', 4, 5, 5),
 'p05_abraco': ('Aperto de mão que vira abraço', 'amizade', 5, 5, 5), 'p06_multidao': ('Multidão acenando pra câmera, Paulo entre as pessoas', 'comunidade', 5, 4, 5),
 'p07_menino': ('Menino na bicicleta diante do painel da igreja', 'sonhos', 4, 4, 4), 'p08_obra': ('Visita ao prédio do posto antes da reforma', 'trabalho', 3, 4, 5),
 'p09_conquista': ('Braços erguidos em comemoração', 'conquista', 5, 5, 5), 'p10_caminhada': ('Passeio ciclístico saindo da igreja', 'caminhada', 4, 5, 5),
 'p12_frente': ('Paulo pedalando na frente do grupo', 'seguir em frente', 4, 4, 5), 'p13_horizonte': ('Paulo de costas, falando ao grupo no barco e apontando adiante', 'horizonte', 4, 5, 4),
 'p14_riso': ('Gargalhada coletiva com a comunidade', 'alegria', 5, 5, 5), 'p15_formatura': ('Grupo com Paulo no palco "Do infantil até a universidade"', 'futuro', 4, 4, 4),
 'p16_familias': ('Paulo com moradoras e uma criança', 'famílias', 4, 3, 5), 'p17_amontada': ('Ciclistas passando pelo letreiro de Amontada', 'município', 4, 5, 5),
 'p18_gestao': ('Equipe da gestão na quadra inaugurada', 'gestão', 3, 3, 5), 'p19_saude': ('Corte da fita na unidade de saúde', 'saúde', 4, 4, 5),
 'p20_fe': ('Comunidade diante do painel de Nossa Senhora', 'fé', 4, 4, 5), 'p21_uniao': ('Multidão acenando, câmera se afasta', 'união', 5, 4, 5),
 'p22_sabedoria': ('Roda de conversa com a comunidade', 'escuta', 3, 5, 5), 'p23_trabalho': ('Paulo cumprimenta quem trabalha na fábrica', 'trabalho', 4, 4, 5),
 'p24_nossagente': ('Paulo abraçado com moradoras', 'proximidade', 5, 4, 5), 'p25_esperanca': ('Passeio ciclístico na avenida, céu aberto', 'esperança', 4, 5, 4)}
sobre = lambda a, b: ' / '.join(' '.join((l if isinstance(l, str) else l[0]) for l in t['linhas']).replace('*', '') for t in T['textos'] if s(t['em']) < b - .3 and s(t['sai']) > a + .3)
P = T['planos']; R = []
for i, p in enumerate(P):
    a, b = s(p['em']), s(P[i + 1]['em']) if i + 1 < len(P) else T['duracao_s']
    if 'clipe' in p:
        c = C[p['clipe']]; d = D[p['clipe']]
        R.append([i + 1, tc(a), tc(b), nome[c['src']], tc(c['in']), tc(c['out']), f"{round(c['vel']*100)}%", *d, sobre(a, b)])
    else: R.append([i + 1, tc(a), tc(b), nome[p['foto'] + '.jpg'], 'foto', 'foto', '-', 'Selfie da família: câmera vai da esposa às filhas e a Paulo' if 'selfie' in p['foto'] else 'Retrato da família (encerramento)', 'família', 5, 4, 5, sobre(a, b)])
H = ['#', 'filme_entra', 'filme_sai', 'arquivo', 'tc_inicial', 'tc_final', 'velocidade', 'cena', 'conteudo', 'emocao', 'qualidade', 'relevancia', 'texto']
with open('entrega/Decupagem_Paulo_Berg.csv', 'w', newline='', encoding='utf-8-sig') as f: w = csv.writer(f, delimiter=';'); w.writerow(H); w.writerows(R)
N = [('IMG_8176.mp4 (criança no colo)', 'retirado da abertura a pedido'), ('e851540a… 00:02–00:04 (menina na rua)', 'retirado junto com o anterior'), ('8ce48e85… (Ceará por Elas)', 'legendas gravadas por cima das pessoas em quase todo o vídeo e Paulo no canto; o recorte necessário deixaria a imagem ruim'),
     ('IMG_8197.mov', 'Paulo falando num encontro; bom, mas parecido com IMG_8200, que mostra a comunidade'), ('IMG_8081.mp4 e IMG_8079.mov', 'mesmo passeio de barco de IMG_8080, que tem o gesto mais forte'),
     ('c8f6f484… 00:00–00:15 e 00:20–01:04', 'fala direta pra câmera: sem o áudio perde o sentido'), ('91e48859… 00:00–00:56', 'idem, fala pra câmera'),
     ('507b1784… 00:07 em diante', 'legendas gravadas e foco no prefeito, não em Paulo'), ('finais de todos os reels', 'cartela escura com o @')]
with open('entrega/Decupagem_Paulo_Berg.md', 'w') as f:
    f.write('# Decupagem: Retrospectiva Paulo Berg\n\nNotas de 1 a 5 (emoção / qualidade / relevância). Timecodes em mm:ss.\n\n| # | No filme | Arquivo | Trecho | Vel. | Cena | Tema | Notas | Texto na tela |\n|--|--|--|--|--|--|--|--|--|\n')
    for r in R: f.write(f"| {r[0]} | {r[1]}–{r[2]} | `{r[3]}` | {r[4]}–{r[5]} | {r[6]} | {r[7]} | {r[8]} | {r[9]}/{r[10]}/{r[11]} | {r[12]} |\n")
    f.write('\n## Assistido e não usado\n\n' + ''.join(f'- **{a}**: {b}.\n' for a, b in N))
print(len(R), 'planos')
