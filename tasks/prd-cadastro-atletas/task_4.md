# Tarefa 4.0: API REST de atletas documentada

## Visão geral

Expõe o serviço em `/api/athletes` (`GET`, `POST`, `PUT` e `DELETE`), traduz os erros em `ProblemDetail` com textos em português (400, 404 e 503) e documenta a API com OpenAPI. Os testes de integração cobrem o contrato HTTP (`@WebMvcTest`) e fluxos completos com banco real (`@SpringBootTest` com Testcontainers), incluindo o desempenho com 10.000 atletas. Ao final desta tarefa o backend está completo, e o `./gradlew check` passa.

**Depende de:** 3.0. **Bloqueia:** 10.0. As tarefas 6.0 a 9.0 usam o contrato com dublês e não dependem desta tarefa para rodar.

<skills>
### Conformidade com skills

Nenhuma skill de `.claude/skills/` se aplica diretamente a esta tarefa de backend. O código segue as rules listadas abaixo.
</skills>

<rules>
### Conformidade com o CLAUDE.md e as rules

Foram lidos o `.claude/CLAUDE.md` e todas as rules em `.claude/rules/`: `code-standarts.md`, `folder-structure.md`, `java.md`, `spring.md`, `spring-infrastructure.md` e `tests.md`.

Regras relevantes:

- `spring.md` §2: injeção pelo construtor; `@MockitoBean` nos testes com contexto Spring.
- `spring.md` §4: nenhum `@Transactional` no controller.
- `spring.md` §5: `ProblemDetail` (RFC 9457) gerado por `@RestControllerAdvice`, com os status da tabela; sem stack trace, SQL ou nomes de classe; sem `catch (Exception e)`.
- `spring.md` §6: o controller devolve records, nunca entidades.
- `spring.md` §8: `@Tag`, `@Operation` e um `@ApiResponse` por status, incluindo os `ProblemDetail`; textos em constantes (`AthleteApiDocs`); nenhum arquivo de especificação escrito à mão.
- `java.md` §5 e §7: títulos e detalhes em constantes; as exceções do Jackson 3 e do Spring são traduzidas em respostas específicas.
- `spring-infrastructure.md` §3: log `DEBUG` só com os nomes dos campos inválidos e `ERROR` no 503, sem parâmetros SQL e sem o nome do atleta.
- `spring-infrastructure.md` §4: `@WebMvcTest` com `@MockitoBean` para controller e handlers; Testcontainers para os fluxos com banco.
- `code-standarts.md` §2: arquivos de até 100 linhas, daí a separação entre `AthleteApiDocs`, os dois handlers e `AthleteProblemFactory`.
- `tests.md` §3 e §4: pirâmide de testes; cada teste limpa a tabela `athlete` antes de rodar.

Desvio justificado: os handlers ficam no módulo, com escopo `assignableTypes = AthleteController.class`, em vez de `shared/`, porque ainda não existe um segundo módulo (`folder-structure.md`, regra de não criar `shared/` antecipadamente). `spring.mvc.problemdetails.enabled` continua com o padrão `false` para não competir com esses handlers (TechSpec, "Principais decisões").
</rules>

<requirements>
- Os endpoints seguem "Endpoints da API" da TechSpec: `GET /api/athletes?page=` (base 0, `>= 0`), `POST` com 201 sem `Location`, `PUT` com 200 e `DELETE` com 204.
- RF9: o `GET` com página além da última devolve a última página (ajuste feito pelo serviço).
- RF15: o servidor recusa nome ou posição inválidos com 400 "Dados inválidos" e a extensão `errors` por campo; nada é criado nem alterado.
- RF24 e RF29: id inexistente devolve 404 "Atleta não encontrado".
- Requisições malformadas (JSON ilegível, `page` negativo ou não numérico, id que não é UUID) devolvem 400 "Requisição malformada".
- Banco indisponível devolve 503 "Serviço indisponível", que é a base de CA-06 e CA-14 no frontend.
- RF21: campos extras no corpo, como `registeredOn`, são ignorados, e a data de cadastro não muda.
- Restrição de documentação do PRD: os quatro endpoints e os records de resposta ficam documentados no OpenAPI, sem expor entidades.
- Objetivo de desempenho do PRD: a listagem responde em menos de 1 s (p95) com 10.000 atletas.
- LGPD: respostas de erro e logs nunca contêm o nome do atleta.
</requirements>

## Subtarefas

- [x] 4.1 Criar `controller/AthleteApiDocs` com as constantes de texto do OpenAPI.
- [x] 4.2 Criar `controller/AthleteController` com os quatro endpoints, `@Valid` no corpo, `@Min(0)` em `page` e as anotações do OpenAPI.
- [x] 4.3 Criar `controller/AthleteProblemFactory` (`notFound`, `unavailable`, `invalidFields` e `malformedRequest`).
- [x] 4.4 Criar `controller/AthleteExceptionHandler` (404 e 503) e `controller/AthleteRequestExceptionHandler` (400 para corpo inválido, enum desconhecido, parâmetro ou UUID inválido e violações de validação), com os logs previstos.
- [x] 4.5 Escrever os testes de integração da camada HTTP (`@WebMvcTest`) TI-01 a TI-10.
- [x] 4.6 Escrever os testes de integração com banco real (`@SpringBootTest` com Testcontainers) TI-13 a TI-17 e TI-19.
- [x] 4.7 Executar `./gradlew check` em `backend/` e garantir que passa, com cobertura de no mínimo 80%.

## Detalhes de implementação

Consulte no `techspec.md`:

- "Visão dos componentes" → **Backend — módulo `athlete` (novo)**: linhas de `controller/`.
- "Design de implementação" → "Principais interfaces": `AthleteController` e `AthleteProblemFactory`.
- "Endpoints da API": parâmetros, respostas e exemplos de cada endpoint.
- "Modelos de dados" → "`ProblemDetail` — envelope de erro" e "`InvalidField` — item de `errors`", incluindo como extrair o campo de `HttpMessageNotReadableException` com causa `InvalidFormatException` (`tools.jackson`).
- "Pontos de integração": falha do PostgreSQL vira 503.
- "Abordagem de testes" → "Testes de integração", parte **Backend**: preparação dos testes e semeadura do TI-17 com `generate_series`.
- "Monitoramento e observabilidade": eventos de log de não encontrado, validação recusada e banco indisponível.
- "Considerações técnicas" → "Principais decisões" (handlers com escopo no controller, sem `GET /api/athletes/{id}`) e "Riscos conhecidos" (compatibilidade do springdoc).

## Notas de implementação

- `JpaSystemException` e `TransactionSystemException` com causa raiz `SQLException` também viram 503: quando a conexão cai no meio da transação, a falha do rollback substitui o erro original (`AthleteConnectionLossTest`).
- `spring.datasource.hikari.connection-timeout: 5000`, abaixo do timeout de 10 s previsto para o frontend (padrão do Hikari: 30 s).
- `spring.mvc.log-resolved-exception: false`: o DevTools o liga em dev e o log incluiria o nome recusado (LGPD).
- `spring.jackson.datatype.enum.fail-on-numbers-for-enums: true`: sem isso, `"position": 1` era aceito (RF12).
- `springdoc.override-with-generic-response: false`: cada operação documenta só os próprios status.
- O Spring 7.1 não preenche `instance`; `AthleteProblemFactory` recebe o `HttpServletRequest` para preenchê-lo.

## Critérios de aceitação relacionados

- CA-01
- CA-02
- CA-06
- CA-07
- CA-08
- CA-09
- CA-10
- CA-11
- CA-12
- CA-13
- CA-14
- CA-15
- CA-16
- CA-18
- CA-20
- CA-21
- CA-25

## Testes da tarefa

### Testes de integração

- [x] TI-01 — `GET /api/athletes` devolve o contrato `AthletePageResponse`
- [x] TI-02 — `GET /api/athletes?page=-1` e `?page=abc` são recusados
- [x] TI-03 — `POST /api/athletes` válido devolve 201 com o atleta
- [x] TI-04 — `POST` com nome inválido (vazio, só espaços, 1 ou 101 caracteres) devolve 400 em `name`
- [x] TI-05 — `POST` com posição ausente ou `"Lateral"` devolve 400 em `position`
- [x] TI-06 — `POST` com JSON malformado devolve 400
- [x] TI-07 — `PUT` e `DELETE` de id inexistente devolvem 404
- [x] TI-08 — `PUT` e `DELETE` com id que não é UUID devolvem 400
- [x] TI-09 — `DELETE` existente devolve 204
- [x] TI-10 — Banco indisponível devolve 503
- [x] TI-13 — Fluxo da API com banco real: cadastrar com espaços e homônimo, depois listar
- [x] TI-14 — Requisição inválida não cria nem altera dados
- [x] TI-15 — `PUT` ignora `registeredOn` enviado no corpo e preserva a data
- [x] TI-16 — Excluir o único atleta da página 2 (base 1) com 11 cadastrados devolve a página 1
- [x] TI-17 — Desempenho da listagem com 10.000 atletas
- [x] TI-19 — O OpenAPI documenta os quatro endpoints e os records de resposta

## Arquivos relevantes

- `backend/src/main/java/com/ericpinto/financeapp/athlete/controller/AthleteController.java` (novo)
- `backend/src/main/java/com/ericpinto/financeapp/athlete/controller/AthleteApiDocs.java` (novo)
- `backend/src/main/java/com/ericpinto/financeapp/athlete/controller/AthleteExceptionHandler.java` (novo)
- `backend/src/main/java/com/ericpinto/financeapp/athlete/controller/AthleteRequestExceptionHandler.java` (novo)
- `backend/src/main/java/com/ericpinto/financeapp/athlete/controller/AthleteProblemFactory.java` (novo)
- `backend/src/test/java/com/ericpinto/financeapp/athlete/controller/…Test.java` (novos: testes `@WebMvcTest` e `@SpringBootTest`)
- `backend/src/main/java/com/ericpinto/financeapp/athlete/{dto,service,exception}/…` (criados na tarefa 3.0)
- `backend/src/main/java/com/ericpinto/financeapp/config/OpenApiConfig.java` (criado na tarefa 1.0)
