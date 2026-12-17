# Mapa do site público (conferido em 17/12/2026)

Endereço: https://desbravadores.amontada.chatgpt.site. A conferência foi feita no celular (412 × 915, Android) e no desktop (1440 × 900), com navegador limpo, sem login e sem alterar nada no site. Todas as rotas abaixo responderam 200 e não mostraram erro de página.

## O que funciona sem login (e pode ser gravado)

| Tela | Rota | O que acontece de verdade |
|---|---|---|
| Home | `/` | Hero "Uma missão. Quatro clubes. UNIDOS PRA SERVIR" com o botão **Jogar na Arena DBV · Desafios e jogos sem cadastro**. Também traz a seção dos quatro clubes, a agenda e a galeria. Barra inferior: Início, Arena DBV, Agenda, Comunidade e Mais. |
| Arena DBV | `/arena` | "Jogar sem cadastro · Onze jogos". A tela se divide em três blocos: Jogar em unidade, Jogar sozinho e Treinar a diretoria. |
| Expedição Amontada | `/arena/expedicao` | Tabuleiro com dificuldade (12/24/40 casas) e 2 a 4 unidades com nome livre. O **dado rola no centro** da tela e o **peão anda** pela trilha Sede → Estrada → Lagoa Grande → Icaraí. Depois vem a **carta de missão** (quiz, Trilha, Serviço, mímica ou sinais de pista), o **SELO CONQUISTADO** voa até o placar e, no fim, aparece **"Expedição concluída"** com **fogos de comemoração**. |
| Bíblia em Duelo | `/arena?jogar=duelo` | Pergunta com quatro alternativas, cronômetro de 15 s e placar das duas unidades. Ao acertar: **"Acertou! +1 ponto"**, com a referência bíblica. |
| Pontinhos DBV | `/arena/pontinhos` | Roleta de envelopes e três pistas de 10, 9 e 8 pontos. Cada palpite errado **abre a próxima pista**. No fim: "A resposta era …". |
| Operação Acampamento | `/arena/acampamento` | No Treino de Campo, missão 1 de 6, **"Onde vai a barraca?"**: quatro locais. Escolher "Área plana e elevada" mostra "Terreno escolhido!". |
| Jornada do Lenço | `/arena/jornada` | **Criação do personagem** em pixel art (girar e sortear visual), com apelido e clube. Depois, o mapa **Sede de Amontada**, com objetivo real ("Convide Davi para a roda com Lia."), direcional, diálogos, Mapa de Amontada e Diário. |
| Central de Comando | `/arena/lideranca` | Treino da diretoria em quatro trilhas de casos (CTBD, CTAD, Conselheiro, Capelão), mais o curso de Cerimônias. |
| Especialidades | `/especialidades` | Busca por nome ou código. "Acampamento I" encontra 8 fichas, entre elas **AR-050 Acampamento I**. |
| Ficha Acampamento I | `/especialidades/especialidade-de-acampamento-i` | 9 requisitos em texto, dentro do site. Exemplo do requisito 06: "Monte uma barraca corretamente e aplique as regras de segurança na escolha do local." |
| Biblioteca | `/materiais` | O filtro **Cadernos de Classes** mostra os seis cadernos de atividades (Amigo a Guia). Cada caderno tem uma página de detalhes no site; o arquivo em si fica no mega.nz e abre em outra aba. |
| Cursos | `/materiais/cursos#amigo/acampamento-i` | Trilha de Acampamento I com Caderno de Campo (teoria), a animação "Vida no acampamento" e o **Laboratório interativo "O terreno depois da chuva"** (exemplo visual). O botão "Ouvir este capítulo" toca áudio só se for acionado; no vídeo, fica sem som. |
| Agenda | `/#agenda` | "Calendário regional e distrital 2027". Em janeiro: **"17 de janeiro · Distrital · Lançamento oficial do site do Distrito e reunião com os diretores"**. |
| Clubes | `/#clubes` | Quatro brasões: Edwardo Schimidt, Capitão Bates, Navegadores de Cristo e Galileus. |
| Comunidade da Diretoria | `/comunidade` | Só a tela pública de entrada, marcada "Acesso restrito": "Exclusivo para integrantes das diretorias dos clubes, com 18 anos ou mais e cadastro aprovado", com os botões Continuar com ChatGPT e Solicitar acesso. |

## O que NÃO entra no vídeo
- `/diretoria` (Área da Diretoria): redireciona para login. É restrita e não foi gravada.
- O feed da Comunidade: é privado. Só aparece a tela pública de entrada.
- Ranking e partidas oficiais (`/arena/ranking`): o vídeo não promete ranking aberto.
- Fotos da galeria e da home com pessoas: há menores e não temos a autorização registrada aqui, por isso ficam fora.
- PDFs em tela cheia: os cadernos aparecem só pela página do site.

## Observações técnicas
- A insígnia da ficha (imagem hospedada em `api.mda.wiki.br`) às vezes não carrega no celular (o servidor dela respondeu 429). No desktop, ela carregou. Nas gravações, essa área fica fora do enquadramento se não carregar.
- Os jogos guardam a partida só no navegador. Cada gravação começa num contexto limpo.
- Nomes de demonstração: **Unidade Farol** e **Unidade Horizonte**. Na Jornada, o apelido é "Explorador".
- Identidade do site: fonte Manrope; azul `#112948` / `#1b4778` / `#102d55`; dourado `#f4ca38` / `#f8d465`.

## Arquivos de marca usados (baixados do próprio site, sem alteração)
`remotion/public/site/`: `distrito-claro-512.webp` (brasão do Distrito, fundo transparente), `distrito-amontada.png` (brasão em alta, com fundo pintado), `arena-dbv-brasao-480.webp`, os logos dos jogos (`expedicao`, `duelo`, `pontinhos-480`, `jornada-480`, `operacao-acampamento-480`, `central-comando-480`) e os brasões dos clubes (`edwardo-brasao-site.webp`, `capitao-bates-brasao.webp`, `navegadores.jpg`, `galileus.jpg`).
