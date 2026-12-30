# Tarefa 6.0: Testes E2E da nota

## Visão geral

Verifica no navegador, com o backend real, a jornada principal da nota: cadastrar, ver na listagem, alterar e remover. Também cobre o que os testes de unidade e de integração não alcançam: uso só com o teclado, acessibilidade, larguras de tela e cores nos temas claro e escuro.

**Depende de:** 4.0 e 5.0. **Bloqueia:** nenhuma.

<skills>
### Conformidade com skills

Nenhuma skill de `.claude/skills/` se aplica diretamente a esta tarefa. Se um teste revelar um defeito no frontend, a correção segue a skill **`react`**.
</skills>

<rules>
### Conformidade com o CLAUDE.md e as rules

Foram lidos o `.claude/CLAUDE.md` e todas as rules em `.claude/rules/`: `code-standarts.md`, `folder-structure.md`, `java.md`, `spring.md`, `spring-infrastructure.md` e `tests.md`. As três de backend não se aplicam, porque o backend não muda.

Regras relevantes:

- `tests.md` §2 e §3: testes E2E em `e2e/`, poucos e voltados às jornadas críticas.
- `tests.md` §4: cada teste cria os próprios atletas, e a fixture `athletes` os remove; nenhuma espera fixa.
- `tests.md` §7: localizadores voltados ao usuário (`getByRole`, `getByLabel`).
- `code-standarts.md` §2, §3 e §7: arquivos de até 100 linhas, funções de até 30 e constantes para larguras e textos.

Desvios: nenhum.
</rules>

<requirements>
- Objetivo de qualidade do PRD: a jornada principal (cadastrar com nota, ver na listagem, alterar e remover) coberta por teste E2E.
- RF6 e RF19: a nota alterada ou removida aparece na listagem e se mantém após recarregar a página.
- Objetivo de acessibilidade do PRD: 0 violações críticas ou sérias na listagem e no formulário, nos dois temas.
- RF15 e RF18: nome, posição, nota, data e ações legíveis em 360, 640, 768 e 1280 px, sem rolagem horizontal.
- UI/UX: em telas estreitas, a nota aparece identificada como "Nota 8,5".
- Acessibilidade: a nota continua associada à coluna "Nota" em telas estreitas, e o foco é visível no campo.
</requirements>

## Subtarefas

- [ ] 6.1 Aceitar uma nota opcional em `register`, em `support/athletes.ts`, e acrescentar o localizador do campo Nota a `support/screen.ts`.
- [ ] 6.2 Criar `support/ratingJourney.ts` e `athleteRating.spec.ts`, com o E2E-01.
- [ ] 6.3 Escrever o E2E-02, reaproveitando `support/keyboard.ts`.
- [ ] 6.4 Escrever o E2E-03, com a listagem e o formulário nos dois temas.
- [ ] 6.5 Escrever o E2E-04 e o E2E-05, com a verificação da largura mínima do nome.
- [ ] 6.6 Criar `support/paletteRating.ts` e incluí-lo em `support/palette.ts`, com o E2E-06.
- [ ] 6.7 Executar `npm run typecheck && npm test` em `e2e/` e, por fim, `./gradlew check` em `backend/` e `npm run typecheck && npm run lint && npm run test:coverage` em `frontend/`, garantindo que tudo passa.

## Detalhes de implementação

Consulte no `techspec.md`:

- "Testes E2E": casos e a nota sobre a largura mínima do nome no E2E-04.
- "Testes existentes que precisam mudar": linhas de `e2e/tests/support/`.
- "Limite de 100 linhas": arquivos do E2E sem espaço para casos novos.
- "Principais interfaces" → tabela "Campo e célula: requisitos de marcação": nomes acessíveis esperados.
- "Tokens de cor — `src/index.css`": cores esperadas no E2E-06.
- "Dependências técnicas": reinício do backend.
- "Sequenciamento do desenvolvimento" → passo 6 da "Ordem de construção".

Pontos de atenção:

- **Reiniciar o backend antes de rodar.** Fora do CI, o Playwright reutiliza um servidor que já esteja no ar. Sem a `V3`, os testes falham.
- **Onde pôr os casos.** `athletes.spec.ts` (95 linhas), `paletteList.ts` (95) e `accessibilityStates.ts` (91) estão perto do limite; use os arquivos novos.
- **Cores por `themeAppearance.spec.ts`.** Ele já percorre `PALETTE` nos dois temas; basta incluir a tela de `paletteRating.ts`.
- **`SAMPLE` já tem `rating`** desde a tarefa 3.0. O E2E-06 precisa também de um atleta sem nota na resposta simulada.

## Critérios de aceitação relacionados

- CA-01
- CA-12
- CA-13
- CA-18
- CA-19
- CA-20
- CA-21
- CA-22

## Testes da tarefa

### Testes E2E

- [ ] E2E-01 — Cadastrar com nota, ver na listagem, alterar e remover
- [ ] E2E-02 — Cadastrar com nota usando só o teclado
- [ ] E2E-03 — axe na listagem com e sem nota e no formulário com e sem erro na nota, nos dois temas
- [ ] E2E-04 — Listagem em 360, 640, 768 e 1280 px, nos dois temas
- [ ] E2E-05 — Em 360 px, a nota continua associada à coluna
- [ ] E2E-06 — Cores da nota, de "Sem avaliação", da orientação e de "(opcional)" nos dois temas

## Arquivos relevantes

- `e2e/tests/athleteRating.spec.ts` (novo)
- `e2e/tests/support/{ratingJourney,paletteRating}.ts` (novos)
- `e2e/tests/support/{athletes,screen,palette}.ts` (modificados)
- `e2e/tests/support/mockApi.ts` (alterado na tarefa 3.0, modificado aqui para o atleta sem nota)
- `e2e/tests/themeAppearance.spec.ts` (referência para o E2E-06)
- `e2e/tests/support/{checks,keyboard,keyboardJourney,theme,colors,paletteTypes}.ts` (referência)
