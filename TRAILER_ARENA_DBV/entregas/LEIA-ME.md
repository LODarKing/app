# Trailer Arena DBV: entrega

Trailer vertical do site dos Desbravadores do Distrito de Amontada. A protagonista é a Arena DBV.
Tem 73,6 s, 1080 × 1920, 30 fps, H.264 (yuv420p, CRF 16) e AAC.
**O vídeo não foi publicado.** Nada foi alterado no site.

## Status das entregas

| Entrega | Arquivo | Status |
|---|---|---|
| MP4 de pré-lançamento (com "Lançamento oficial · 17 de janeiro de 2027" só no cartão final) | `entregas/trailer_arena_dbv_prelancamento.mp4` | pronto, com locução |
| MP4 do dia do lançamento (só a URL e o convite) | `entregas/trailer_arena_dbv_lancamento.mp4` | pronto, com locução |
| Legendas | `entregas/legendas.srt` | pronto, nos tempos da voz real |
| Capa vertical "Conheça a Arena DBV" | `entregas/capa_conheca_arena_dbv.png` (+ `.jpg`) | pronto |
| Prévia editável | `remotion/` (`npm run studio`) | pronta |
| Locução separada | `entregas/locucao_sincronizada.wav` (48 kHz, 24 bits, mono, na linha do tempo do vídeo) | pronta |

Os MP4 e WAV ficam fora do git porque são grandes e podem ser gerados de novo. Eles estão na pasta `entregas/` desta máquina.

## Locução

A locução é o arquivo gerado pelo usuário na ElevenLabs (`audio/narracao_original.mp3`, 44,8 s). Ela traz o texto aprovado completo.
Conferi isso transcrevendo o áudio sem dar o texto ao reconhecedor: as 144 palavras batem.
As únicas diferenças são de grafia do reconhecedor ("para" por "pra", "DBV" por "Dê Bê Vê").

- **Alinhamento:** a API da ElevenLabs não aceitou a credencial deste ambiente para o alinhamento forçado.
  Por isso, as palavras foram alinhadas localmente (`ferramentas/transcrever.py`, faster-whisper large-v3, e `ferramentas/alinhar_locucao.py`).
  Depois, as bordas foram refinadas pelas 13 pausas medidas no próprio áudio: cada frase começa quando a voz volta.
- **Encaixe (`ferramentas/encaixar_locucao.py`):** a leitura real é bem mais rápida que a estimada (~68 s).
  Em vez de acelerar ou esticar a voz, ou de espremer o trailer abaixo de 65 s, cada frase entra no instante em que a montagem espera a palavra-âncora dela.
  Por exemplo, "Na Expedição" entra no corte da Expedição, e "Arena DBV" no toque, quando o brasão voa.
  A velocidade da fala é a original. A sobra de cada frase vira respiro de música e efeitos: o selo, as pistas, a cerimônia do lenço.
  Os cortes entre frases caem no ponto mais silencioso de cada pausa, com rampas de 12 ms, e nenhuma emenda estala.
- **Tratamento:** passa-altas de 80 Hz e compressão leve (2,5:1) só na voz.
  A música abaixa 9 dB sob a fala e os efeitos 4 dB; nos respiros, os dois voltam. A voz fica cerca de 15 dB acima da música.
- Como as cenas e os acertos são ancorados nas mesmas palavras, a montagem revisada se manteve: as cenas, os planos e os marcos ficaram idênticos.

Para trocar a locução no futuro: substitua `audio/narracao_original.mp3` e rode:

```bash
cd TRAILER_ARENA_DBV
ffmpeg -y -i audio/narracao_original.mp3 -ar 48000 -ac 1 -c:a pcm_f32le audio/narracao_original.wav
ffmpeg -y -i audio/narracao_original.mp3 -ar 16000 -ac 1 /tmp/n16.wav
/tmp/venv_asr/bin/python ferramentas/transcrever.py /tmp/n16.wav audio/transcricao_whisper.json
python3 ferramentas/alinhar_locucao.py audio/transcricao_whisper.json   # para se a fala não bater com o texto aprovado
python3 ferramentas/encaixar_locucao.py
python3 ferramentas/trilha.py && python3 ferramentas/timeline.py && python3 ferramentas/sfx.py && python3 ferramentas/mix.py
cd remotion && node render.mjs --folha && cd .. && python3 ferramentas/folha.py   # olhar a folha de contato
cd remotion && node render.mjs && node render.mjs --lancamento
```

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
- `ferramentas/mix.py`: trilha + efeitos + voz, com ducking pelas palavras, −14 LUFS e pico verdadeiro de −1,4 dBTP. Também grava a locução separada.
- `remotion/`: composição. O quadro é uma função pura do tempo: não há estado entre quadros, nem transições CSS, e o ruído usa semente.
  Comandos: `node render.mjs` (pré-lançamento), `--lancamento`, `--capa`, `--folha` (1 quadro por batida) e `--previa`.

## Verificação feita antes da entrega (18/12/2026, com a locução real)

- **Formato (os dois MP4):** 1080 × 1920, 30 fps, 2209 quadros (73,64 s), H.264 High `yuv420p` (faixa tv, bt709), CRF 16, AAC-LC 48 kHz estéreo 192 kbps.
- **Áudio:** −14,0 LUFS integrado, LRA 3,9 LU e pico verdadeiro de −1,3 dBTP no MP4.
  A voz fica no lugar exato: atraso de 0,0 ms medido por correlação em quatro trechos do filme.
  A música abaixa sob a fala, volta nos respiros e sobe no cartão final.
- **Imagem:** nenhum trecho congelado ≥ 1,2 s (freezedetect) e nenhum quadro preto (blackdetect).
  O filme inteiro foi assistido em tiras de 3 quadros/s (`revisao/assistir/`), com as legendas novas.
- **Sem som:** as legendas cobrem 100% da narração e entram com a voz real. Os jogos, a ficha, a agenda e os clubes ficam legíveis na própria tela.
- **Com som:** cada frase entra no seu corte; por exemplo, "Arena DBV" cai no toque e no brasão, e "leia os requisitos" quando o requisito 06 aparece.
  Os acertos (dado, selo, pistas, acertos, lenço, brasões, fogos, saltos do selo final) caem na grade de batidas e no instante real do clipe.
  As 12 emendas entre frases não têm salto de amostra.
- **Conteúdo da fala:** a transcrição feita sem dar o texto ao reconhecedor bate com as 144 palavras aprovadas.
- **Grafia** conferida nas legendas, no SRT e nos textos de tela: Edwardo Schimidt, Capitão Bates, Navegadores de Cristo, Galileus, Icaraí, Amontada, DBV, Jornada do Lenço, Bíblia em Duelo.
  O SRT reproduz palavra por palavra o texto aprovado, com "DBV" no lugar de "Dê Bê Vê", em 22 legendas de até 2 linhas, sem sobreposição.
- **URL:** https://desbravadores.amontada.chatgpt.site respondeu 200.
- **Versão do lançamento:** o cartão final mostra só "Entre. Jogue. Aprenda." e a URL. A de pré-lançamento acrescenta "Lançamento oficial · 17 de janeiro de 2027", só no cartão final.
