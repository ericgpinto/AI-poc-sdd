# Folder Structure

Code is organized **by module (feature) first, then by responsibility**. Everything that belongs to a feature lives inside that feature's folder. For example, a dashboard that fetches data from the backend has all its files within `/dashboard`.

## Project root

```
sdd-finance-app/
├── backend/    # REST API (Java / Spring Boot)
├── frontend/   # Web SPA (React / TypeScript)
├── e2e/        # End-to-end tests (Playwright)
└── .claude/    # Claude Code config and rules
```

---

## Backend

Each module is a Spring Modulith module: a direct sub-package of `com.ericpinto.financeapp`.

```
backend/src/
├── main/
│   ├── java/com/ericpinto/financeapp/
│   │   ├── BackendApplication.java
│   │   ├── dashboard/                # one folder per module
│   │   │   ├── controller/           # HTTP protocol
│   │   │   ├── service/              # business rules and application behavior
│   │   │   ├── persistence/          # data access, entities, queries
│   │   │   └── enums/                # enum types, one file per type
│   │   └── shared/                   # code used by more than one module, only when needed
│   └── resources/
│       └── application.yaml
└── test/
    ├── java/com/ericpinto/financeapp/
    │   ├── dashboard/                # mirrors the main structure
    │   │   ├── controller/
    │   │   ├── service/
    │   │   └── persistence/
    │   └── shared/                   # tests of shared code
    └── resources/
```

| Folder         | Responsibility                                                      |
| -------------- | ------------------------------------------------------------------- |
| `controller/`  | HTTP layer: endpoints, request/response handling. No business rules |
| `service/`     | Business rules and application behavior                             |
| `persistence/` | Data: entities, repositories, queries                               |
| `enums/`       | Enum types, one file per type                                       |
| `shared/`      | Code used by more than one module, split into the same folders      |

---

## Frontend

Each module is a direct folder of `src/`. The alias `@` points to `src/`.

```
frontend/src/
├── main.tsx              # entry point
├── index.css             # global styles
├── app/                  # app composition: App.tsx, providers, routes
├── dashboard/            # one folder per module
│   ├── components/       # components of the module
│   ├── views/            # screens of the module
│   ├── services/         # backend access
│   ├── hooks/            # hooks of the module
│   ├── assets/           # images, icons and other static files
│   ├── types/            # TypeScript types
│   └── test/             # tests of the module
└── shared/               # code used by more than one module
    ├── components/       # reusable components (ui/ for primitives)
    ├── services/         # e.g. http.ts
    ├── hooks/
    ├── assets/
    ├── types/
    ├── lib/              # utilities and config, e.g. env.ts
    └── test/             # shared test setup and tests of shared code
```

| Folder        | Responsibility                                  |
| ------------- | ----------------------------------------------- |
| `components/` | UI components                                   |
| `views/`      | Screens, composed from components               |
| `services/`   | Backend access, built on `shared/services/http.ts` |
| `hooks/`      | Custom hooks (`use` prefix)                     |
| `assets/`     | Static files                                    |
| `types/`      | TypeScript types                                |
| `test/`       | Unit and integration tests                      |

---

## E2E

```
e2e/
├── playwright.config.ts
└── tests/                # end-to-end tests
```

---

## Rules

- Start from the module: a new feature gets its own folder, and its files go inside it.
- Create only the folders a module actually needs; do not add empty ones.
- Move code to `shared/` (backend and frontend) only when more than one module uses it. Do not create it in advance.
- In the backend, `shared/` must be declared as an open Spring Modulith module (`@ApplicationModule(type = ApplicationModule.Type.OPEN)` in its `package-info.java`), otherwise other modules cannot access its sub-packages. It must not depend on feature modules.
- Other folders may be added when none of the above fits (e.g. `dto/`, `config/`, `exception/` in the backend), following the same per-module organization.
- Generated folders (`backend/build`, `backend/.gradle`, `frontend/dist`, `node_modules`) are not part of this structure.
