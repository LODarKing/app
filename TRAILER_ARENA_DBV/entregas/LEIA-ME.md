# Trailer Arena DBV: entrega

Trailer vertical do site dos Desbravadores do Distrito de Amontada. A protagonista é a Arena DBV.
Tem 73,6 s, 1080 × 1920, 30 fps, H.264 (yuv420p, CRF 16) e AAC.
**O vídeo não foi publicado.** Nada foi alterado no site.

## Status das entregas

| Entrega | Arquivo | Status |
|---|---|---|
| MP4 de pré-lançamento (com "Lançamento oficial · 17 de janeiro de 2027" só no cartão final) | `entregas/trailer_arena_dbv_prelancamento.mp4` | pronto, **sem locução** (ver bloqueio) |
| MP4 do dia do lançamento (só a URL e o convite) | `entregas/trailer_arena_dbv_lancamento.mp4` | pronto, **sem locução** |
| Legendas | `entregas/legendas.srt` | pronto, com tempos **estimados** (refeitos automaticamente com a voz real) |
| Capa vertical "Conheça a Arena DBV" | `entregas/capa_conheca_arena_dbv.png` (+ `.jpg`) | pronto |
| Prévia editável | `remotion/` (`npm run studio`) | pronta |
| Locução separada | `audio/narracao.wav` | **bloqueada** |

Os MP4 e WAV ficam fora do git porque são grandes e podem ser gerados de novo. Eles estão na pasta `entregas/` desta máquina.

## Bloqueio: voz da ElevenLabs

O briefing pede a voz aprovada em `ELEVENLABS_VOICE_ID` e a chave só em `ELEVENLABS_API_KEY`.
**Nenhuma das duas variáveis está definida neste ambiente.** Como manda o briefing, não escolhi outra voz, não troquei de serviço
e não contratei plano. A conexão com a ElevenLabs está ativa neste ambiente; o que falta é a voz aprovada.

Enquanto isso, o filme inteiro (cenas, cortes, legendas, efeitos e trilha) foi calibrado por uma narração **estimada**.
Ela tem as 144 palavras do texto aprovado, num ritmo de leitura calmo, e está em `audio/narracao_estimada.json`.
A fala termina em ~67,9 s e sobra o cartão final.

Para concluir com a voz real, defina `ELEVENLABS_VOICE_ID` (e `ELEVENLABS_API_KEY` se não houver o conector) e rode:

```bash
cd TRAILER_ARENA_DBV
python3 ferramentas/narrar.py --amostra     # "Amontada", "Icaraí", "Dê Bê Vê": ouvir audio/amostra_pronuncia.mp3 e aprovar
python3 ferramentas/narrar.py --completa    # gera uma vez e reaproveita: audio/narracao.wav + narracao_alinhamento.json
python3 ferramentas/trilha.py               # seções da trilha e beats.json medidos de novo
python3 ferramentas/timeline.py             # cenas ancoradas nas palavras reais, legendas e SRT
python3 ferramentas/sfx.py                  # efeitos na grade de batidas
python3 ferramentas/mix.py                  # voz à frente, música abaixa sob a fala, −14 LUFS
cd remotion && node render.mjs --folha && cd .. && python3 ferramentas/folha.py   # olhar a folha de contato
cd remotion && node render.mjs && node render.mjs --lancamento
```

O texto da locução é exatamente o do briefing (`audio/narracao_texto.json`). "Dê Bê Vê" vai escrito assim para a voz;
na tela e no SRT, aparece como "DBV". Se a fala real ficar mais longa que 73 s, a montagem encurta: o último plano de cada cena
absorve a diferença. A leitura não é acelerada.

## Montagem (cenas ancoradas nas palavras e na grade de batidas)

| Tempo | Cena | O que é real do site | O que é da edição |
|---|---|---|---|
| 0–4,9 s | Gancho | Dado da Expedição caindo no 5, peão andando, pista do Pontinhos abrindo, personagem da Jornada andando | Título "Sua unidade topa o desafio?" |
| 4,9–9,3 s | Home → Arena | Toque real em "Jogar na Arena DBV" na home do celular | O brasão da Arena sai do lugar dele na página, e as três capturas do gancho se reorganizam em volta |
| 9,3–15,3 s | Expedição Amontada | Dado → peão → carta de missão (Serviço) → SELO CONQUISTADO | Faixa da trilha do tabuleiro como transição |
| 15,3–19,1 s | Bíblia em Duelo | Uma pergunta respondida: "Acertou! +1 ponto" | — |
| 19,1–23,4 s | Pontinhos | Pista 2 e pista 3 abrindo, "A plateia acertou!" | — |
| 23,4–33,8 s | Jornada do Lenço | Criação do personagem, mapa da Sede com objetivo real, desafio, cerimônia do lenço, Diário | O selo voa e vira o lenço que varre a tela (efeito da edição) |
| 33,8–42,0 s | Especialidade | Busca "Acampamento I" → AR-050 → ficha → requisito 06 legível | Lenço que varre de volta |
| 42,0–48,5 s | Biblioteca | Cadernos de Classes → caderno → curso de Acampamento I → Laboratório "O terreno depois da chuva" | — |
| 48,5–54,0 s | Agenda e clubes | Calendário 2027 em 17 de janeiro; os quatro brasões reais | Brasões revelados um a cada colcheia |
| 54,0–60,0 s | Diretoria (um corte) | Tela pública da Comunidade (sem o feed) + Central de Comando | Texto "Acesso para diretorias aprovadas" |
| 60,0–64,9 s | Conquista | Dado → peão na chegada → "Expedição concluída" com os fogos reais do jogo | — |
| 64,9–73,6 s | Cartão final | Brasão do Distrito (8,7 s em tela), URL | "Entre. Jogue. Aprenda.", trilha até o brasão, selo saltando nas batidas |

As molduras do celular, a faixa de trilha, o selo que vira lenço e as mãos que tocam são grafismos de edição.
Eles nunca se sobrepõem à interface como se fossem botões do site.

## Decisões e cuidados

- **Operação Acampamento ficou de fora** (era opcional): quatro jogos legíveis em vez de cinco cenas corridas.
- **Sem pessoas reais:** a home e a Comunidade têm fotos de pessoas, e pode haver menores. No corte da home, a faixa da foto fica desfocada.
  No da Comunidade, o clipe começa depois da foto.
- **Comunidade:** só aparece a tela pública ("Acesso restrito... cadastro aprovado"). O texto "Acesso para diretorias aprovadas" resume essa tela.
  O feed privado não aparece. Ranking não é mostrado nem prometido.
- **Nomes de demonstração:** Unidade Farol e Unidade Horizonte. Na Jornada, o apelido é "Explorador". Nenhuma conta, nenhum login, nenhuma partida oficial.
- **Fichas e cadernos aparecem dentro do site**, nunca como PDF. O áudio de tela fica sempre mudo.
- **Pixel art e sons:** a pixel art é a do próprio site (Jornada do Lenço). Os sons são sintetizados em código, sem nenhuma amostra de jogos de terceiros.
- **Sem QR.** Sem flashes. Os brasões e logos vêm do site, sem deformação (`object-fit: contain`).
- As telas sem login, conferidas no celular e no desktop, estão listadas em `documentacao/MAPA_DO_SITE.md`.
- A revisão por folhas de contato, com as notas de cada passada, está em `documentacao/REVISAO_FOLHAS_DE_CONTATO.md`.

## Como o projeto funciona

- `ferramentas/gravador.cjs`: Playwright no viewport 412 × 915 (×3), quadro a quadro, com registro dos toques.
  Gera `capturas/clipes/*.mp4`, que fica fora do git, e os `.json` de toques e marcas.
- `ferramentas/trilha.py`: trilha original de 110 bpm (percussão leve, pulso de aventura, subida no RPG) e `audio/beats.json`, medido no próprio áudio.
- `ferramentas/timeline.py`: a única fonte de verdade. Cenas ancoradas em palavras da locução, encaixadas na batida.
  Também produz 32 planos com sincronia de clipe (ex.: o "5" do dado cai exatamente na batida 1), as legendas (até 2 linhas) e os efeitos.
  Saídas: `remotion/src/dados/timeline.json` e `entregas/legendas.srt`.
- `ferramentas/sfx.py`: efeitos curtos sintetizados (dado, passos, pista, selo, acerto, lenço, brasão, fogos), com ruído mulberry32 por semente.
- `ferramentas/mix.py`: trilha + efeitos + voz, com ducking pelas palavras, −14 LUFS e pico verdadeiro de −1,4 dBTP.
- `remotion/`: composição. O quadro é uma função pura do tempo: não há estado entre quadros, nem transições CSS, e o ruído usa semente.
  Comandos: `node render.mjs` (pré-lançamento), `--lancamento`, `--capa`, `--folha` (1 quadro por batida) e `--previa`.

## Verificação feita antes da entrega (17/12/2026)

- **Formato (os dois MP4):** 1080 × 1920, 30 fps, 2209 quadros (73,64 s), H.264 High `yuv420p` (faixa tv, bt709), CRF 16, AAC-LC 48 kHz estéreo 192 kbps.
- **Áudio:** −14,1 LUFS integrado e pico verdadeiro de −1,1 dBTP depois da codificação AAC (a mixagem sai do `mix.py` com −14,00 LUFS e −1,40 dBTP).
  A trilha abre leve no gancho, cresce nos jogos e no RPG, dá um respiro em "aprender" e sobe no cartão final, com pico de −10,9 LUFS de curto prazo.
- **Imagem:** nenhum trecho congelado ≥ 1,2 s (freezedetect) e nenhum quadro preto (blackdetect).
  O filme inteiro foi assistido em tiras de 3 quadros/s (`revisao/assistir/`). Com isso, três problemas foram achados e corrigidos (ver `documentacao/REVISAO_FOLHAS_DE_CONTATO.md`).
- **Sem som:** as legendas cobrem 100% da narração. Os jogos, a ficha, a agenda e os clubes ficam legíveis na própria tela.
- **Com som:** os acertos (dado, selo, pistas, acertos, lenço, brasões, fogos, saltos do selo final) caem na grade de batidas medida e no instante real do clipe.
  A sincronia com a **voz** só pode ser conferida com a locução real (ver bloqueio).
- **Grafia** conferida nas legendas, no SRT e nos textos de tela: Edwardo Schimidt, Capitão Bates, Navegadores de Cristo, Galileus, Icaraí, Amontada, DBV, Jornada do Lenço, Bíblia em Duelo.
  O SRT reproduz palavra por palavra o texto aprovado, com "DBV" no lugar de "Dê Bê Vê", em 22 legendas de até 2 linhas (≤ 30 caracteres por linha), sem sobreposição.
- **URL:** https://desbravadores.amontada.chatgpt.site respondeu 200 em 17/12/2026.
- **Versão do lançamento:** o cartão final mostra só "Entre. Jogue. Aprenda." e a URL. A de pré-lançamento acrescenta "Lançamento oficial · 17 de janeiro de 2027", só no cartão final.
