# Cavalgada do Evandro: story de agradecimento (Paulo Berg)

1080×1920, 30 q/s, 18,75 s, 128 BPM. Laranja `#FF6A13` e ciano esverdeado `#00B59C`. `window.seek(t)` desenha o quadro do instante t.

- `filme.js`: cenas, cores e textos · `preparar.py`: recortes, xilogravura e quadros · `audio/som.py`: baião sintetizado, -14 LUFS
- Fotos, quadros e o MP4 não entram no git (imagens de pessoas e arquivos pesados).

```sh
node audio/acertos.mjs && python3 audio/som.py
node render.mjs --sheet out/folha.png
node render.mjs --final
```
A faixa ciano do final, abaixo das ferraduras (y > 1480), fica livre para a assinatura.
