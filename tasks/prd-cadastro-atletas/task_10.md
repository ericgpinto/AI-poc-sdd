# Tarefa 10.0: Testes E2E de atletas

## Visão geral

Valida as jornadas críticas com Playwright, contra o frontend e o backend reais: a jornada principal (cadastrar, ver, editar e excluir), a jornada feita só com o teclado, a verificação automatizada de acessibilidade com axe e o layout em 360 px. A configuração do Playwright passa a subir também o backend, e o Docker Compose sobe o PostgreSQL de dev.

**Depende de:** 4.0 e 9.0. **Bloqueia:** nenhuma tarefa. Depois dela, o fluxo segue com as skills `executar-review` e `executar-qa`.

<skills>
### Conformidade com skills

Nenhuma skill de implementação de `.claude/skills/` se aplica: o código fica em `e2e/`, fora de `frontend/`, e por isso a skill `react` não vale aqui. O código segue as rules listadas abaixo.
</skills>

<rules>
### Conformidade com o CLAUDE.md e as rules

Foram lidos o `.claude/CLAUDE.md` e todas as rules em `.claude/rules/`: `code-standarts.md`, `folder-structure.md`, `java.md`, `spring.md`, `spring-infrastructure.md` e `tests.md`.

Regras relevantes:

- `tests.md` §2: os testes E2E ficam na pasta `e2e/` da raiz.
- `tests.md` §3: poucos E2E; os critérios com volumes exatos de paginação e de falha do servidor ficam nos testes de integração, como decidido na TechSpec.
- `tests.md` §4: testes independentes e repetíveis, com nome único por teste, criação e limpeza dos dados via `request`, nenhuma asserção sobre totais e a data de hoje calculada em `America/Sao_Paulo`.
- `tests.md` §7: `getByRole` e `getByLabel`, espera automática do Playwright e nenhum `waitForTimeout`.
- `code-standarts.md`: sem comentários, limites de tamanho e constantes (URLs, timeouts e tamanhos de viewport) também no código de teste.
- `CLAUDE.md`: os comandos rodam dentro de `e2e/` (`npm test` e `npm run typecheck`).
- `folder-structure.md`: `e2e/tests/` para os testes, com os helpers em `tests/support/`.

Desvios: nenhum. A seção "E2E" do `CLAUDE.md` diz que o Playwright não sobe o backend; ela é atualizada nesta tarefa para refletir a nova configuração.
</rules>

<requirements>
- Objetivo de qualidade do PRD: a jornada principal (cadastrar, ver na listagem, alterar e excluir) é coberta por um teste E2E.
- Objetivo de acessibilidade do PRD: 0 violações `critical` ou `serious` no axe (`wcag2a`, `wcag2aa`, `wcag21a` e `wcag21aa`) na listagem, no diálogo de formulário com erros visíveis e no diálogo de exclusão.
- US6: todas as jornadas podem ser feitas só com o teclado, com foco visível a cada passo, e Esc devolve o foco ao gatilho.
- Requisito de UI/UX do PRD: nenhuma rolagem horizontal com viewport de 360 px, na listagem e nos diálogos.
- Isolamento no banco compartilhado: nomes únicos no formato `E2E {título curto} {uuid curto}`, limpeza via `request.delete('/api/athletes/{id}')` e linhas localizadas pelo nome único, nunca pela posição na tabela.
</requirements>

## Subtarefas

- [x] 10.1 Atualizar o `playwright.config.ts` para que o `webServer` seja uma lista: o backend (`./gradlew bootRun`, `cwd: ../backend`, `url: http://localhost:8080/v3/api-docs`, `timeout: 180_000`) e o frontend já existente, com `reuseExistingServer` desligado apenas em CI.
- [x] 10.2 Adicionar `@axe-core/playwright` (^4.14) ao `e2e/package.json` e atualizar o `package-lock.json`.
- [x] 10.3 Criar `tests/support/athletes.ts` com os helpers: nome único, criação e exclusão via `request` e data de hoje em `America/Sao_Paulo`.
- [x] 10.4 Criar `tests/athletes.spec.ts` com os casos E2E-01 a E2E-04.
- [x] 10.5 Atualizar a seção "E2E" do `.claude/CLAUDE.md`: o Playwright sobe também o backend, o que exige Docker e JDK 27.
- [x] 10.6 Executar `npm run typecheck` e `npm test` em `e2e/`, garantindo que tudo passa, incluindo `tests/app.spec.ts`.

## Detalhes de implementação

Consulte no `techspec.md`:

- "Visão dos componentes" → **E2E (modificado)**: `playwright.config.ts`, `package.json`, `tests/athletes.spec.ts`, `tests/support/athletes.ts` e `tests/app.spec.ts`.
- "Abordagem de testes" → "Testes E2E": tabela dos casos e o parágrafo sobre isolamento, nomes únicos e limpeza.
- "Sequenciamento do desenvolvimento" → passo 8 da "Ordem de construção" e "Dependências técnicas" (Docker e JDK 27).
- "Considerações técnicas" → "Principais decisões" (Playwright sobe o backend) e "Riscos conhecidos" (dados compartilhados no E2E, fronteira de meia-noite e acesso ao Docker).

Se a execução precisar de portas isoladas (skill `executar-task`), as URLs do `webServer` e o destino do proxy podem ser lidos de variáveis de ambiente (`VITE_API_PROXY_TARGET` já existe), mantendo 8080 e 5173 como padrão.

## Critérios de aceitação relacionados

- CA-07
- CA-10
- CA-15
- CA-19
- CA-20
- CA-22
- CA-23
- CA-24

## Testes da tarefa

### Testes E2E

- [x] E2E-01 — Jornada principal: cadastrar, ver, editar e excluir
- [x] E2E-02 — Jornada apenas com teclado, com foco visível
- [x] E2E-03 — Verificação automatizada de acessibilidade
- [x] E2E-04 — Layout em 360 px sem rolagem horizontal

## Arquivos relevantes

- `e2e/playwright.config.ts` (modificado)
- `e2e/package.json`, `e2e/package-lock.json` (modificados)
- `e2e/tests/athletes.spec.ts` (novo)
- `e2e/tests/support/athletes.ts` (novo)
- `e2e/tests/app.spec.ts` (mantido)
- `.claude/CLAUDE.md` (seção "E2E")
- `backend/compose.yaml` (usado pelo `bootRun` para subir o PostgreSQL)
