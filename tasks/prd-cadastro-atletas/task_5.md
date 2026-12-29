# Tarefa 5.0: Preparação do frontend

## Visão geral

Substitui o template do Vite pela estrutura da aplicação e pelo ferramental que o `CLAUDE.md` descreve: dependências e scripts (Vitest, Testing Library, Tailwind, Prettier e React Router), configuração do Vite (proxy, alias `@` e cobertura de 80%), `tsconfig`, arquivos de ambiente, setup de testes com polyfill do `<dialog>`, o cliente HTTP compartilhado e o shell com as rotas (`/` → `/atletas`, tela carregada com `lazy` e error boundary). Cria também uma primeira versão de `AthletesView`, só com o `h1` "Atletas", para que a rota e o TI-33 funcionem; a tela é completada na tarefa 7.0.

**Depende de:** nenhuma tarefa (pode ser feita em paralelo com 1.0 a 4.0). **Bloqueia:** 6.0.

<skills>
### Conformidade com skills

- **`react`** (obrigatória para todo o código em `frontend/`): componentes de até 30 linhas; props explícitas, sem spread; `useEffect` só para sincronizar com o que está fora do React; acesso à API por services sobre `shared/services/http.ts`; Tailwind; tipagem sem `any`; error boundary por tela (`ScreenErrorBoundary`, o único componente de classe); `lazy` com `Suspense` na tela; `aria-*` na navegação. Desvio: a regra 6 cita `features/<domain>/`, mas esta tarefa segue o `folder-structure.md` (`src/athletes/`), conforme a TechSpec.
- **`impeccable`** (recomendada, modo *Operate*): orientação para o visual do `AppLayout` (cabeçalho e navegação), foco visível e contraste AA. Desvio: o projeto não tem `PRODUCT.md` nem `DESIGN.md`, e o script de contexto da skill aponta para `.agents/`. A skill serve só como orientação de design, sem gerar esses arquivos, e as regras da skill `react` prevalecem.
</skills>

<rules>
### Conformidade com o CLAUDE.md e as rules

Foram lidos o `.claude/CLAUDE.md` e todas as rules em `.claude/rules/`: `code-standarts.md`, `folder-structure.md`, `java.md`, `spring.md`, `spring-infrastructure.md` e `tests.md`.

Regras relevantes:

- `CLAUDE.md`: nomes dos scripts (`test`, `test:watch`, `test:coverage`, `typecheck`, `lint`, `format` e `format:check`), Node 22 ou mais recente, variáveis `VITE_API_URL` e `VITE_API_PROXY_TARGET`, e nenhuma edição em pastas geradas (`dist`, `node_modules`).
- `code-standarts.md` §1, §2, §3 e §7: sem comentários, limites de tamanho e constantes (`REQUEST_TIMEOUT_MS = 10_000`).
- `folder-structure.md`: `app/` para a composição da aplicação; `shared/services/http.ts`, `shared/lib/env.ts` e `shared/test/` para o setup e os testes do código compartilhado; alias `@` apontando para `src/`.
- `tests.md` §1 e §4: cobertura mínima de 80% (v8, com limites em linhas, funções, ramos e instruções); `fetch` substituído por dublês nos testes do `http.ts`.

Desvios: apenas os das skills, descritos acima.
</rules>

<requirements>
- Shell: `/` redireciona para `/atletas`; `<nav aria-label="Principal">` com o link "Atletas" (`aria-current="page"` quando ativo) e `<main>` com o conteúdo da rota, o que atende ao fluxo "Consultar" do PRD.
- A tela `/atletas` é carregada com `lazy` e um fallback acessível no `Suspense`; falhas de renderização são capturadas pelo `ScreenErrorBoundary`.
- Os textos da interface estão em português do Brasil, e o `index.html` tem `lang="pt-BR"`.
- Em dev, `/api/*` é encaminhado para `VITE_API_PROXY_TARGET` (padrão `http://localhost:8080`); a base das chamadas é `VITE_API_URL` (padrão `/api`).
- `http.ts`: envia e recebe JSON; aplica timeout de 10 s combinado ao sinal do chamador; lança `HttpError(status, body: unknown)` para respostas fora de 2xx e `NetworkError` para falha de rede ou timeout; não faz retry automático.
- A cobertura mínima de 80% é exigida pelo `npm run test:coverage`.
</requirements>

## Subtarefas

- [x] 5.1 Adicionar as dependências e os scripts ao `package.json`, com as versões da TechSpec, e atualizar o `package-lock.json` com `npm install`.
- [x] 5.2 Configurar o `vite.config.ts`: plugins React e Tailwind, alias `@`, proxy com `loadEnv`, bloco `test` com `jsdom`, `setupFiles` e cobertura v8 de 80% (excluindo `main.tsx`, tipos e testes).
- [x] 5.3 Configurar o `tsconfig.app.json` (`paths` e `types`), criar `.env.example`, `.prettierrc.json` e `.prettierignore` e definir `lang="pt-BR"` no `index.html`.
- [x] 5.4 Remover o template (`src/App.tsx`, `src/App.css` e `src/assets/*`), deixar o `src/index.css` só com `@import "tailwindcss"` e fazer o `main.tsx` renderizar `app/App`.
- [x] 5.5 Criar `shared/lib/env.ts`, `shared/services/http.ts`, `shared/services/httpErrors.ts` e `shared/test/setup.ts` (jest-dom e polyfill de `HTMLDialogElement.showModal` e `close`).
- [x] 5.6 Criar `app/App`, `app/AppLayout`, `app/AppRoutes` e `app/ScreenErrorBoundary`, além da primeira versão de `athletes/views/AthletesView` com `<h1 tabIndex={-1}>Atletas</h1>`.
- [x] 5.7 Escrever os testes TU-20, TU-21 e TI-33.
- [x] 5.8 Executar `npm run typecheck && npm run lint && npm run test:coverage` e `npm run format:check` em `frontend/`, e `npm test` em `e2e/` para confirmar que `tests/app.spec.ts` continua passando com o redirecionamento.

## Detalhes de implementação

Consulte no `techspec.md`:

- "Visão dos componentes" → **Frontend — preparação (modificado)**: dependências e versões, configurações do Vite e do `tsconfig`, arquivos novos, remoção do template, `app/`, `http.ts`, `env.ts` e `setup.ts`.
- "Design de implementação" → "Principais interfaces": `http` (`get`, `send`, `HttpSendRequest`, `HttpError` e `NetworkError`).
- "Pontos de integração": timeout de 10 s e ausência de retry automático.
- "Sequenciamento do desenvolvimento" → passo 5 da "Ordem de construção" e "Dependências técnicas" (Node 22+ e rede).
- "Considerações técnicas" → "Principais decisões" (React Router com a página na URL, `<dialog>` nativo) e "Riscos conhecidos" (`<dialog>` no jsdom).

## Critérios de aceitação relacionados

- CA-06 (base: tradução de falhas de rede e HTTP no `http.ts`)
- CA-14 (base: idem)

O TI-33 não tem critério de aceitação próprio: ele cobre o fluxo "Consultar" da seção "Experiência do usuário" do PRD.

## Testes da tarefa

### Testes de unidade

- [x] TU-20 — `http` usa a base `VITE_API_URL`, envia JSON e devolve o corpo como `unknown`
- [x] TU-21 — `http` lança `HttpError` para respostas não 2xx e `NetworkError` para falha de rede ou timeout

### Testes de integração

- [x] TI-33 — Shell redireciona `/` para `/atletas`, e o menu leva à tela

## Arquivos relevantes

- `frontend/package.json`, `frontend/package-lock.json`
- `frontend/vite.config.ts`, `frontend/tsconfig.app.json`, `frontend/index.html`
- `frontend/.env.example`, `frontend/.prettierrc.json`, `frontend/.prettierignore` (novos)
- `frontend/src/main.tsx`, `frontend/src/index.css`
- `frontend/src/App.tsx`, `frontend/src/App.css`, `frontend/src/assets/{hero.png,react.svg,vite.svg}` (removidos)
- `frontend/src/app/{App,AppLayout,AppRoutes,ScreenErrorBoundary}.tsx` (novos)
- `frontend/src/app/test/` (novo: TI-33)
- `frontend/src/shared/services/{http,httpErrors}.ts` (novos)
- `frontend/src/shared/lib/env.ts` (novo)
- `frontend/src/shared/test/{setup.ts,http.test.ts}` (novos)
- `frontend/src/athletes/views/AthletesView.tsx` (novo, versão inicial)
- `e2e/tests/app.spec.ts` (mantido)
