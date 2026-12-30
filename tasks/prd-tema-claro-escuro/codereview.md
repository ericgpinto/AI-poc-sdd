# Relatório de revisão de código — Tema claro e escuro

## Resumo
- Data: 30/12/2026
- Branch: `main` (base revisada `c493880`; alterações da funcionalidade desde `8361436`)
- Status: **APROVADO**

Foram encontrados 2 problemas, ambos em código de teste e ambos corrigidos nesta revisão. Nenhum defeito no código de produção.

## Conformidade com regras
| Regra | Status | Observações |
|------|--------|-------------|
| `code-standarts.md` §1 (sem comentários) | OK | Nenhum comentário no código alterado. |
| `code-standarts.md` §2 e §3 (100 linhas por arquivo, 30 por função) | OK | Maior arquivo: `theme.spec.ts`, com 98 linhas. Nenhuma função acima de 30 linhas (fora blocos `describe`). |
| `code-standarts.md` §4, §5 e §10 (aninhamento, parâmetros, escopo) | OK | |
| `code-standarts.md` §6 (sem linhas em branco em funções) | OK | |
| `code-standarts.md` §7 (constantes) | OK | Após a correção do problema 2. |
| `code-standarts.md` §8 e §9 (padrões e tipos) | OK | União `Theme` e `Record` por tema, sem padrões desnecessários. |
| `folder-structure.md` | OK | `theme/` é um módulo próprio; `app/` depende de `theme/`; `theme/` depende só de `shared/`; `buttonClasses.ts` passou para `shared/lib/`. |
| `tests.md` §1 (testes e cobertura) | OK | Após a correção do problema 1. Cobertura acima de 80%; nenhum teste removido ou enfraquecido (no avatar, só mudou o seletor e saiu a asserção de `alt`, que não existe em SVG). |
| `tests.md` §2 a §7 (pirâmide, FIRST, um conceito, E2E) | OK | Dublês só para `matchMedia` e armazenamento; E2E sem espera fixa; o banco ficou sem atletas ao fim da suíte. |
| Skill `react` | OK | Componentes curtos, sem spread de props, lógica em hook, `aria-label` no botão e `aria-hidden` nos ícones, Tailwind, estado junto do único consumidor. |
| `CLAUDE.md` (tokens de cor, segredos, pastas geradas) | OK | Nenhuma classe de paleta em `frontend/src/**/*.{ts,tsx}`; nenhum segredo ou dependência nova. |
| `java.md`, `spring.md`, `spring-infrastructure.md` | NÃO APLICÁVEL | O backend não mudou. |

## Aderência à TechSpec
| Decisão Técnica | Implementado | Observações |
|-----------------|--------------|-------------|
| Módulo `src/theme/` com os componentes e interfaces previstos | SIM | Assinaturas conforme a seção "Principais interfaces". |
| `useTheme`: `escolha ?? sistema`, `useSyncExternalStore`, `useLayoutEffect` | SIM | Desvio justificado: há também `subscribeToRestoredChoice` (evento `pageshow`), correção do BUG-01 do QA, com testes. A TechSpec não foi atualizada. |
| `applyTheme` suspende as transições durante a troca | SIM | |
| Script inicial e `meta color-scheme` antes do `<title>` e do CSS | SIM | TI-01 executa o script real do `index.html`. |
| Chave `sdd-finance:theme` em `sessionStorage`, gravada só no acionamento | SIM | |
| Atributos `data-theme` e `data-theme-switching` | SIM | |
| Tokens em `@theme` com os valores claro e escuro da tabela | SIM | Conferidos um a um em `index.css`. |
| `color-scheme` por tema, fundo do `:root` no escuro, `ring-1` com `surface-edge` | SIM | |
| `ThemeToggle` no `AppLayout`, fora do `Suspense` e do boundary | SIM | |
| Variante `icon` e `px-4` movido para as variantes com texto | SIM | |
| Avatar em SVG inline e remoção do `.svg` | SIM | |
| Convenção dos tokens no `CLAUDE.md` | SIM | |
| Casos TU-01 a TU-12, TI-01 a TI-06, E2E-01 a E2E-12 | SIM | E2E dividido em mais arquivos de apoio que o listado, por causa do limite de 100 linhas. |
| Endpoints, modelos de dados no servidor, integrações | NÃO APLICÁVEL | A funcionalidade é só de frontend. |

## Tarefas verificadas
| Tarefa | Status | Observações |
|------|--------|-------------|
| 1.0 Tokens de cor e aparência do tema escuro | COMPLETA | Subtarefas 1.1 a 1.9 presentes; E2E-06 e E2E-07 passam. |
| 2.0 Regra do tema, carregamento e botão no cabeçalho | COMPLETA | Subtarefas 2.1 a 2.9 presentes; TU, TI e E2E-04 presentes. O ícone por tema (RF3) não era verificado (problema 1, corrigido). |
| 3.0 Testes E2E do tema e documentação | COMPLETA | Subtarefas 3.1 a 3.8 presentes; E2E-01 a 03, 05 e 08 a 12 passam. |

## Testes
- Total de testes: 293 (frontend 140, backend 98, E2E 55)
- Passando: 293
- Falhando: 0
- Cobertura: frontend 98,9% de instruções, 95,02% de ramos, 100% de funções e de linhas; backend 98% de instruções, 96% de ramos; meta de 80% atendida.

| Aplicação | Comando | Resultado |
| --- | --- | --- |
| `frontend/` | `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run test:coverage` | Passou, antes e depois das correções (139 e 140 testes) |
| `frontend/` | `npm run build` | Passou |
| `backend/` | `./gradlew check bootJar` | Passou (98 testes, verificação do JaCoCo) |
| `e2e/` | `npm run typecheck`, `npm test` | 55 de 55, antes e depois das correções |

Verificações de que os testes falham quando o comportamento quebra:

| Alteração proposital (depois desfeita) | Resultado |
| --- | --- |
| Ícones de lua e sol trocados, antes da correção | **Nenhuma falha** (139 testes de unidade e integração e 48 E2E de tema passaram) |
| Ícones trocados, depois da correção | O novo teste falha |
| `--color-ink-muted` claro alterado | E2E-06 da listagem falha |

**Ambiente:** worktree temporária, PostgreSQL 18 descartável em `127.0.0.1:55434`, backend em `3031` e Vite em `5131`. Ao final, os processos iniciados pela revisão (inclusive o daemon do Gradle) foram encerrados, o contêiner, o volume e a worktree removidos e as três portas liberadas. O backend em `8080` e o Postgres do Docker Compose, que já estavam no ar, não foram tocados.

## Problemas encontrados
| Severidade | Arquivo | Linha | Descrição | Sugestão |
|------------|---------|-------|-----------|----------|
| Média | `frontend/src/theme/test/themeToggle.test.tsx` | 35 | Nenhum teste verificava qual ícone o botão mostra (RF3, CA-01): com lua e sol trocados, a suíte passava. | **Corrigido:** novo teste compara o conteúdo do botão com `MoonIcon` no claro e `SunIcon` no escuro. |
| Baixa | `e2e/tests/support/palette{List,Dialogs,Messages}.ts` | várias | O nome `"Ana Lima"` era repetido em literal, embora `SAMPLE.name` já existisse em `mockApi.ts`. | **Corrigido:** os três arquivos usam `SAMPLE.name`. |

## Pontos positivos
- A regra do tema fica em um só lugar, com funções pequenas e tipadas.
- A repetição inevitável entre o script do `index.html` e o módulo é protegida por um teste que executa o script real.
- As cores ficam só em `index.css`; telas novas já nascem com os dois temas.
- O E2E confere as cores computadas nos dois temas, além de axe, teclado, 360 px, alto contraste e tempo de troca.

## Recomendações
- Registrar na TechSpec o tratamento do evento `pageshow`, para que o documento descreva o `useTheme` atual.
- Os títulos `"Novo atleta"` e `"Editar atleta"` se repetem nos E2E, um padrão anterior à funcionalidade; podem virar constantes em `support/screen.ts`.
- Seguem as pendências do QA: teste com leitor de tela real e nos navegadores Firefox e Safari.

## Conclusão
**APROVADO.** A implementação segue as regras do projeto e a TechSpec, as três tarefas estão completas e todos os testes passam com a cobertura acima da meta. O único desvio da TechSpec é a correção do BUG-01, justificada e testada. Os dois problemas encontrados estavam em testes, foram corrigidos e revalidados.
