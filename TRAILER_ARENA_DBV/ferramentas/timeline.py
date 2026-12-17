"""Linha do tempo do trailer: planos, câmera, toques, legendas e efeitos sonoros.

Lê a locução (alinhamento real da ElevenLabs, ou o estimado enquanto a voz estiver bloqueada),
a grade de batidas medida (audio/beats.json) e as seções da trilha. Todo corte e todo acerto
sonoro cai numa batida (ou numa semicolcheia dela, no caso dos toques de dedo).

Saídas:
  remotion/src/dados/timeline.json   — tudo o que a composição precisa
  remotion/public/quadros/*.jpg      — quadros congelados (quando um plano passa do fim do clipe)
  entregas/legendas.srt              — legendas (texto visível com "DBV")
Uso: python3 ferramentas/timeline.py
"""
import json, os, re, subprocess, unicodedata

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CLIPES = os.path.join(RAIZ, 'capturas', 'clipes')
PUB = os.path.join(RAIZ, 'remotion', 'public')
FPS = 30


def carregar(p):
    return json.load(open(os.path.join(RAIZ, p), encoding='utf-8'))


real = os.path.join(RAIZ, 'audio', 'narracao_alinhamento.json')
ALIN = carregar('audio/narracao_alinhamento.json' if os.path.exists(real) else 'audio/narracao_estimada.json')
PAL = ALIN['palavras']
BEATS = carregar('audio/beats.json')['batidas']
SEC = carregar('audio/trilha_secoes.json')
DUR = SEC['duracao']
PER = (BEATS[-1] - BEATS[0]) / (len(BEATS) - 1)


def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    return ''.join(c for c in s if c.isalnum() and unicodedata.category(c) != 'Mn')


def A(texto, n=0, depois=0.0):
    """Início da n-ésima ocorrência (a partir de 0) da palavra depois do instante dado."""
    k = 0
    for p in PAL:
        if norm(p['texto']) == norm(texto) and p['inicio'] >= depois:
            if k == n:
                return p['inicio']
            k += 1
    raise KeyError(texto)


def bt(x):
    """Tempo da batida fracionária x (extrapola com o período medido)."""
    if x < 0:
        return BEATS[0] + x * PER
    i = int(x)
    if i + 1 >= len(BEATS):
        return BEATS[-1] + (x - len(BEATS) + 1) * PER
    return BEATS[i] + (x - i) * (BEATS[i + 1] - BEATS[i])


def B(t):
    return min(range(len(BEATS)), key=lambda i: abs(BEATS[i] - t))


def grade16(t):
    """Encaixa na semicolcheia mais próxima da grade medida."""
    i = max(0, min(len(BEATS) - 2, int((t - BEATS[0]) / PER)))
    cands = [bt(i + q / 4) for q in range(-4, 9)]
    return min(cands, key=lambda c: abs(c - t))


# ---------------------------------------------------------------- cenas (índices de batida)
S = SEC['secoes_batida']
b_arena = S['arena']
CENA = {
    'gancho': 0,
    'home': b_arena - 4,
    'expedicao': S['jogos'],
    'duelo': B(A('No', 0, A('Icaraí'))),
    'pontinhos': B(A('No', 0, A('Duelo'))),
    'jornada': S['rpg'],
    'especialidade': S['aprender'],
    'biblioteca': B(A('Na', 0, A('requisitos'))),
    'agenda': S['distrito'],
    'diretoria': B(A('E', 0, A('clubes'))),
    'conquista': S['conquista'],
    'final': S['final'],
}
ORDEM = list(CENA)
FIM_CENA = {c: (CENA[ORDEM[i + 1]] if i + 1 < len(ORDEM) else None) for i, c in enumerate(ORDEM)}

CLIPE_INFO = {}


def info(c):
    if c not in CLIPE_INFO:
        CLIPE_INFO[c] = json.load(open(os.path.join(CLIPES, c + '.json')))
    return CLIPE_INFO[c]


# ---------------------------------------------------------------- planos
# Cada plano: clipe, intervalo em batidas relativo ao início da cena, ponto de sincronia
# (instante do clipe que cai numa batida) e câmera em quadros-chave (batida relativa, cx, cy, s, rot).
# Câmera: o ponto (cx, cy) da tela (px CSS, 412×915) vai para o ponto-âncora do quadro, com escala s.
PLANOS = [
    # ---- gancho: só detalhes, um a cada 2 batidas
    dict(id='g_dado', cena='gancho', b=(0, 3), clipe='c02_expedicao_t1', sync=(2.65, 1), vel=0.85,
         cam=[(0, 206, 452, 4.3, -4.0), (1, 206, 462, 3.3, 0), (3, 206, 462, 3.55, 0)]),
    dict(id='g_peao', cena='gancho', b=(3, 5), clipe='c02_expedicao_t1', sync=(4.95, 3), vel=1.1,
         cam=[(0, 190, 492, 2.95, 0), (2, 150, 520, 3.15, 0)]),
    dict(id='g_pista', cena='gancho', b=(5, 7), clipe='c04_pontinhos', sync=(2.5, 6), vel=1.0,
         cam=[(0, 206, 470, 3.1, 1.5), (2, 206, 480, 3.35, 0)]),
    dict(id='g_jornada', cena='gancho', b=(7, 9), clipe='c05_jornada', sync=(82.05, 7), vel=1.0,
         cam=[(0, 140, 420, 3.3, 0), (2, 250, 410, 3.45, 0)]),
    # ---- home → Arena: a moldura surge quando a câmera recua; o toque cai em "Arena"
    dict(id='home', cena='home', b=(0, 8), clipe='c01_home_arena', sync=(2.19, 4), vel=1.0,
         cam=[(0, 206, 300, 2.75, 0), (1.6, 206, 430, 1.42, -3.0), (4.1, 206, 430, 1.46, -3.0),
              (4.9, 250, 250, 1.75, 0), (5.1, 250, 250, 1.75, 0), (6.1, 230, -640, 1.35, 5.0), (8, 230, -800, 1.35, 5.0)],
         borrar=[dict(x=0, y=566, w=412, h=290, ate=2.32)]),
    # ---- Expedição Amontada: dado → peão → desafio → selo
    dict(id='e_dado', cena='expedicao', b=(0, 4), clipe='c02_farol1a', sync=(2.4, 3), vel=1.0,
         cam=[(0, 206, 470, 1.55, 2.5), (1.8, 206, 470, 1.6, 0), (3.0, 206, 452, 3.0, 0), (4, 206, 452, 3.1, 0)]),
    dict(id='e_peao', cena='expedicao', b=(4, 6), clipe='c02_farol1a', sync=(4.35, 4.3), vel=0.6,
         cam=[(0, 150, 470, 3.2, 0), (2, 300, 470, 3.3, 0)]),
    dict(id='e_carta', cena='expedicao', b=(6, 9), clipe='c02_farol1b', sync=(6.65, 9), vel=1.0,
         cam=[(0, 206, 430, 2.45, 0), (3, 206, 470, 2.75, 0)]),
    dict(id='e_selo', cena='expedicao', b=(9, 11), clipe='c02_farol1b', sync=(6.65, 9), vel=1.0,
         cam=[(0, 207, 455, 3.2, 0), (2, 207, 450, 3.5, 0)]),
    # ---- Bíblia em Duelo: a pergunta, o toque, o acerto
    dict(id='d_pergunta', cena='duelo', b=(0, 5), clipe='c03_duelo', sync=(4.85, 5), vel=1.0,
         cam=[(0, 206, 540, 1.6, -2.5), (2.2, 206, 560, 2.25, 0), (5, 206, 585, 2.45, 0)]),
    dict(id='d_acerto', cena='duelo', b=(5, 7), clipe='c03_duelo', sync=(4.85, 5), vel=1.0,
         cam=[(0, 206, 745, 3.0, 0), (2, 206, 745, 3.15, 0)]),
    # ---- Pontinhos: palpite errado, pista 2, pista 3, a plateia acerta
    dict(id='p_pista2', cena='pontinhos', b=(0, 3), clipe='c04_pontinhos', sync=(9.25, 2), vel=1.0,
         cam=[(0, 206, 560, 2.62, 0), (3, 206, 500, 2.85, 0)]),
    dict(id='p_pista3', cena='pontinhos', b=(3, 5), clipe='c04_pontinhos', sync=(15.25, 4), vel=1.0,
         cam=[(0, 206, 470, 3.0, 0), (2, 206, 470, 3.2, 0)]),
    dict(id='p_plateia', cena='pontinhos', b=(5, 8), clipe='c04_pontinhos', sync=(89.3, 6), vel=1.0,
         cam=[(0, 206, 520, 2.4, 1.5), (3, 206, 490, 3.2, 0)]),
    # ---- Jornada do Lenço: criação, mapa, missão, cerimônia, diário
    dict(id='j_criacao', cena='jornada', b=(0, 5), clipe='c05_jornada', sync=(1.19, 0.9), vel=1.75,
         cam=[(0, 206, 330, 2.62, 0), (5, 206, 320, 2.8, 0)]),
    dict(id='j_mapa', cena='jornada', b=(5, 10), clipe='c05_jornada', sync=(16.08, 8.2), vel=1.0,
         # objetivo real (y 545–585 CSS) sempre acima da legenda: base do objetivo ≤ 1345 px no quadro
         cam=[(0, 206, 445, 3.1, 0), (2.5, 200, 448, 3.25, 0), (3.6, 206, 430, 2.5, 0), (5, 206, 430, 2.5, 0)]),
    dict(id='j_desafio', cena='jornada', b=(10, 12), clipe='c05_jornada', sync=(67.22, 11), vel=1.0,
         cam=[(0, 206, 470, 2.5, 0), (2, 206, 470, 2.6, 0)]),
    dict(id='j_cerimonia', cena='jornada', b=(12, 15), clipe='c05_jornada', sync=(69.1, 12), vel=1.0,
         cam=[(0, 206, 410, 2.9, 0), (3, 206, 420, 3.2, 0)]),
    dict(id='j_diario', cena='jornada', b=(15, 19), clipe='c05_jornada', sync=(103.8, 15), vel=1.0,
         cam=[(0, 206, 330, 2.62, 0), (4, 206, 318, 2.82, 0)]),
    # ---- Especialidade: busca, resultado, ficha, requisito legível
    dict(id='x_busca', cena='especialidade', b=(0, 4), clipe='c06_especialidade', sync=(1.09, 0.6), vel=1.5,
         cam=[(0, 206, 505, 3.1, 0), (4, 206, 515, 3.3, 0)]),
    dict(id='x_resultado', cena='especialidade', b=(4, 6), clipe='c06_especialidade', sync=(8.44, 5.4), vel=1.0,
         cam=[(0, 206, 450, 2.62, 0), (2, 206, 440, 2.8, 0)]),
    dict(id='x_ficha', cena='especialidade', b=(6, 9), clipe='c06_especialidade', sync=(10.0, 6.5), vel=1.0,
         cam=[(0, 206, 330, 2.62, 0), (3, 206, 300, 2.8, 0)]),
    dict(id='x_requisito', cena='especialidade', b=(9, 15), clipe='c06_especialidade', sync=(27.2, 9), vel=1.0,
         cam=[(0, 206, 322, 2.62, 0), (6, 206, 318, 2.78, 0)]),
    # ---- Biblioteca: cadernos de classe, caderno Amigo, curso, laboratório
    dict(id='l_grade', cena='biblioteca', b=(0, 3), clipe='c07_biblioteca', sync=(14.34, 2.4), vel=1.0,
         cam=[(0, 206, 380, 1.95, 0), (3, 206, 420, 2.1, 0)]),
    dict(id='l_caderno', cena='biblioteca', b=(3, 6), clipe='c07_biblioteca', sync=(16.2, 3), vel=1.0,
         cam=[(0, 206, 380, 2.4, 0), (3, 206, 400, 2.6, 0)]),
    dict(id='l_curso', cena='biblioteca', b=(6, 9), clipe='c07_biblioteca', sync=(28.3, 6), vel=1.0,
         cam=[(0, 206, 330, 2.62, 0), (3, 206, 360, 2.8, 0)]),
    dict(id='l_lab', cena='biblioteca', b=(9, 12), clipe='c07_biblioteca', sync=(53.48, 10.5), vel=1.0,
         cam=[(0, 206, 420, 2.5, 0), (3, 206, 470, 2.75, 0)]),
    # ---- Agenda 2027 → 17 de janeiro; clubes
    dict(id='a_agenda', cena='agenda', b=(0, 5), clipe='c08_agenda', sync=(8.28, 1.8), vel=1.0,
         cam=[(0, 206, 300, 2.2, 0), (1.8, 206, 330, 2.3, 0), (3.0, 206, 432, 3.0, 0), (5, 206, 432, 3.1, 0)]),
    dict(id='a_clubes', cena='agenda', b=(5, 10), clipe='c09_clubes', sync=(6.6, 5), vel=1.0,
         cam=[(0, 206, 400, 1.7, 0), (5, 206, 400, 1.7, 0)]),
    # ---- conquista: chegada à Base em Icaraí e comemoração
    dict(id='k_dado', cena='conquista', b=(0, 2), clipe='c12_final', sync=(2.3, 1), vel=1.0,
         cam=[(0, 206, 460, 3.0, 0), (2, 206, 460, 3.2, 0)]),
    dict(id='k_chegada', cena='conquista', b=(2, 5.5), clipe='c12_final', sync=(4.3, 2.3), vel=1.3,
         cam=[(0, 120, 250, 3.2, 0), (1.4, 120, 250, 3.3, 0), (2.2, 206, 520, 2.8, 0), (3, 206, 525, 2.9, 0)]),
    dict(id='k_vitoria', cena='conquista', b=(5.5, 9), clipe='c12_comemoracao', sync=(1.05, 5.5), vel=1.0,  # entra com o card de vitória já surgindo (antes: 'Desta vez não foi')
         cam=[(0, 206, 520, 2.2, 0), (1.2, 206, 470, 2.7, 0), (4, 206, 465, 2.85, 0)]),
]

# Diretoria: um único plano com dois celulares (Comunidade pública + Central de Comando)
DIRETORIA = [
    dict(id='r_comunidade', clipe='c10_comunidade', src=2.7, vel=1.0),
    dict(id='r_central', clipe='c11_central', src=0.3, vel=1.0),
]


def quadro_congelado(clipe, t):
    os.makedirs(os.path.join(PUB, 'quadros'), exist_ok=True)
    nome = f'quadros/{clipe}_{t:.2f}.jpg'
    dest = os.path.join(PUB, nome)
    if not os.path.exists(dest):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.3f}', '-i', os.path.join(CLIPES, clipe + '.mp4'),
                        '-frames:v', '1', '-q:v', '2', dest], check=True)
    return nome


def montar_plano(p, ini_cena_b):
    b0, b1 = ini_cena_b + p['b'][0], ini_cena_b + p['b'][1]
    fim_cena = FIM_CENA[p['cena']]
    if fim_cena is not None and p is PLANOS_POR_CENA[p['cena']][-1]:
        b1 = fim_cena  # o último plano da cena absorve a diferença
    ini, fim = (0.0 if b0 == 0 else bt(b0)), bt(b1)
    src_sync, bsync = p['sync']
    t_sync = bt(ini_cena_b + bsync)
    vel = p['vel']
    src0 = src_sync - (t_sync - ini) * vel
    dur_clipe = info(p['clipe'])['duracao'] - 1.0 / FPS
    segs = []
    if src0 < 0:
        raise ValueError(f"{p['id']}: começa antes do clipe ({src0:.2f})")
    src_fim = src0 + (fim - ini) * vel
    if src_fim <= dur_clipe:
        segs.append(dict(ini=ini, fim=fim, src=src0, vel=vel))
    else:
        t_corte = ini + (dur_clipe - src0) / vel
        segs.append(dict(ini=ini, fim=t_corte, src=src0, vel=vel))
        segs.append(dict(ini=t_corte, fim=fim, still=quadro_congelado(p['clipe'], dur_clipe)))
    cam = [dict(t=bt(b0 + k[0]), cx=k[1], cy=k[2], s=k[3], rot=k[4]) for k in p['cam']]
    cam[-1]['t'] = max(cam[-1]['t'], fim)
    toques = []
    for tq in info(p['clipe'])['toques']:
        t_out = ini + (tq['t'] - src0) / vel
        if ini - 0.05 <= t_out <= fim - 0.05:
            toques.append(dict(t=round(t_out, 4), x=tq['x'], y=tq['y'], rotulo=tq['rotulo']))
    segurar = []
    marcas = info(p['clipe']).get('marcas', [])
    for i, m in enumerate(marcas):
        r = m.get('rotulo', '')
        if r.startswith('segurar:'):
            d = json.loads(r[len('segurar:'):])
            fim_m = next((n['t'] for n in marcas[i + 1:] if n.get('rotulo') == 'soltar'), m['t'] + 1)
            a, z = ini + (m['t'] - src0) / vel, ini + (fim_m - src0) / vel
            if z > ini and a < fim:
                segurar.append(dict(ini=round(a, 4), fim=round(z, 4), x=d['x'], y=d['y']))
    borrar = []
    for bz in p.get('borrar', []):
        ate = ini + (bz['ate'] - src0) / vel
        borrar.append(dict(x=bz['x'], y=bz['y'], w=bz['w'], h=bz['h'], ate=round(ate, 4)))
    return dict(id=p['id'], cena=p['cena'], ini=round(ini, 4), fim=round(fim, 4), clipe=p['clipe'],
                segs=[{k: (round(v, 4) if isinstance(v, float) else v) for k, v in s.items()} for s in segs],
                cam=[{k: round(v, 4) for k, v in c.items()} for c in cam], toques=toques, segurar=segurar,
                borrar=borrar, src0=round(src0, 4), vel=vel)


PLANOS_POR_CENA = {}
for p in PLANOS:
    PLANOS_POR_CENA.setdefault(p['cena'], []).append(p)


# ---------------------------------------------------------------- legendas
TRECHOS = [
    "Sua unidade topa o desafio?",
    "Então prepara o dado, chama a galera",
    "e vem pra Arena Dê Bê Vê.",
    "Na Expedição Amontada, cada casa traz um desafio",
    "no caminho até Icaraí.",
    "No Bíblia em Duelo, sua unidade joga junto.",
    "No Pontinhos, cada pista faz você repensar o palpite.",
    "E na Jornada do Lenço, você cria seu personagem,",
    "explora uma Amontada em pixel art",
    "e encara missões do lenço à classe de Guia.",
    "Quer se preparar pra próxima reunião?",
    "Procure uma especialidade",
    "e leia os requisitos direto no site.",
    "Na biblioteca, estão os cadernos das classes",
    "e os cursos pra aprender no seu ritmo.",
    "Você também pode acompanhar a agenda",
    "e conhecer os quatro clubes.",
    "E a diretoria tem um espaço próprio",
    "pra se preparar e trocar experiências.",
    "Esse é o site dos Desbravadores",
    "do Distrito de Amontada.",
    "Escolha seu primeiro desafio e vem jogar!",
]


def visivel(txt):
    return txt.replace('Dê Bê Vê', 'DBV')


def quebrar(txt, maximo=30):
    """Até 2 linhas: prefere quebrar depois de vírgula e equilibrar o comprimento."""
    if len(txt) <= maximo:
        return [txt]
    ws, melhor = txt.split(), None
    for i in range(1, len(ws)):
        l1, l2 = ' '.join(ws[:i]), ' '.join(ws[i:])
        if max(len(l1), len(l2)) > maximo + 3:
            continue
        custo = abs(len(l1) - len(l2)) - (14 if l1.endswith(',') else 0) + (40 if len(ws[i - 1]) <= 2 else 0)
        if melhor is None or custo < melhor[0]:
            melhor = (custo, [l1, l2])
    if melhor is None:
        raise ValueError('legenda não cabe em 2 linhas: ' + txt)
    return melhor[1]


def legendas():
    k, out = 0, []
    for tr in TRECHOS:
        n = len(tr.split())
        ws = PAL[k:k + n]
        assert [norm(w['texto']) for w in ws] == [norm(x) for x in tr.split()], (tr, [w['texto'] for w in ws])
        k += n
        out.append(dict(ini=ws[0]['inicio'], fim_fala=ws[-1]['fim'], texto=visivel(tr)))
    assert k == len(PAL), 'o texto das legendas não cobre a narração inteira'
    for l in out:
        l['ini'] = round(max(0.0, l['ini'] - 0.08), 3)
    for i, l in enumerate(out):
        prox = out[i + 1]['ini'] if i + 1 < len(out) else l['fim_fala'] + 1.6
        l['fim'] = round(min(prox - 0.04, l['fim_fala'] + 1.2), 3)
        l['linhas'] = quebrar(l['texto'])
        l.pop('fim_fala')
    return out


def srt(legs, caminho):
    def ts(t):
        ms = int(round(t * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
        return f'{h:02d}:{m:02d}:{s:02d},{ms:03d}'
    with open(caminho, 'w', encoding='utf-8') as f:
        for i, l in enumerate(legs, 1):
            f.write(f"{i}\n{ts(l['ini'])} --> {ts(l['fim'])}\n" + '\n'.join(l['linhas']) + '\n\n')


# ---------------------------------------------------------------- efeitos sonoros
def efeitos(planos, marcos):
    ev = []

    def add(t, tipo, g=1.0, grade='batida'):
        ev.append(dict(t=round(bt(B(t)) if grade == 'batida' else grade16(t), 4), tipo=tipo, ganho=g))

    P = {p['id']: p for p in planos}
    # toques de dedo: tique curto na semicolcheia mais próxima
    for p in planos:
        for tq in p['toques']:
            if tq['t'] >= p['ini'] + 0.2:
                add(tq['t'], 'toque', 0.55, grade='16')
    # dados: chacoalhar antes, baque no resultado (na batida)
    for pid in ('g_dado', 'e_dado', 'k_dado'):
        src = next(q for q in PLANOS if q['id'] == pid)
        t_res = bt(CENA[src['cena']] + src['sync'][1])
        ev.append(dict(t=round(max(0.0, t_res - 0.62), 4), tipo='dado_rolar', ganho=0.8))
        add(t_res, 'dado_baque', 1.0)
    # peão: dois passos de madeira por plano
    for pid, a, z in (('g_peao', 5.05, 6.2), ('e_peao', 4.4, 4.8), ('k_chegada', 4.35, 4.8)):
        p = P[pid]
        n = 4 if pid == 'g_peao' else 2
        for q in range(n):
            src = a + (z - a) * q / max(n - 1, 1)
            t_p = p['ini'] + (src - p['src0']) / p['vel']
            if p['ini'] <= t_p < p['fim'] - 0.05:
                add(t_p, 'passo', 0.5, grade='16')
    # pistas que se abrem
    for t in (bt(6), bt(CENA['pontinhos'] + 2), bt(CENA['pontinhos'] + 4)):
        add(t, 'pista', 0.9)
    # acertos
    add(bt(CENA['duelo'] + 5), 'acerto', 0.9)
    add(bt(CENA['pontinhos'] + 6), 'acerto', 0.9)
    # selos e lenço
    add(bt(CENA['expedicao'] + 9), 'selo', 1.0)
    add(marcos['lenco_abre'], 'lenco', 0.9)
    add(bt(CENA['jornada'] + 12), 'selo', 0.7)
    # clubes: um baque leve por brasão
    for a in marcos['clubes']:
        add(a, 'brasao', 0.7, grade='16')
    # comemoração real: estalos dos fogos acompanham o card de vitória
    for q in range(6):
        add(bt(CENA['conquista'] + 5.5 + q * 0.5), 'fogos', 0.35, grade='16')
    # transições de seção (o marcador do selo saltando na trilha)
    for c in ('home', 'expedicao', 'duelo', 'pontinhos', 'especialidade', 'biblioteca', 'agenda', 'diretoria', 'conquista'):
        ev.append(dict(t=round(bt(CENA[c]) - 0.32, 4), tipo='salto', ganho=0.45))
    # cartão final; no fim, o selo salta de casa em casa (uma por batida)
    add(bt(CENA['final']), 'final', 1.0)
    for k in range(CENA['final'] + 9, CENA['final'] + 16):
        if bt(k) < DUR - 0.3:
            add(bt(k), 'passo', 0.45)
    ev.sort(key=lambda e: e['t'])
    return ev


def main():
    planos = [montar_plano(p, CENA[p['cena']]) for p in PLANOS]
    # continuidade: cada plano termina onde o próximo começa (dentro de cada cena)
    for a, b in zip(planos, planos[1:]):
        if a['cena'] == b['cena'] and abs(a['fim'] - b['ini']) > 1e-3:
            raise ValueError(f"buraco entre {a['id']} e {b['id']}: {a['fim']} → {b['ini']}")
    cenas = [dict(id=c, ini=round(bt(CENA[c]) if CENA[c] else 0.0, 4), fim=round(bt(FIM_CENA[c]) if FIM_CENA[c] else DUR, 4),
                  b=CENA[c]) for c in ORDEM]
    ini_dir = bt(CENA['diretoria'])
    marcos = dict(
        arena_toque=round(bt(b_arena), 4),
        arena_brasao=round(bt(b_arena + 1), 4),
        arena_titulo=round(bt(b_arena + 2), 4),
        selo_sai=round(bt(CENA['expedicao'] + 10), 4),
        lenco_abre=round(bt(CENA['jornada'] - 1), 4),
        lenco_cobre=round(bt(CENA['jornada']), 4),
        lenco_sai=round(bt(CENA['jornada'] + 1), 4),
        clubes_b0=CENA['agenda'] + 6,
        comunidade_texto=round(bt(CENA['diretoria'] + 1), 4),
        central_entra=round(bt(CENA['diretoria'] + 5), 4),
        final_palavras=[round(bt(CENA['final'] + k), 4) for k in (2, 3, 4)],
        final_url=round(bt(CENA['final'] + 6), 4),
        final_lancamento=round(bt(CENA['final'] + 8), 4),
    )
    diretoria = [dict(DIRETORIA[0], ini=round(ini_dir, 4)), dict(DIRETORIA[1], ini=marcos['central_entra'])]
    marcos['minis'] = [dict(img=quadro_congelado(c, t), cx=cx, cy=cy) for c, t, cx, cy in
                       (('c02_expedicao_t1', 2.95, 206, 460), ('c04_pontinhos', 3.1, 206, 490), ('c05_jornada', 82.7, 215, 410))]
    # um brasão a cada colcheia: os quatro ficam juntos na tela ~1,4 s antes do corte
    marcos['clubes'] = [round(bt(marcos['clubes_b0'] + i * 0.5), 4) for i in range(4)]
    legs = legendas()
    sfx = efeitos(planos, marcos)
    tl = dict(fps=FPS, largura=1080, altura=1920, duracao=round(DUR, 4), quadros=int(round(DUR * FPS)),
              origem_narracao=ALIN.get('origem', 'estimada'), batidas=[round(b, 4) for b in BEATS],
              cenas=cenas, planos=planos, diretoria=diretoria, marcos=marcos, legendas=legs, sfx=sfx,
              palavras=[dict(texto=visivel(p['texto']) if p['texto'] in ('Dê', 'Bê', 'Vê.') else p['texto'],
                             ini=p['inicio'], fim=p['fim']) for p in PAL[:5]])
    os.makedirs(os.path.join(RAIZ, 'remotion', 'src', 'dados'), exist_ok=True)
    json.dump(tl, open(os.path.join(RAIZ, 'remotion', 'src', 'dados', 'timeline.json'), 'w', encoding='utf-8'),
              ensure_ascii=False, indent=1)
    os.makedirs(os.path.join(RAIZ, 'entregas'), exist_ok=True)
    srt(legs, os.path.join(RAIZ, 'entregas', 'legendas.srt'))
    print(f"narração: {tl['origem_narracao']} | {len(planos)} planos | {len(legs)} legendas | {len(sfx)} efeitos")
    for c in cenas:
        print(f"  {c['id']:14s} {c['ini']:6.2f} → {c['fim']:6.2f}  ({c['fim'] - c['ini']:.2f} s)")
    usados = sorted({p['clipe'] for p in planos} | {d['clipe'] for d in DIRETORIA})
    print('clipes usados:', ' '.join(usados))


if __name__ == '__main__':
    main()
