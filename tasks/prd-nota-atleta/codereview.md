# Relatório de revisão de código — Nota do atleta

## Resumo
- Data: 30/12/2026
- Branch: `main` (revisada em `488e29a`; alterações da funcionalidade desde `fd18728`)
- Status: **APROVADO**

Foram encontrados 3 problemas de regra, todos de baixa severidade e corrigidos nesta revisão. Nenhum defeito de comportamento.
## Conformidade com regras
| Regra | Status | Observações |
|------|--------|-------------|
| `code-standarts.md` §1 (sem comentários) | OK | O único comentário novo explica a expressão regular de `parseRating`. |
| `code-standarts.md` §2 e §3 (100 linhas por arquivo, 30 por função) | OK | Maior arquivo alterado: `AthleteServiceTest`, com 100 linhas, no limite. |
| `code-standarts.md` §4, §5, §6 e §10 | OK | `AthleteProfile` mantém `register` em dois parâmetros. |
| `code-standarts.md` §7 (constantes) | OK | Após a correção do problema 3. |
| `code-standarts.md` §8 e §9 (padrões e tipos) | OK | Após a correção do problema 2. `RatingParse` é união discriminada; `RATING` entrou no enum. |
| `java.md` | OK | Após a correção do problema 1. Desvios da TechSpec (nulo em vez de `Optional`, `ArithmeticException`) confirmados. |
| `spring.md` | OK | `BigDecimal` com precisão e escala; erros em `ProblemDetail`; OpenAPI atualizado. |
| `spring-infrastructure.md` | OK | A nota não aparece em logs; testes com PostgreSQL real. |
| `folder-structure.md` | OK | Tudo no módulo de atletas; nenhum `shared/` novo. |
| `tests.md` | OK | Cobertura acima de 80%; nenhum teste removido ou enfraquecido; o E2E não deixa atletas no banco (0 linhas após a suíte). |
| Skill `react` | OK | Componentes curtos, sem spread de props, `useId`, `aria-*`, sem `useEffect` novo. |
| `CLAUDE.md` (tokens de cor, segredos, pastas geradas) | OK | `ink-subtle` tem valor claro e escuro; nenhuma dependência nova. |

## Aderência à TechSpec
| Decisão Técnica | Implementado | Observações |
|-----------------|--------------|-------------|
| Coluna `rating DECIMAL(3,1)` com `ck_athlete_rating` (`V3`) | SIM | |
| `AthleteProfile` normaliza para uma casa sem arredondar | SIM | |
| Número JSON estrito (`RatingDeserializer`) | SIM | |
| `@ValidRating`, com faixa antes das casas e uma violação | SIM | `RatingValidator` é `public`, e o trecho da TechSpec o mostra sem modificador. Sem efeito no comportamento. |
| Falha de tipo vira erro do campo `rating`; `position` inalterado | SIM | |
| Contratos `AthleteRequest`, `AthleteResponse`, `InvalidField` e OpenAPI | SIM | Conferidos também no `/v3/api-docs` gerado. |
| `parseRating`, `formatRating`, `toFormValues` | SIM | A expressão regular tem um grupo de captura a mais, para contar as casas. |
| Guards exigem `rating` e aceitam o campo no erro 400 | SIM | |
| Campo (`type="text"`, `inputMode="decimal"`, `aria-describedby`) | SIM | |
| Coluna "Nota", célula, token `ink-subtle`, cartões até 767 px | SIM | `lib/cellClasses.ts` é novo (reúne as classes de célula, como pede a tarefa 5.0). |
| Nota fora dos logs | SIM | |
| Casos TU-01 a TU-26, TI-01 a TI-21, E2E-01 a E2E-06 | SIM | Há arquivos de apoio a mais que o listado (`AthleteControllerRatingRefusalTest`, `ratingLayout.ts`), por causa do limite de 100 linhas. |
| Integrações externas | NÃO APLICÁVEL | |

## Tarefas verificadas
| Tarefa | Status | Observações |
|------|--------|-------------|
| 1.0 Persistência da nota | COMPLETA | TU-05 a TU-07 e TI-08 a TI-10 presentes. |
| 2.0 Nota na API de atletas | COMPLETA | TU-01 a TU-04, TU-08 a TU-11, TI-01 a TI-07, TI-11 e TI-12 presentes. |
| 3.0 Regras e contrato no frontend | COMPLETA | TU-12 a TU-21, TU-25, TU-26 e TI-20 presentes. |
| 4.0 Campo Nota no cadastro e na edição | COMPLETA | TU-22, TI-13 a TI-19 e TI-21 presentes. |
| 5.0 Nota na listagem | COMPLETA | TU-23 e TU-24 presentes. |
| 6.0 Testes E2E da nota | COMPLETA | E2E-01 a E2E-06 presentes. |

## Testes
- Total de testes: 445 (backend 179, frontend 200, E2E 66)
- Passando: 445
- Falhando: 0
- Cobertura: backend 98% de instruções e 93% de ramos; frontend 99,16% de instruções, 95,9% a 96,36% de ramos (varia entre execuções), 100% de funções e de linhas; meta de 80% atendida.

| Aplicação | Comando | Resultado |
| --- | --- | --- |
| `backend/` | `./gradlew clean check` (com `bootJar`) | Passou, antes e depois das correções |
| `frontend/` | `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run test:coverage` | Passou, antes e depois das correções |
| `frontend/` | `npm run build` | Passou, antes das correções (que só mudam um teste no frontend) |
| `e2e/` | `npm run typecheck` | Passou |
| `e2e/` | `npm test` | 66 de 66, antes e depois das correções |

Sondagem direta na API, além da suíte: `0e999999999`, `-0`, `1e1` e `100e-1` são salvos com o valor correto; expoentes extremos, `NaN`, `07` e um número de 1.500 dígitos recebem 400; nenhum caso gerou erro 500.

**Ambiente:** worktree temporária, PostgreSQL 18 descartável em `127.0.0.1:55440`, backend (`java -jar`) em `3032` e Vite em `5141`. Ao final, os processos iniciados pela revisão foram encerrados, o contêiner, o volume e a worktree removidos e as três portas liberadas. O backend em `8080` e o Postgres do Docker Compose, que já estavam no ar, não foram encerrados.

## Problemas encontrados
| Severidade | Arquivo | Linha | Descrição | Sugestão |
|------------|---------|-------|-----------|----------|
| Baixa | `backend/.../athlete/dto/RatingValidator.java` e `AthleteRequest.java` | 10–11 e 45–46 (antes) | Os limites 0 e 10 eram definidos duas vezes, na validação e na documentação OpenAPI, e podiam divergir (`java.md` §5). | **Corrigido:** `MIN_RATING` e `MAX_RATING` ficam em `ValidRating`, usados pelos dois. |
| Baixa | `backend/.../athlete/controller/AthleteWritePerformanceTest.java` | 31–88 (antes) | Carga de 10.000 atletas, constantes e cálculo do p95 copiados de `AthleteListPerformanceTest`. | **Corrigido:** a parte comum foi para `AthletePerformance`. |
| Baixa | `frontend/src/athletes/test/athleteRating.test.ts` | 79 (antes) | Números mágicos `101` e `10` no teste de ida e volta. | **Corrigido:** constantes `TOTAL_RATINGS` e `TENTHS_PER_POINT`. |

## Pontos positivos
- A validação é dupla e coerente: tela e servidor usam a mesma ordem de regras e as mesmas mensagens.
- A normalização fica em um só lugar, depois da validação, e nunca arredonda.
- O teste de migração compara os dados antes e depois da `V3`.
- O E2E confere jornada, teclado, axe, quatro larguras e cores nos dois temas.
- A extração de `FieldError` removeu a repetição que já havia nos campos existentes.

## Recomendações
- Um número fora do alcance do leitor de JSON (por exemplo, `1e2147483648` ou mais de 1.000 dígitos) recebe "Requisição malformada", sem indicar o campo Nota. Nada é gravado, e a interface não produz esse caso. Tratar exigiria definir o comportamento na TechSpec.
- Na publicação, subir o backend antes do frontend, como prevê a TechSpec.
- Seguem as pendências do QA: leitor de tela real, teclado em Android e iOS, Firefox e Safari.

## Conclusão
**APROVADO.** A implementação segue a TechSpec, as seis tarefas estão completas e todos os testes passam com a cobertura exigida. Os problemas encontrados eram de baixa severidade e foram corrigidos e revalidados.
