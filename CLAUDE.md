# Neurabox — contexto do projeto

(O nome certo é **Neurabox**, com A; a pasta e o repositório no GitHub ainda usam "Neurobox".)

(Antes se chamava **Prancha Mental**. O prefixo `pm_` das chaves salvas vem desse nome antigo: **não renomeie**, senão quem já usa perde o progresso.)

App mobile-first (web) de treino que mistura **exercício** com **raciocínio**: a pessoa segura um exercício (prancha, cadeirinha…) enquanto resolve contas que vão do fácil ao avançado, faz treinos de box sem peso com contas nos intervalos, e joga jogos de coordenação/reação respondendo enquanto se mexe.

Dono do projeto: João. Idioma de toda a interface e dos textos: **português do Brasil**, tom casual e bem-humorado.

## Como rodar

- É **um arquivo só**: `index.html` (HTML + CSS + JS, sem build, sem dependências).
- Abrir direto no navegador funciona. Para testar no celular na mesma rede: `npx serve .` (ou `python -m http.server`) e abrir o IP do computador.
- Nada é carregado da internet: a fonte Archivo fica em `fonts/` (licença em `fonts/OFL.txt`; tem fallback pra `system-ui`).
- **App Android (Capacitor, `com.neurabox.app`)**: o código do app continua sendo o `index.html` da raiz. `npm run sync` copia para `www/` (gerada, não edite) e atualiza `android/`; depois, `gradlew assembleDebug` dentro de `android/` gera o APK de teste.

## Origem e o que muda fora do Claude

O app nasceu como um *artifact* dentro do Claude. Lá, ele usa dois recursos da plataforma via `window.claude.use(...)`:

- `dictation`: resposta por voz (modo **Falar 🎤**)
- `tts`: leitura em voz alta das questões e comandos (modo **Ouvir 🔊**)

**Fora do Claude, `window.claude` não existe**, então esses dois modos simplesmente somem da tela e o app segue com teclado/toque. Tudo foi feito pra funcionar sem eles. Se quiser voz fora do Claude, o caminho é adaptar para a Web Speech API (`SpeechRecognition` / `speechSynthesis`) mantendo a mesma interface (`D.start/stop/onPartial/onFinal/onState` e `Tt.speak/stop/onState`).

## Estrutura do código (tudo em `index.html`)

O script inteiro fica dentro de um bloco `{ ... }`, então nada vaza para `window` (testes não enxergam `G`; leia o estado pela tela).

Telas (`<section>`): `#home`, `#play`, `#result`. Troca com `show(id)`.

Peças principais:

- **`gen(L, d)`**: gerador de contas. `L` = nível 0–9 (soma → subtração → tabuada → divisão → ordem das operações → parênteses → potência/% → equação). `d` = dificuldade 0/1/2 (Tranquilo/Suado/Insano).
- **`EX`**: exercícios isométricos (prancha, cadeirinha, ponte, prancha lateral, canoa). **`BAL`**: equilíbrio (apoio num pé, avião). **`ALLEX = EX + BAL`** aparece no treino livre.
- **Trilha (`WEEKS`, `TRAIL`)**: 28 dias em 4 semanas (Base, Ritmo, Força, Monstro). Cada dia tem `q` (nº de questões), `d` (dificuldade) e `top` (teto de conteúdo, sobe de 2 até 9 ao longo dos 28 dias). Dia 7 de cada semana = descanso ativo; **dia 3 = dia de coordenação 🎯** (`coordDay`/`CDAYS`). Só libera um dia por data.
- **Desafio clássico**: `start()` → `nextQ()` → `press()`/`check()` → `finish()`. Confere sozinho quando o nº de dígitos digitados bate com o da resposta (não tem botão OK quando há microfone).
- **Motor de treinos (`WK`, `wkStart`, `wkEnter`, `wkTick`, `wkFinish`)**: cada treino é uma lista de passos (`steps`). Tipos de passo:
  - `timed`: exercício por tempo (isometria/cardio), com bipe nos últimos 3 s
  - `reps`: repetições, termina no botão "Feito ✓" (ou falando "feito")
  - `math`: N contas, opcionalmente com prazo (`until`) e multa de burpees (`pen`) se não responder a tempo
  - `react`: jogos de reação de coordenação (ver `RX`)
  - `choice`/`count`: tipos antigos (par/ímpar, quadrantes, contagem ritmada). **Não estão mais em uso** na lista `WK`; o código ficou por enquanto e pode ser removido.
- **Treinos de box (`cat` ≠ `'c'`)**: Tabata Cardio, Tabata Isométrico, EMOM 10, AMRAP 8, Corrida Maluca em casa (8 corridas + 8 estações sem peso + 2 contas na transição). **Nada com carga** — decisão do dono: só isometria, cardio e contas nos intervalos.
- **Coordenação (`cat: 'c'`, motor `RX`)**, sem conta nenhuma:
  - `sinal` — Sinal verde: num pé só, toca só no verde (go/no-go), troca de pé na metade
  - `seta` — Siga a seta: passo pra direção e toca; no Insano, seta vermelha = lado contrário
  - `mestre` — O mestre mandou: toca "Fiz!" só se o mestre mandou; se não mandou, deixa o tempo passar
  - `genius` — Memória do corpo: repete a sequência de setas com passos; vidas por nível
- **Voz**: `nums()`/`lastNum()` leem números falados em português ("noventa e três oitenta e seis" = 93 e 86; partes de um mesmo número se ligam por "e"). `judgeVoice()` despacha por tipo de passo.

## Dados salvos (localStorage, prefixo `pm_`)

`pm_diff` (dificuldade), `pm_audio` (`off`/`tts`/`mic`), `pm_trail` (lista `{k: data, ms}` dos dias feitos), `pm_days` (datas com treino, pra sequência 🔥), `pm_best` (recordes do treino livre por exercício+nível), `pm_wkbest` (recordes dos treinos), `pm_saude` (aviso de saúde aceito). `pm_voice` é legado (migra pra `pm_audio`).
Ao mudar o formato, **mantenha as chaves ou converta** — tem gente com progresso salvo.

## Decisões de produto já tomadas

- Contas da trilha **acompanham a trilha** (equações só no fim). No treino livre vão do básico ao chefão.
- Coordenação **sem cálculo** (a versão com contas ficou complicada demais e foi substituída).
- **Sem marcas de terceiros nos nomes**: "HYROX em casa" virou "Corrida Maluca em casa" e "Genius do corpo" virou "Memória do corpo". Os ids `hyrox` e `genius` continuam no código: **não renomeie**, os recordes salvos dependem deles.
- **Sem coleta de dados**: sem cadastro, anúncios ou rastreamento. O texto de privacidade promete isso; se mudar, atualize o texto antes.
- **Aviso de saúde** uma vez, antes do primeiro treino (`pedeSaude`), e sempre no rodapé. Texto aprovado pelo dono.
- Sem pesos. Contas só em isometria, cardio leve e intervalos (segurança).
- Validação anti-roubo ainda é na honestidade. Ideia futura: câmera + detecção de pose (MediaPipe) e sensores — só funciona fora do Claude (o sandbox do artifact bloqueia câmera e sensores).

## Ideias na fila

- PWA instalável (manifest + service worker) — fora do Claude isso é possível
- Detecção de pose pra prancha (pausa o cronômetro se o quadril cair) e contagem de repetições
- Ranking/duelo entre amigos e modo dupla
- "Temporada 2" da trilha, lembrete diário
- Remover o código morto de `choice`/`count`

## Repositório

GitHub: https://github.com/kayo12/Neurobox (branch `main`). O app é um arquivo único, então a maioria das mudanças é em `index.html`; mantenha este CLAUDE.md atualizado quando uma decisão de produto mudar.

## Testes

Até aqui os testes foram feitos com Playwright (Python) em viewport de celular (390×844), com `page.clock.install()` pra acelerar o tempo e mocks de `window.claude.use('dictation'|'tts')` pra simular voz. Bons cenários a manter: completar o dia 1 da trilha, cada treino de box/coordenação até o fim com erros propositais, multa de burpees no Tabata, contagem/voz com várias palavras numa frase.
