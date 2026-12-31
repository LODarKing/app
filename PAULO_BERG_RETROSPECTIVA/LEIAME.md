# Paulo Berg: retrospectiva

Vertical 1080×1920, 30 qps, 92 s. Remotion + FFmpeg. Trilha original gerada no ElevenLabs Music.

## Abrir e editar
```
npm install
npx remotion studio src/index.ts      # linha do tempo interativa, com as camadas nomeadas
node render.mjs                       # exporta o filme final em entrega/
node render.mjs --final               # exporta o último quadro limpo, sem texto nem assinatura
node render.mjs --contato             # folha de contato, um quadro por batida
```
`render.mjs` usa o navegador do Remotion quando não encontra o do ambiente de origem.

## Onde mexer
| Quero mudar | Arquivo |
|---|---|
| Ordem, duração e transição dos planos; entrada, saída e posição dos textos | `dados/timeline.json` (tempos em batidas: `t = 0,08 + 0,8331 × batida`) |
| Trecho, velocidade, enquadramento e cor de cada clipe | `dados/clipes.json`, depois `python3 scripts/preparar_clipes.py <id>` |
| Tamanho, fonte e animação dos textos | `src/Textos.tsx` |
| Movimento dos planos e da foto final | `src/Planos.tsx` |
| Volume e final da trilha | `scripts/masterizar.py` |

Depois de editar: `python3 scripts/conferir.py` compara o texto com `dados/texto_oficial.txt`, mede o ritmo de leitura e acusa clipe curto. `python3 scripts/gerar_decupagem.py` refaz a decupagem.

## Assinatura
O filme não tem assinatura. O último quadro, `entrega/Paulo_Berg_Fotograma_Final_Sem_Assinatura.png`, é o da foto da família sem texto. Os segundos finais do vídeo ficam limpos para receber a assinatura.

## Pastas
`originais/` arquivos recebidos, sem alteração. `public/` clipes tratados, fotos, fontes e trilha usados na montagem. `trilha/` faixa do ElevenLabs e as outras versões. `entrega/` arquivos finais.
