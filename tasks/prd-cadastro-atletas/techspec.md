# Especificação técnica

## Resumo

Esta especificação implementa o PRD [`prd.md`](prd.md) (módulo **Atletas**: listagem paginada, cadastro, alteração e exclusão). No backend, um novo módulo Spring Modulith `com.ericpinto.financeapp.athlete` expõe uma API REST em `/api/athletes`. Ele persiste os atletas em uma tabela `athlete` do PostgreSQL, criada por migração Flyway, com índice composto `(created_at DESC, id DESC)` que garante ordenação determinística e paginação estável. O backend é a fonte da verdade: valida nome e posição com Bean Validation (o nome é aparado antes de validar), registra a data de cadastro com um `Clock` injetado, devolve a data já convertida para o dia em `America/Sao_Paulo` e, se for pedida uma página além da última, ajusta a resposta para a última página existente (RF9). Os erros seguem `ProblemDetail` (RFC 9457), e a API é documentada com springdoc-openapi.

No frontend, o template do Vite é substituído por um shell com React Router: `/` redireciona para `/atletas`, a tela é carregada com `lazy` e a página atual fica na URL (`?pagina=N`). O módulo `src/athletes/` segue a cadeia `componente → hook → service → shared/services/http.ts → /api`, com componentes de até 30 linhas estilizados com Tailwind, diálogos nativos `<dialog>` (foco preso, Esc e retorno de foco) e mensagens anunciadas por regiões `aria-live`. A estratégia de implementação começa pela preparação do ferramental que falta (no backend: validação, Flyway, springdoc, Testcontainers e JaCoCo; no frontend: Vitest, Testing Library, Tailwind, Prettier, proxy e alias `@`). Em seguida vêm o módulo do backend, o módulo do frontend e, por fim, os testes E2E, com o Playwright subindo também o backend.

## Arquitetura do sistema

### Visão dos componentes

**Fluxo de dados:** usuário → `AthletesView` → hooks (`useAthletesScreen` e outros) → `athletesService` → `http.ts` → `/api/athletes` (proxy do Vite em dev) → `AthleteController` → `AthleteService` → `AthleteRepository` → tabela `athlete` (PostgreSQL). Na volta, `AthleteMapper` converte a entidade em `AthleteResponse` e `AthletePageResponse`, e o frontend converte os códigos de posição em rótulos PT-BR e formata a data em `dd/mm/aaaa`.

**Backend — preparação (modificado)**

| Componente | Responsabilidade |
| --- | --- |
| `build.gradle` | Adiciona `spring-boot-starter-validation`, `spring-boot-starter-flyway`, `flyway-database-postgresql`, `springdoc-openapi-starter-webmvc-ui:3.3.1` (linha compatível com Boot 4.2), `spring-boot-testcontainers`, `testcontainers-junit-jupiter`, `testcontainers-postgresql` e o plugin `jacoco` (`toolVersion = 0.8.16`, necessário para ler classes Java 27), com `jacocoTestCoverageVerification` em no mínimo 80% ligado ao `check`. Mantém o toolchain Java 27. |
| `BackendApplication` (movido) | Passa de `com.ericpinto.backend` para `com.ericpinto.financeapp`, assim como o teste `BackendApplicationTests`. |
| `application.yaml` | `spring.jpa.open-in-view: false`, `spring.jpa.hibernate.ddl-auto: validate` (o schema é do Flyway), `spring.jpa.properties.hibernate.jdbc.time_zone: UTC` e `springdoc.swagger-ui.path: /swagger-ui.html`. O datasource de dev continua vindo do suporte a Docker Compose (`compose.yaml`). |
| `application-prod.yaml` (novo) | Desabilita `springdoc.api-docs` e `springdoc.swagger-ui`. |
| `compose.yaml` | Fixa a imagem em `postgres:18-alpine`, a mesma usada pelos testes. |
| `db/migration/V1__create_event_publication.sql` (novo) | Cria a tabela do registro de eventos do Spring Modulith (`spring-modulith-starter-jpa` já está no projeto), copiada do apêndice de referência do Spring Modulith 2.2 para PostgreSQL. Sem ela, `ddl-auto: validate` falha na inicialização. |
| `config/OpenApiConfig` (novo) | Bean `OpenAPI` com título, versão e descrição da API. |
| `config/ClockConfig` (novo) | Bean `Clock.systemUTC()`, injetado onde for preciso registrar instantes (testes usam `Clock.fixed`). |

**Backend — módulo `athlete` (novo)**, em `com.ericpinto.financeapp.athlete`

| Pasta | Componente | Responsabilidade |
| --- | --- | --- |
| `enums/` | `Position` | Enum fechado: `GOALKEEPER`, `DEFENDER`, `WINGER`, `MIDFIELDER`, `FORWARD`, `PIVOT`. |
| `persistence/` | `AthleteEntity` | Entidade JPA (`@Getter`, construtor `PROTECTED`, sem `@Setter`/`@Data`). Tem fábrica `register(...)` e método `update(...)`. `@Enumerated(STRING)`; `createdAt` com `updatable = false`. |
| `persistence/` | `AthleteRepository` | `JpaRepository<AthleteEntity, UUID>`; usa `findAll(Pageable)`. |
| `dto/` | `AthleteRequest`, `AthleteResponse`, `AthletePageResponse`, `InvalidField` | Records de contrato documentados com `@Schema`. O construtor compacto de `AthleteRequest` aplica `strip()` ao nome antes da validação. |
| `service/` | `AthleteService` | Casos de uso: listar com ajuste de página, cadastrar, alterar e excluir. É transacional e não conhece HTTP. |
| `service/` | `AthleteMapper` | Converte entidade em resposta, calculando `registeredOn` no fuso `America/Sao_Paulo`, e `Page` em `AthletePageResponse`. |
| `exception/` | `AthleteNotFoundException` | Exceção específica com o id, sem o nome do atleta (LGPD). |
| `controller/` | `AthleteController` | Endpoints REST `/api/athletes`, com `@Valid` no corpo e `@Min(0)` em `page`. |
| `controller/` | `AthleteApiDocs` | Constantes de texto do OpenAPI (resumos, descrições, tag), para manter o controller abaixo de 100 linhas. |
| `controller/` | `AthleteExceptionHandler` | `@RestControllerAdvice(assignableTypes = AthleteController.class)`: 404 (não encontrado) e 503 (banco indisponível). |
| `controller/` | `AthleteRequestExceptionHandler` | Advice com o mesmo escopo, para 400: corpo inválido, enum desconhecido, parâmetro ou UUID inválido e violações de validação. |
| `controller/` | `AthleteProblemFactory` | Monta os `ProblemDetail` com título e detalhe em PT-BR e a extensão `errors`. |
| `resources/db/migration/` | `V2__create_athlete.sql` | Tabela `athlete`, `CHECK` de posição e índice de ordenação. |

**Frontend — preparação (modificado)**

| Componente | Responsabilidade |
| --- | --- |
| `package.json` | Dependências: `react-router` (^8.5), `tailwindcss` e `@tailwindcss/vite` (^4.3), `vitest` e `@vitest/coverage-v8` (^5.1), `jsdom` (^31), `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom` e `prettier`. Scripts `test`, `test:watch`, `test:coverage`, `typecheck` (`tsc -b`), `format` e `format:check`, conforme o `CLAUDE.md`. |
| `vite.config.ts` | Plugins React e Tailwind; alias `@` → `src/`; proxy `/api` → `VITE_API_PROXY_TARGET` (padrão `http://localhost:8080`, lido com `loadEnv`); bloco `test` com `jsdom`, `setupFiles: src/shared/test/setup.ts` e cobertura v8 com limite de 80% em linhas, funções, ramos e instruções (exclui `main.tsx`, tipos e testes). |
| `tsconfig.app.json` | `paths: { "@/*": ["./src/*"] }` e `types` com `vitest/globals` e `@testing-library/jest-dom`. |
| `.env.example`, `.prettierrc.json`, `.prettierignore` (novos) | `VITE_API_URL=/api`, `VITE_API_PROXY_TARGET=http://localhost:8080`; configuração do Prettier. |
| `index.html` | `lang="pt-BR"`. |
| `src/index.css` | Passa a conter apenas `@import "tailwindcss"`. `App.css`, `src/App.tsx` e `src/assets/*` do template são removidos. |
| `src/main.tsx` | Renderiza `app/App`. |
| `src/app/` (novo) | `App` (`BrowserRouter` e rotas), `AppLayout` (cabeçalho, `<nav aria-label="Principal">` com o link "Atletas" e `<main>` com `Outlet`), `AppRoutes` (`/` → `/atletas`, `/atletas` → `lazy(AthletesView)` com `Suspense` e fallback acessível) e `ScreenErrorBoundary` (único componente de classe). |
| `src/shared/services/http.ts` (novo) | Cliente `fetch` com base `env.apiUrl`, JSON e timeout de `REQUEST_TIMEOUT_MS = 10_000` (`AbortSignal.timeout` combinado ao sinal do chamador). Lança `HttpError(status, body: unknown)` para respostas não 2xx e `NetworkError` para falhas de rede e timeout. |
| `src/shared/lib/env.ts` (novo) | Lê `VITE_API_URL` (padrão `/api`). |
| `src/shared/test/setup.ts` (novo) | Registra `jest-dom` e um polyfill de `HTMLDialogElement.showModal`/`close` quando o jsdom não os implementa. |

**Frontend — módulo `src/athletes/` (novo)**

| Pasta | Componente | Responsabilidade |
| --- | --- | --- |
| `types/` | `athlete.ts` | `Position`, `Athlete`, `AthletePage`, `AthleteInput`, `AthleteFieldErrors`, `AthletesPageState` e `DialogState`. |
| `lib/` | `positions.ts` | `POSITION_OPTIONS` (ordem do PRD) e `POSITION_LABELS: Record<Position, string>`. |
| `lib/` | `athleteValidation.ts` | `validateAthleteInput(values)`, que espelha RF11 e RF12 com as mensagens PT-BR. |
| `lib/` | `formatRegistrationDate.ts` | Converte `"2026-03-15"` em `"15/03/2026"` por partição da string, sem conversão de fuso. |
| `lib/` | `athleteMessages.ts` | Constantes dos textos da UI (tabela em “Textos da interface”). |
| `services/` | `athletesService.ts` | `list`, `create`, `update` e `remove`, sobre `http.ts`. Valida as respostas com *type guards* (`athleteGuards.ts`) e traduz falhas em `AthleteApiError`. |
| `hooks/` | `usePageParam` | Lê e escreve `?pagina=` (base 1; valor inválido vira 1). |
| `hooks/` | `useAthletesPage` | Busca a página com `AbortController` (efeito de rede), expõe `AthletesPageState` e `reload()` e sincroniza a URL quando o servidor devolve outra página (RF9). |
| `hooks/` | `useAthleteDialogs` | Estado do diálogo aberto (união discriminada), guarda o gatilho e devolve o foco ao fechar. |
| `hooks/` | `useAthleteForm` | Valores, erros por campo, erro de envio e `isSubmitting`; valida antes de enviar e mantém os valores em caso de falha. |
| `hooks/` | `useSaveAthlete`, `useDeleteAthlete` | Mutações com estado de envio e tradução de `AthleteApiError` em resultado. |
| `hooks/` | `useStatusMessage` | Mensagem de sucesso ou erro com auto-ocultação (`STATUS_MESSAGE_DURATION_MS = 5_000`). |
| `hooks/` | `useAthletesScreen` | Compõe os hooks acima para a view e reage ao sucesso de cada operação (RF17, RF22, RF28) e ao "não encontrado" (RF24, RF29). |
| `views/` | `AthletesView` | Tela `/atletas`: `<title>`, cabeçalho, conteúdo, diálogos e região de status. |
| `components/` | `AthletesHeader` | `<h1 tabIndex={-1}>Atletas</h1>` e o botão "Novo atleta" (sempre visível, RF10). |
| `components/` | `AthletesContent` | Escolhe, com guard clauses, entre carregando, erro, vazio e tabela com paginação. |
| `components/` | `AthletesLoading`, `AthletesLoadError`, `AthletesEmptyState` | Estados de RF7 e RF8. |
| `components/` | `AthletesTable`, `AthleteRow`, `AthleteAvatar`, `AthleteRowActions` | Tabela semântica, com colunas empilhadas abaixo de 640 px mantendo papéis ARIA explícitos. O avatar é `assets/athlete-avatar.svg` com `alt=""` e `aria-hidden`. As ações têm `aria-label` "Editar {nome}" e "Excluir {nome}". |
| `components/` | `AthletesPagination` | `<nav aria-label="Paginação de atletas">`, "Anterior" e "Próxima" (desabilitados nos extremos), "Página X de Y" e "N atletas". |
| `components/` | `ModalDialog` | Envolve o `<dialog>` nativo: `showModal()` ao montar, `onCancel` (Esc) chama `onClose` e `aria-labelledby` aponta para o título gerado com `useId`. |
| `components/` | `AthleteFormDialog`, `AthleteNameField`, `AthletePositionField`, `AthleteFormActions` | Formulário de cadastro e edição (título "Novo atleta" ou "Editar atleta"), com rótulos visíveis, `aria-invalid` e `aria-describedby` nos erros. Sem `maxLength`, para que a mensagem de limite apareça (CA-09). Sem campo de data (CA-16). |
| `components/` | `DeleteAthleteDialog` | Confirmação com o nome, aviso de ação irreversível, foco inicial em "Cancelar" e botão destrutivo "Excluir atleta". |
| `components/` | `StatusMessage` | Região permanente com `role="status"` (sucesso) e `role="alert"` (erro). |

**E2E (modificado)**

| Componente | Responsabilidade |
| --- | --- |
| `playwright.config.ts` | `webServer` passa a ser uma lista: backend (`./gradlew bootRun`, `cwd: ../backend`, `url: http://localhost:8080/v3/api-docs`, `timeout: 180_000`, com o Docker Compose subindo o Postgres) e frontend (já existente). `reuseExistingServer` continua desligado só em CI. |
| `package.json` | Adiciona `@axe-core/playwright` (^4.14). |
| `tests/athletes.spec.ts`, `tests/support/athletes.ts` (novos) | Casos E2E e helpers (nome único por teste, criação e limpeza via `request` em `/api/athletes`). |
| `tests/app.spec.ts` | Continua válido: `/` redireciona para `/atletas`, que tem `h1`. |

## Design de implementação

### Principais interfaces

**Backend**

```
AthleteController  @RequestMapping("/api/athletes")
  GET    list(@RequestParam page: int = 0, @Min(0))         -> 200 AthletePageResponse
  POST   create(@Valid @RequestBody AthleteRequest)          -> 201 AthleteResponse
  PUT    update(@PathVariable id: UUID, @Valid AthleteRequest) -> 200 AthleteResponse
  DELETE delete(@PathVariable id: UUID)                      -> 204

AthleteService
  list(page: int) -> AthletePageResponse                     @Transactional(readOnly = true)
  create(request: AthleteRequest) -> AthleteResponse         @Transactional
  update(id: UUID, request: AthleteRequest) -> AthleteResponse  @Transactional
  delete(id: UUID) -> void                                   @Transactional

AthleteMapper
  toResponse(entity: AthleteEntity) -> AthleteResponse
  toPageResponse(page: Page<AthleteEntity>) -> AthletePageResponse
```

```
AthleteEntity
  static register(name: String, position: Position, createdAt: Instant) -> AthleteEntity
  update(name: String, position: Position) -> void

AthleteRepository extends JpaRepository<AthleteEntity, UUID>
  findAll(pageable: Pageable) -> Page<AthleteEntity>

AthleteNotFoundException(id: UUID) extends RuntimeException
AthleteProblemFactory
  notFound() -> ProblemDetail
  unavailable() -> ProblemDetail
  invalidFields(fields: List<InvalidField>) -> ProblemDetail
  malformedRequest() -> ProblemDetail
```

Comportamento de `AthleteService`:

- `list(page)` consulta `PageRequest.of(page, PAGE_SIZE = 10, Sort.by(DESC, "createdAt").and(Sort.by(DESC, "id")))`. Se o conteúdo vier vazio com `page > 0` e `totalPages > 0`, repete a consulta para `totalPages - 1` (RF9 e RF28). O campo `page` da resposta sempre indica a página efetivamente devolvida.
- `create` chama `AthleteEntity.register(request.name(), request.position(), Instant.now(clock))` e `save`, e registra um log com o id.
- `update` faz `findById(id).orElseThrow(() -> new AthleteNotFoundException(id))` e `entity.update(...)`, persistido por *dirty checking*. `createdAt` não muda.
- `delete` faz `findById(id).orElseThrow(...)` e `repository.delete(entity)`. A exclusão é física (PRD), sem `@Modifying`.

**Frontend**

```
athletesService
  list(page: number, signal?: AbortSignal) -> Promise<AthletePage>
  create(input: AthleteInput) -> Promise<Athlete>
  update(id: string, input: AthleteInput) -> Promise<Athlete>
  remove(id: string) -> Promise<void>
  falhas -> AthleteApiError { kind: "not-found" | "invalid" | "unavailable"; fieldErrors: AthleteFieldErrors }

http
  get(path: string, signal?: AbortSignal) -> Promise<unknown>
  send(request: HttpSendRequest) -> Promise<unknown>     HttpSendRequest { method, path, body? }
  falhas -> HttpError { status, body: unknown } | NetworkError
```

```
usePageParam() -> { pageNumber: number, setPageNumber(pageNumber: number): void }
useAthletesPage(pageIndex: number) -> { state: AthletesPageState, reload(): void }
useAthleteDialogs() -> { dialog: DialogState, openCreate(trigger), openEdit(athlete, trigger), openDelete(athlete, trigger), close() }
useAthleteForm(options: { initial: AthleteFormValues, onSubmit }) -> { values, errors, submitError, isSubmitting, setName, setPosition, handleSubmit }
useSaveAthlete() -> { save(input: AthleteInput, athleteId?: string): Promise<SaveResult> }
useDeleteAthlete() -> { remove(athlete: Athlete): Promise<DeleteResult>, isDeleting: boolean, error: string | null }
useStatusMessage() -> { message: StatusMessageState, announceSuccess(text): void, announceError(text): void }
useAthletesScreen() -> { pageState, pagination, dialogs, status, handlers }

type AthletesPageState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "success"; page: AthletePage; isRefreshing: boolean }
type DialogState =
  | { kind: "closed" } | { kind: "create" }
  | { kind: "edit"; athlete: Athlete } | { kind: "delete"; athlete: Athlete }
type SaveResult = { outcome: "saved"; athlete: Athlete } | { outcome: "invalid"; fieldErrors: AthleteFieldErrors } | { outcome: "not-found" } | { outcome: "unavailable" }
```

Reações de `useAthletesScreen`:

| Evento | Reação |
| --- | --- |
| Cadastro salvo (RF17) | Fecha o diálogo, anuncia sucesso e vai para a página 1 (`setPageNumber(1)`; se já estiver nela, chama `reload()`). O foco volta para "Novo atleta". |
| Alteração salva (RF22) | Fecha o diálogo, anuncia sucesso e chama `reload()` na mesma página. O foco volta para "Editar {nome}". |
| Exclusão concluída (RF28) | Fecha o diálogo, anuncia sucesso e chama `reload()`. O servidor ajusta a página se ela ficar vazia, e a URL é sincronizada. O foco vai para o `h1`, porque a linha deixou de existir. |
| `not-found` ao salvar ou excluir (RF24, RF29) | Fecha o diálogo, anuncia o erro "não encontrado" e chama `reload()`. |
| `unavailable` ao salvar ou excluir (RF18, RF25) | O diálogo continua aberto com os dados e mostra o erro em `role="alert"` dentro dele. A ação é reabilitada. |
| `invalid` vindo do servidor | Mostra `fieldErrors` junto aos campos e mantém os valores. |
| Esc ou "Cancelar" (RF19, RF23, CA-23) | Fecha sem chamar o serviço; o foco volta ao gatilho. |

#### Textos da interface

Ficam como constantes em `lib/athleteMessages.ts`.

| Uso | Texto |
| --- | --- |
| Carregando | "Carregando atletas…" |
| Erro de carregamento | "Não foi possível carregar os atletas. Verifique sua conexão e tente novamente." + botão "Tentar novamente" |
| Estado vazio | "Nenhum atleta cadastrado ainda." + botão "Cadastrar primeiro atleta" |
| Nome obrigatório | "Informe o nome do atleta." |
| Nome curto | "Informe um nome com pelo menos 2 caracteres." |
| Nome longo | "Informe um nome com no máximo 100 caracteres." |
| Posição obrigatória | "Escolha a posição do atleta." |
| Sucesso | "Atleta cadastrado com sucesso." / "Atleta atualizado com sucesso." / "Atleta excluído com sucesso." |
| Falha ao salvar | "Não foi possível salvar o atleta. Tente novamente." |
| Falha ao excluir | "Não foi possível excluir o atleta. Tente novamente." |
| Não encontrado | "Atleta não encontrado. Ele pode ter sido excluído; a listagem foi atualizada." |
| Diálogo de exclusão | Título "Excluir atleta?"; texto "Tem certeza de que deseja excluir {nome}? Esta ação não pode ser desfeita."; botões "Cancelar" e "Excluir atleta" |

### Modelos de dados

Convenções: JSON em camelCase; códigos de posição em inglês e maiúsculas (os rótulos PT-BR ficam no frontend); datas em ISO-8601; identificadores em UUID. Os contratos da UI já vêm prontos para exibição: a data de cadastro chega como dia civil de Brasília (`registeredOn`), e o frontend só a reformata. Nenhum campo opcional é omitido: as respostas sempre trazem todos os campos.

#### `AthleteRequest` — corpo de cadastro e alteração (frontend: `AthleteInput`)

| Campo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `name` | `string` | sim | Espaços nas extremidades são removidos antes da validação. Depois disso, deve ter de 2 a 100 caracteres (`@NotNull` e `@Size(min = 2, max = 100)`). Homônimos são permitidos. |
| `position` | `Position` | sim | Um dos códigos do enum (`@NotNull`). Qualquer outro valor gera 400 em `position`. |

Campos desconhecidos, como `registeredOn` ou `id`, são ignorados (padrão do Jackson no Spring Boot), por isso a data de cadastro não pode ser alterada pela API (CA-16).

```text
{
  "name": "  Ana Lima  ",
  "position": "GOALKEEPER"
}
```

#### `AthleteResponse` — atleta (frontend: `Athlete`)

| Campo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `id` | `string (uuid)` | sim | Identificador gerado pelo banco/Hibernate. |
| `name` | `string` | sim | Nome já aparado. |
| `position` | `Position` | sim | Código da posição. |
| `registeredOn` | `string (date, AAAA-MM-DD)` | sim | Dia do cadastro em `America/Sao_Paulo`, calculado a partir de `created_at`. |

```text
{
  "id": "5b0c6f7e-2a4d-4d0e-9f38-1c2a7d9e4b11",
  "name": "Ana Lima",
  "position": "GOALKEEPER",
  "registeredOn": "2026-03-15"
}
```

#### `AthletePageResponse` — página da listagem (frontend: `AthletePage`)

| Campo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `content` | `AthleteResponse[]` | sim | De 0 a 10 atletas, do cadastro mais recente para o mais antigo. |
| `page` | `integer` | sim | Índice da página **efetivamente devolvida**, com base 0. |
| `size` | `integer` | sim | Sempre 10. |
| `totalElements` | `integer` | sim | Total de atletas cadastrados. |
| `totalPages` | `integer` | sim | `ceil(totalElements / 10)`; 0 quando não há atletas. |

```text
{
  "content": [
    { "id": "5b0c6f7e-2a4d-4d0e-9f38-1c2a7d9e4b11", "name": "Ana Lima", "position": "GOALKEEPER", "registeredOn": "2026-03-15" },
    { "id": "0e7a1d52-8c3b-4f6a-a1e4-6d2b9c0f7a33", "name": "Carlos Souza", "position": "MIDFIELDER", "registeredOn": "2026-03-15" }
  ],
  "page": 0,
  "size": 10,
  "totalElements": 23,
  "totalPages": 3
}
```

> **Variante — nenhum atleta:** `content` vazio, `totalElements` e `totalPages` iguais a 0 e `page` igual a 0. A UI mostra o estado vazio, sem paginação (RF7).

```text
{
  "content": [],
  "page": 0,
  "size": 10,
  "totalElements": 0,
  "totalPages": 0
}
```

> **Variante — página além da última (RF9):** com 11 atletas e `page=5` pedido, a resposta traz `page: 1` e o 11º atleta. O frontend troca `?pagina=6` por `?pagina=2` sem criar entrada no histórico.

```text
{
  "content": [ { "id": "9d4e…", "name": "Rafael Dias", "position": "PIVOT", "registeredOn": "2026-01-02" } ],
  "page": 1,
  "size": 10,
  "totalElements": 11,
  "totalPages": 2
}
```

#### `Position` — posições permitidas

| Código (API/banco) | Rótulo na UI (`POSITION_LABELS`) |
| --- | --- |
| `GOALKEEPER` | Goleiro |
| `DEFENDER` | Zagueiro |
| `WINGER` | Ala |
| `MIDFIELDER` | Meia |
| `FORWARD` | Atacante |
| `PIVOT` | Pivô |

A ordem da tabela é a ordem das opções no campo Posição, que começa com a opção vazia "Selecione a posição".

#### `ProblemDetail` — envelope de erro

As respostas de erro seguem RFC 9457 (`application/problem+json`), como manda o padrão do projeto (spring.md §5), em vez do envelope `{"error": …}`. Título e detalhe são constantes em PT-BR. Nunca contêm o nome do atleta, stack trace, SQL ou nomes de classe. Erros de campo vêm na extensão `errors` (`InvalidField[]`).

| Código (`title`) | HTTP | Significado |
| --- | --- | --- |
| `Dados inválidos` | `400` | Um ou mais campos violam RF11/RF12; `errors` lista cada campo. |
| `Requisição malformada` | `400` | JSON ilegível, `page` negativo ou não numérico, id que não é UUID. |
| `Atleta não encontrado` | `404` | O id não existe, por exemplo porque já foi excluído. |
| `Serviço indisponível` | `503` | O banco de dados está inacessível (`DataAccessResourceFailureException`, `CannotCreateTransactionException`). |

```text
{
  "type": "about:blank",
  "title": "Dados inválidos",
  "status": 400,
  "detail": "Corrija os campos indicados e tente novamente.",
  "instance": "/api/athletes",
  "errors": [
    { "field": "name", "message": "Informe um nome com 2 a 100 caracteres." },
    { "field": "position", "message": "Escolha uma das posições da lista." }
  ]
}
```

#### `InvalidField` — item de `errors`

| Campo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `field` | `"name" \| "position"` | sim | Campo do corpo com problema. |
| `message` | `string` | sim | Mensagem PT-BR exibível junto ao campo. |

| Regra violada | `field` | `message` |
| --- | --- | --- |
| `name` ausente ou `null` | `name` | "Informe o nome do atleta." |
| `name` com menos de 2 ou mais de 100 caracteres após aparar (inclui vazio e só espaços) | `name` | "Informe um nome com 2 a 100 caracteres." |
| `position` ausente ou `null` | `position` | "Escolha a posição do atleta." |
| `position` fora do enum (ex.: `"Lateral"`) | `position` | "Escolha uma das posições da lista." |

Com `@NotNull` e `@Size` (e sem `@NotBlank`), cada caso de nome produz exatamente uma violação, o que torna a resposta determinística. Um valor de `position` fora do enum falha na desserialização (`HttpMessageNotReadableException` com causa `InvalidFormatException` do Jackson 3, `tools.jackson`). O handler extrai o nome da propriedade do caminho da exceção e responde com o mesmo envelope.

#### Mapeamento `AthleteEntity` → `AthleteResponse`

| Origem (entidade/coluna) | Destino (contrato) |
| --- | --- |
| `id` / `id` | `id` |
| `name` / `name` | `name` |
| `position` / `position` | `position` |
| `createdAt` / `created_at` (`Instant`, UTC) | `registeredOn` = `createdAt.atZone(America/Sao_Paulo).toLocalDate()` |

#### Parâmetros fixos da consulta de listagem

| Consulta | Parâmetros principais |
| --- | --- |
| **`AthleteRepository.findAll`** | `size=10` (constante `PAGE_SIZE`, não aceito do cliente), `sort=createdAt,DESC` e `id,DESC` (desempate estável, RF3) |
| **`AthleteMapper`** | `zone=America/Sao_Paulo` (constante `REGISTRATION_ZONE`) |

#### Tabela `athlete` — esquema do banco (`V2__create_athlete.sql`)

| Coluna | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `id` | `UUID` | sim | Chave primária, gerada com `@GeneratedValue(strategy = UUID)`. |
| `name` | `VARCHAR(100)` | sim | Nome aparado. |
| `position` | `VARCHAR(20)` | sim | Código do enum; `CHECK` restrito aos 6 valores (integridade mesmo fora da API). |
| `created_at` | `TIMESTAMPTZ` | sim | Instante do cadastro, imutável. |

```text
CREATE TABLE athlete (
    id          UUID         PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    position    VARCHAR(20)  NOT NULL,
    created_at  TIMESTAMPTZ  NOT NULL,
    CONSTRAINT ck_athlete_position CHECK (position IN
        ('GOALKEEPER', 'DEFENDER', 'WINGER', 'MIDFIELDER', 'FORWARD', 'PIVOT'))
);
CREATE INDEX ix_athlete_created_at_id ON athlete (created_at DESC, id DESC);
```

### Endpoints da API

#### Visão geral

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/athletes` | Lista uma página de atletas (10 por página, mais recentes primeiro). |
| `POST` | `/api/athletes` | Cadastra um atleta. |
| `PUT` | `/api/athletes/{id}` | Altera nome e posição de um atleta. |
| `DELETE` | `/api/athletes/{id}` | Exclui um atleta permanentemente. |

Todos os endpoints ficam documentados no OpenAPI: `@Tag("Atletas")`, `@Operation(summary)`, um `@ApiResponse` por status (erros com `schema = ProblemDetail`) e `@Schema` nos records. Os textos ficam em `AthleteApiDocs`. Não há `GET /api/athletes/{id}`, porque a UI não precisa dele (o formulário de edição usa os dados da linha). Por isso, o `POST` responde 201 sem o cabeçalho `Location`.

---

#### `GET /api/athletes`

Devolve uma página da listagem.

**Parâmetros de consulta**

| Parâmetro | Tipo | Padrão | Regras |
| --- | --- | --- | --- |
| `page` | `integer` | `0` | Base 0, `>= 0`. Acima da última página, devolve a última (RF9). `size` e `sort` não são aceitos: são fixos. |

**Respostas**

| Status | Corpo | Quando |
| --- | --- | --- |
| `200` | `AthletePageResponse` | Sempre que `page` é válido, inclusive sem atletas. |
| `400` | `ProblemDetail` (`Requisição malformada`) | `page` negativo ou não numérico. |
| `503` | `ProblemDetail` (`Serviço indisponível`) | Banco inacessível. |

**Exemplo — sucesso**

```http
GET /api/athletes?page=0
```

Corpo: veja o exemplo de `AthletePageResponse`.

**Exemplo — nenhum atleta**

```http
GET /api/athletes?page=0
```

Corpo: veja a variante "nenhum atleta" de `AthletePageResponse`.

> No frontend, `totalElements = 0` aciona o estado vazio sem controles de paginação (CA-05). Uma resposta com `page` diferente do pedido atualiza `?pagina=` com `replace`.

**Exemplo — página inválida**

```http
GET /api/athletes?page=-1
```

```text
{
  "type": "about:blank",
  "title": "Requisição malformada",
  "status": 400,
  "detail": "Verifique os parâmetros e o corpo da requisição.",
  "instance": "/api/athletes"
}
```

---

#### `POST /api/athletes`

Cadastra um atleta. A data de cadastro vem do relógio do servidor (RF13).

**Corpo:** `AthleteRequest`.

**Respostas**

| Status | Corpo | Quando |
| --- | --- | --- |
| `201` | `AthleteResponse` | Atleta criado. |
| `400` | `ProblemDetail` (`Dados inválidos` com `errors`, ou `Requisição malformada`) | Regras de RF11/RF12 violadas ou JSON ilegível. Nada é gravado. |
| `503` | `ProblemDetail` (`Serviço indisponível`) | Banco inacessível. |

**Exemplo — sucesso**

```http
POST /api/athletes
Content-Type: application/json

{ "name": "  Ana Lima  ", "position": "GOALKEEPER" }
```

```text
{
  "id": "5b0c6f7e-2a4d-4d0e-9f38-1c2a7d9e4b11",
  "name": "Ana Lima",
  "position": "GOALKEEPER",
  "registeredOn": "2026-12-28"
}
```

**Exemplo — posição fora da lista (CA-13)**

```http
POST /api/athletes
Content-Type: application/json

{ "name": "Ana Lima", "position": "Lateral" }
```

```text
{
  "type": "about:blank",
  "title": "Dados inválidos",
  "status": 400,
  "detail": "Corrija os campos indicados e tente novamente.",
  "instance": "/api/athletes",
  "errors": [ { "field": "position", "message": "Escolha uma das posições da lista." } ]
}
```

**Exemplo — nome só com espaços (CA-08, CA-13)**

```http
POST /api/athletes
Content-Type: application/json

{ "name": "   ", "position": "MIDFIELDER" }
```

```text
{
  "type": "about:blank",
  "title": "Dados inválidos",
  "status": 400,
  "detail": "Corrija os campos indicados e tente novamente.",
  "instance": "/api/athletes",
  "errors": [ { "field": "name", "message": "Informe um nome com 2 a 100 caracteres." } ]
}
```

> O frontend valida antes de enviar, com mensagens mais específicas (vazio, curto ou longo). O 400 do servidor só aparece para clientes externos ou se as regras divergirem; nesse caso, a UI mostra `errors[].message` junto ao campo correspondente.

---

#### `PUT /api/athletes/{id}`

Altera nome e posição. A data de cadastro é preservada.

**Parâmetros e corpo**

| Parâmetro | Tipo | Padrão | Regras |
| --- | --- | --- | --- |
| `id` (caminho) | `uuid` | — | UUID válido; caso contrário, 400 `Requisição malformada`. |
| corpo | `AthleteRequest` | — | Mesmas regras do `POST`. Campos extras são ignorados. |

**Respostas**

| Status | Corpo | Quando |
| --- | --- | --- |
| `200` | `AthleteResponse` | Atleta alterado. |
| `400` | `ProblemDetail` | Dados inválidos ou requisição malformada. Nada é alterado. |
| `404` | `ProblemDetail` (`Atleta não encontrado`) | O id não existe (RF24). |
| `503` | `ProblemDetail` (`Serviço indisponível`) | Banco inacessível. |

**Exemplo — sucesso (CA-15)**

```http
PUT /api/athletes/0e7a1d52-8c3b-4f6a-a1e4-6d2b9c0f7a33
Content-Type: application/json

{ "name": "Carlos A. Souza", "position": "FORWARD" }
```

```text
{
  "id": "0e7a1d52-8c3b-4f6a-a1e4-6d2b9c0f7a33",
  "name": "Carlos A. Souza",
  "position": "FORWARD",
  "registeredOn": "2026-03-15"
}
```

**Exemplo — atleta não encontrado (CA-18)**

```http
PUT /api/athletes/3f9a0c1e-0000-4000-8000-000000000000
```

```text
{
  "type": "about:blank",
  "title": "Atleta não encontrado",
  "status": 404,
  "detail": "O atleta solicitado não existe ou já foi excluído.",
  "instance": "/api/athletes/3f9a0c1e-0000-4000-8000-000000000000"
}
```

> Concorrência: a última alteração salva prevalece (fora do escopo do PRD), por isso não há `@Version`.

---

#### `DELETE /api/athletes/{id}`

Exclui o atleta permanentemente.

**Parâmetros**

| Parâmetro | Tipo | Padrão | Regras |
| --- | --- | --- | --- |
| `id` (caminho) | `uuid` | — | UUID válido; caso contrário, 400 `Requisição malformada`. |

**Respostas**

| Status | Corpo | Quando |
| --- | --- | --- |
| `204` | — | Atleta excluído. |
| `400` | `ProblemDetail` (`Requisição malformada`) | O id não é UUID. |
| `404` | `ProblemDetail` (`Atleta não encontrado`) | O id não existe (RF29). |
| `503` | `ProblemDetail` (`Serviço indisponível`) | Banco inacessível. |

**Exemplo — sucesso**

```http
DELETE /api/athletes/5b0c6f7e-2a4d-4d0e-9f38-1c2a7d9e4b11
```

Sem corpo (`204 No Content`).

**Exemplo — atleta já excluído**

```http
DELETE /api/athletes/5b0c6f7e-2a4d-4d0e-9f38-1c2a7d9e4b11
```

Corpo: igual ao exemplo de 404 do `PUT`, com `instance` correspondente.

> Depois de um 204 ou 404, o frontend chama `GET /api/athletes?page={atual}`. Se a página ficou vazia, o servidor devolve a última existente (CA-21).

---

## Pontos de integração

Não há integrações externas: a funcionalidade não usa a Anthropic nem outros serviços (veja o PRD). As únicas dependências fora do processo são internas:

- **PostgreSQL:** a falha de conexão vira 503 `ProblemDetail`, e o frontend a trata como "servidor indisponível" (CA-06, CA-14). As transações são curtas e não há chamadas externas dentro delas.
- **Frontend → backend:** `http.ts` aplica timeout de 10 s. Falha de rede, timeout ou 5xx viram `kind: "unavailable"`; não há retry automático (a nova tentativa é do usuário, por "Tentar novamente" ou "Salvar"), o que evita duplicar cadastros, já que o `POST` não é idempotente.
- **Autenticação:** nenhuma (premissa do PRD).

## Abordagem de testes

Meta de cobertura: **mínimo de 80%** no backend (JaCoCo em `./gradlew check`) e no frontend (`npm run test:coverage`), conforme `CLAUDE.md` e `tests.md`. Todos os testes seguem FIRST e Given/When/Then sem comentários. Datas usam `Clock.fixed` (backend) ou valores fixos (frontend). No frontend, o serviço é substituído por dublês com `vi.mock`; no backend, a camada de serviço usa Mockito sem contexto Spring.

### Testes de unidade

**Backend** (JUnit 5, Mockito e AssertJ, sem contexto Spring; a validação usa `Validation.buildDefaultValidatorFactory()`)

| ID | Nome do caso de teste | Critérios de aceitação | Resultado esperado |
|----|-----------------------|------------------------|--------------------|
| TU-01 | `AthleteRequest` remove espaços das extremidades do nome | CA-10 | `"  Ana Lima  "` vira `"Ana Lima"`; `null` permanece `null`. |
| TU-02 | Validação de `AthleteRequest` rejeita nome ausente, vazio, só com espaços, com 1 ou com 101 caracteres | CA-08, CA-09, CA-13 | Exatamente uma violação em `name` por caso, com a mensagem da tabela de `InvalidField`. |
| TU-03 | Validação de `AthleteRequest` aceita nomes com 2 e com 100 caracteres | CA-09 | Nenhuma violação. |
| TU-04 | Validação de `AthleteRequest` rejeita posição ausente | CA-12, CA-13 | Uma violação em `position` com "Escolha a posição do atleta.". |
| TU-05 | `AthleteService.create` grava nome aparado, posição e `createdAt` do relógio | CA-07, CA-10 | `save` recebe uma entidade com os valores do pedido e `Instant` igual ao do `Clock.fixed`; a resposta traz o `registeredOn` correspondente. |
| TU-06 | `AthleteService.update` altera nome e posição e preserva `createdAt` | CA-15, CA-16 | A entidade tem os novos dados e o `createdAt` original. |
| TU-07 | `AthleteService.update` com id inexistente lança `AthleteNotFoundException` | CA-18 | A exceção é lançada, nada é alterado, e a mensagem contém o id mas não o nome. |
| TU-08 | `AthleteService.delete` exclui atleta existente | CA-20 | `repository.delete(entity)` é chamado uma vez. |
| TU-09 | `AthleteService.delete` com id inexistente lança `AthleteNotFoundException` | CA-18 | Exceção lançada; `delete` não é chamado. |
| TU-10 | `AthleteService.list` pede 10 itens ordenados por `createdAt` e `id` decrescentes | CA-02, CA-04 | O `Pageable` passado tem `size = 10` e o `Sort` esperado. |
| TU-11 | `AthleteService.list` com página além da última devolve a última página | CA-21 | Uma segunda consulta é feita com `totalPages - 1`; a resposta traz `page = totalPages - 1`. |
| TU-12 | `AthleteService.list` sem atletas devolve página vazia sem nova consulta | CA-05 | `content` vazio, `totalPages = 0` e uma única consulta. |
| TU-13 | `AthleteMapper` converte `createdAt` para o dia de Brasília | CA-01 | `2026-03-16T02:30:00Z` vira `registeredOn = 2026-03-15`; `2026-03-15T12:00:00Z` vira `2026-03-15`. |
| TU-14 | `AthleteMapper` converte `Page` em `AthletePageResponse` | CA-02 | `content`, `page`, `size`, `totalElements` e `totalPages` iguais aos da página. |

**Frontend** (Vitest, jsdom e Testing Library)

| ID | Nome do caso de teste | Critérios de aceitação | Resultado esperado |
|----|-----------------------|------------------------|--------------------|
| TU-15 | `validateAthleteInput` rejeita nome vazio, só com espaços, com 1 e com 101 caracteres | CA-08, CA-09 | Mensagens "Informe o nome do atleta.", "…pelo menos 2 caracteres." e "…no máximo 100 caracteres.". |
| TU-16 | `validateAthleteInput` aceita 2 e 100 caracteres após aparar | CA-09, CA-10 | Sem erros; o nome devolvido vem aparado. |
| TU-17 | `validateAthleteInput` exige posição | CA-12 | "Escolha a posição do atleta.". |
| TU-18 | `formatRegistrationDate` formata `AAAA-MM-DD` como `dd/mm/aaaa` | CA-01 | `"2026-03-15"` vira `"15/03/2026"`. |
| TU-19 | `POSITION_OPTIONS` lista as 6 posições na ordem do PRD com rótulos PT-BR | CA-07, CA-12 | Goleiro, Zagueiro, Ala, Meia, Atacante, Pivô. |
| TU-20 | `http` usa a base `VITE_API_URL`, envia JSON e devolve o corpo como `unknown` | CA-06 | `fetch` é chamado com a URL e os cabeçalhos esperados. |
| TU-21 | `http` lança `HttpError` para respostas não 2xx e `NetworkError` para falha de rede ou timeout | CA-06, CA-14 | Erro tipado com `status` e `body`. |
| TU-22 | `athletesService` monta as requisições de `list`, `create`, `update` e `remove` | CA-07, CA-15, CA-20 | Método, rota e corpo corretos; a resposta é validada pelos *type guards*. |
| TU-23 | `athletesService` traduz 404, 400 com `errors` e 5xx/rede em `AthleteApiError` | CA-13, CA-14, CA-18 | `kind` igual a `not-found`, `invalid` (com `fieldErrors`) ou `unavailable`. |
| TU-24 | `usePageParam` lê `?pagina=`, trata valor inválido como 1 e grava a nova página | CA-02, CA-03 | `pageNumber` correto; a URL é atualizada. |
| TU-25 | `useAthletesPage` passa de carregando para sucesso, de erro para sucesso via `reload` e sincroniza a página ajustada pelo servidor | CA-06, CA-21 | Sequência de estados correta; `?pagina=` passa a refletir a página devolvida. |
| TU-26 | `useAthleteForm` não envia com dados inválidos, desabilita durante o envio e mantém os valores em caso de falha | CA-08, CA-14 | `onSubmit` não é chamado quando há erros; `isSubmitting` é verdadeiro durante a promessa; os valores são preservados. |
| TU-27 | `AthleteRow` exibe avatar decorativo, nome, rótulo da posição, data e ações nomeadas com o atleta | CA-01, CA-24 | Avatar com `aria-hidden`; botões "Editar Ana Lima" e "Excluir Ana Lima". |
| TU-28 | `AthletesPagination` mostra "Página X de Y", total e desabilita os extremos | CA-02, CA-03 | "Anterior" desabilitado na primeira página e "Próxima" na última; total "23 atletas". |
| TU-29 | `StatusMessage` anuncia sucesso em `role="status"` e erro em `role="alert"`, e some após o tempo definido | CA-24 | Papéis corretos; a mensagem é removida após `STATUS_MESSAGE_DURATION_MS` (timers falsos). |
| TU-30 | `AthleteFormDialog` em edição vem preenchido e não tem campo de data | CA-16 | Campos Nome e Posição com os valores atuais; nenhum controle de data. |
| TU-31 | `ModalDialog` fecha com Esc e devolve o foco ao gatilho | CA-23 | `onClose` é chamado; o foco volta ao botão que abriu o diálogo. |

Estratégia: os testes de unidade cobrem regras de validação, conversão de datas, ordenação e ajuste de página, tradução de erros e cada hook ou componente isolado. Os dublês substituem apenas fronteiras: o repositório JPA no serviço, `fetch` em `http.ts` e o `athletesService` nos hooks.

### Testes de integração

**Backend** (`@WebMvcTest` com `@MockitoBean` para HTTP; `@DataJpaTest` e `@SpringBootTest` com Testcontainers `postgres:18-alpine` via `@ServiceConnection` para persistência; cada teste limpa a tabela `athlete` antes de rodar)

| ID | Nome do caso de teste | Critérios de aceitação | Resultado esperado |
|----|-----------------------|------------------------|--------------------|
| TI-01 | `GET /api/athletes` devolve o contrato `AthletePageResponse` | CA-01, CA-02 | 200 com os campos e tipos documentados. |
| TI-02 | `GET /api/athletes?page=-1` e `?page=abc` são recusados | CA-13 | 400 `ProblemDetail` "Requisição malformada"; o serviço não é chamado. |
| TI-03 | `POST /api/athletes` válido devolve 201 com o atleta | CA-07 | 201 com `AthleteResponse`. |
| TI-04 | `POST` com nome inválido (vazio, só espaços, 1 ou 101 caracteres) devolve 400 em `name` | CA-08, CA-09, CA-13 | `errors[0].field = "name"`; o serviço não é chamado. |
| TI-05 | `POST` com posição ausente ou `"Lateral"` devolve 400 em `position` | CA-12, CA-13 | `errors[0].field = "position"` com a mensagem correspondente. |
| TI-06 | `POST` com JSON malformado devolve 400 | CA-13 | `ProblemDetail` "Requisição malformada", sem detalhes internos. |
| TI-07 | `PUT` e `DELETE` de id inexistente devolvem 404 | CA-18 | `ProblemDetail` "Atleta não encontrado", sem o nome. |
| TI-08 | `PUT` e `DELETE` com id que não é UUID devolvem 400 | CA-13 | `ProblemDetail` "Requisição malformada". |
| TI-09 | `DELETE` existente devolve 204 | CA-20 | Corpo vazio. |
| TI-10 | Banco indisponível devolve 503 | CA-06, CA-14 | O serviço lança `CannotCreateTransactionException` e a resposta é 503 "Serviço indisponível". |
| TI-11 | Repositório pagina 23 atletas em 10, 10 e 3, sem repetir nem omitir, inclusive com `created_at` empatado | CA-02, CA-03, CA-04 | A união das páginas tem os 23 ids exatamente uma vez, em ordem decrescente de `created_at` e `id`. |
| TI-12 | O schema do Flyway recusa posição fora da lista inserida diretamente | CA-13 | `INSERT` com `'LATERAL'` viola `ck_athlete_position`. |
| TI-13 | Fluxo da API com banco real: cadastrar com espaços e homônimo, depois listar | CA-07, CA-10, CA-11 | Dois "Ana Lima" gravados aparados; o mais recente aparece no topo da página 0. |
| TI-14 | Requisição inválida não cria nem altera dados | CA-13 | Após `POST` e `PUT` inválidos, a contagem e o atleta existente permanecem iguais. |
| TI-15 | `PUT` ignora `registeredOn` enviado no corpo e preserva a data | CA-15, CA-16 | `registeredOn` igual ao original e a mesma posição na ordenação. |
| TI-16 | Excluir o único atleta da página 2 (base 1) com 11 cadastrados devolve a página 1 | CA-21 | `GET ?page=1` após a exclusão devolve `page = 0`, 10 atletas e `totalPages = 1`. |
| TI-17 | Desempenho da listagem com 10.000 atletas | CA-25 | Dados semeados com `INSERT … SELECT generate_series`; 20 chamadas `GET` para a primeira, uma intermediária e a última página; p95 abaixo de 1 s (`MockMvcTester` com contexto completo). |
| TI-18 | Fronteiras de módulo do Spring Modulith | — (rules) | `ApplicationModules.of(BackendApplication.class).verify()` passa. |
| TI-19 | O OpenAPI documenta os quatro endpoints e os records de resposta | — (restrição do PRD) | `/v3/api-docs` contém `/api/athletes`, `/api/athletes/{id}`, `AthleteResponse`, `AthletePageResponse` e as respostas `ProblemDetail`; nenhuma entidade é exposta. |

**Frontend** (renderização de `AthletesView` dentro de `MemoryRouter` em `/atletas`, com `athletesService` mockado; `user-event` para interações)

| ID | Nome do caso de teste | Critérios de aceitação | Resultado esperado |
|----|-----------------------|------------------------|--------------------|
| TI-20 | Listagem exibe linha com avatar, nome, posição e data | CA-01 | Linha "Carlos Souza", "Meia", "15/03/2026"; avatar oculto da árvore acessível. |
| TI-21 | Navegação entre páginas com 23 atletas | CA-02, CA-03 | Página 1 com 10 itens e "Página 1 de 3"; página 3 com 3 itens e "Próxima" desabilitado. |
| TI-22 | Estado vazio com ação para o primeiro cadastro | CA-05 | Mensagem e botão "Cadastrar primeiro atleta"; sem `nav` de paginação. |
| TI-23 | Erro de carregamento com nova tentativa bem-sucedida | CA-06 | `role="alert"` com o erro; "Tentar novamente" exibe a listagem. |
| TI-24 | Cadastro com sucesso volta para a página 1 | CA-07 | `create` chamado com os dados; diálogo fechado; sucesso anunciado; nova busca da página 1. |
| TI-25 | Cadastro com dados inválidos não chama o serviço | CA-08, CA-09, CA-12 | Mensagens junto aos campos (`aria-invalid`, `aria-describedby`); valores mantidos. |
| TI-26 | Cadastro com servidor indisponível mantém o formulário | CA-14 | "Salvar" desabilitado durante o envio; erro no diálogo; dados preservados; diálogo aberto. |
| TI-27 | Edição salva na página 2 permanece na página 2 | CA-15 | Diálogo preenchido; `update` chamado; sucesso anunciado; recarga com `page = 1`. |
| TI-28 | Edição cancelada não altera nada | CA-17 | `update` não é chamado; a linha mantém os dados originais. |
| TI-29 | "Não encontrado" ao editar ou excluir atualiza a listagem | CA-18 | Mensagem de não encontrado; diálogo fechado; nova busca da página atual. |
| TI-30 | Exclusão pede confirmação com o nome | CA-19, CA-20 | O diálogo menciona "Ana Lima"; "Cancelar" não chama `remove`; "Excluir atleta" chama `remove`, fica desabilitado durante a operação e anuncia sucesso. |
| TI-31 | Exclusão do último item da página 2 leva à página 1 | CA-21 | O serviço devolve `page = 0`; a URL passa a `?pagina=1`; "Página 1 de 1". |
| TI-32 | Jornada apenas por teclado | CA-22, CA-23 | Com `Tab`, `Enter` e `Esc`: abrir, preencher e salvar; editar; excluir; trocar de página; o foco volta ao gatilho após Esc. |
| TI-33 | Shell redireciona `/` para `/atletas`, e o menu leva à tela | — (fluxo "Consultar" do PRD) | Link "Atletas" com `aria-current="page"`; `h1` "Atletas" visível. |

### Testes E2E

Executados com Playwright (Chromium) contra frontend e backend reais. O `playwright.config.ts` sobe os dois, e o Docker Compose sobe o Postgres de dev. Cada teste cria seus atletas com nome único (`E2E {título curto} {uuid curto}`) e os remove ao final via `request.delete('/api/athletes/{id}')`. As asserções localizam linhas pelo nome único, nunca pela posição absoluta na tabela, porque o banco é compartilhado e os testes rodam em paralelo. Os seletores são `getByRole` e `getByLabel`, sem `waitForTimeout`.

| ID | Nome do caso de teste | Critérios de aceitação | Resultado esperado |
|----|-----------------------|------------------------|--------------------|
| E2E-01 | Jornada principal: cadastrar, ver, editar e excluir | CA-07, CA-10, CA-15, CA-19, CA-20 | Cadastro com espaços aparece aparado com a data de hoje (calculada em `America/Sao_Paulo`) na página 1. A edição muda nome e posição e mantém a data. "Cancelar" na exclusão preserva a linha; "Excluir atleta" a remove, e ela não volta após `page.reload()`. |
| E2E-02 | Jornada apenas com teclado, com foco visível | CA-22, CA-23 | Todo o fluxo é feito com `keyboard.press`. O elemento focado tem contorno visível a cada passo, e Esc devolve o foco ao gatilho. |
| E2E-03 | Verificação automatizada de acessibilidade | CA-24 (objetivo de acessibilidade) | `AxeBuilder` com `wcag2a`, `wcag2aa`, `wcag21a` e `wcag21aa` na listagem, no diálogo de formulário (com erros visíveis) e no diálogo de exclusão: 0 violações `critical` ou `serious`. |
| E2E-04 | Layout em 360 px sem rolagem horizontal | — (requisito de UI/UX) | Com viewport de 360×740, `document.documentElement.scrollWidth <= clientWidth` na listagem e nos diálogos. |

Os critérios de paginação com volumes exatos (CA-02 a CA-05 e CA-21) e de falha do servidor (CA-06, CA-14, CA-18) ficam em TI, com dados controlados, porque o banco de E2E é compartilhado.

## Sequenciamento do desenvolvimento

### Ordem de construção

1. **Preparação do backend.** Renomear o pacote para `com.ericpinto.financeapp`; atualizar o `build.gradle` (dependências e JaCoCo 0.8.16 com limite de 80%); configurar `application.yaml` e `application-prod.yaml`; fixar `postgres:18-alpine` no `compose.yaml`; criar a migração `V1` do Modulith, `TestcontainersConfiguration` (`@TestConfiguration` com `PostgreSQLContainer` e `@ServiceConnection`, importada por `BackendApplicationTests`), o teste do Modulith (TI-18), `OpenApiConfig` e `ClockConfig`. Alinhar a documentação à decisão de usar Java 27 (veja “Conformidade com o AGENTS.md e as rules”). Vem primeiro porque tudo depende do build, do banco de testes e do pacote base.
2. **Domínio e persistência.** `Position`, `AthleteEntity`, `V2__create_athlete.sql`, `AthleteRepository` e testes TI-11 e TI-12.
3. **Serviço e contratos.** Records em `dto/`, `AthleteMapper`, `AthleteService` e `AthleteNotFoundException`, com TU-01 a TU-14.
4. **Camada HTTP.** `AthleteController`, `AthleteApiDocs`, handlers e `AthleteProblemFactory`, com TI-01 a TI-10 e TI-13 a TI-17 e TI-19. Ao final, `./gradlew check` deve passar.
5. **Preparação do frontend.** Dependências, scripts, Vite (proxy, alias, Tailwind, Vitest), `tsconfig`, Prettier, `.env.example`, `setup.ts`, remoção do template, shell `app/` e `shared/` (`http.ts`, `env.ts`), com TU-20, TU-21 e TI-33. Pode ser feita em paralelo aos passos 2 a 4.
6. **Módulo `athletes` (dados).** Tipos, `lib/`, `athletesService` e guards, `usePageParam` e `useAthletesPage`, com TU-15 a TU-25.
7. **Módulo `athletes` (UI).** Listagem, paginação e estados; depois diálogos, formulário, exclusão e status, com TU-26 a TU-31 e TI-20 a TI-32. Depende do contrato do passo 3 (pode usar dublês antes de o backend ficar pronto). Ao final, `npm run typecheck && npm run lint && npm run test:coverage` deve passar.
8. **E2E.** `playwright.config.ts` com o backend, `@axe-core/playwright`, helpers e E2E-01 a E2E-04. Depende dos passos 4 e 7. Ao final, `npm test` em `e2e/` deve passar.

### Dependências técnicas

- **JDK 27** para o toolchain do Gradle. Nesta máquina, ele vem do IntelliJ (`~/.jdks/openjdk-27.0.1.1`), detectado automaticamente. Outras máquinas e CI precisam instalá-lo ou adicionar o plugin `org.gradle.toolchains.foojay-resolver-convention` ao `settings.gradle`.
- **Docker** acessível ao usuário que roda os testes: Testcontainers (TI do backend) e o suporte a Docker Compose do `bootRun` (dev e E2E). Nesta sessão, o acesso a `/var/run/docker.sock` foi negado, o que precisa ser verificado antes de rodar `./gradlew check` e o E2E.
- **Rede** para baixar as dependências novas, que não estão em cache: springdoc, validação, Flyway, módulos do Testcontainers, JaCoCo 0.8.16 e todos os pacotes novos do frontend e do E2E.
- **Node 22+** (presente: v22.23.5) para Vitest 5 e Vite 8.

## Monitoramento e observabilidade

O projeto não tem Actuator nem tracing, e esta funcionalidade não os adiciona: o volume é baixo e não há integração externa (spring.md §1, adicionar dependências só quando necessário). A observabilidade usa logs SLF4J (`@Slf4j`) com pares chave-valor. Os logs **nunca** contêm o nome do atleta nem o corpo da requisição (LGPD).

| Evento | Nível | Campos |
| --- | --- | --- |
| Atleta cadastrado | `INFO` | `athleteId`, `position` |
| Atleta alterado | `INFO` | `athleteId`, `position` |
| Atleta excluído | `INFO` | `athleteId` |
| Atleta não encontrado (alteração ou exclusão) | `INFO` | `athleteId`, `operation` |
| Requisição recusada por validação | `DEBUG` | `fields` (apenas os nomes dos campos) |
| Banco indisponível (503) | `ERROR` | exceção como causa, sem parâmetros SQL |

Os critérios de desempenho são verificados por TI-17 (p95 < 1 s com 10.000 atletas) e, se necessário, por `EXPLAIN ANALYZE` da consulta paginada contra o índice `ix_athlete_created_at_id`. Uma evolução futura é adicionar Actuator e Micrometer, com métricas `http.server.requests` por rota e sem tags de alta cardinalidade.

## Considerações técnicas

### Principais decisões

- **Contrato de paginação próprio (`AthletePageResponse`) em vez de serializar `Page`/`PagedModel`:** o contrato fica estável, documentado com `@Schema` e independente do modo de serialização do Spring Data. *Alternativa descartada:* devolver `Page`, cujo JSON não é garantido entre versões.
- **Ajuste de página no servidor (RF9):** uma única fonte da verdade, que cobre também a exclusão do último item da página (RF28). Custa uma consulta extra só quando a página pedida não existe. *Alternativa descartada:* calcular no cliente, o que exigiria uma chamada extra e duplicaria a regra.
- **Ordenação `created_at DESC, id DESC` com índice composto:** garante ordem total e paginação sem repetições nem omissões (RF3), e o índice atende ao p95 com 10.000 linhas.
- **`registeredOn` calculado no backend em `America/Sao_Paulo`:** o fuso do navegador não altera a data exibida, e os testes ficam repetíveis. O frontend só reformata a string. *Alternativa descartada:* enviar o `Instant` e converter com `Intl` no cliente.
- **Códigos de posição em inglês e rótulos PT-BR no frontend:** o código segue o idioma do projeto, e os textos da UI ficam no único lugar que os exibe. *Alternativa descartada:* expor os rótulos pela API, o que duplicaria texto de apresentação no backend.
- **Aparar o nome no construtor compacto de `AthleteRequest` e validar com `@NotNull` e `@Size`:** a regra "2 a 100 caracteres após remover espaços" fica exata, com uma violação por caso.
- **Flyway com `ddl-auto: validate`:** schema versionado, com índice e `CHECK`, e verificação de divergências entre entidade e banco na inicialização. Exige a migração do registro de eventos do Modulith. *Alternativa descartada:* `ddl-auto: update`, sem controle de índices e arriscado fora de dev.
- **Testcontainers em vez de H2:** a ordenação, o `TIMESTAMPTZ`, o `CHECK` e o desempenho dependem do PostgreSQL real (spring-infrastructure.md §4). O H2 nem está no projeto.
- **Exclusão física com `findById` e `delete`:** dá a semântica de 404 exigida por RF29 e evita `@Modifying`. É o que o PRD pede (sem exclusão lógica).
- **Sem `@Version`:** o PRD tira do escopo as edições simultâneas, então a última gravação prevalece.
- **Sem `GET /api/athletes/{id}`:** a UI não precisa dele (YAGNI). O `POST` devolve o corpo sem `Location`.
- **Handlers com escopo `assignableTypes = AthleteController.class`:** o tratamento de erros fica no módulo dono, sem criar `shared/` antes de existir um segundo módulo. `spring.mvc.problemdetails.enabled` continua com o padrão (`false`) para não competir com esses handlers.
- **`<dialog>` nativo em vez de biblioteca (Radix, Headless UI):** o navegador já oferece foco preso, `inert`, Esc e retorno de foco, sem dependência nova. O custo é um polyfill nos testes com jsdom.
- **Hooks próprios sobre `fetch` em vez de TanStack Query:** há uma única tela e um único recurso, então uma biblioteca de cache não se justifica. O custo é implementar `AbortController` e `reload` manualmente.
- **React Router com a página na URL (decisão do usuário):** a página atual sobrevive a recarregar e pode ser compartilhada, e o shell abre espaço para módulos futuros.
- **Playwright sobe o backend (decisão do usuário):** um único comando executa o E2E. O isolamento vem de nomes únicos e limpeza por teste, já que o banco de dev é compartilhado.
- **Java 27 (decisão do usuário):** mantém o `build.gradle` atual. Exige JaCoCo 0.8.16 e a atualização da documentação que cita Java 17.

### Riscos conhecidos

- **Java 27 e o ferramental:** o Lombok 1.18.48 compila, mas emite avisos de `sun.misc.Unsafe` depreciado, e uma versão futura do JDK pode quebrá-lo. O JaCoCo precisa ser 0.8.16 ou mais recente (o que está em cache é 0.8.14). *Mitigação:* fixar `toolVersion` e acompanhar os avisos no build.
- **Compatibilidade springdoc 3.3.1 com Boot 4.2.1:** a linha 3.3 é construída sobre o Boot 4.2.0. *Mitigação:* TI-19 valida a geração da especificação.
- **Tabela do registro de eventos do Modulith:** sem `V1`, a validação do Hibernate falha. O DDL precisa ser copiado do apêndice da versão 2.2. *Mitigação:* `BackendApplicationTests` (contexto completo com Testcontainers) detecta a falha.
- **`<dialog>` no jsdom:** `showModal` pode não estar implementado. *Mitigação:* polyfill em `setup.ts`; o comportamento real de foco e Esc é coberto por E2E-02.
- **Acesso ao Docker:** sem ele, os TI de persistência e o E2E não rodam. *Mitigação:* verificar permissões (grupo `docker`) antes da implementação.
- **Dados compartilhados no E2E:** testes paralelos podem inserir atletas entre as asserções. *Mitigação:* localizar linhas pelo nome único, limpar no `afterEach` e não fazer asserções sobre totais.
- **Fronteira de meia-noite:** um cadastro feito perto da meia-noite pode virar o dia entre o servidor e o cálculo de "hoje" no E2E-01. *Mitigação:* o teste calcula a data esperada em `America/Sao_Paulo` logo após salvar.
- **Contagem de caracteres:** frontend (`String.length`) e backend (`String.length()`) contam unidades UTF-16 e são consistentes entre si. Nomes com emoji podem diferir da percepção do usuário, o que é aceitável para o domínio.

### Conformidade com o AGENTS.md e as rules

Neste projeto, o arquivo de instruções é o `.claude/CLAUDE.md` (equivalente ao `AGENTS.md`), e as rules ficam em `.claude/rules/`. Foram lidos o `CLAUDE.md`, `code-standarts.md`, `folder-structure.md`, `java.md`, `spring.md`, `spring-infrastructure.md` e `tests.md`.

- **code-standarts.md:** sem comentários; arquivos de até 100 linhas (daí a separação de `AthleteApiDocs`, dos dois handlers e de `AthleteProblemFactory`; o `AthleteService` deve ser dividido se passar do limite); métodos de até 30 linhas; guard clauses; no máximo 3 parâmetros (os hooks recebem objetos de opções); sem linhas em branco dentro de corpos; constantes (`PAGE_SIZE`, `REGISTRATION_ZONE`, `REQUEST_TIMEOUT_MS`, `STATUS_MESSAGE_DURATION_MS`, mensagens); enum `Position` e união `Position` em TS.
- **folder-structure.md:** módulo `athlete` no backend (`controller/`, `service/`, `persistence/`, `enums/`, mais `dto/` e `exception/`, que a regra permite) e `athletes/` no frontend (`components/`, `views/`, `services/`, `hooks/`, `assets/`, `types/`, `test/`, mais `lib/`). `shared/` só recebe o que a regra cita como compartilhado (`services/http.ts`, `lib/env.ts`, setup de testes). `config/` fica no nível da aplicação.
- **java.md:** `Optional` só como retorno (`findById(...).orElseThrow`); `Objects.isNull` ao aparar o nome; records para DTOs; Lombok (`@RequiredArgsConstructor`, `@Getter`, `@Slf4j`, sem `@Data` ou `@Setter`); `final` em variáveis locais e parâmetros; exceção própria `AthleteNotFoundException` e tradução das exceções do Jackson e do Spring em `ProblemDetail`; streams no mapeamento.
- **spring.md:** injeção pelo construtor; `@Transactional` nos métodos públicos do serviço (`readOnly` na listagem); `ProblemDetail` com a tabela de status (400, 404, 503); `@Enumerated(STRING)`; paginação com ordenação estável; `open-in-view: false`; `BigDecimal` não se aplica; controllers devolvem records; OpenAPI com springdoc (versão escolhida para o Boot 4.2), textos em constantes e desligado em `application-prod.yaml`.
- **spring-infrastructure.md:** YAML e perfil `prod`; sem segredos novos; logs estruturados sem dados pessoais; testes por camada (Mockito sem contexto, `@WebMvcTest`, `@DataJpaTest` com Testcontainers, `verify()` do Modulith).
- **tests.md:** cobertura mínima de 80% nas duas pontas; pirâmide (muitos TU, alguns TI, quatro E2E); FIRST com relógio fixo e dublês; Given/When/Then; um conceito por teste; E2E em `e2e/`.

**Divergências encontradas entre a documentação e o código, e como esta especificação as resolve:**

| Divergência | Resolução |
| --- | --- |
| `CLAUDE.md` e `spring.md` §1 citam Java 17; o `build.gradle` usa 27 | O usuário decidiu manter **Java 27**. A tarefa de preparação atualiza o `CLAUDE.md` (stack: Java 27, Boot 4.2.1, Modulith 2.2.0, sem Spring AI no build) e o `spring.md` §1. |
| Pacote real `com.ericpinto.backend` × `com.ericpinto.financeapp` nas rules | O usuário decidiu **renomear** para `com.ericpinto.financeapp`. |
| `spring-infrastructure.md` §4 cita H2, que não existe | Os testes usam Testcontainers. A preparação atualiza esse trecho. |
| `CLAUDE.md` descreve Vitest, Prettier, proxy, alias `@`, `.env.example`, scripts e JaCoCo, que não existem | Tudo é criado na preparação (passos 1 e 5), com os nomes de scripts do `CLAUDE.md`. |
| `CLAUDE.md` diz que o datasource não está configurado | Em dev, ele vem do `compose.yaml` com `spring-boot-docker-compose`. O texto de "Running the whole project" é ajustado. |

### Conformidade com skills

| Skill | Aplicação | Desvios e justificativas |
| --- | --- | --- |
| `react` | Obrigatória para todo o código em `frontend/`: componentes de até 30 linhas, props explícitas, `useEffect` só para rede e timers, cadeia componente → hook → service → `http.ts`, hooks `use*`, `aria-*`, Tailwind, `key` pelo `id`, tipagem sem `any` e com guards em vez de `as`, estado imutável, estados assíncronos completos, sem Context, error boundary por tela, `lazy` na tela e `useId` nos ids. | A regra 6 cita `features/<domain>/hooks/`; esta especificação segue `folder-structure.md` (`src/athletes/hooks/`), que é a estrutura oficial do projeto. |
| `impeccable` | Recomendada na implementação da UI (modo *Operate*), para hierarquia visual, estados vazios e de erro, contraste AA e layout em 360 px. | O projeto não tem `PRODUCT.md` nem `DESIGN.md`, e o script de contexto aponta para `.agents/`. A skill será usada só como orientação de design, sem gerar esses arquivos. As regras da skill `react` (Tailwind, sem CSS por componente) prevalecem. |
| `criar-tasks`, `executar-task`, `executar-review`, `executar-qa` | Usam esta especificação depois dela: os IDs `TU-*`, `TI-*` e `E2E-*` e a ordem de construção servem de base para as tarefas e a verificação. | Nenhum. |

### Arquivos relevantes e dependentes

**Backend**

- `backend/build.gradle`, `backend/compose.yaml` (modificados)
- `backend/src/main/java/com/ericpinto/backend/BackendApplication.java` → `backend/src/main/java/com/ericpinto/financeapp/BackendApplication.java` (movido)
- `backend/src/test/java/com/ericpinto/backend/BackendApplicationTests.java` → `backend/src/test/java/com/ericpinto/financeapp/BackendApplicationTests.java` (movido; importa `TestcontainersConfiguration`)
- `backend/src/main/resources/application.yaml` (modificado), `application-prod.yaml` (novo)
- `backend/src/main/resources/db/migration/V1__create_event_publication.sql`, `V2__create_athlete.sql` (novos)
- `backend/src/main/java/com/ericpinto/financeapp/config/{OpenApiConfig,ClockConfig}.java` (novos)
- `backend/src/main/java/com/ericpinto/financeapp/athlete/enums/Position.java`
- `backend/src/main/java/com/ericpinto/financeapp/athlete/persistence/{AthleteEntity,AthleteRepository}.java`
- `backend/src/main/java/com/ericpinto/financeapp/athlete/dto/{AthleteRequest,AthleteResponse,AthletePageResponse,InvalidField}.java`
- `backend/src/main/java/com/ericpinto/financeapp/athlete/service/{AthleteService,AthleteMapper}.java`
- `backend/src/main/java/com/ericpinto/financeapp/athlete/exception/AthleteNotFoundException.java`
- `backend/src/main/java/com/ericpinto/financeapp/athlete/controller/{AthleteController,AthleteApiDocs,AthleteExceptionHandler,AthleteRequestExceptionHandler,AthleteProblemFactory}.java`
- `backend/src/test/java/com/ericpinto/financeapp/{TestcontainersConfiguration,ModularityTest}.java`
- `backend/src/test/java/com/ericpinto/financeapp/athlete/{dto,service,controller,persistence}/…Test.java`

**Frontend**

- `frontend/package.json`, `package-lock.json`, `vite.config.ts`, `tsconfig.app.json`, `index.html` (modificados)
- `frontend/.env.example`, `.prettierrc.json`, `.prettierignore` (novos)
- `frontend/src/main.tsx`, `src/index.css` (modificados); `src/App.tsx`, `src/App.css`, `src/assets/{hero.png,react.svg,vite.svg}` (removidos)
- `frontend/src/app/{App,AppLayout,AppRoutes,ScreenErrorBoundary}.tsx`, `src/app/test/` (novos)
- `frontend/src/shared/services/{http,httpErrors}.ts`, `src/shared/lib/env.ts`, `src/shared/test/{setup.ts,http.test.ts}` (novos)
- `frontend/src/athletes/{types,lib,services,hooks,components,views,assets,test}/…` (novos, conforme “Visão dos componentes”)

**E2E**

- `e2e/playwright.config.ts`, `e2e/package.json`, `package-lock.json` (modificados)
- `e2e/tests/athletes.spec.ts`, `e2e/tests/support/athletes.ts` (novos); `e2e/tests/app.spec.ts` (mantido)

**Documentação**

- `.claude/CLAUDE.md`, `.claude/rules/spring.md` (§1), `.claude/rules/spring-infrastructure.md` (§4): alinhamento com Java 27, as versões reais e Testcontainers.
- `tasks/prd-cadastro-atletas/prd.md`: fonte dos requisitos (RF*) e critérios (CA-*).
