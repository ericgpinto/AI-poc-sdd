# Relatório de QA — Nota do atleta

As evidências estão em [`evidences/`](evidences/).

## Resumo

- Data: 30/12/2026
- Status: **APROVADO**, com as pendências de verificação listadas na conclusão
- Total de critérios de aceitação: 23
- Critérios de aceitação atendidos: 23
- Bugs encontrados: 0
- Versão validada: `main` em `2988ad6`

Nenhum bug foi encontrado. Por isso, não há branch `fix/*`, correção nem teste de regressão nesta execução.

## Ambiente

| Serviço | Onde | Como foi iniciado |
| --- | --- | --- |
| PostgreSQL 18 | `127.0.0.1:55434` | contêiner descartável `qa-nota-pg` |
| Backend | `http://localhost:3031` | `java -jar` do `bootJar` (JDK 27), sem Docker Compose |
| Frontend (desenvolvimento) | `http://localhost:5131` | `vite --port 5131 --strictPort`, com proxy para `:3031` |
| Frontend (build de produção) | `http://localhost:5133` | `vite build` e `vite preview` |
| Versão anterior à nota (`fd18728`) | `:3031` e `http://localhost:5132` | para o CA-16, antes de subir a versão atual no mesmo banco |
| Navegador | Chromium | Playwright de `e2e/`, pela suíte e por roteiros descartáveis |

O build e os serviços do QA rodaram em worktrees separadas, sem tocar em `backend/build` usado pelo backend já aberto em `:8080`.

**Encerramento:** os processos iniciados pelo QA foram encerrados com `SIGTERM`, o contêiner e o volume removidos, as duas worktrees removidas e as portas `3031`, `5131`, `5132`, `5133` e `55434` liberadas. O backend em `8080` e o Postgres do Docker Compose continuaram no ar.

## Critérios de aceitação verificados

Todos foram verificados no navegador ou na API real, além dos testes automatizados. O registro geral está em [fluxos-resultados.txt](evidences/fluxos-resultados.txt).

| ID | Critério de aceitação | Casos de teste | Status | Evidência |
|----|-----------------------|----------------|--------|-----------|
| CA-01 | Cadastrar com "8,5" mostra a mensagem de sucesso e a nota no topo da listagem | TU-09, TU-18, TI-01, TI-06, TI-13, E2E-01 | PASSOU | [captura](evidences/ca01-cadastro-com-nota.png) |
| CA-02 | Campo vazio ou só com espaços cadastra "Sem avaliação" | TU-01, TU-13, TI-01, TI-14 | PASSOU | [formulário](evidences/ca02-formulario-vazio.png), [listagem](evidences/ca02-sem-avaliacao.png) |
| CA-03 | "4.8" e "4,8" aparecem como "4,8" | TU-12, TI-13 | PASSOU | [captura](evidences/ca03-ponto-e-virgula.png) |
| CA-04 | "7" e "10" aparecem como "7,0" e "10,0" | TU-01, TU-05, TU-12, TU-18 | PASSOU | [captura](evidences/ca04-inteiros.png) |
| CA-05 | "0", "0,0", "0,1", "9,9" e "10,0" são salvos | TU-01, TU-12, TU-19, TI-08 | PASSOU | [captura](evidences/ca05-limites.png) |
| CA-06 | Nota 0,0 e sem nota são diferentes na listagem e na edição | TU-05, TU-08, TU-18, TU-21, TU-23, TU-25, TI-08 | PASSOU | [listagem](evidences/ca06-listagem.png), [edição 0,0](evidences/ca06-edicao-zero.png), [edição vazia](evidences/ca06-edicao-sem-nota.png) |
| CA-07 | "-1", "10,1" e "11" são recusados com a mensagem de faixa | TU-02, TU-15, TI-03, TI-15 | PASSOU | [cadastro](evidences/ca07-fora-da-faixa-cadastro.png), [edição](evidences/ca07-fora-da-faixa-edicao.png) |
| CA-08 | "abc", "8,", ",5", "1.000,5" e "1e1" são recusados como não numéricos | TU-14, TI-15 | PASSOU | [cadastro](evidences/ca08-nao-numerico-cadastro.png), [edição](evidences/ca08-nao-numerico-edicao.png) |
| CA-09 | "4,85" e "7,50" são recusados e o texto é mantido | TU-03, TU-06, TU-16, TI-03, TI-15 | PASSOU | [cadastro](evidences/ca09-casas-decimais-cadastro.png), [edição](evidences/ca09-casas-decimais-edicao.png) |
| CA-10 | "10,05" mostra somente a mensagem de faixa | TU-04, TU-17, TI-03, TI-15 | PASSOU | [captura](evidences/ca10-somente-faixa.png) |
| CA-11 | Erros de Nome e Nota aparecem juntos e podem ser corrigidos | TU-20, TI-04, TI-16 | PASSOU | [erros](evidences/ca11-dois-erros.png), [corrigido](evidences/ca11-corrigido.png) |
| CA-12 | Editar de "6,0" para "7,5" mantém a página | TU-07, TU-10, TU-21, TI-06, TI-18, E2E-01 | PASSOU | [edição](evidences/ca12-edicao-preenchida.png), [página 2](evidences/ca12-mesma-pagina.png) |
| CA-13 | Limpar o campo remove a nota, inclusive após recarregar | TU-07, TU-10, TI-06, TI-19, E2E-01 | PASSOU | [captura](evidences/ca13-removida-apos-recarregar.png) |
| CA-14 | Alterar só a posição mantém a nota | TI-20 | PASSOU | [captura](evidences/ca14-posicao-alterada.png) |
| CA-15 | O servidor recusa notas inválidas, identifica o campo e nada grava | TU-02, TU-03, TU-26, TI-02, TI-03, TI-07, TI-09, TI-17 | PASSOU (ver observação 1) | [respostas da API](evidences/ca15-respostas-da-api.txt), [no campo](evidences/ca15-servidor-no-campo-faixa.png) |
| CA-16 | Atletas anteriores aparecem "Sem avaliação", com os mesmos dados e ordem | TI-10 | PASSOU | [comparação](evidences/ca16-migracao.txt), [antes](evidences/ca16-antes-pagina-1.png), [depois](evidences/ca16-depois-pagina-1.png) |
| CA-17 | A ordem é por cadastro e não muda quando a nota muda | TU-07, TI-06 | PASSOU | [página 1](evidences/ca17-pagina-1.png), [após alterar](evidences/ca17-apos-alterar-nota.png) |
| CA-18 | Só com o teclado: Posição, depois Nota, com foco visível | TI-21, E2E-02 | PASSOU | [registro](evidences/ca18-teclado.txt), [claro](evidences/ca18-foco-na-nota-light.png), [escuro](evidences/ca18-foco-na-nota-dark.png) |
| CA-19 | O campo é anunciado com rótulo, opcionalidade, orientação e erro | TU-22, E2E-03 | PASSOU (sem leitor de tela real) | [anúncios](evidences/ca19-anuncios-do-campo.json), [árvore](evidences/ca19-arvore-de-acessibilidade-cadastro.yml) |
| CA-20 | A nota continua associada à coluna "Nota", inclusive em telas estreitas | TU-23, TU-24, E2E-05 | PASSOU (sem leitor de tela real) | [árvore em 360 px](evidences/ca20-arvore-de-acessibilidade-360.yml) |
| CA-21 | Legível e sem rolagem horizontal em 360, 640, 768 e 1280 px, nos dois temas | E2E-04, E2E-06 | PASSOU | [360 claro](evidences/ca21-lista-360-light.png), [768 escuro](evidences/ca21-lista-768-dark.png), [medidas](evidences/ca21-medidas-de-layout.txt) |
| CA-22 | Sem violações críticas ou sérias na listagem e no formulário, nos dois temas | E2E-03 | PASSOU | [axe](evidences/ca22-axe.txt) |
| CA-23 | p95 de até 1 s com 10.000 atletas | TI-11 | PASSOU | [medições](evidences/ca23-desempenho.txt) |

Medições próprias, além da suíte:

- **CA-15:** 28 valores inválidos em `POST` e `PUT` por HTTP real, todos com 400, um único item em `errors` e o banco inalterado.
- **CA-16:** 12 atletas criados na versão anterior. Depois da `V3`, as linhas do banco (`id`, nome, posição, `created_at`) ficaram idênticas e nenhuma nota foi preenchida.
- **CA-23:** 100 amostras por operação, por HTTP real; o maior p95 foi de 6,3 ms.
- **Privacidade (LGPD):** nenhum nome nem nota no log do backend do QA ([registro](evidences/lgpd-log.txt)). O nível `DEBUG` é coberto pelo TI-05.

## Testes E2E executados

| ID | Fluxo | Resultado | Observações |
|----|-------|-----------|-------------|
| E2E-01 | Cadastrar com nota, ver, alterar e remover | PASSOU | |
| E2E-02 | Cadastrar com nota só com o teclado | PASSOU | |
| E2E-03 | axe na listagem e no formulário | PASSOU | nos 2 temas |
| E2E-04 | Listagem em 360, 640, 768 e 1280 px | PASSOU | nos 2 temas |
| E2E-05 | Em 360 px, a nota continua na coluna | PASSOU | |
| E2E-06 | Cores da nota, de "Sem avaliação", da orientação e de "(opcional)" | PASSOU | nos 2 temas, em `themeAppearance.spec.ts` |
| Cadastro de atletas e tema | Regressão | PASSOU | |

Suíte completa: 66 de 66 contra o ambiente do QA (`E2E_BACKEND_PORT=3031 E2E_FRONTEND_PORT=5131 npm test`). Os 7 casos de `athleteRating.spec.ts` também passaram contra o build de produção.

Exploração fora dos critérios ([registro](evidences/exploratorio.txt)): entradas incomuns, Enter repetido com resposta lenta (um só `POST`), cancelamento, falha 503 com o texto mantido e atleta removido por fora durante a edição.

## Testes automatizados e cobertura

Saídas resumidas em [testes-automatizados.txt](evidences/testes-automatizados.txt).

| Camada | ID | Resultado | Validação/comando | Observações |
|--------|----|-----------|-------------------|------------|
| Unidade (backend) | TU-01 a TU-11 | PASSOU | `./gradlew clean check` | |
| Unidade (frontend) | TU-12 a TU-26 | PASSOU | `npm run test:coverage` | |
| Integração (backend) | TI-01 a TI-12 | PASSOU | `./gradlew clean check` | PostgreSQL via Testcontainers |
| Integração (frontend) | TI-13 a TI-21 | PASSOU | `npm run test:coverage` | |
| Tipos, lint e formato | — | PASSOU | `npm run typecheck`, `npm run lint`, `npm run format:check`, `typecheck` em `e2e/` | |

- Backend: 179 testes, nenhuma falha. Cobertura (JaCoCo): 98% de instruções, 93% de ramos e 98% de linhas.
- Frontend: 200 testes, nenhuma falha. Cobertura (v8): 99,16% de instruções, 95,90% de ramos, 100% de funções e de linhas.
- Meta do projeto: 80%.

## Acessibilidade

As telas são a listagem (vazia, com dados e com erro) e o formulário de cadastro e de edição, nos dois temas. A confirmação de exclusão não mudou nesta funcionalidade e foi coberta pela suíte E2E.

| Item | Listagem | Formulário |
| --- | --- | --- |
| Teclado (Tab, Enter, Esc) | OK | OK |
| Elementos interativos com rótulos descritivos | OK | OK |
| Imagens com texto alternativo apropriado | OK (ícones e avatar decorativos, ocultos) | Sem imagens |
| Contraste adequado | OK | OK |
| Rótulos associados aos campos | Sem campos | OK |
| Mensagens de erro claras e acessíveis | OK | OK |
| Tamanho de fonte (mínimo medido na listagem: 14 px) | OK | OK (classes de 14 e 16 px) |

Contraste medido ([registro](evidences/contraste.txt)):

| Texto | Claro | Escuro |
| --- | --- | --- |
| Nota | 7,58:1 | 12,00:1 |
| "Sem avaliação" | 4,76:1 | 6,78:1 |
| Orientação e "(opcional)" | 7,58:1 | 12,00:1 |
| Mensagem de erro | 8,36:1 | 9,29:1 |

## Visual e responsividade

- Listagem em 320, 360, 640, 767, 768 e 1280 px, nos dois temas (`ca21-lista-*.png`), com nota "10,0", nota "0,0", sem nota e nomes de 100 caracteres. Nenhuma largura teve rolagem horizontal.
- Formulário vazio, com erro e em edição em 360, 768 e 1280 px (`formulario-*.png`), e com falha ao salvar.
- Estados vazio e de erro ao carregar (`estado-*.png`).

Nenhuma inconsistência introduzida pela funcionalidade.

## Bugs encontrados e corrigidos

| ID | Descrição | Severidade | Status | Correção | Teste de regressão | Evidência |
|----|-----------|------------|--------|----------|--------------------|-----------|
| — | Nenhum bug encontrado | — | — | — | — | — |

## Observações fora dos critérios

Não foram tratadas como bugs e não houve alteração:

1. Um número com mais de 1.000 dígitos enviado direto à API é recusado pelo limite do leitor de JSON com "Requisição malformada", sem indicar o campo Nota. Nada é gravado. É um caso extremo do CA-15 que a interface não produz.
2. "10,00000000000000000001" mostra a mensagem de casas decimais, e não a de faixa. A nota é recusada, e a TechSpec já registra o risco como aceito.
3. Em 768 px, a coluna Nome fica com cerca de 116 px, e um nome de 100 caracteres ocupa várias linhas. Continua legível e sem rolagem, como previsto na TechSpec.

## Conclusão

**APROVADO.** Os 23 critérios de aceitação foram verificados e estão atendidos na `main`, sem bugs.

Pendências de verificação, que este ambiente não permite:

- **Leitor de tela real** (CA-19 e CA-20): a verificação usou a árvore de acessibilidade do Chromium. Ao salvar com Enter de dentro do campo Nota, o foco já está no campo e não se move; se o leitor anuncia o erro nesse momento, depende do leitor e não foi medido.
- **Teclado em celulares** (Android e iOS): a TechSpec pede para conferir no QA se `inputmode="decimal"` mostra a vírgula. Só o atributo foi verificado; o ponto também é aceito.
- **Firefox e Safari:** não testados.
