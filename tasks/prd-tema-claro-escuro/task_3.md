# Tarefa 3.0: Testes E2E do tema e documentação

## Visão geral

Valida no navegador o que o jsdom não consegue verificar: a jornada principal, o sistema operacional como origem do tema, o isolamento entre abas, o tempo de troca, o uso só com o teclado, a acessibilidade nos dois temas, o layout em 360 px e o alto contraste. Também registra no `CLAUDE.md` que as cores do frontend vêm dos tokens, para que as próximas telas nasçam com os dois temas.

Se algum teste revelar um defeito, a correção faz parte desta tarefa.

**Depende de:** 1.0 e 2.0. **Bloqueia:** nenhuma tarefa. Depois dela, o fluxo segue com as skills `executar-review` e `executar-qa`.

<skills>
### Conformidade com skills

Nenhuma skill de implementação de `.claude/skills/` se aplica ao código em `e2e/`, que segue as rules listadas abaixo. A skill **`react`** passa a ser obrigatória se a correção de um defeito exigir mudanças em `frontend/`.
</skills>

<rules>
### Conformidade com o CLAUDE.md e as rules

Foram lidos o `.claude/CLAUDE.md` e todas as rules em `.claude/rules/`: `code-standarts.md`, `folder-structure.md`, `java.md`, `spring.md`, `spring-infrastructure.md` e `tests.md`. As três de backend não se aplicam, porque o backend não muda.

Regras relevantes:

- `tests.md` §2 e §7: E2E em `e2e/`, `getByRole` e `getByLabel`, espera automática do Playwright e nenhum `waitForTimeout`.
- `tests.md` §4: cada teste cria e remove os próprios dados com a fixture `athletes`; nenhuma asserção sobre totais, porque o banco é compartilhado.
- `tests.md` §1: a correção de um defeito vem com um teste que falha sem ela.
- `code-standarts.md` §2, §3 e §7: arquivos de até 100 linhas, funções de até 30 e constantes para tempos, larguras e textos.

Desvios: nenhum. A TechSpec justifica a proporção de E2E maior que a usual: o jsdom não processa o CSS.
</rules>

<requirements>
- Objetivo de qualidade do PRD: a jornada principal (trocar o tema, navegar e recarregar) é coberta por teste E2E.
- Objetivo de acessibilidade do PRD: 0 violações críticas ou sérias em cada um dos dois temas.
- RF5: com um diálogo aberto, o botão de tema fica inacessível.
- RF8 e RF18: com a página rolada, a mudança do sistema operacional troca o tema e mantém a rolagem.
- RF11: a escolha vale só para a aba em que foi feita e termina quando ela é fechada.
- RF19: com 10 atletas, a interface inteira está no novo tema em até 100 ms.
- Requisitos de UI/UX e de acessibilidade do PRD: cabeçalho inteiro em 360 px, botão de pelo menos 44 × 44 px, foco visível nos dois temas e botão identificável no modo de alto contraste.
</requirements>

## Subtarefas

- [ ] 3.1 Completar `support/theme.ts` com os auxiliares do botão, da troca de tema e da preferência do sistema.
- [ ] 3.2 Escrever em `theme.spec.ts` os testes E2E-01 a E2E-03: jornada principal, sistema e abas.
- [ ] 3.3 Escrever em `theme.spec.ts` os testes E2E-08, E2E-09 e E2E-11: tempo de troca, teclado e diálogo aberto.
- [ ] 3.4 Escrever em `themeAppearance.spec.ts` o E2E-05, nos sete estados e nos dois temas.
- [ ] 3.5 Escrever em `themeAppearance.spec.ts` os testes E2E-10 e E2E-12: 360 px e alto contraste.
- [ ] 3.6 Corrigir os defeitos que os testes revelarem.
- [ ] 3.7 Registrar em "Conventions for Claude", no `.claude/CLAUDE.md`, que as cores do frontend vêm dos tokens de `src/index.css`, com valores claro e escuro, e que classes de paleta não são usadas nos componentes.
- [ ] 3.8 Executar a validação final: `npm run typecheck && npm run lint && npm run test:coverage` em `frontend/` e `npm run typecheck && npm test` em `e2e/`, garantindo que tudo passa.

## Detalhes de implementação

Consulte no `techspec.md`:

- "Abordagem de testes" → "Testes E2E": tabela dos casos e notas sobre execução, E2E-05 e organização dos arquivos.
- "Sequenciamento do desenvolvimento" → passo 7 da "Ordem de construção" e "Validação final".
- "Principais decisões" → "O que o protótipo confirmou": o botão, a alteração de atleta, o alto contraste e a borda `danger-line` escura não foram verificados no protótipo e dependem destes testes.
- "Riscos conhecidos": medição de 100 ms em máquina lenta e uso futuro de cores fixas.

Pontos de atenção:

- **Limite de 100 linhas.** `theme.spec.ts` reúne sete casos, e `themeAppearance.spec.ts`, cinco. Extraia passos para `support/`, como `keyboardJourney.ts` e `mouseJourney.ts` já fazem.
- **Reaproveitamento.** `support/checks.ts` já tem a verificação com axe e a de rolagem horizontal; `support/keyboard.ts` e `support/screen.ts` já têm auxiliares de foco e de tela.
- **Fora desta tarefa.** As verificações listadas na TechSpec em "Verificações de QA, fora da suíte" ficam para a skill `executar-qa`.

## Critérios de aceitação relacionados

- CA-01
- CA-02
- CA-04
- CA-06
- CA-07
- CA-08
- CA-11
- CA-13
- CA-16
- CA-18
- CA-19
- CA-20
- CA-21

## Testes da tarefa

### Testes E2E

- [ ] E2E-01 — Jornada principal: trocar, navegar e recarregar
- [ ] E2E-02 — Tema do sistema é seguido com a aplicação aberta
- [ ] E2E-03 — Escolha vale só para a aba
- [ ] E2E-05 — Acessibilidade em cada tema
- [ ] E2E-08 — Interface inteira muda em até 100 ms
- [ ] E2E-09 — Botão usado só com o teclado
- [ ] E2E-10 — Cabeçalho em 360 px
- [ ] E2E-11 — Botão inacessível com diálogo aberto
- [ ] E2E-12 — Botão identificável em alto contraste

## Arquivos relevantes

- `e2e/tests/theme.spec.ts` (criado na tarefa 2.0, completado aqui)
- `e2e/tests/themeAppearance.spec.ts` (criado na tarefa 1.0, completado aqui)
- `e2e/tests/support/theme.ts` (criado na tarefa 2.0, completado aqui)
- `e2e/tests/support/palette.ts` (criado na tarefa 1.0)
- `e2e/tests/support/{athletes,checks,keyboard,screen}.ts` (usados, sem mudança prevista)
- `e2e/playwright.config.ts` (mantido)
- `.claude/CLAUDE.md` (convenção dos tokens)
