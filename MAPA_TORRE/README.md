# Trilha da Bússola · Torre (Amontada-CE)

Kit para a prática da Especialidade de Mapa e Bússola (AR-021), no mesmo estilo da trilha de Icaraí (`../MAPA_ICARAI`).
Largada na coordenada **-3.36165, -39.81897**, na beira sul de uma estrada de terra. Os 10 pontos ficam no pasto aberto ao norte da estrada.

## Entregas (`saida/`)
- `TRILHA_DA_BUSSOLA_TORRE.pdf`: 9 páginas A4 — mapa ilustrado (1:750), cartões, guia do monitor e placas (10 pontos, largada/chegada, aferição do passo).
- `TRILHA_DA_BUSSOLA_TORRE_mapa.png`: o mapa em imagem.

## Percurso
- 10 pontos, 269 m no total, trechos de 19 a 28 m (38 a 56 passos de 50 cm), numa volta no sentido horário.
- A estrada só é atravessada na saída e na volta, ambas na largada, com monitor.
- Números da bússola já corrigidos da declinação (20,3° Oeste, WMM-2025, nov/2026). Palavra secreta: ORIENTAÇÃO.

## Como refazer
```
python3 scripts/percurso.py     # pontos (lista CTRL, em metros), rumos, distâncias, coordenadas -> dados/percurso.json e kit/js/dados.js
node render.mjs                 # PDF + PNG em saida/
```
O cenário desenhado (estrada, casas, cerca, plantação, árvores) está em `CENA`, no início de `kit/js/mapa.js`.

## Fontes
Estrada: OpenStreetMap (© colaboradores, ODbL), recorte em `dados/torre.osm`. Casas, árvores, cerca e plantação traçadas sobre imagem aérea (±2 m), que não vai no mapa nem no repositório. Declinação: World Magnetic Model 2025 (`pygeomag`).
