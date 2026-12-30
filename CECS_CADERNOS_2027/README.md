# CECS: orientação sobre os cadernos 2027

Vídeo vertical de 47,5 s (1080×1920, 30 q/s). Cada quadro é desenhado por `window.seek(t)`, sem estado entre quadros.

## Onde editar

| O que mudar | Onde |
|---|---|
| Textos na tela, legendas, cores e pausas | `config.js` |
| Tempo dos acontecimentos e das cenas | `audio/montar_timeline.mjs` |
| Desenho de cada cena | `js/cenas/c1.js` a `c6.js` |
| Mascote | `js/mascote.js` |
| Cadernos, folha A4, mochila, régua | `js/material.js` e `js/caderno3d.js` |
| Efeitos sonoros e mixagem | `audio/som.py` |

`timeline.js`, `audio/timeline.json` e o `.srt` são gerados. Não edite à mão.

## Como gerar de novo

Precisa de Node com Playwright/Chromium, ffmpeg e Python com numpy, scipy, soundfile e pyloudnorm.

```bash
node audio/montar_timeline.mjs                 # tempos, legendas e .srt
PYTHONPATH=audio python3 audio/som.py          # narração com pausas, efeitos, mixagem e beats.json
node render.mjs --sheet out/folha.png          # um quadro por batida, para conferir
node render.mjs --video out/mudo.mp4           # H.264 yuv420p CRF 16
node render.mjs --mux out/mudo.mp4 audio/mix.wav CECS_Orientacao_Cadernos_2027.mp4
```

Para sair sem legenda na imagem, acrescente `--sem-legenda` ao comando `--video`.

Para trocar a narração, substitua o MP3 original e `palavras_elevenlabs.json`, ajuste `pausas` em `config.js` e rode tudo de novo.
O primeiro comando para com erro se a legenda ficar diferente da fala.

## Observações

- `assets/logo_cecs_oficial.png` é a logo enviada pela escola, sem alteração. A vinheta termina com ela inteira.
- As proporções dos cadernos são ilustrativas. O vídeo não informa medidas nem quantidade de folhas.
- Fontes Caprasimo e Archivo: licença OFL, em `fonts/`. `rotulo.otf` é a Inter Bold (também OFL), usada só nos rótulos da folha de contato. three.js: licença MIT, em `js/lib/`.
