# Tarefa 1.0: Tokens de cor e aparência do tema escuro

## Visão geral

Prepara a aparência dos dois temas. Primeiro, um teste E2E fixa as cores atuais do tema claro, com o frontend ainda sem alterações. Depois, as classes de paleta dos componentes são trocadas por tokens semânticos definidos em `src/index.css`, sem mudar o tema claro. Por fim, entram os valores escuros, o `color-scheme`, o contorno das superfícies e a regra que suspende as transições.

Ao final, a aplicação continua igual para o usuário: o tema escuro existe no CSS, mas só aparece quando o `<html>` recebe `data-theme="dark"`, o que passa a acontecer na tarefa 2.0.

**Depende de:** nenhuma tarefa. **Bloqueia:** 2.0 e 3.0.

<skills>
### Conformidade com skills

- **`react`** (obrigatória): componentes de até 30 linhas, props explícitas, `aria-hidden` no avatar e estilo com Tailwind em nomes de classe completos. Desvio previsto na TechSpec: `index.css` recebe tokens e regras globais, não estilos de componente.
- **`impeccable`** (recomendada, modo *Operate*): revisão visual do tema escuro, com atenção à hierarquia, à separação das superfícies e ao contraste. Desvio: sem `PRODUCT.md` ou `DESIGN.md`; a skill serve só como orientação, sem criá-los, e as regras da skill `react` prevalecem.
</skills>

<rules>
### Conformidade com o CLAUDE.md e as rules

Foram lidos o `.claude/CLAUDE.md` e todas as rules em `.claude/rules/`: `code-standarts.md`, `folder-structure.md`, `java.md`, `spring.md`, `spring-infrastructure.md` e `tests.md`. As três de backend não se aplicam, porque o backend não muda.

Regras relevantes:

- `code-standarts.md` §1, §2, §6 e §7: sem comentários, arquivos de até 100 linhas, sem linhas em branco dentro de funções e constantes para valores fixos, também no código de teste.
- `folder-structure.md`: `buttonClasses.ts` vai para `shared/lib/`, porque o módulo `theme/` da tarefa 2.0 também o usa; `fieldClasses.ts` continua em `athletes/`.
- `tests.md` §1: nenhum teste existente é removido ou enfraquecido. Só o seletor do avatar muda, e a verificação continua a mesma.
- `tests.md` §2, §4 e §7: E2E em `e2e/`, testes independentes, localização por papel e rótulo e nenhuma espera fixa.

Desvios: apenas os das skills, descritos acima.
</rules>

<requirements>
- RF14: os dois temas têm cores definidas para todos os elementos listados: estrutura, listagem, estados, diálogos, mensagens, carregamento e falha de tela.
- RF15: a lista de Posição e as barras de rolagem acompanham o tema, por meio do `color-scheme`.
- RF16: o tema claro mantém as cores e a aparência atuais.
- RF17: ação principal, ação destrutiva, sucesso, erro, campo inválido, item atual, foco e controle desabilitado continuam distinguíveis nos dois temas.
- RF19 (parte de CSS): existe a regra que suspende as transições enquanto `data-theme-switching` estiver presente.
- Requisitos de UI/UX do PRD: verde como destaque e vermelho para erros e ações destrutivas; cartões, diálogos e mensagens distinguíveis do fundo no escuro.
- Requisito de acessibilidade do PRD: contraste mínimo de 4,5:1 para textos e de 3:1 para textos grandes, ícones com significado, bordas de campos e foco.
</requirements>

## Subtarefas

- [x] 1.1 Criar `e2e/tests/support/palette.ts` com a lista de elementos e as cores claras atuais, e o E2E-06 em `e2e/tests/themeAppearance.spec.ts`. Executá-lo e vê-lo passar **antes de qualquer mudança em `frontend/`**.
- [x] 1.2 Declarar em `src/index.css`, com `@theme`, todos os tokens da TechSpec com os valores claros.
- [x] 1.3 Trocar as classes de paleta pelos tokens em `AppLayout`, `ScreenErrorBoundary`, `fieldClasses.ts`, `buttonClasses.ts` e nos componentes de `athletes/`, sem mudar marcação nem comportamento.
- [x] 1.4 Mover `buttonClasses.ts` para `src/shared/lib/` e atualizar as importações.
- [x] 1.5 Converter `AthleteAvatar` para SVG inline, remover `athlete-avatar.svg`, ajustar o seletor nos dois testes existentes e acrescentar o avatar à lista de `palette.ts`.
- [x] 1.6 Confirmar que a busca por `slate-`, `red-`, `emerald-` e `bg-white` em `frontend/src/` só encontra resultados em `index.css`, e que E2E-06 e a suíte existente continuam passando.
- [x] 1.7 Acrescentar a `index.css` os valores de `:root[data-theme="dark"]`, o `color-scheme` por tema, o fundo do `:root` no escuro e a regra de `data-theme-switching`. Aplicar o contorno `surface-edge` a tabela, cartões e diálogos.
- [x] 1.8 Acrescentar as cores escuras a `palette.ts` e escrever o E2E-07, que define `data-theme` diretamente no `<html>`.
- [x] 1.9 Executar `npm run typecheck && npm run lint && npm run test:coverage` em `frontend/` e `npm run typecheck && npm test` em `e2e/`, garantindo que tudo passa.

## Detalhes de implementação

Consulte no `techspec.md`:

- "Modelos de dados" → "Tokens de cor": tabela com os valores claro e escuro de cada token e as notas sobre `@theme`, avatar, `text-white`, `surface-edge` e `color-scheme`.
- "Modelos de dados" → "`<html>` — tema vigente": significado de `data-theme` e `data-theme-switching`.
- "Visão dos componentes" → **Modificados**: `src/index.css`, `buttonClasses.ts`, `AthleteAvatar` e os componentes com cor.
- "Testes E2E" → notas sobre E2E-06, E2E-07 e organização dos arquivos.
- "Sequenciamento do desenvolvimento" → passos 1 a 3 da "Ordem de construção".
- "Considerações técnicas" → "Principais decisões": tokens semânticos, avatar em SVG inline, `emerald-700` na ação principal e cores computadas em vez de screenshots.

Pontos de atenção:

- **Avatar no E2E-06.** Hoje ele é um `<img>`, e as cores internas não aparecem nas cores computadas da página. Por isso ele só entra em `palette.ts` na subtarefa 1.5, com os hexadecimais do SVG removido: `#e2e8f0` no fundo e `#64748b` na figura.
- **Valores do E2E-06.** Fora a inclusão do avatar, as cores claras registradas na subtarefa 1.1 não podem ser ajustadas durante a migração. Se o teste falhar, o erro está na migração.
- **Variante `icon`.** Ela e a saída do `px-4` da base de `BUTTON_CLASSES` ficam para a tarefa 2.0, junto com o botão que as usa.

## Critérios de aceitação relacionados

- CA-11
- CA-12
- CA-13

## Testes da tarefa

Nenhum caso de unidade ou de integração da TechSpec é específico desta tarefa, porque o jsdom não processa o CSS. A suíte existente do frontend protege o comportamento dos componentes alterados.

### Testes E2E

- [x] E2E-06 — Tema claro mantém as cores atuais
- [x] E2E-07 — Tema escuro alcança todos os elementos

## Arquivos relevantes

- `e2e/tests/themeAppearance.spec.ts` (novo)
- `e2e/tests/support/palette.ts` (novo)
- `frontend/src/index.css` (modificado)
- `frontend/src/app/{AppLayout,ScreenErrorBoundary}.tsx` (modificados)
- `frontend/src/athletes/lib/buttonClasses.ts` → `frontend/src/shared/lib/buttonClasses.ts` (movido e modificado)
- `frontend/src/athletes/lib/fieldClasses.ts` (modificado)
- `frontend/src/athletes/components/{AthleteAvatar,AthleteRow,AthletesEmptyState,AthletesHeader,AthletesLoadError,AthletesLoading,AthletesPagination,AthletesTable,AthletesTableHead,DeleteAthleteDialog,DialogError,ModalDialog,StatusMessage}.tsx` (cores)
- `frontend/src/athletes/components/{AthleteFormActions,AthleteRowActions,DeleteAthleteActions,PageButton}.tsx` (só a importação de `buttonClasses`)
- `frontend/src/athletes/test/{athleteRow,athletesScreenList}.test.tsx` (seletor do avatar)
- `frontend/src/athletes/assets/athlete-avatar.svg` (removido)
- `e2e/tests/support/{athletes,checks,screen}.ts` (usados, sem mudança prevista)
