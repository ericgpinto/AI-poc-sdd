# Tarefa 7.0: Listagem paginada de atletas

## Visão geral

Constrói a tela `/atletas` para consulta: cabeçalho com "Novo atleta", estados de carregamento, erro e vazio, tabela semântica com avatar, nome, posição, data e ações por linha, e a paginação. A `AthletesView` criada na tarefa 5.0 passa a combinar `usePageParam` e `useAthletesPage`. Os botões de ação recebem seus callbacks por props e são testados com dublês. Eles são ligados aos diálogos na tarefa 8.0 (cadastro e edição) e na tarefa 9.0 (exclusão).

**Depende de:** 6.0. **Bloqueia:** 8.0.

<skills>
### Conformidade com skills

- **`react`** (obrigatória): componentes de até 30 linhas; props explícitas, sem spread; `key` pelo `id` do atleta; `aria-*` nas ações, no avatar e na paginação; Tailwind, sem CSS por componente; sem `useEffect` desnecessário (valores derivados no render). Desvio: a regra 6 cita `features/<domain>/`, mas esta tarefa segue o `folder-structure.md` (`src/athletes/`), conforme a TechSpec.
- **`impeccable`** (recomendada, modo *Operate*): hierarquia visual, estados vazio e de erro, contraste AA, layout em 360 px, ação "Excluir" visualmente destrutiva e foco visível. Desvio: sem `PRODUCT.md` ou `DESIGN.md`; a skill serve só como orientação de design, e as regras da skill `react` prevalecem.
</skills>

<rules>
### Conformidade com o CLAUDE.md e as rules

Foram lidos o `.claude/CLAUDE.md` e todas as rules em `.claude/rules/`: `code-standarts.md`, `folder-structure.md`, `java.md`, `spring.md`, `spring-infrastructure.md` e `tests.md`.

Regras relevantes:

- `code-standarts.md` §4: guard clauses em `AthletesContent` para escolher entre carregando, erro, vazio e tabela.
- `code-standarts.md` §7: textos vindos de `athleteMessages.ts`.
- `folder-structure.md`: `components/`, `views/`, `assets/` e `test/` dentro de `src/athletes/`.
- `tests.md` §3 a §6: testes de integração renderizam a `AthletesView` em `MemoryRouter` com o `athletesService` mockado; consultas por papel e rótulo; um conceito por teste.

Desvios: apenas os das skills, descritos acima.
</rules>

<requirements>
- RF1: cada linha mostra o avatar, o nome, o rótulo da posição e a data de cadastro.
- RF2: cada página mostra no máximo 10 atletas, conforme a página recebida do servidor.
- RF4: a paginação mostra "Anterior", "Próxima", "Página X de Y" e "N atletas"; "Anterior" fica desabilitado na primeira página e "Próxima" na última; o bloco é um `<nav aria-label="Paginação de atletas">` com rótulos acessíveis e indicação da página atual.
- RF5: o avatar é o ícone genérico estático `assets/athlete-avatar.svg`, decorativo (`alt=""` e `aria-hidden`).
- RF6: a data aparece como `dd/mm/aaaa`, via `formatRegistrationDate`.
- RF7: sem atletas, a tela mostra "Nenhum atleta cadastrado ainda." e o botão "Cadastrar primeiro atleta", sem paginação.
- RF8: durante o carregamento aparece "Carregando atletas…"; em caso de falha aparece a mensagem de erro com o botão "Tentar novamente", que chama `reload()`.
- RF10: o botão "Novo atleta" fica sempre visível no cabeçalho.
- RF20 e RF26: cada linha tem as ações "Editar" e "Excluir", com nomes acessíveis "Editar {nome}" e "Excluir {nome}"; "Excluir" é visualmente distinguível como destrutiva.
- Requisitos de UI/UX e de acessibilidade do PRD: sem rolagem horizontal a partir de 360 px; colunas empilhadas abaixo de 640 px, mantendo os papéis ARIA da tabela; `<title>` da página; `h1` "Atletas" com `tabIndex={-1}` (alvo de foco usado na tarefa 9.0).
</requirements>

## Subtarefas

- [x] 7.1 Criar o ícone `assets/athlete-avatar.svg` e o componente `AthleteAvatar`.
- [x] 7.2 Criar `AthleteRowActions`, `AthleteRow` e `AthletesTable`.
- [x] 7.3 Criar `AthletesPagination`.
- [x] 7.4 Criar `AthletesLoading`, `AthletesLoadError` e `AthletesEmptyState`.
- [x] 7.5 Criar `AthletesHeader` e `AthletesContent`.
- [x] 7.6 Completar a `AthletesView` com `<title>`, cabeçalho e conteúdo, combinando `usePageParam` e `useAthletesPage`.
- [x] 7.7 Escrever os testes TU-27, TU-28 e TI-20 a TI-23.
- [x] 7.8 Executar `npm run typecheck && npm run lint && npm run test:coverage` em `frontend/` e `npm test` em `e2e/`, garantindo que tudo passa.

## Detalhes de implementação

Consulte no `techspec.md`:

- "Visão dos componentes" → **Frontend — módulo `src/athletes/` (novo)**: linhas de `views/AthletesView` e dos componentes `AthletesHeader`, `AthletesContent`, `AthletesLoading`, `AthletesLoadError`, `AthletesEmptyState`, `AthletesTable`, `AthleteRow`, `AthleteAvatar`, `AthleteRowActions` e `AthletesPagination`.
- "Design de implementação" → "Textos da interface": carregando, erro de carregamento e estado vazio.
- "Endpoints da API" → `GET /api/athletes`: nota sobre `totalElements = 0` e estado vazio.
- "Conformidade com skills": aplicação das skills `react` e `impeccable`.

## Critérios de aceitação relacionados

- CA-01
- CA-02
- CA-03
- CA-05
- CA-06
- CA-24

## Testes da tarefa

### Testes de unidade

- [x] TU-27 — `AthleteRow` exibe avatar decorativo, nome, rótulo da posição, data e ações nomeadas com o atleta
- [x] TU-28 — `AthletesPagination` mostra "Página X de Y", total e desabilita os extremos

### Testes de integração

- [x] TI-20 — Listagem exibe linha com avatar, nome, posição e data
- [x] TI-21 — Navegação entre páginas com 23 atletas
- [x] TI-22 — Estado vazio com ação para o primeiro cadastro
- [x] TI-23 — Erro de carregamento com nova tentativa bem-sucedida

## Arquivos relevantes

- `frontend/src/athletes/assets/athlete-avatar.svg` (novo)
- `frontend/src/athletes/components/{AthleteAvatar,AthleteRow,AthleteRowActions,AthletesTable}.tsx` (novos)
- `frontend/src/athletes/components/AthletesPagination.tsx` (novo)
- `frontend/src/athletes/components/{AthletesLoading,AthletesLoadError,AthletesEmptyState}.tsx` (novos)
- `frontend/src/athletes/components/{AthletesHeader,AthletesContent}.tsx` (novos)
- `frontend/src/athletes/views/AthletesView.tsx` (criado na tarefa 5.0, completado aqui)
- `frontend/src/athletes/test/…` (novos)
- `frontend/src/athletes/{hooks,lib,services,types}/…` (criados na tarefa 6.0)
