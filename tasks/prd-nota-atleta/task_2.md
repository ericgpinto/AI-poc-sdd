# Tarefa 2.0: Nota na API de atletas

## Visão geral

Expõe a nota na API existente. `AthleteRequest` e `AthleteResponse` ganham o campo `rating`, que trafega como número JSON ou `null`. O servidor passa a recusar notas não numéricas, fora da faixa ou com mais de uma casa decimal, sempre com uma única mensagem no campo `rating`. A documentação OpenAPI acompanha o contrato novo.

Ao final desta tarefa, o backend está completo e continua compatível com o frontend atual, que ignora o campo novo.

**Depende de:** 1.0. **Bloqueia:** 3.0.

<skills>
### Conformidade com skills

Nenhuma skill de `.claude/skills/` se aplica diretamente a esta tarefa de backend. O código segue as rules listadas abaixo.
</skills>

<rules>
### Conformidade com o CLAUDE.md e as rules

Foram lidos o `.claude/CLAUDE.md` e todas as rules em `.claude/rules/`: `code-standarts.md`, `folder-structure.md`, `java.md`, `spring.md`, `spring-infrastructure.md` e `tests.md`.

Regras relevantes:

- `code-standarts.md` §4 e §7: guard clauses em `RatingValidator`; limites, mensagens e textos do OpenAPI em constantes.
- `code-standarts.md` §9: novo valor `RATING` no enum `AthleteField`, em vez de texto livre.
- `java.md` §2, §3 e §6: `Objects.isNull`, contratos em records e `final` em parâmetros e variáveis.
- `spring.md` §5: `ProblemDetail` (RFC 9457), sem nomes de classe nem o valor recebido.
- `spring.md` §8: o endpoint só está pronto quando a documentação OpenAPI estiver atualizada.
- `spring-infrastructure.md` §3: a nota nunca aparece em logs.
- `spring-infrastructure.md` §4: `@WebMvcTest` com `@MockitoBean` para o contrato HTTP; Testcontainers para os fluxos com banco.
- `tests.md` §3 e §4: regras da nota nos testes de unidade; nos de integração, o contrato e a persistência.

Desvio justificado: a nota ausente é `null`, e não `Optional`, porque é um componente de record e faz parte do contrato (TechSpec, "Conformidade com o AGENTS.md e as rules").
</rules>

<requirements>
- RF2 e compatibilidade da API: `rating` é opcional. Uma requisição só com nome e posição continua válida.
- RF3 e RF6: a alteração substitui a nota; `rating` ausente ou `null` a remove.
- RF8: são aceitos valores de 0 a 10, incluindo os limites, com no máximo uma casa decimal.
- RF10, RF11 e RF14: o servidor recusa notas inválidas sem arredondar, identifica o campo Nota e não cria nem altera atletas.
- RF12: há uma única mensagem por nota recusada, na ordem não numérico, faixa e casas decimais.
- RF13: os erros de nome e nota aparecem na mesma resposta.
- Uso futuro: a resposta traz sempre `rating`, com valor numérico exato ou `null`, e distingue 0,0 da ausência de nota.
- Documentação da API: a nota aparece no OpenAPI das operações existentes.
- LGPD: a nota não aparece em logs nem em mensagens de erro técnicas.
- Desempenho: listar, cadastrar e alterar respondem em até 1 segundo (p95) com 10.000 atletas.
</requirements>

## Subtarefas

- [ ] 2.1 Criar `ValidRating`, `RatingValidator` e `RatingDeserializer` e acrescentar `rating` a `AthleteRequest`, com os testes TU-01 a TU-04.
- [ ] 2.2 Acrescentar `rating` a `AthleteResponse` e incluir a nota em `AthleteMapper.toResponse` e `toProfile`, com o TU-08.
- [ ] 2.3 Adaptar os testes existentes aos novos construtores de `AthleteRequest` e `AthleteResponse` e ao JSON estrito com `rating`.
- [ ] 2.4 Escrever os testes do serviço TU-09, TU-10 e TU-11.
- [ ] 2.5 Acrescentar `RATING` a `AthleteField` e tratar a falha de tipo da nota em `AthleteRequestExceptionHandler`, com os testes TI-01 a TI-05.
- [ ] 2.6 Escrever os testes de fluxo com banco real TI-06 e TI-07.
- [ ] 2.7 Documentar a nota no OpenAPI e atualizar `UPDATE_SUMMARY`, com o TI-12 e o enum de `InvalidField.field` em `AthleteApiSpecificationTest`.
- [ ] 2.8 Incluir atletas com e sem nota em `AthleteListPerformanceTest` e criar `AthleteWritePerformanceTest`, que juntos cobrem o TI-11.
- [ ] 2.9 Executar `./gradlew check` em `backend/`, com cobertura de no mínimo 80%, e `npm test` em `e2e/`, para confirmar que o frontend atual continua funcionando.

## Detalhes de implementação

Consulte no `techspec.md`:

- "Visão dos componentes" → **Backend**: linhas de `dto/`, `enums/`, `service/` e `controller/`.
- "Principais interfaces" → **Backend**: `RatingValidator`, `RatingDeserializer` e a regra de reconhecimento da falha de tipo.
- "Modelos de dados": `AthleteRequest`, com a tabela "Tratamento de cada valor de `rating`", `AthleteResponse` e `InvalidField`.
- "Endpoints da API": respostas e exemplos do `GET`, `POST` e `PUT`, e a nota sobre OpenAPI.
- "Testes existentes que precisam mudar" e "Limite de 100 linhas".
- "Monitoramento e observabilidade": o que muda nos logs.
- "Principais decisões": número JSON estrito, desserializador no campo e restrição própria.
- "Sequenciamento do desenvolvimento" → passo 2 da "Ordem de construção".

Pontos de atenção:

- **Ordem do enum.** `RATING` fica depois de `POSITION`, porque a ordem de `AthleteField` define a ordem de `errors`.
- **`position` não muda.** O tratamento dela continua restrito a `InvalidFormatException`; ampliá-lo alteraria as respostas atuais.
- **Não normalizar no construtor de `AthleteRequest`.** "7.50" viraria 7.5 e deixaria de ser recusado.
- **Não registrar a exceção do Jackson.** Ela pode citar o valor recebido.
- **Reiniciar o backend antes do E2E.** Fora do CI, o Playwright reutiliza um servidor que já esteja no ar, sem a `V3`.

## Critérios de aceitação relacionados

- CA-01
- CA-02
- CA-04
- CA-05
- CA-06
- CA-07
- CA-09
- CA-10
- CA-11
- CA-12
- CA-13
- CA-15
- CA-17
- CA-23

## Testes da tarefa

### Testes de unidade

- [ ] TU-01 — Validação aceita nota nula, 0, 0.0, 0.1, 7, 9.9, 10 e 10.0
- [ ] TU-02 — Validação recusa -0.1, -1, 10.1, 11 e 1e999999999
- [ ] TU-03 — Validação recusa 4.85, 7.50 e 1e-999999999
- [ ] TU-04 — Validação de 10.05 e -0.05 informa só a faixa
- [ ] TU-08 — `AthleteMapper` diferencia nota 0.0 de nota ausente
- [ ] TU-09 — `AthleteService.create` grava a nota informada
- [ ] TU-10 — `AthleteService.update` altera e remove a nota
- [ ] TU-11 — Logs do serviço não registram a nota

### Testes de integração

- [ ] TI-01 — Contrato JSON do cadastro com nota, com `null` e sem o campo
- [ ] TI-02 — `POST` e `PUT` recusam `"8.5"`, `"abc"`, `""`, `" "`, `true`, `{}` e `[8.5]`
- [ ] TI-03 — `POST` e `PUT` recusam notas fora da faixa e com duas casas
- [ ] TI-04 — Nome vazio e nota 11 são recusados juntos
- [ ] TI-05 — Nota recusada não aparece no log
- [ ] TI-06 — Cadastrar, alterar e remover a nota persiste e não muda a ordem
- [ ] TI-07 — Requisição com nota inválida não altera o banco
- [ ] TI-11 — p95 de listar, cadastrar e alterar com 10.000 atletas, com e sem nota
- [ ] TI-12 — OpenAPI descreve a nota

## Arquivos relevantes

- `backend/src/main/java/com/ericpinto/financeapp/athlete/dto/{ValidRating,RatingValidator,RatingDeserializer}.java` (novos)
- `backend/src/main/java/com/ericpinto/financeapp/athlete/dto/{AthleteRequest,AthleteResponse}.java` (modificados)
- `backend/src/main/java/com/ericpinto/financeapp/athlete/enums/AthleteField.java` (modificado)
- `backend/src/main/java/com/ericpinto/financeapp/athlete/service/AthleteMapper.java` (modificado)
- `backend/src/main/java/com/ericpinto/financeapp/athlete/controller/{AthleteRequestExceptionHandler,AthleteApiDocs}.java` (modificados)
- `backend/src/main/java/com/ericpinto/financeapp/athlete/persistence/{AthleteProfile,AthleteEntity}.java` (alterados na tarefa 1.0, referência)
- `backend/src/test/java/com/ericpinto/financeapp/athlete/dto/AthleteRequestRatingTest.java` (novo)
- `backend/src/test/java/com/ericpinto/financeapp/athlete/service/AthleteServiceRatingTest.java` (novo)
- `backend/src/test/java/com/ericpinto/financeapp/athlete/controller/{AthleteControllerRatingTest,AthleteApiRatingFlowTest,AthleteRatingSpecificationTest,AthleteWritePerformanceTest}.java` (novos)
- `backend/src/test/java/com/ericpinto/financeapp/athlete/dto/AthleteRequestTest.java` (modificado)
- `backend/src/test/java/com/ericpinto/financeapp/athlete/service/{AthleteMapperTest,AthleteServiceTest,AthleteServiceLoggingTest}.java` (modificados)
- `backend/src/test/java/com/ericpinto/financeapp/athlete/controller/{AthleteControllerCreateTest,AthleteControllerListTest,AthleteLoggingTest,AthleteApiSpecificationTest,AthleteListPerformanceTest}.java` (modificados)
