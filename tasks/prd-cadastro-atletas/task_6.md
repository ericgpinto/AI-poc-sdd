# Tarefa 6.0: Camada de dados do módulo de atletas

## Visão geral

Cria a base não visual de `src/athletes/`: os tipos, os utilitários puros (posições, validação, formatação de data e textos da interface), o `athletesService` com *type guards* e tradução de erros, e os hooks que leem a página da URL e buscam a listagem. Tudo é testado isoladamente, com `fetch` ou `http` e o `athletesService` substituídos por dublês. Por isso esta tarefa não exige o backend em execução: ela segue o contrato definido na TechSpec.

**Depende de:** 5.0. **Bloqueia:** 7.0.

<skills>
### Conformidade com skills

- **`react`** (obrigatória): cadeia componente → hook → service → `http.ts`; hooks com prefixo `use`; `useEffect` só para o efeito de rede de `useAthletesPage`, com `AbortController`; tipagem sem `any` e com *type guards* em vez de `as`; estado imutável; estados assíncronos completos (carregando, erro e sucesso, com `isRefreshing`). Desvio: a regra 6 cita `features/<domain>/hooks/`, mas esta tarefa segue o `folder-structure.md` (`src/athletes/hooks/`), conforme a TechSpec.
- **`impeccable`**: não se aplica, porque a tarefa não tem UI.
</skills>

<rules>
### Conformidade com o CLAUDE.md e as rules

Foram lidos o `.claude/CLAUDE.md` e todas as rules em `.claude/rules/`: `code-standarts.md`, `folder-structure.md`, `java.md`, `spring.md`, `spring-infrastructure.md` e `tests.md`.

Regras relevantes:

- `code-standarts.md` §4: guard clauses na validação e na tradução de erros.
- `code-standarts.md` §5: no máximo 3 parâmetros; acima disso, objetos de opções.
- `code-standarts.md` §7: textos e números em constantes (`athleteMessages.ts`, `POSITION_OPTIONS`).
- `code-standarts.md` §9: união `Position` em vez de strings soltas.
- `folder-structure.md`: `types/`, `services/`, `hooks/` e `test/` dentro de `src/athletes/`.
- `tests.md` §4 a §6: dublês só nas fronteiras (`fetch` ou `http` no service, `athletesService` nos hooks), valores fixos e um conceito por teste.

Desvio justificado: a pasta `lib/` do módulo não aparece na lista do `folder-structure.md`, que permite outras pastas quando nenhuma das previstas serve. Ela guarda os utilitários puros do módulo, conforme a TechSpec.
</rules>

<requirements>
- RF6: `formatRegistrationDate` converte `AAAA-MM-DD` em `dd/mm/aaaa` dividindo a string, sem conversão de fuso.
- RF11 e RF14: `validateAthleteInput` aplica a mesma regra do servidor (nome aparado, obrigatório, de 2 a 100 caracteres) com as mensagens em português da tabela "Textos da interface".
- RF12: `POSITION_OPTIONS` traz as seis posições na ordem do PRD, e `POSITION_LABELS` traz seus rótulos em português.
- RF2 e RF4: `usePageParam` lê e grava `?pagina=` com base 1; um valor inválido vira 1.
- RF8: `useAthletesPage` expõe os estados de carregamento, erro e sucesso e a função `reload()`.
- RF9: quando o servidor devolve outra página, `?pagina=` é atualizado com `replace`, sem nova entrada no histórico.
- RF15, RF18, RF24 e RF29: o `athletesService` traduz 400 com `errors`, 404 e 5xx ou falha de rede em `AthleteApiError` com `kind` igual a `invalid`, `not-found` ou `unavailable`.
- As respostas do servidor são validadas por *type guards* antes do uso.
</requirements>

## Subtarefas

- [x] 6.1 Criar `types/athlete.ts` com `Position`, `Athlete`, `AthletePage`, `AthleteInput`, `AthleteFieldErrors`, `AthletesPageState` e `DialogState`.
- [x] 6.2 Criar `lib/positions.ts`, `lib/athleteValidation.ts`, `lib/formatRegistrationDate.ts` e `lib/athleteMessages.ts`.
- [x] 6.3 Criar `services/athleteGuards.ts` e `services/athletesService.ts` (`list`, `create`, `update`, `remove` e `AthleteApiError`).
- [x] 6.4 Criar `hooks/usePageParam.ts`.
- [x] 6.5 Criar `hooks/useAthletesPage.ts`, com `AbortController`, `reload()`, `isRefreshing` e sincronização da página ajustada pelo servidor.
- [x] 6.6 Escrever os testes TU-15 a TU-19 e TU-22 a TU-25 em `src/athletes/test/`.
- [x] 6.7 Executar `npm run typecheck && npm run lint && npm run test:coverage` em `frontend/` e garantir que passa.

## Detalhes de implementação

Consulte no `techspec.md`:

- "Visão dos componentes" → **Frontend — módulo `src/athletes/` (novo)**: linhas de `types/`, `lib/`, `services/` e dos hooks `usePageParam` e `useAthletesPage`.
- "Design de implementação" → "Principais interfaces", parte **Frontend**: `athletesService`, `AthleteApiError`, `usePageParam`, `useAthletesPage` e os tipos `AthletesPageState` e `DialogState`.
- "Design de implementação" → "Textos da interface": mensagens de validação e demais textos de `athleteMessages.ts`.
- "Modelos de dados": contratos `AthleteRequest`, `AthleteResponse`, `AthletePageResponse`, tabela de `Position` e envelope `ProblemDetail` com `errors`.
- "Endpoints da API" → `GET /api/athletes`: variantes "nenhum atleta" e "página além da última".
- "Considerações técnicas" → "Principais decisões" (hooks próprios sobre `fetch`, códigos de posição em inglês com rótulos no frontend) e "Riscos conhecidos" (contagem de caracteres).

## Critérios de aceitação relacionados

- CA-01
- CA-02
- CA-03
- CA-06
- CA-07
- CA-08
- CA-09
- CA-10
- CA-12
- CA-13
- CA-14
- CA-15
- CA-18
- CA-20
- CA-21

## Testes da tarefa

### Testes de unidade

- [x] TU-15 — `validateAthleteInput` rejeita nome vazio, só com espaços, com 1 e com 101 caracteres
- [x] TU-16 — `validateAthleteInput` aceita 2 e 100 caracteres após aparar
- [x] TU-17 — `validateAthleteInput` exige posição
- [x] TU-18 — `formatRegistrationDate` formata `AAAA-MM-DD` como `dd/mm/aaaa`
- [x] TU-19 — `POSITION_OPTIONS` lista as 6 posições na ordem do PRD com rótulos PT-BR
- [x] TU-22 — `athletesService` monta as requisições de `list`, `create`, `update` e `remove`
- [x] TU-23 — `athletesService` traduz 404, 400 com `errors` e 5xx/rede em `AthleteApiError`
- [x] TU-24 — `usePageParam` lê `?pagina=`, trata valor inválido como 1 e grava a nova página
- [x] TU-25 — `useAthletesPage` passa de carregando para sucesso, de erro para sucesso via `reload` e sincroniza a página ajustada pelo servidor

## Arquivos relevantes

- `frontend/src/athletes/types/athlete.ts` (novo)
- `frontend/src/athletes/lib/{positions,athleteValidation,formatRegistrationDate,athleteMessages}.ts` (novos)
- `frontend/src/athletes/services/{athletesService,athleteGuards}.ts` (novos)
- `frontend/src/athletes/hooks/{usePageParam,useAthletesPage}.ts` (novos)
- `frontend/src/athletes/test/…` (novos)
- `frontend/src/shared/services/{http,httpErrors}.ts` (criados na tarefa 5.0)
