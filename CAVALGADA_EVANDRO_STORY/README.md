# Cavalgada do Evandro: story de agradecimento (Paulo Berg)

1080×1920, 30 q/s, 15 s, 128 BPM. Imagem em tela cheia, corte na batida, pouco texto e um laço. Laranja `#FF6A13`, ciano `#00B59C`.
A primeira versão (colagem estilo cordel), recusada, está no commit 80da9ee.

```sh
bash preparar.sh PASTA_DOS_ORIGINAIS      # quadros, fotos e cor (fora do git: imagens de pessoas)
node audio/acertos.mjs && python3 audio/som.py
node render.mjs --sheet out/folha.png
node render.mjs --final                   # CAVALGADA_DO_EVANDRO_OBRIGADO.mp4
```
Planos e tempos: `PLANOS` em `filme.js`. Assinatura: painel laranja do final, abaixo do laço (y > 1650).
