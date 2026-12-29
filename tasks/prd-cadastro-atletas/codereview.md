# Relatório de revisão de código — Cadastro de atletas

## Resumo
- Data: 29/12/2026
- Branch: `fix/achados_da_revisao_de_codigo`, criada a partir da `main`
- Status: **APROVADO COM RESSALVAS**

A implementação segue a TechSpec e as dez tarefas estão completas. A revisão encontrou um defeito relevante (500 em exclusão ou alteração concorrente), duas falhas de observabilidade e algumas violações menores de regra. Todos foram corrigidos e revalidados. As ressalvas são as recomendações abaixo, nenhuma bloqueante.

## Conformidade com regras
O status reflete o código depois das correções.

| Regra | Status | Observações |
|------|--------|-------------|
| `code-standarts.md` | OK | Arquivos até 100 linhas e funções de produção até 30. Só os blocos `describe` dos testes passam de 30, com cada `it` dentro do limite. Corrigidos um conjunto fechado tratado como `String` e uma constante duplicada no frontend. |
| `folder-structure.md` | OK | Módulos `athlete` e `athletes` conforme a regra. `lib/`, `dto/` e `exception/` são permitidas. |
| `java.md` | OK | Corrigidos o limite do nome, declarado em duas classes (§5), e um parâmetro sem `final` (§6). |
| `spring.md` | NOK | §5: respostas 405 e 415 usam o corpo padrão do Spring, e não `ProblemDetail`. É uma consequência da decisão da TechSpec de manter `spring.mvc.problemdetails.enabled` desligado. Ver recomendações. |
| `spring-infrastructure.md` | OK | §3 corrigido: faltavam o JSON em produção e o ID de correlação, e os campos de log eram descartados. |
| `tests.md` | OK | Cobertura acima de 80%. Corrigidos dois testes com relógio do sistema e uma asserção fraca no TI-03. |
| `react` (skill) | OK | Componentes até 30 linhas, sem spread de props, cadeia componente → hook → service → `http.ts`, `strict` ativo. |

## Aderência à TechSpec
| Decisão Técnica | Implementado | Observações |
|-----------------|--------------|-------------|
| Módulo `athlete` e componentes do backend | SIM | Extras justificados: `EdgeSpaces` (BUG-01 do QA), `AthleteOperation`, `AthleteField`. |
| Componentes e hooks do frontend | SIM | `useAthletesScreen` devolve `saving`, `deletion`, `cancel` e `reload` no lugar de `handlers`. Contrato interno, sem impacto. |
| Modelo `athlete`, `CHECK`, índice e migrações | SIM | |
| Endpoints, status e contratos JSON | SIM | Contrato inalterado. O 404 agora também cobre a remoção concorrente. |
| `ProblemDetail` e mensagens de `InvalidField` | SIM | Há uma mensagem a mais, "Informe um nome sem caracteres inválidos." (BUG-02), fora da tabela da TechSpec. |
| Tratamento de 503 | SIM | Cobre também `JpaSystemException` e `TransactionSystemException` com causa SQL (nota da tarefa 4.0). |
| Logs com `athleteId`, `position`, `operation` e `fields`, sem o nome | SIM | Só depois da correção: os campos não apareciam no log. |
| Configurações do `application.yaml` | SIM | Ajustes extras documentados nas notas da tarefa 4.0. |
| Paginação com ajuste no servidor e página na URL | SIM | |
| E2E com Playwright subindo o backend | SIM | `workers: 1` em vez de testes paralelos, por causa do banco compartilhado. |
| Casos TU-01 a TU-31, TI-01 a TI-33 e E2E-01 a E2E-04 | SIM | |

## Tarefas verificadas
| Tarefa | Status | Observações |
|------|--------|-------------|
| 1.0 Preparação do backend | COMPLETA | |
| 2.0 Domínio e persistência | COMPLETA | |
| 3.0 Serviço e contratos | COMPLETA | |
| 4.0 API REST documentada | COMPLETA | O requisito RF24/RF29 falhava sob concorrência (corrigido). |
| 5.0 Preparação do frontend | COMPLETA | |
| 6.0 Camada de dados | COMPLETA | |
| 7.0 Listagem paginada | COMPLETA | `<title>` conferido no navegador. |
| 8.0 Cadastro e edição | COMPLETA | |
| 9.0 Exclusão e teclado | COMPLETA | |
| 10.0 Testes E2E | COMPLETA | |

## Testes
- Total de testes: 213 (backend 98, frontend 108, E2E 7)
- Passando: 213
- Falhando: 0
- Cobertura (meta de 80%): backend 98% de instruções e 96% de ramos; frontend 98,99% de instruções, 95,13% de ramos e 100% de funções e linhas

Comandos executados: `./gradlew clean check`; `npm run typecheck`, `lint`, `test:coverage`, `format:check` e `build` no frontend; `typecheck` e `npm test` em `e2e/`. Antes das correções, a linha de base era de 90 testes no backend e 108 no frontend, todos passando.

Ambiente isolado: PostgreSQL descartável em `127.0.0.1:55433`, backend em `3017` (e `3018` para o perfil `prod`) e Vite em `5117`. Tudo foi encerrado e removido. O contêiner de desenvolvimento `backend-postgres-1` não foi usado.

## Problemas encontrados
Todos corrigidos. As linhas se referem ao código antes da correção.

| Severidade | Arquivo | Linha | Descrição | Sugestão (aplicada) |
|------------|---------|-------|-----------|----------|
| Média | `athlete/controller/AthleteExceptionHandler.java` | 18 | Excluir ou alterar um atleta removido por outra requisição simultânea respondia 500 (150 de 150 em duas exclusões, 148 de 150 em alteração e exclusão). Viola RF24 e RF29. | Tratar `ObjectOptimisticLockingFailureException` como 404. Teste: `AthleteConcurrentRemovalTest`. |
| Média | `resources/application.yaml` | — | Os pares chave-valor não apareciam no console: saía `Athlete registered` sem `athleteId` nem `position`. | `logging.pattern.level` com `%kvp`. Teste: `AthleteLoggingTest`. |
| Média | `resources/application-prod.yaml` | 1 | Sem log JSON em produção (`spring-infrastructure.md` §3). | `logging.structured.format.console: ecs`. Teste: `ProductionLoggingTest`; saída JSON conferida com a aplicação em execução. |
| Baixa | `config/` | — | Não havia ID de correlação por requisição (`spring-infrastructure.md` §3). | `CorrelationIdFilter`. Testes: `CorrelationIdFilterTest` e `AthleteLoggingTest`. |
| Baixa | `athlete/dto/InvalidField.java` | 9 | `field` era `String` com conjunto fechado (`code-standarts.md` §9). | Enum `AthleteField`, com o mesmo JSON. Teste no `AthleteApiSpecificationTest`. |
| Baixa | `athlete/dto/AthleteRequest.java` | 27 | Limite de 100 caracteres duplicado com `AthleteEntity`. | Usar a constante da entidade. |
| Baixa | `athletes/hooks/useAthletesScreen.ts`, `usePageParam.ts`, `AthletesPagination.tsx` | 8, 5, 28 | `FIRST_PAGE_NUMBER` duplicado e número 1 solto. | `athletes/lib/pagination.ts`. |
| Baixa | `AthleteServiceListTest.java`, `AthleteServiceLoggingTest.java` | — | `Clock.systemUTC()` em teste (`tests.md` §4). | `Clock.fixed`. |
| Baixa | `AthleteControllerCreateTest.java` | — | O TI-03 verificava só o `id`. | Comparar o corpo inteiro. |
| Baixa | `BackendApplication.java` | 9 | Parâmetro sem `final`. | Adicionado. |

**Decisão a confirmar:** a tabela do `spring.md` §5 associa falha de bloqueio otimista a 409. Aqui a resposta é 404, porque a entidade não tem `@Version` e a única causa possível é a linha já ter sido excluída. Assim o contrato da TechSpec e o RF24/RF29 são respeitados.

## Pontos positivos
- Camadas bem separadas e arquivos pequenos nos dois lados.
- Respostas do servidor validadas por *type guards*, sem `any` nem `as` inseguro no frontend de produção.
- Paginação determinística, com índice composto, testada com datas empatadas.
- Foco, teclado e diálogos tratados com cuidado e cobertos por testes, inclusive em navegador real.
- O nome do atleta não aparece nos logs (conferido também na saída JSON).

## Recomendações
- Decidir se 405 e 415 devem usar `ProblemDetail`. Ligar `spring.mvc.problemdetails.enabled` concorreria com os handlers atuais, por isso exige rever a TechSpec.
- Incluir na tabela de `InvalidField` da TechSpec a mensagem de caracteres inválidos.
- `backend/compose.yaml` publica o PostgreSQL de dev em todas as interfaces, com senha fixa no arquivo. Restringir a `127.0.0.1`. É anterior a esta funcionalidade.
- Atualizar o `CLAUDE.md`, que cita TypeScript ~7.0 (o projeto usa ~7.1).
- Remover as sobras do template: `frontend/public/icons.svg` (sem uso) e o `frontend/README.md` genérico.
- Acessibilidade, já observada no QA: manter o foco ao acionar "Tentar novamente" e testar o anúncio de "Carregando atletas…" com um leitor de tela real.

## Conclusão
**APROVADO COM RESSALVAS.** Os testes passam, a cobertura está acima da meta e não restam problemas bloqueantes. Como o backend mudou depois do QA, a suíte E2E foi repetida (7 de 7). O QA completo não foi refeito.
