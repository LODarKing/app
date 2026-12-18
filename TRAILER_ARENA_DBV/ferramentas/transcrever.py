"""Transcreve a locução com tempos por palavra, localmente (faster-whisper large-v3, CPU, int8).

Roda sem texto de apoio, de propósito: a transcrição mostra o que a voz falou de verdade, e o
ferramentas/alinhar_locucao.py compara com o texto aprovado antes de usar os tempos.
(A API da ElevenLabs não aceitou a credencial deste ambiente para alinhamento forçado; por isso o alinhamento é local.)

Instalação, fora do projeto:  python3 -m venv /tmp/venv_asr && /tmp/venv_asr/bin/pip install faster-whisper
Uso:  ffmpeg -i audio/narracao_original.mp3 -ar 16000 -ac 1 /tmp/n16.wav
      /tmp/venv_asr/bin/python ferramentas/transcrever.py /tmp/n16.wav audio/transcricao_whisper.json
"""
import json, sys, wave
import numpy as np
from faster_whisper import WhisperModel

audio, saida = sys.argv[1], sys.argv[2]
w = wave.open(audio)
assert w.getframerate() == 16000 and w.getnchannels() == 1
x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
m = WhisperModel('large-v3', device='cpu', compute_type='int8', cpu_threads=4)
segs, info = m.transcribe(x, language='pt', word_timestamps=True, beam_size=5, vad_filter=False,
                          condition_on_previous_text=False)
pal = [dict(texto=p.word.strip(), inicio=round(p.start, 3), fim=round(p.end, 3), prob=round(p.probability, 3))
       for s in segs for p in s.words]
json.dump(dict(modelo='large-v3', duracao=info.duration, palavras=pal), open(saida, 'w', encoding='utf-8'),
          ensure_ascii=False, indent=1)
print(' '.join(p['texto'] for p in pal))
print(len(pal), 'palavras')
