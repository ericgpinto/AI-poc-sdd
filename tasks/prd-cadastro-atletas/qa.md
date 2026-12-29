# Relatório de QA — Cadastro de atletas

As evidências estão em [`evidences/`](evidences/).

## Resumo

- Data: 28/12/2026
- Status: **APROVADO**
- Total de critérios de aceitação: 25
- Critérios de aceitação atendidos: 25
- Bugs encontrados: 5 (todos corrigidos, com teste de regressão, e incorporados à `main`)

## Ambiente

| Serviço | Onde | Como foi iniciado |
| --- | --- | --- |
| PostgreSQL 18 | `127.0.0.1:55432` | contêiner descartável `qa-atletas-pg` |
| Backend | `http://localhost:3017` | `java -jar` de uma cópia do `bootJar` (JDK 27), sem Docker Compose |
| Frontend | `http://localhost:5117` | `vite --port 5117 --strictPort --bypass-lock`, com proxy para `:3017` |
| Navegador | Chromium | Playwright de `e2e/`, por roteiros descartáveis |

Os serviços que já estavam no ar (backend em `8080`, Vite em `5173` e o Postgres do Docker Compose) não foram usados nem encerrados e continuavam respondendo ao final.

**Encerramento:** backend e frontend do QA encerrados com `SIGTERM`, contêiner e volume removidos, portas `3017`, `5117` e `55432` livres. Ficaram apenas workers de um daemon Gradle anterior à execução.

**Efeitos sobre o ambiente local:** `./gradlew check` recompilou `backend/build`, que o backend em `8080` usa (o DevTools pode tê-lo reiniciado), e o segundo Vite refez o cache de dependências em `frontend/node_modules/.vite` (recarregue a aba em `5173` se algo parecer estranho).

## Critérios de aceitação verificados

`PASSOU` é o resultado final. Onde houve falha, o bug está indicado.

| ID | Critério de aceitação | Casos de teste | Status | Evidência |
|----|-----------------------|----------------|--------|-----------|
| CA-01 | Linha com avatar, nome, posição e data | TU-13, TU-18, TU-27, TI-01, TI-20 | PASSOU | [captura](evidences/ca01-linha-da-listagem.png) |
| CA-02 | 23 atletas: 10 na página 1, "Página 1 de 3" | TU-10, TU-14, TU-24, TU-28, TI-01, TI-11, TI-21 | PASSOU | [captura](evidences/ca02-pagina-1-de-3.png) |
| CA-03 | Página 3 com 3 atletas, "Próxima" desabilitado | TU-24, TU-28, TI-11, TI-21 | PASSOU | [captura](evidences/ca03-pagina-3-de-3.png) |
| CA-04 | Cada atleta uma única vez, do mais recente ao mais antigo, inclusive com datas empatadas | TU-10, TI-11 | PASSOU | [captura](evidences/ca04-pagina-3-empates.png) |
| CA-05 | Estado vazio com ação de primeiro cadastro, sem paginação | TU-12, TI-22 | PASSOU | [captura](evidences/ca05-estado-vazio.png) |
| CA-06 | Servidor indisponível: erro e "Tentar novamente" | TU-20, TU-21, TU-25, TI-10, TI-23 | PASSOU | [erro](evidences/ca06-servidor-indisponivel.png), [retorno](evidences/ca06-apos-tentar-novamente.png) |
| CA-07 | Cadastro com sucesso aparece no topo da página 1 | TU-05, TU-19, TU-22, TI-03, TI-13, TI-24, E2E-01 | PASSOU | [captura](evidences/ca07-atleta-cadastrado.png) |
| CA-08 | Nome vazio, só com espaços ou com 1 caractere é recusado | TU-02, TU-15, TU-26, TI-04, TI-25 | PASSOU (servidor: BUG-01) | [captura](evidences/ca08-nome-invalido.png) |
| CA-09 | 101 caracteres recusado, 100 aceito | TU-02, TU-03, TU-15, TU-16, TI-04, TI-25 | PASSOU | [101](evidences/ca09-nome-101-caracteres.png), [100](evidences/ca09-nome-100-caracteres.png) |
| CA-10 | Espaços das extremidades são removidos | TU-01, TU-05, TU-16, TI-13, E2E-01 | PASSOU | [captura](evidences/ca10-nome-aparado.png) |
| CA-11 | Homônimos são aceitos | TI-13 | PASSOU | [captura](evidences/ca11-homonimos.png) |
| CA-12 | Posição obrigatória | TU-04, TU-17, TU-19, TI-05, TI-25 | PASSOU | [captura](evidences/ca12-posicao-obrigatoria.png) |
| CA-13 | Servidor recusa dados inválidos, informa o campo e nada grava | TU-02, TU-04, TU-23, TI-02, TI-04, TI-05, TI-06, TI-08, TI-12, TI-14 | PASSOU (BUG-01, BUG-02) | [respostas](evidences/ca13-respostas-da-api.txt) |
| CA-14 | Falha ao salvar: botão desabilitado, erro, dados mantidos, nada criado | TU-21, TU-23, TU-26, TI-10, TI-26 | PASSOU (BUG-03) | [salvando](evidences/ca14-salvando.png), [erro](evidences/ca14-erro-de-salvamento.png) |
| CA-15 | Edição na página 2 permanece na página 2 com a mesma data | TU-06, TU-22, TI-15, TI-27, E2E-01 | PASSOU | [captura](evidences/ca15-edicao-na-pagina-2.png) |
| CA-16 | Não há como alterar a data de cadastro | TU-06, TU-30, TI-15 | PASSOU | [captura](evidences/ca16-formulario-de-edicao.png) |
| CA-17 | Cancelar a edição mantém os dados | TI-28 | PASSOU | [captura](evidences/ca17-edicao-cancelada.png) |
| CA-18 | Atleta excluído em outra aba: aviso e lista atualizada | TU-07, TU-09, TU-23, TI-07, TI-29 | PASSOU | [editar](evidences/ca18-editar-atleta-excluido.png), [excluir](evidences/ca18-excluir-atleta-excluido.png) |
| CA-19 | Confirmação cita o nome; cancelar mantém | TI-30, E2E-01 | PASSOU | [captura](evidences/ca19-confirmacao-de-exclusao.png) |
| CA-20 | Exclusão confirmada não volta após recarregar | TU-08, TU-22, TI-09, TI-30, E2E-01 | PASSOU | [captura](evidences/ca20-atleta-excluido.png) |
| CA-21 | Excluir o único da página 2 volta para a página 1 | TU-11, TU-25, TI-16, TI-31 | PASSOU | [captura](evidences/ca21-volta-para-pagina-1.png) |
| CA-22 | Todas as jornadas só por teclado, com foco visível | TI-32, E2E-02 | PASSOU (BUG-04) | [diálogo](evidences/ca22-foco-no-dialogo.png), [linha](evidences/ca22-foco-visivel-editar.png) |
| CA-23 | Esc fecha sem salvar e devolve o foco | TU-31, TI-32, E2E-02 | PASSOU | após o Esc: [cadastro](evidences/ca23-apos-esc-cadastro.png), [edição](evidences/ca23-apos-esc-edicao.png), [exclusão](evidences/ca23-apos-esc-exclusao.png) |
| CA-24 | Ações com o nome do atleta, avatar ignorado, mensagens anunciadas | TU-27, TU-29, E2E-03 | PASSOU (BUG-05) | [árvore](evidences/ca24-arvore-de-acessibilidade.yml), [mensagem](evidences/ca24-mensagem-de-sucesso.png) |
| CA-25 | Listagem com 10.000 atletas em até 1 s (p95) | TI-17 | PASSOU | [latências](evidences/ca25-latencias.txt), [captura](evidences/ca25-10000-atletas-ultima-pagina.png) |

No CA-25, o p95 medido na API ficou em 6,5 ms ou menos na listagem e em 4,1 ms ou menos em cadastro, alteração e exclusão (100 amostras cada), o que também atende ao objetivo de desempenho do PRD para essas operações. A tela apareceu em até 851 ms, em uma amostra por página, no servidor de desenvolvimento.

## Testes E2E executados

| ID | Fluxo | Resultado | Observações |
|----|-------|-----------|-------------|
| E2E-01 | Cadastrar, ver, editar e excluir | PASSOU | |
| E2E-02 | Jornada só por teclado, com foco visível | PASSOU | |
| E2E-03 | Verificação com axe (listagem, formulário com erros, exclusão) | PASSOU | |
| E2E-04 | 360 px sem rolagem horizontal | PASSOU | |
| Regressão BUG-03 | Esc repetido durante o salvamento | PASSOU | `athleteFailures.spec.ts`; falhava 10 de 10 sem a correção |
| Regressão BUG-04 | Foco após falha no salvamento | PASSOU | `athleteFailures.spec.ts` |
| `app.spec.ts` | A aplicação abre | PASSOU | |

Suíte final: 7 de 7, contra o ambiente do QA (`E2E_BACKEND_PORT=3017 E2E_FRONTEND_PORT=5117 npm test`).

## Testes automatizados e cobertura

| Camada | ID | Resultado | Validação/comando | Observações |
|--------|----|-----------|-------------------|------------|
| Unidade (backend) | TU-01 a TU-14 | PASSOU | `./gradlew clean check` | `AthleteRequestTest`, `AthleteServiceTest`, `AthleteServiceListTest`, `AthleteMapperTest` |
| Integração (backend) | TI-01 a TI-19 | PASSOU | `./gradlew clean check` | controllers, repositório, desempenho, módulos e OpenAPI |
| Unidade (frontend) | TU-15 a TU-31 | PASSOU | `npm run test:coverage` | `lib`, `services`, hooks e componentes |
| Integração (frontend) | TI-20 a TI-33 | PASSOU | `npm run test:coverage` | `AthletesView` e shell |
| Tipos e lint | — | PASSOU | `npm run typecheck`, `npm run lint`, `typecheck` em `e2e/` | |

- Backend: 90 testes, nenhuma falha nem teste pulado. Cobertura (JaCoCo): 98% de instruções e 96% de ramos.
- Frontend: 108 testes. Cobertura (v8): 98,99% de instruções, 95,13% de ramos, 100% de funções e de linhas.
- Meta do projeto: 80%.

## Acessibilidade

| Item | Listagem | Formulário | Confirmação de exclusão |
| --- | --- | --- | --- |
| Teclado (Tab, Enter, Esc) | OK | OK (BUG-03, BUG-04) | OK (BUG-03) |
| Elementos interativos com rótulos descritivos | OK | OK | OK |
| Imagens com `alt` apropriado | OK (avatar decorativo) | Sem imagens | Sem imagens |
| Contraste (axe, sem violações) | OK, inclusive vazio, erro e sucesso | OK, com erros visíveis | OK |
| Rótulos associados aos campos | Sem campos | OK | Sem campos |
| Mensagens de erro claras e acessíveis | OK (`role="alert"`) | OK (`aria-invalid` e `aria-describedby`) | OK (`role="alert"`) |
| Tamanho de fonte (mínimo medido: 14 px) | OK | OK | OK |

**Limite desta verificação:** não houve teste com leitor de tela real. O CA-24 e o BUG-05 foram verificados pela árvore de acessibilidade e pelas alterações do DOM nas regiões vivas, somente em Chromium.

## Visual e responsividade

Capturas em 320, 360, 640, 768, 1024 e 1280 px (`visual-*.png`), além dos estados vazio, carregando e erro em 360 px. Não houve rolagem horizontal nem botão cortado na listagem, no formulário ou na confirmação, inclusive com um nome de 100 caracteres sem espaços.

Inconsistências cosméticas, não corrigidas:

- Em 640 px, um nome muito longo e sem espaços quebra em muitas linhas e deixa a linha alta.
- A mensagem de status flutua sobre linhas da tabela por 5 segundos, sem bloquear cliques.

## Bugs encontrados e corrigidos

| ID | Descrição | Severidade | Status | Correção | Teste de regressão | Evidência |
|----|-----------|------------|--------|----------|--------------------|-----------|
| BUG-01 | O servidor aceitava nome formado só por espaços não separáveis (U+00A0, U+2007, U+202F) ou BOM, no cadastro e na edição (CA-08, CA-13, RF15) | Média | Corrigido | `EdgeSpaces` apara no servidor os mesmos espaços que o navegador (`fix/nome_aceita_espacos_nao_separaveis`) | `AthleteRequestTest.givenOuterUnicodeSpaces_…` | [antes](evidences/bug01-antes-listagem.png), [depois](evidences/bug01-depois-listagem.png), [API antes](evidences/bug01-bug02-antes-respostas-da-api.txt), [API depois](evidences/bug01-bug02-depois-respostas-da-api.txt) |
| BUG-02 | Nome com caractere NUL respondia 500; surrogate sem par era gravado como `?` | Baixa | Corrigido | Validação no campo `name` com 400; violações em ordem determinística (`fix/nome_com_caractere_nulo_gera_erro_500`) | `AthleteRequestTest` (casos NUL e surrogate) | [API antes](evidences/bug01-bug02-antes-respostas-da-api.txt), [API depois](evidences/bug01-bug02-depois-respostas-da-api.txt) |
| BUG-03 | Esc repetido durante salvamento ou exclusão fechava o diálogo; o erro ficava invisível e "Novo atleta" não reabria até recarregar a página (RF16, RF18, RF30) | Alta | Corrigido | `ModalDialog` passa a tratar o evento `close`: reabre se ocupado, senão avisa o fechamento (`fix/esc_repetido_trava_dialogo_em_envio`) | `modalDialog.test.tsx` (2 casos) e `athleteFailures.spec.ts` | antes: [cadastro](evidences/bug03-antes-cadastro-apos-falha.png), [exclusão](evidences/bug03-antes-exclusao-apos-falha.png); depois: [cadastro](evidences/bug03-depois-cadastro-apos-falha.png), [exclusão](evidences/bug03-depois-exclusao-apos-falha.png) |
| BUG-04 | Após falha ao salvar pelo botão, o foco ia para o `body`, fora do diálogo | Média | Corrigido | `useFormSubmission` devolve o foco perdido (`fix/foco_perdido_apos_falha_ao_salvar`) | `athletesCreateFocus.test.tsx` e `athleteFailures.spec.ts` | [antes](evidences/bug04-antes-foco-fora-do-dialogo.png), [depois](evidences/bug04-depois-foco-no-botao-salvar.png) |
| BUG-05 | Mensagem igual à anterior (duas exclusões em menos de 5 s) não era anunciada (CA-24) | Baixa | Corrigido | Cada anúncio recebe identificador e o texto entra de novo na região viva (`fix/mensagem_repetida_nao_anunciada`) | `statusMessage.test.tsx` | [antes e depois](evidences/bug05-anuncios-antes-e-depois.txt) |

### Ponto para revisar

O BUG-02 criou a mensagem **"Informe um nome sem caracteres inválidos."**, que não está na tabela de `InvalidField` da TechSpec. O formato da resposta não mudou, e a TechSpec não foi alterada.

## Observações fora dos critérios

Não foram tratadas como bugs do PRD e não houve alteração:

- Respostas 405 e 415 usam o corpo padrão do Spring, e não `ProblemDetail` (`spring.md` §5). A TechSpec mantém `spring.mvc.problemdetails.enabled` desligado.
- Um nome formado só por caracteres invisíveis que não são espaços (por exemplo, U+200B) continua aceito pela interface e pelo servidor.
- Ao acionar "Tentar novamente", o botão sai da tela e o foco vai para o `body`.
- Os testes cobriram apenas Chromium.

## Conclusão

**APROVADO.** Os 25 critérios de aceitação foram verificados e estão atendidos na `main`. Os cinco bugs apareceram fora do caminho principal (entrada direta na API, Esc repetido, falhas de salvamento e anúncios seguidos), foram corrigidos na causa e têm teste de regressão.
