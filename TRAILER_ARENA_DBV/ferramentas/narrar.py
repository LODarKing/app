"""Locução na ElevenLabs, com marcações de tempo por caractere (convert-with-timestamps).

Regras do briefing:
- A voz vem SOMENTE de ELEVENLABS_VOICE_ID. Sem ela, o script para e não escolhe outra.
- A chave vem SOMENTE de ELEVENLABS_API_KEY (variável local). Ela nunca é impressa nem gravada.
  Se a variável não existir, a requisição sai sem cabeçalho e só funciona se o ambiente
  já autenticar api.elevenlabs.io por conta própria.
- Primeiro a amostra curta (--amostra) para conferir "Amontada", "Icaraí" e "Dê Bê Vê".
  Depois a locução completa (--completa), que é gerada uma vez e reaproveitada em todos os renders.

Uso:
  python3 ferramentas/narrar.py --amostra
  python3 ferramentas/narrar.py --completa [--refazer]
Saídas (pasta audio/): amostra_pronuncia.mp3, narracao.mp3, narracao.wav,
  narracao_alinhamento.json (palavras com início e fim em segundos, origem "elevenlabs").
"""
import base64, json, os, subprocess, sys, urllib.request, urllib.error

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO = os.path.join(RAIZ, 'audio')
MODELO = 'eleven_multilingual_v2'
# Voz calorosa de convite: estabilidade média, sem acelerar a leitura (speed 1.0).
AJUSTES = {'stability': 0.45, 'similarity_boost': 0.8, 'style': 0.2, 'use_speaker_boost': True, 'speed': 1.0}
AMOSTRA = 'Vem pra Arena Dê Bê Vê! Em Amontada, o caminho vai até Icaraí.'


def texto_completo():
    p = json.load(open(os.path.join(AUDIO, 'narracao_texto.json'), encoding='utf-8'))['paragrafos']
    return '\n\n'.join(p)


def pedir(texto, voz):
    url = f'https://api.elevenlabs.io/v1/text-to-speech/{voz}/with-timestamps?output_format=mp3_44100_128'
    corpo = json.dumps({'text': texto, 'model_id': MODELO, 'voice_settings': AJUSTES}).encode('utf-8')
    cab = {'Content-Type': 'application/json', 'Accept': 'application/json'}
    chave = os.environ.get('ELEVENLABS_API_KEY')
    if chave:
        cab['xi-api-key'] = chave
    req = urllib.request.Request(url, data=corpo, headers=cab, method='POST')
    try:
        with urllib.request.urlopen(req, timeout=180) as r:
            return json.loads(r.read().decode('utf-8'))
    except urllib.error.HTTPError as e:
        detalhe = e.read().decode('utf-8', 'replace')[:400]
        # A resposta de erro da API não contém a chave; mesmo assim, nada do cabeçalho é impresso.
        sys.exit(f'ElevenLabs respondeu {e.code}: {detalhe}\nBloqueio: confira a voz, a chave ou o saldo. Nenhum outro serviço foi usado.')


def palavras(alinhamento):
    ch = alinhamento['characters']; t0 = alinhamento['character_start_times_seconds']; t1 = alinhamento['character_end_times_seconds']
    saida, atual = [], None
    for c, a, b in zip(ch, t0, t1):
        if c.isspace():
            if atual: saida.append(atual); atual = None
            continue
        if atual is None: atual = {'texto': c, 'inicio': a, 'fim': b}
        else: atual['texto'] += c; atual['fim'] = b
    if atual: saida.append(atual)
    return saida


def main():
    modo = sys.argv[1] if len(sys.argv) > 1 else ''
    if modo not in ('--amostra', '--completa'):
        sys.exit(__doc__)
    voz = os.environ.get('ELEVENLABS_VOICE_ID', '').strip()
    if not voz:
        sys.exit('Bloqueio: ELEVENLABS_VOICE_ID não está configurada. A prévia segue com tempos estimados; '
                 'nenhuma voz foi escolhida por conta própria.')
    os.makedirs(AUDIO, exist_ok=True)
    if modo == '--amostra':
        r = pedir(AMOSTRA, voz)
        open(os.path.join(AUDIO, 'amostra_pronuncia.mp3'), 'wb').write(base64.b64decode(r['audio_base64']))
        print('Amostra gravada em audio/amostra_pronuncia.mp3. Ouça "Amontada", "Icaraí" e "Dê Bê Vê" antes da locução completa.')
        return
    destino = os.path.join(AUDIO, 'narracao.mp3')
    if os.path.exists(destino) and '--refazer' not in sys.argv:
        print('Locução já existe em audio/narracao.mp3 e será reaproveitada. Use --refazer só se a voz mudar.')
        return
    r = pedir(texto_completo(), voz)
    open(destino, 'wb').write(base64.b64decode(r['audio_base64']))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', destino, '-ar', '48000', '-ac', '1', os.path.join(AUDIO, 'narracao.wav')], check=True)
    al = r.get('alignment') or r['normalized_alignment']
    json.dump({'origem': 'elevenlabs', 'modelo': MODELO, 'palavras': palavras(al)},
              open(os.path.join(AUDIO, 'narracao_alinhamento.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('Locução completa gravada. Rode de novo: node render.mjs')


if __name__ == '__main__':
    main()
