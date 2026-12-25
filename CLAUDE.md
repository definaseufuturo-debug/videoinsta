# videoinsta: produção e postagem automática da @mindloop_u

> **🧪 EXPERIMENTO 25/12/2026 (Jonas): livro de colorir NO MEIO do vídeo, com ponte falada.** Só o vídeo `cristao-2026-12-25-tres-reis` (19:00 de 25/12) foi feito assim: `python3 pipeline/ponte_livro.py <entrada.mp4> <saida.mp4> <t_corte_s> [cortar_final_s]` encaixa depois da cena dos dois lados a ponte "E se o seu filho passa muito tempo na tela... eu tenho uma novidade para você" + cartão do livro + "Agora, voltando ao debate" (voz Fish 4, áudios em `pipeline/assets/ponte-livro-*.wav`), e o cartão do livro NÃO vai no fim desse vídeo. Os demais vídeos continuam com o cartão no fim (regra abaixo) até o Jonas decidir pelo resultado do teste.

> **⚡ DESDE 25/12/2026 (pedido do Jonas): TODO vídeo do @e_cosdafe termina com o CARTÃO DO LIVRO DE COLORIR** (capa `pipeline/assets/livro-colorir-capa.jpg`, "SEU FILHO NÃO SAI DA TELA? ... CLIQUE NO LINK DA BIO"). É automático: `python3 pipeline/cta.py <build/video.mp4> <destino.mp4> cristao` já acrescenta o cartão de seguir (3 s) e depois o do livro (4 s). Para um vídeo que já tem o cartão de seguir: `cta.py --so-livro`. Na legenda do @e_cosdafe, antes das hashtags: "👶 Seu filho não sai da tela? Troque a tela por uma história da Bíblia para colorir, com versículos. Clique no link da bio." Não prometa resultado (nada de "cura o vício em tela"). Não afeta @mindloop_u nem JesusIsLove.

> **⚡ DESDE 15/12/2026 (decisão do Jonas): MINDLOOP = "IA NA PRÁTICA".** O modo debate com dados NÃO rende (o vídeo de maior alcance foi o das eleições). @mindloop_u: 1 vídeo por dia (19:00 seg a sex, 20:00 sáb e dom), **45 a 60 s**, animado e narrado (voz Fish, mesmo build da B3), tema: como usar IA/Claude no dia a dia com valor real (passo a passo, prompt pronto, antes x depois, tempo economizado). Estrutura: gancho no 1º segundo com resultado concreto, demonstração animada do prompt/resultado, 1 dado ou erro comum, CTA final: **"comenta a palavra X e eu te mando <material>"** (prompt, guia ou checklist grátis, um por vídeo, palavra curta em maiúsculas). Para cada vídeo crie também `materiais/<slug>.md` com o material entregue (pronto para o Jonas enviar ou ligar à automação) e cite a palavra na legenda. Conteúdo verdadeiro e verificável, sem promessa de ganho de dinheiro garantido, sem marcas no canvas. Filas em `calendario.md` (seção "FILA IA NA PRÁTICA"). Isso vale por cima do modo debate; build, voz, checagem e fila continuam iguais.

> **⚡ DESDE 18/11/2026: MODO DEBATE nos dois Instagrams (decisão do Jonas: zero comentário e zero compartilhamento).** @mindloop_u: 1 debate por dia, assunto quente do dia (`pipeline/trends.sh` + WebSearch) ou a "Fila DEBATE", no formato do topo de `calendario.md` (frase que divide no 1º segundo, LADO A x LADO B com dados, dado que incomoda os dois, "A ou B? comenta e marca quem discorda"), 40 a 55 s. @e_cosdafe: 07:00 "A Bíblia que ninguém prega" e 19:00 "Debate da fé", formato do topo de `cristao/calendario.md` (60 a 80 s, SIM x NÃO com versículos, sem fechar a questão). Isso vale por cima dos temas/formatos das Tarefas B3 e E abaixo (comandos de build, voz, checagem e fila continuam iguais). O YouTube JesusIsLove não muda.

> **⚡ DESDE 26/11/2026 (decisão do Jonas, @e_cosdafe e vale para todo vídeo novo do perfil): VÍDEO DINÂMICO, NUNCA SÓ TEXTO.** O texto cinético está PROIBIDO no @e_cosdafe (rendeu engajamento zero). Todo vídeo narrado usa bonecos que atuam em cena: LOUSA DE GIZ (modelo `pipeline/exemplos/lousa-giz/`, copie o `anim.js` e reescreva as cenas) ou bonequinhos em cena (`pipeline/exemplos/palito-*`). Texto na tela só como apoio. Formato/horários do modo debate continuam iguais.

> **Desde 09/11/2026 a Mindloop (Instagram e YouTube) faz "o mundo explicado em mapas e dados", 1 vídeo por dia (Tarefa B3). Os bonequinhos da Mindloop (B2) estão pausados.**

Este repositório gera vídeos animados (desenhados por código), narrados com voz neural e sincronizados palavra a palavra, e os publica como Reels na @mindloop_u pela API oficial da Meta (`pipeline/ig_post.sh`, desde 23/11/2026; antes era pelo Windsor.ai) e como Shorts no YouTube (`pipeline/yt_post.sh`, workflow `yt-post.yml`, segredos `YT_CLIENT_ID`, `YT_CLIENT_SECRET` e `YT_REFRESH_TOKEN`). O canal cristão do YouTube (**JesusIsLove**, `yt_post.sh` com canal `cristao`, segredo `YT_REFRESH_TOKEN_CRISTAO`) tem fila própria (`--conta jesusislove`) e só posta bonequinhos de pais e filhos; os Reels do @e_cosdafe não vão mais para o YouTube (desde 02/11/2026).

- **Dono:** Jonas, que fala português.
- **Conta:** Instagram `mindloop_u`, id `17841442746650307`. **Não usa mais o Windsor (desde 23/11/2026).** Posta pela API oficial da Meta: `pipeline/ig_post.sh` com `"conta": "mindloop"` (segredo `IG_TOKEN_MINDLOOP`; se não existir, usa `IG_TOKEN_SISTEMA`).

## Estrutura
- `videos/`: MP4 finais. São públicos via `https://raw.githubusercontent.com/definaseufuturo-debug/videoinsta/main/videos/<arquivo>`, que é a URL que o Instagram baixa.
- `fila.json`: fila de postagens (agendados e reserva). Mexa nela só por `pipeline/fila.py`.
- `calendario.md`: horários, linha editorial e fila de temas.
- `pipeline/`:
  - `setup.sh`: instala dependências e baixa a voz. Rode uma vez por sessão.
  - `novo.sh <slug>`: cria `producoes/<slug>` a partir do template.
  - `build.sh <slug> [--frames t1,t2]`: gera a narração, o áudio e o vídeo (`producoes/<slug>/build/video.mp4`).
  - `template/`: projeto base. `src/anim.js` é a animação em canvas e `narration/script.json` é o roteiro.
  - `exemplos/`: animações reais já publicadas (`motor`, `apuracao`, `caneta`, e as de mapa `mapa`, `estados` e `capitais`). Leia pelo menos uma inteira antes de escrever outra. Para MAPA, parta de `exemplos/estados` (mapa coroplético, ranking e CTA de sigla) com `assets/br.json`.
- `log/postagens.md`: registro de cada execução. Sempre acrescente uma linha.

## Tarefa A: POSTAR (rodada nos horários de postagem)
1. `python3 pipeline/fila.py proximo`.
   - Se vier `{"nada": true}`, registre no log e encerre.
2. Monte o job e salve num arquivo temporário, depois rode `bash pipeline/ig_post.sh <arquivo>` (API oficial da Meta; o Windsor não é mais usado):
   - se `tipo` for `video`: `{"conta": "mindloop", "tipo": "video", "video_url", "caption", "share_to_feed": true, "thumb_offset"}` com os campos do JSON;
   - se `tipo` for `carrossel`: `{"conta": "mindloop", "tipo": "carrossel", "image_urls", "caption"}`.
   O `proximo` normal só devolve vídeos. Os carrosséis saem pela tarefa de carrossel com `fila.py proximo --so-carrossel`, que nunca usa a reserva.
   O script devolve `status` ("postado" ou "erro"), `media_id` e `erro`.
3. Se der certo: `python3 pipeline/fila.py marcar <id> <media_id>`.
   Se der erro: `python3 pipeline/fila.py falhou <id> "<erro>"`. Tente de novo uma única vez, depois de 1 minuto.
3b. **YouTube (só vídeos, só depois do Instagram dar certo).** Salve o `caption` num arquivo temporário e rode `bash pipeline/yt_post.sh <id> videos/<arquivo do video_url> <arquivo da legenda> "<título>"`.
   - Título: uma pergunta ou frase curta e forte sobre o tema, de até 80 caracteres, sem emoji (o script acrescenta " #Shorts").
   - Se der `postado`: `python3 pipeline/fila.py marcar_yt <id> <video_id>`.
   - Se der erro: registre no log e siga. Não tente de novo e não mexa no post do Instagram. Se o erro for de cota (`quotaExceeded`), pule o YouTube até o dia seguinte.
   - Carrossel não vai para o YouTube.
4. Acrescente uma linha em `log/postagens.md`: `- AAAA-MM-DD HH:MM | <id> | <origem> | ok <media_id> | yt <video_id>` (ou `ERRO ...` em cada parte).
5. Faça commit e push (`git pull --rebase` antes).
6. Nunca poste duas vezes no mesmo horário. Nunca poste fora da fila.

## Tarefa B3: PRODUZIR MINDLOOP "O MUNDO EM MAPAS E DADOS" (de madrugada, 1 vídeo do dia) — VALE DESDE 09/11/2026
A @mindloop_u (Instagram e YouTube) virou "o mundo explicado em mapas e dados" (topo de `calendario.md`). **1 vídeo por dia: 19:00 de seg a sex, 20:00 sáb e dom.**
1. Tema (MODO DEBATE desde 18/11/2026): assunto quente do dia que divide opinião (`pipeline/trends.sh` + WebSearch) ou o próximo `[ ]` da "Fila DEBATE" do topo do `calendario.md`; formato DEBATE de 40 a 55 s descrito lá. (Antes: o próximo `[ ]` da fila do pilar do dia, tabela "Os 5 pilares" do `calendario.md`: seg geopolítica, ter curiosidades geográficas, qua economia, qui poder militar, sex mapas e transformações, sáb história, dom comércio/energia). Confira os fatos em 2 fontes confiáveis e anote no `_comment`. Siga as "Regras (sempre)" do calendário (neutralidade, dado com ano e fonte, poder militar só com números públicos).
2. Roteiro: `pipeline/novo.sh AAAA-MM-DD-<slug>` e `narration/script.json` com 6 a 7 clips, **35 a 45 s**, gancho com número ou pergunta na 1ª frase, último clip com pergunta para comentar + gancho de série ("amanhã: <próximo tema>, segue pra não perder"). Voz Fish alternando masculina (`c9d3da0bdf61417d929dc67966e4befe`) e jovem (`b1cab1f57b8d41aeb225d7d8bafc0806`), `speed` ~1.15. Sem `"clima"` (música real desativada).
3. Mapa: `python3 pipeline/geo_paises.py <lon0> <lon1> <lat0> <lat1> producoes/<slug>/assets/paises.json` (ou `mundo`) dá os países com contorno e nome em português; pinte/acenda por ISO, desenhe rotas, setas, bolhas e rankings. Para o estilo de mapa coroplético e ranking, leia inteiro `pipeline/exemplos/estados/` antes de escrever. Fonte e ano no rodapé da tela.
4. Build e checagem como na Tarefa B (`pipeline/fish.sh`, `pipeline/build.sh --frames` com 15 a 20 instantes, folha de quadros com Read, depois `pipeline/build.sh`). Último passo: `python3 pipeline/cta.py build/video.mp4 ../../videos/<slug>.mp4 mindloop`.
5. Legenda (gancho + 2 frases + "📊 Fontes: …" + "🎨 Animação e narração feitas com IA." + CTA de comentar e seguir a @mindloop_u + 6 a 8 hashtags), `python3 pipeline/fila.py adicionar <slug> <slug>.mp4 legenda.txt AAAA-MM-DDT<19:00|20:00> <thumb_ms>` (capa no quadro do título/número da cena 1 inteiro), marque `[x]`, apague `producoes/<slug>/build`, commit e push.

## (PAUSADA desde 09/11/2026) Tarefa B2: PRODUZIR MINDLOOP EM BONEQUINHOS (de madrugada, 2 vídeos do dia) — VALE DESDE 31/10/2026
A @mindloop_u virou "a mente em bonequinhos" (ver o topo de `calendario.md`). Todo dia: almoço (12:00 dias úteis, 13:00 fim de semana) e noite (19:00 / 20:00), os dois em bonequinhos de palito, 30 s, sem narração.
1. Tema: os 2 próximos `[ ]` da "Fila de temas mente" do `calendario.md`.
2. Leia inteiros os exemplos `pipeline/exemplos/palito-amanha/`, `palito-venda/` e `palito-depois/` (anim.js, audio.py, export_cues.js). Crie com `pipeline/novo.sh AAAA-MM-DD-<slug> template_cristao` (o template serve para os dois perfis), apague os .json de `assets/`, escreva `src/anim.js` + `audio.py`, `build/timeline.json` = `{"duration":30,"fps":30,"words":[],"clips":[]}`, rode `node export_cues.js && python3 audio.py && node render.js`. O `audio.py` faz só sons de cena reais (`pipeline/sfx.py`) sem música (ver "SOM DE CADA VÍDEO"); no fim rode `pipeline/cta.py` (ver "CTA FINAL EM TODO VÍDEO").
3. Checagem visual obrigatória pela folha de quadros (bonecos grandes e visíveis, textos sem sobreposição, headline legível).
4. Copie para `videos/<slug>.mp4`, legenda conforme o calendário, `python3 pipeline/fila.py adicionar <slug> <slug>.mp4 legenda.txt AAAA-MM-DDTHH:MM <thumb_ms>` (capa no quadro da headline inteira), marque `[x]`, apague `producoes/<slug>/build`, commit e push a cada vídeo.
5. As Tarefas B (abaixo), C (EM ALTA) e D (CARROSSEL) estão PAUSADAS.

## (PAUSADA) Tarefa B: PRODUZIR "como funciona"
Pausada desde 31/10/2026.

1. **Tema.** Pegue o próximo `[ ]` da coluna certa para a noite de hoje (seg/qua/sex MAPA, ter/qui RAIO-X, sáb/dom corpo/escala/quiz). O almoço (EM ALTA) é feito de manhã pela Tarefa C, para pegar o assunto ainda quente.
   - Pesquise e confira os fatos (2 ou mais fontes) e anote as fontes no `script.json` (`_comment`).
2. **Roteiro.** Rode `pipeline/novo.sh AAAA-MM-DD-<slug>` e escreva o `narration/script.json`:
   - 6 a 7 clips, 45 a 55 s no total, com `speed` entre 1,10 e 1,15;
   - vozes `pm_alex` ou `pf_dora`, alternando;
   - siglas pronunciadas pelo mapa `say`;
   - a primeira frase é um gancho forte, com número, pergunta ou choque;
   - a última frase é o CTA: pergunta para comentar e um motivo para seguir. Prefira o gancho de série ("amanhã: X, segue pra não perder") ao "segue pra mais", porque converte mais seguidores;
   - duração ideal de 35 a 45 s. Os vídeos mais curtos retêm melhor;
   - `thumb_offset` (capa): use o instante em que o título ou número principal da cena 1 já está inteiro na tela, nunca um quadro de transição ou de contagem pela metade.
2b. **Voz (padrão: Fish Audio).**
   - No `script.json`, adicione `"fish": {"voice": "<id>", "speed": 1.18, "model": "s2.1-pro-free"}`.
   - Alterne entre as 4 vozes, sem repetir a mesma voz no mesmo dia. Veja em `log/postagens.md` e nos `script.json` recentes quais foram usadas por último:
     - masculina: `c9d3da0bdf61417d929dc67966e4befe`;
     - jovem: `b1cab1f57b8d41aeb225d7d8bafc0806`;
     - voz 3: `a7f67c4e2d94440aad9c5a82365d9d92`;
     - voz 4: `a0a26a57cac94ea4918f05a2393b4259`.
   - Rode `pipeline/fish.sh <slug>`. Ele envia o pedido ao GitHub Actions, que usa o segredo `FISH_API_KEY`, espera e copia os áudios para `producoes/<slug>/fish/`. Depois siga com `pipeline/build.sh`.
   - Se a Fish der erro (sem crédito, fora do ar ou tempo esgotado), apague a chave `"fish"` do `script.json` e use a voz Kokoro (`pm_alex`/`pf_dora`). Registre o motivo no log.
3. **Animação.** Escreva `src/anim.js`, com uma cena por clip, presa às palavras via `wt('cN','palavra')`.
   - Reaproveite as primitivas do template: `txt`, `rtxt`, `chip`, `stampMark`, `bg`, `soft` e as legendas.
   - Use só tipos de som que existem no dicionário `H` de `tools/audio.py`.
   - Não use emoji no canvas, porque a fonte não tem. Use ✓ × ≠ ▲ Σ ou desenhe o ícone.
4. **Checagem visual (obrigatória).**
   - Rode `pipeline/build.sh <slug> --frames ...` com 15 a 20 instantes.
   - Monte uma folha de quadros: `ffmpeg -pattern_type glob -i 'build/frames/t_*.png' -vf scale=270:480,tile=7x3 sheet.png`.
   - Olhe a folha com Read. Corrija sobreposições, textos que aparecem antes da hora e cenas vazias.
   - Depois rode `pipeline/build.sh <slug>`. O resultado precisa ter menos de 30 MB. Se passar, comprima com 2-pass.
5. **Publicar na fila.**
   - Copie para `videos/<slug>.mp4`.
   - Escreva a legenda num .txt:
     - gancho e 2 a 3 frases;
     - o aviso "🎨 Animação e narração feitas com IA.";
     - para saúde: "📚 Conteúdo educativo, não substitui orientação médica.";
     - CTA de comentar e seguir a @mindloop_u;
     - 6 a 8 hashtags.
   - Rode `python3 pipeline/fila.py adicionar <slug> <slug>.mp4 legenda.txt AAAA-MM-DDTHH:MM`, com o horário do slot.
   - Marque o tema como `[x]` no `calendario.md`.
6. Faça commit e push depois de cada vídeo (não espere os 3). Apague `producoes/<slug>/build` antes do commit, porque ele já está no .gitignore.
7. Se um vídeo falhar, deixe o horário vazio. A tarefa de postar usa a reserva.

## (PAUSADA desde 31/10/2026) Tarefa C: EM ALTA
1. Rode `pipeline/trends.sh`. Ele lista o que o Brasil mais está buscando agora (Google Trends), com a manchete de cada assunto. Complete com WebSearch das notícias de hoje.
2. Escolha **um** assunto que esteja na boca do povo **e** que dê para explicar no formato "como funciona" ou com dados. Exemplos:
   - "por que o dólar subiu";
   - "como funciona a regra X que mudou hoje";
   - "o que é o fenômeno do tempo que está em todo lugar";
   - um jogo histórico explicado em números;
   - um lançamento de tecnologia por dentro.
   Prefira o de maior volume de busca entre os que encaixam.
3. Não entram:
   - tragédias com vítimas;
   - crimes envolvendo pessoas identificáveis;
   - fofoca e vida pessoal de famosos;
   - boatos não confirmados;
   - política partidária opinativa.
   Também valem as Regras de conteúdo abaixo (sem rosto, marca ou escudo de time: desenhe tudo genérico).
4. Confira os fatos em 2 ou mais fontes. Depois produza como na Tarefa B, com vídeo de 35 a 45 s. O horário é 12:00 nos dias úteis e 13:00 no fim de semana. Se o horário já tiver vídeo na fila, use `fila.py` para substituir só se o assunto novo for claramente mais quente.
5. No log, registre qual assunto foi escolhido e por quê.

## (PAUSADA desde 31/10/2026) Tarefa D: CARROSSEL
1. Tema: pegue o próximo `[ ]` da seção "Carrossel" do `calendario.md`, alternando entre "guia pra salvar" e "ranking/mapa". Confira os fatos em 2 ou mais fontes.
2. Crie `carrosseis/AAAA-MM-DD-<slug>/gerar.js` partindo de `pipeline/exemplos/carrossel-mapa/gerar.js`. Ele desenha os cards com @napi-rs/canvas, em 1080×1350, e salva JPEG `01.jpg`, `02.jpg`… Para rodar, ligue o `node_modules` da raiz com um symlink.
   - **Quantidade:** de 6 a 10 cards.
   - **Capa:** gancho forte, mais "ARRASTA →".
   - **Meio:** uma ideia por card.
   - **Último card:** CTA "SALVA E SEGUE" com pergunta para comentar.
   - **Rodapé de todo card:** `@mindloop_u` e a fonte.
   - **Estilo:** papel quadriculado (dados e mapas) ou fundo escuro do "como funciona" (guias e passos).
   - **Texto:** sem emoji nos cards, porque a fonte não tem. Letras grandes e legíveis no celular.
3. Monte uma folha com todos os cards e olhe com Read. Corrija textos cortados e sobreposições.
4. Escreva `legenda.txt`:
   - "Arrasta pro lado →";
   - resumo;
   - avisos (fonte, educativo e, se for saúde, orientação médica);
   - "💾 Salva…";
   - 6 a 8 hashtags.
5. Rode `python3 pipeline/fila.py adicionar_carrossel <id> carrosseis/<pasta> carrosseis/<pasta>/legenda.txt AAAA-MM-DDT16:00`. Depois marque `[x]` no calendário e faça commit e push.

## Regras de conteúdo (sempre)
- **Propriedade intelectual:** nenhuma marca, logo, produto de marca, personagem famoso ou rosto de pessoa real. Desenhe versões genéricas.
- **Saúde:** só fatos com fonte. Sem promessa de cura ou resultado, sem dose e sem "use X". Mencione a necessidade de orientação médica.
- **Política:** só explicação neutra de como algo funciona, com dados oficiais. Cores neutras, sem fotos de candidatos e sem opinião.
- **Formato:** 1080x1920, H.264 + AAC, até 30 MB, de 35 a 60 s (perfil cristão @e_cosdafe: 60 a 90 s), legenda queimada palavra a palavra.
- **Commits:** terminam com `Co-Authored-By: Claude <noreply@anthropic.com>`.

# Perfil cristão @e_cosdafe (segunda conta)

> **Desde 23/11/2026 o YouTube JesusIsLove posta 2 Shorts por dia (12:00 e 19:00) em BONEQUINHOS DE PALITO, tema "MOMENTOS QUE PASSAM"** (ternura e saudade de pais, filhos e avós; 30 s; sem "20 anos depois"). Motivo: o pôster escuro com culpa rendeu só 900 a 1.800 views, e os 3 campeões de bonequinhos ("A última vez" 176 mil, "O desenho" 72 mil, "Primeiros passos" 41 mil) eram de ternura. Formato, modelos, regras de título/legenda e a fila de 24 temas: seção "NOVA FASE" de `cristao/calendario.md`. Para ver as visualizações: `bash pipeline/yt_stats.sh jesusislove`.

- **Conta:** Instagram `e_cosdafe`, id `17841451042007480`. **Não usa o Windsor.** Posta pela API oficial da Meta via GitHub Actions: `pipeline/ig_post.sh <job.json>` (workflow `ig-post.yml`, segredo `IG_TOKEN_CRISTAO`, token de usuário do sistema que não expira; vai pelo graph.facebook.com pela Página ligada à conta).
- **Fila:** `fila_cristao.json`, sempre por `python3 pipeline/fila.py <comando> --conta cristao`. Vídeos em `videos/cristao/`.
- **Calendário e regras:** `cristao/calendario.md` (desde 02/11/2026: **Instagram @e_cosdafe** = 2 Reels por dia SEM bonequinhos, 07:00 Palavra da Manhã e 19:00 formato do dia: seg/qui mapa, ter personagem, qua/sáb curiosidades e dados, sex estudo bíblico, dom quiz. **YouTube JesusIsLove** = 1 Short por dia às 12:00, só bonequinhos de pais e filhos, fila `fila_jesusislove.json`, vídeos em `videos/jesusislove/`).
- **Base:** `pipeline/novo.sh <slug> template_cristao`. Antes de escrever, leia inteiro o exemplo do formato: devocional = `pipeline/exemplos/devocional-cinetico/` (estilo TEXTO CINÉTICO desde 29/10/2026: copie o anim.js inteiro e edite só o bloco CONFIG — destaques, referência e paleta; apague os .json de `assets/`); mapa = `pipeline/exemplos/biblia-exodo/` e `biblia-paulo/`; bonequinhos = `pipeline/exemplos/palito-venda/` e `palito-depois/` (anim.js + audio.py + export_cues.js; sem narração: não usa fish/tts, roda `node export_cues.js && python3 audio.py && node render.js` com um `build/timeline.json` de `{"duration":30,"fps":30,"words":[],"clips":[]}`).
  - Mapa da região: `python3 pipeline/geo_regiao.py <lon0> <lon1> <lat0> <lat1> producoes/<slug>/assets/regiao.json` e, no anim.js, carregue esse arquivo e use `K = Math.cos(lat_ref * Math.PI / 180)` (o `lat_ref` vem no JSON). Para o Mediterrâneo inteiro, existe `assets/med.json` (K = cos 37°).
  - Os comandos de build da Tarefa B valem iguais (`pipeline/fish.sh`, `pipeline/build.sh`, folha de quadros obrigatória).

## Tarefa E: PRODUZIR CRISTÃO (de madrugada, 3 vídeos do dia) — desde 02/11/2026
Todo dia (Instagram em MODO DEBATE desde 18/11/2026: **07:00 "A Bíblia que ninguém prega"** e **19:00 "Debate da fé"**, filas e formato no topo de `cristao/calendario.md`; o texto a seguir sobre os formatos antigos do Instagram fica valendo só para build/voz/checagem): antes era **Instagram 07:00** HISTÓRIA BÍBLICA QUE SURPREENDE em animação narrada (devocional suspenso desde 11/11/2026; ver `cristao/calendario.md`) + **Instagram 19:00** formato do dia (seg/qui MAPA, ter PERSONAGEM, qua/sáb CURIOSIDADES E DADOS, sex ESTUDO BÍBLICO, dom QUIZ) + **YouTube 12:00 e 19:00** 2 Shorts em BONEQUINHOS DE PALITO, "MOMENTOS QUE PASSAM" (desde 23/11/2026; modelo `producoes/jil-2026-11-03-a-ultima-vez/`, seção "NOVA FASE" e fila "FILA MOMENTOS QUE PASSAM" do `cristao/calendario.md`, 30 s, sem narração e sem música, ternura em vez de culpa, sem "20 anos depois"; o pôster escuro está pausado). Veja o que já está na fila (`fila.py status --conta cristao` e `--conta jesusislove`) e produza só o que falta, começando pelo que sai primeiro. Commit e push depois de cada vídeo.
1. Tema: o próximo `[ ]` da fila certa de `cristao/calendario.md`. Confira no texto bíblico e em mais uma fonte (atlas/enciclopédia). Anote referências no `_comment`.
2. Roteiro (`narration/script.json`): **História que surpreende (07:00), mapa, personagem, curiosidade, estudo e quiz do cristão: 60 a 90 s desde 11/11/2026** (ver `cristao/calendario.md`; quiz nível médio a difícil com 4 a 5 perguntas; mapa animado com fatos chocantes). Devocional suspenso. **Mapa:** gancho com número do texto na 1ª frase, último clip com pergunta para comentar + gancho da série. **Personagem / curiosidade / estudo / quiz:** 60 a 90 s, texto cinético a partir de `pipeline/exemplos/devocional-cinetico/` (copie o anim.js e edite o CONFIG; números grandes na tela; quiz com contagem de 3 s antes de cada resposta), gancho forte no 1º segundo e CTA que pede comentário (regras "para viralizar" do calendário). **Bonequinhos (YouTube):** sem roteiro falado; formato e regras da seção "NOVA FASE — MOMENTOS QUE PASSAM" do calendário (30 s exatos, headline grande no 0 s, 3 ou 4 idades, virada com esperança, frase final de print).
3. Voz Fish por formato: **estudo = voz 3; história que surpreende (07:00) = voz 4; devocional suspenso** (`a7f67c4e2d94440aad9c5a82365d9d92`); **mapa, personagem, curiosidades e quiz = voz 4** (`a0a26a57cac94ea4918f05a2393b4259`). Fallback Kokoro como na Tarefa B.
4. Animação, checagem visual (folha de quadros) e build como na Tarefa B. `thumb_offset` no quadro em que o número/título da cena 1 está inteiro (bonequinhos: headline inteira).
5. **Instagram:** copie para `videos/cristao/<slug>.mp4`; legenda: gancho + 2 frases com a referência bíblica (devocional: o versículo entre aspas), "🎨 Animação e narração feitas com IA.", "Rota tradicional aproximada" se for o caso, CTA de comentar e seguir a @e_cosdafe, 6 a 8 hashtags. `python3 pipeline/fila.py adicionar <slug> <slug>.mp4 legenda.txt AAAA-MM-DDT<07:00|19:00> <thumb_ms> --conta cristao`.
   **YouTube:** copie para `videos/jesusislove/<slug>.mp4`; legenda/descrição: pergunta que obriga a escolher + 1 versículo + "Marca quem precisa ver isso 👇" + "🎨 Animação feita com IA." + 5 a 7 hashtags; na 1ª linha da legenda ponha `TITULO: <título de até 80 caracteres, sem emoji>`. `python3 pipeline/fila.py adicionar <slug> <slug>.mp4 legenda.txt AAAA-MM-DDT<12:00|19:00> <thumb_ms> --conta jesusislove` (2 por dia: um às 12:00 e outro às 19:00; o título da legenda segue o molde da seção "NOVA FASE").
6. Marque `[x]` no calendário, apague `producoes/<slug>/build` e faça commit e push. Slug: `cristao-AAAA-MM-DD-<tema>` (Instagram) e `jil-AAAA-MM-DD-<tema>` (YouTube).

## Tarefa F: POSTAR CRISTÃO NO INSTAGRAM (às 06:52 e 18:52; também roda às 11:52)
1. `python3 pipeline/fila.py proximo --conta cristao`. Se vier `{"nada": true}`, pule para a Tarefa G (sem reserva por enquanto).
2. Monte o job `{"conta": "cristao", "tipo": "video", "video_url", "caption", "share_to_feed": true, "thumb_offset"}` com os campos do JSON, salve num arquivo temporário e rode `bash pipeline/ig_post.sh <arquivo>`.
3. `status` "postado" → `python3 pipeline/fila.py marcar <id> <media_id> --conta cristao`. "erro" → `fila.py falhou <id> "<erro>" --conta cristao` e tente de novo uma vez depois de 1 minuto.
3b. **Desde 02/11/2026 os Reels do Instagram NÃO vão para o YouTube.** (Os vídeos antigos da fila cristao com `youtube_id` já foram enviados; não reenvie.)
4. Linha no `log/postagens.md`: `- AAAA-MM-DD HH:MM | <id> | cristao | ok <media_id>` (ou `ERRO …`). Commit e push.

## Tarefa G: POSTAR NO YOUTUBE JESUSISLOVE (na mesma rodada, depois da Tarefa F)
1. `python3 pipeline/fila.py proximo --conta jesusislove`. Se vier `{"nada": true}`, registre no log (só se a Tarefa F também não postou nada) e encerre.
2. Salve o `caption` num arquivo temporário SEM a 1ª linha `TITULO: …` e rode `bash pipeline/yt_post.sh <id> videos/jesusislove/<arquivo do video_url> <arquivo> "<título da linha TITULO>" cristao` (se não houver linha TITULO, crie um título curto e forte, até 80 caracteres, sem emoji).
3. `postado` → `python3 pipeline/fila.py marcar <id> <video_id> --conta jesusislove` e `python3 pipeline/fila.py marcar_yt <id> <video_id> --conta jesusislove`. Erro → `fila.py falhou <id> "<erro>" --conta jesusislove`; se for `quotaExceeded`, deixe para o dia seguinte; senão tente de novo uma vez depois de 1 minuto.
4. Linha no `log/postagens.md`: `- AAAA-MM-DD HH:MM | <id> | jesusislove | yt <video_id>` (ou `ERRO …`). Commit e push.

## Tarefa H: COLETÂNEA SEMANAL JESUSISLOVE (domingo à tarde, vídeo longo) — desde 15/11/2026
Vídeo horizontal de ~8 min (passar de 8:00 libera anúncio no meio) com os Shorts de pais e filhos do JesusIsLove, para somar horas de exibição.
1. Escolha 12 a 16 Shorts de pais e filhos/família em `videos/jesusislove/` (e `videos/cristao/` de bonequinhos), primeiro os da semana, abrindo com o de mais visualizações; complete com antigos até passar de 8:00 (480 s). Nada fora do nicho. Não repita a abertura de coletâneas anteriores.
2. `longos/jil-coletanea-<n>/spec.json` (modelo: `longos/jil-coletanea-2/spec.json`): `[arquivo, TÍTULO CURTO, versículo, referência, segundos úteis]`. Segundos úteis = duração − 3 quando o vídeo tem o cartão do `cta.py` no fim (todos desde 06/11), senão a duração inteira. Confira o versículo na Bíblia (ARC/ARA).
3. `cd longos/jil-coletanea-<n> && python3 ../coletanea/montar.py spec.json build`; folha de quadros com Read; capa 1280x720 (`capa.py` adaptado da coletânea 2, frase forte + "N HISTÓRIAS", sem sobrepor os quadros).
4. Copie para `videos/longos/jesusislove/coletanea-pais-e-filhos-<n>.mp4` e `-capa.jpg`; descrição `-descricao.txt` com gancho, "Qual dessas mais mexeu com você? Comenta o número 👇", capítulos (00:00 Abertura, cada história a partir de 5,5 s + 2,2 s de cartão antes de cada uma, Final), versículo, "🎨 Animação feita com IA.", convite para se inscrever e 7 hashtags. Commit e push.
5. `YT_LONGO=1 YT_THUMB=videos/longos/jesusislove/coletanea-pais-e-filhos-<n>-capa.jpg bash pipeline/yt_post.sh jil-coletanea-<n> <mp4> <descricao.txt> "<título até 80 caracteres, sem emoji>" cristao`. Linha no log: `- AAAA-MM-DD HH:MM | jil-coletanea-<n> | jesusislove-longo | yt <video_id> | capa <thumb_status>`. Commit e push.

## SOM DE CADA VÍDEO (REVISADO em 06/11/2026: TRILHAS REAIS DESATIVADAS)
O dono não gostou das músicas reais. **Não use mais `pipeline/trilha.py mixar`, nem `"clima"` no `script.json`** (o `tools/audio.py` dos templates agora ignora o clima). Volta ao que era:
- **Bonequinhos (sem narração):** só os sons de cena reais do `audio.py` (`pipeline/sfx.py`, `Banco`, ambiente + 3 a 8 sons de cena), SEM música. Não rode `trilha.py mixar`.
- **Vídeos narrados:** o `build.sh` mantém a batida sintética de sempre e os efeitos do `tools/audio.py`. Sem `"clima"`, sem `CREDITO:` na legenda.
- Os bancos `trilhas/` e `pipeline/clima.json` ficam parados (não apague), para reativar um dia.

## CTA FINAL EM TODO VÍDEO (desde 06/11/2026, TODOS os formatos e perfis)
Último passo antes de copiar para `videos/`: `python3 pipeline/cta.py <build/video.mp4> <destino.mp4> <perfil>`, que acrescenta 3 s de cartão "GOSTOU? SEGUE @perfil / COMENTA / COMPARTILHA". Perfil: `mindloop` (Instagram @mindloop_u), `cristao` (@e_cosdafe), `jesusislove` (YouTube). Rode UMA vez por vídeo (a partir do `build/video.mp4`, nunca sobre um vídeo que já tem o cartão). O vídeo final fica 3 s mais longo; não mexe no `thumb_offset`.

## Música e sons livres (Openverse) — busca avulsa
`bash pipeline/openverse.sh <slug> "<busca>" [music|sound_effect] [min_s] [max_s] [n]` busca no Openverse via GitHub Actions (`openverse.yml`, segredos opcionais `OPENVERSE_CLIENT_ID` e `OPENVERSE_CLIENT_SECRET`) e traz os arquivos para `openverse/out/<slug>/`, com `resultados.json`. Só licenças cc0, pdm e by. Se a licença for BY, ponha o campo `credito` na legenda do Instagram e na descrição do YouTube. Ouça antes de usar.
- A música por clima agora sai do banco pronto (`pipeline/trilha.py`, seção "SOM DE CADA VÍDEO"). Use o `openverse.sh` só para buscar algo específico que o banco não tem.
