# Revisão por folha de contato (um quadro por batida medida)

Folhas geradas com `node render.mjs --folha` (135 quadros, um por batida de `audio/beats.json`) e montadas por
`python3 ferramentas/folha.py` em `revisao/folha_1..4.jpg`. Notas de 1 a 10, como pede o CLAUDE.md.

| Critério | 1ª passada | 2ª passada | 3ª passada |
|---|---|---|---|
| Gancho nos 2 primeiros segundos | 6 | 8 | 8 |
| Leitura em tela de celular | 7 | 8 | 8 |
| Qualidade do movimento | 7 | 7 | 8 |
| Variedade | 8 | 8 | 8 |
| Fidelidade à marca | 8 | 8 | 8 |
| Sincronia do som | 7 | 7 | 8 |

(4ª passada, no MP4 final: leitura 8 → 9 depois das correções abaixo; os demais critérios ficaram em 8.)

## 1ª passada → correções
1. **Gancho (6):** o quadro 0 mostrava o card "Sua vez de rolar" parado; o dado só rolava em 0,5 s.
   O plano agora entra com o dado no meio do giro, num detalhe mais fechado (escala 4,3 → 3,3), e o "5" assenta na batida 1 (0,55 s).
2. **Leitura (7):** a faixa navy do título ocupava a linha inteira antes das palavras aparecerem; agora cada palavra entra com sua própria faixa.
   No cartão final, a trilha cruzava a URL. O convite e a URL subiram, o brasão desceu e a trilha termina nele.
3. **Movimento (7):** os últimos 4 s do cartão final ficavam parados, e o selo da passagem saía pela borda.
   Agora o selo volta ao começo da trilha e pousa numa casa por batida até o brasão; o selo da passagem fica centralizado.
   Também corrigido: Jornada, Diário e requisito tinham uma faixa vazia no alto do quadro. A câmera foi reenquadrada.

## 2ª passada (prévia em meia resolução, conferida em tiras de 10–20 quadros/s)
1. **Movimento (7):** havia um quadro vazio (só o fundo) em alguns cortes, porque o limite do plano e o início da Sequence eram arredondados de jeitos diferentes.
   Agora todos os limites são quadros inteiros. Os 64 quadros vizinhos de corte foram renderizados e conferidos: nenhum vazio.
2. **Som (7):** a pista do gancho abria a meia batida do efeito sonoro. O plano foi ressincronizado para abrir na batida 6.
   Os passos do peão que caíam depois do corte foram removidos, e os saltos do selo final pousam exatamente nas batidas 128–134.
3. **Leitura/movimento:** o celular da home ainda aparecia na borda de baixo atrás do brasão da Arena; agora sai inteiro do quadro.
   Os dois celulares da diretoria ficaram maiores (escala 1,2), e os brasões dos clubes também (330 px).

## 4ª passada: o MP4 final assistido inteiro (tiras a 3 quadros/s, `revisao/assistir/`)
Com o render completo em mãos, assisti ao filme todo em 221 quadros e achei três problemas que a folha de um quadro por batida não mostrava:
1. **Leitura:** no mapa da Jornada (26,3–27,7 s), a legenda cobria o objetivo real "Convide Davi para a roda com Lia.".
   A câmera foi reenquadrada, e agora a base do objetivo fica sempre acima de 1345 px, com a legenda logo abaixo.
2. **Fidelidade:** o card de vitória entrava por cima de um "Fim da jogada · Desta vez não foi" que ficava alguns quadros no clipe.
   O plano agora começa com o card já surgindo; o corte vai de "Chegou à Base em Icaraí com dois selos!" direto para "Unidade Farol venceu!".
3. **Leitura:** os quatro brasões ficavam juntos só 0,55 s antes do corte.
   Agora entra um brasão a cada colcheia (o som do brasão também), e os quatro nomes ficam 1,4 s na tela.

Conferência técnica do MP4: 1080 × 1920, 30 fps, 2209 quadros, H.264 High yuv420p (faixa tv, bt709), AAC 48 kHz estéreo,
−14,1 LUFS integrado, pico verdadeiro −1,1 dBTP. Nenhum quadro congelado ≥ 1,2 s (freezedetect) e nenhum quadro preto (blackdetect).

## Auditoria de sincronia (3ª passada)
Todos os acertos (baque do dado, selo, pistas, acertos, lenço, brasões dos clubes, cartão final e saltos do selo) caem em batidas medidas, com desvio de 0,000 s.
Toques de dedo e passos do peão caem nas semicolcheias da mesma grade.
Cada acerto coincide com o instante real do clipe: "5" em 2,65 s, "2" em 2,40 s, "4" em 2,30 s, selo de Serviço em 6,65 s, "Acertou!" em 4,85 s,
pista 2 em 9,25 s, pista 3 em 15,25 s, "A plateia acertou!" em 89,3 s e a cerimônia do lenço em 69,1 s.

## Limite conhecido
A locução da ElevenLabs está bloqueada (falta `ELEVENLABS_VOICE_ID`). Por isso, a sincronia foi calibrada pela narração **estimada**
(`audio/narracao_estimada.json`). Com a voz real, rodar `ferramentas/narrar.py` e refazer trilha, linha do tempo, efeitos e mixagem
reencaixa tudo automaticamente, porque cenas e acertos são ancorados em palavras e batidas, não em segundos fixos.

## 5ª passada: com a locução real (arquivo da ElevenLabs entregue pelo usuário)

A voz real tem 44,8 s, contra ~68 s da estimada. Cada frase foi encaixada na palavra-âncora que a montagem já usava
(`ferramentas/encaixar_locucao.py`), e as cenas, os planos e os marcos ficaram idênticos aos da 4ª passada.
Folha de contato refeita (135 quadros) e conferida:

| Critério | Nota | Observação |
|---|---|---|
| Gancho nos 2 primeiros segundos | 9 | A pergunta é falada de 0,45 a 1,98 s, junto com o "5" do dado e o título palavra por palavra |
| Leitura em tela de celular | 9 | As legendas seguem a voz real; o objetivo da Jornada, o requisito 06 e os nomes dos clubes ficam livres |
| Qualidade do movimento | 8 | Sem mudança desde a 4ª passada |
| Variedade | 8 | Sem mudança |
| Fidelidade à marca | 8 | Sem mudança |
| Sincronia do som | 9 | "Arena DBV" cai no toque e no brasão; "leia os requisitos" cai quando o requisito 06 entra; "quatro clubes" vem logo antes dos brasões |

Ajustes desta passada:
1. **Bordas das palavras:** o reconhecedor punha o começo da frase dentro da pausa anterior (até 0,5 s cedo).
   Agora as bordas seguem as 13 pausas medidas no áudio, e legenda e ducking entram com a voz.
2. **Efeitos sob a voz:** com a fala, os efeitos ficavam só ~6 dB abaixo da voz. Agora cedem 4 dB enquanto há fala, e o baque do dado não cobre sílaba.
3. **Voz:** passa-altas de 80 Hz e compressão leve. O limitador final atua em só 0,03% das amostras, em transientes curtíssimos.
