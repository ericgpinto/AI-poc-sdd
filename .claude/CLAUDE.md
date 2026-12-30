# SDD Finance App

Personal finance application. Two independent projects (`backend/`, `frontend/`) plus an E2E test suite (`e2e/`), with no root build file. See @.claude/rules/folder-structure.md for the folder structure.

Each folder is built, run and tested **from inside its own directory** (`cd backend` / `cd frontend`).

---

## Backend (`backend/`)

**Role:** REST API, business logic, persistence and AI features (none yet). It is the only layer that talks to the database and, once AI features exist, to the Anthropic API. The frontend consumes it under the `/api` prefix.

**Stack**
- Java 27 (Gradle toolchain), Gradle wrapper 9.9.4 (Groovy DSL)
- Spring Boot 4.2.1 (`spring-boot-starter-webmvc`, `spring-boot-starter-data-jpa`, `spring-boot-starter-validation`)
- Spring Modulith 2.2.0 (modular monolith; `-starter-core`, `-starter-jpa`, `-starter-test`)
- PostgreSQL 18 with Flyway migrations (Hibernate only validates the schema), Lombok, Spring Boot DevTools
- API documentation: springdoc-openapi 3.3.1 (Swagger UI at `/swagger-ui.html`, spec at `/v3/api-docs`, both disabled in the `prod` profile)
- Tests: JUnit Platform via `spring-boot-starter-*-test`, Testcontainers (PostgreSQL), JaCoCo 0.8.16
- Spring AI is not in the build yet

**Runs on:** `http://localhost:8080` (Spring Boot default; no `server.port` override).

**Requirements**
- Docker accessible to your user: `bootRun` starts PostgreSQL from `compose.yaml` (`spring-boot-docker-compose`, which also provides the dev datasource) and the tests use Testcontainers
- JDK 27 installed where Gradle can detect it
- Outside dev, set the datasource through `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME` and `SPRING_DATASOURCE_PASSWORD`; never hardcode or commit credentials or API keys

**Commands** (run in `backend/`; use the wrapper `./gradlew`, not a system Gradle)

| Goal | Command |
| --- | --- |
| Install dependencies | `./gradlew dependencies` (also resolved automatically on any build) |
| Run in dev | `./gradlew bootRun` |
| Run tests | `./gradlew test` |
| Run tests + 80% coverage check (JaCoCo) | `./gradlew check` → report in `build/reports/jacoco/test/html/` |
| Run one test class | `./gradlew test --tests 'com.ericpinto.financeapp.SomeTest'` |
| Build (compile + test + jar) | `./gradlew build` |
| Build without tests | `./gradlew build -x test` |
| Runnable jar | `./gradlew bootJar` → `build/libs/*.jar`, run with `java -jar build/libs/<name>.jar` |
| Clean | `./gradlew clean` |
| List tasks | `./gradlew tasks` |

---

## Frontend (`frontend/`)

**Role:** Single-page web UI. Renders the finance screens and calls the backend through `/api`. Holds no business rules that belong to the API and never talks to the database or Anthropic directly.

**Stack**
- React 19 + TypeScript (~7.0) with Vite 8 (`@vitejs/plugin-react`), ES modules (`"type": "module"`)
- Tests: Vitest 5 + jsdom + Testing Library (`react`, `user-event`, `jest-dom`)
- Lint: Oxlint · Format: Prettier
- Requires **Node >= 22** and npm (lockfile: `package-lock.json`)

**Runs on:**
- Dev server: `http://localhost:5173`
- Preview of the production build: `http://localhost:4173` (Vite default)
- In dev, Vite proxies `/api/*` → `http://localhost:8080` (the backend), so there is no CORS setup needed. Override the target with `VITE_API_PROXY_TARGET`.

**Environment:** copy `.env.example` to `.env` to override. `VITE_API_URL` (default `/api`), `VITE_API_PROXY_TARGET` (optional, default `http://localhost:8080`).

**Commands** (run in `frontend/`)

| Goal | Command |
| --- | --- |
| Install dependencies | `npm install` (use `npm ci` for a clean install from the lockfile) |
| Run in dev | `npm run dev` |
| Build for production | `npm run build` (runs `tsc -b` then `vite build` → `dist/`) |
| Preview the build | `npm run preview` |
| Run tests (once) | `npm test` |
| Run tests + 80% coverage check | `npm run test:coverage` → report in `coverage/` |
| Tests in watch mode | `npm run test:watch` |
| Lint | `npm run lint` |
| Type-check | `npm run typecheck` |
| Format / check format | `npm run format` / `npm run format:check` |

---

## E2E (`e2e/`)

Playwright (Chromium). The config starts the backend (`./gradlew bootRun`, which brings up PostgreSQL through Docker Compose) and the frontend dev server automatically, or reuses running ones outside CI. It therefore needs Docker and JDK 27. The tests use the dev database and remove the athletes they create.

**Environment:** `E2E_BACKEND_PORT` (default `8080`) and `E2E_FRONTEND_PORT` (default `5173`) run the suite on other ports.

**Commands** (run in `e2e/`)

| Goal | Command |
| --- | --- |
| Install dependencies | `npm install && npx playwright install chromium` |
| Run tests | `npm test` |
| Run in UI mode | `npm run test:ui` |
| Type-check | `npm run typecheck` |
| Open the last report | `npm run report` |

---

## Running the whole project

1. Make sure Docker is running (the backend starts PostgreSQL through Docker Compose).
2. Terminal 1: `cd backend && ./gradlew bootRun` → API on `:8080`
3. Terminal 2: `cd frontend && npm install && npm run dev` → UI on `:5173`
4. Open `http://localhost:5173`.

| Service | Port |
| --- | --- |
| Frontend (Vite dev) | 5173 |
| Frontend (Vite preview) | 4173 |
| Backend (Spring Boot) | 8080 |
| PostgreSQL | 5432 in the container; Docker Compose picks a random host port |

## Conventions for Claude

- Follow the code patterns in @.claude/rules/code-standarts.md (no comments, size limits, guard clauses, constants, enums, etc.).
- Follow the test rules in @.claude/rules/tests.md (mandatory automated tests, 80% minimum coverage, FIRST, AAA / Given-When-Then, test pyramid, E2E in `e2e/`).
- Invoke the `react` skill (`.claude/skills/react/SKILL.md`) before writing or changing any code in `frontend/` (components up to 30 lines, no prop spreading, hooks, services for API access, `aria-*`, Tailwind, keys, typing, immutability, async states, context, error boundaries, lazy loading).
- Follow the Java rules in @.claude/rules/java.md for all code in `backend/` (`Optional`, `Objects.isNull`/`nonNull`, records, Lombok, constants, `final`, custom exceptions).
- Follow the Spring rules in @.claude/rules/spring.md for all code in `backend/` (constructor injection without `@Autowired`, transactions, error handling, data access).
- Follow the Spring infrastructure rules in @.claude/rules/spring-infrastructure.md for all code in `backend/` (external integrations, configuration and secrets, observability, Spring tests).
- Follow the folder structure in @.claude/rules/folder-structure.md (organized by module).
- Frontend colors come from the semantic tokens in `frontend/src/index.css`, each with a light and a dark value (`bg-surface`, `text-ink-muted`). Do not use palette classes (`bg-white`, `text-slate-600`) in components; a new color needs a new token with both values.
- Run commands from the correct subfolder; there is nothing to run at the repo root.
- Before finishing a change, verify it: backend → `./gradlew check`; frontend → `npm run typecheck && npm run lint && npm run test:coverage`; user-facing flows → also `npm test` in `e2e/`.
- Do not edit generated folders (`backend/build`, `backend/.gradle`, `frontend/dist`, `frontend/node_modules`).
- Never commit secrets (API keys, DB passwords); use env vars or untracked `.env` files.
