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
`public/` clipes tratados, fotos, fontes e trilha usados na montagem. `trilha/` faixa do ElevenLabs e as outras versões. `entrega/` arquivos finais.

## Arquivos originais

A pasta `originais/` não vai no pacote (são os 13 vídeos e as 2 fotos que você já tem). O filme abre e renderiza sem ela: os clipes tratados estão em `public/clipes/`. Ela só é necessária para rodar `preparar_clipes.py`. Nesse caso, copie os arquivos com estes nomes:

| Nome no projeto | Seu arquivo |
|---|---|
| `01.mp4` | `4cde4cd3c1074005a89d3d1076b74e9f.mp4` (enviado como `c8f6f484…`) |
| `02.mp4` | `f33d352c57ad4ad0b03f5493e9d9d827.mp4` (enviado como `91e48859…`) |
| `03.mp4` | `9b64a19c18f246c493195f49dca8434e.mp4` (enviado como `507b1784…`) |
| `04.mp4` | `5b9beb3c8b46495abfea54630eb6dc04.mp4` (enviado como `6b6088a0…`) |
| `05.mp4` | `8ce48e850d2945e383ad4d206f47fb80.mp4` (enviado como `784405c5…`) |
| `06.mp4` | `0fa2682d6dee4839ac56d62bcbf10e2b.mp4` (enviado como `e851540a…`) |
| `07.mp4` | `copy_22CF651D-1E4F-48A7-9C53-102C22837CC7.mp4` (enviado como `6479dd3b…`) |
| `08.mov` | `IMG_8200.mov` (enviado como `d0c99b26…`) |
| `09.mov` | `IMG_8197.mov` (enviado como `0182f165…`) |
| `10.mp4` | `IMG_8176.mp4` (enviado como `643e6380…`) |
| `11.mp4` | `IMG_8081.mp4` (enviado como `5a6873dc…`) |
| `12.mov` | `IMG_8079.mov` (enviado como `c8fb01c3…`) |
| `13.mov` | `IMG_8080.mov` (enviado como `f97cc368…`) |
| `familia_final.jpg` | `image.jpg` (enviado como `65b52ebb…`) |
| `familia_selfie.jpg` | `image.jpg` (enviado como `6e4452ad…`) |
