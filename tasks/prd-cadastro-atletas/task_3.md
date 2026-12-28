# Tarefa 3.0: Serviço e contratos de atletas

## Visão geral

Implementa os contratos da API (records em `dto/`), a conversão entre entidade e resposta (`AthleteMapper`), os casos de uso (`AthleteService`) e a exceção `AthleteNotFoundException`. Aqui ficam as regras de negócio: o nome aparado e validado, o tamanho de página fixo, o ajuste para a última página, a data de cadastro no fuso de Brasília e a preservação de `createdAt`. A camada não conhece HTTP e é testada com testes de unidade, sem contexto Spring.

**Depende de:** 2.0. **Bloqueia:** 4.0.

<skills>
### Conformidade com skills

Nenhuma skill de `.claude/skills/` se aplica diretamente a esta tarefa de backend. O código segue as rules listadas abaixo.
</skills>

<rules>
### Conformidade com o CLAUDE.md e as rules

Foram lidos o `.claude/CLAUDE.md` e todas as rules em `.claude/rules/`: `code-standarts.md`, `folder-structure.md`, `java.md`, `spring.md`, `spring-infrastructure.md` e `tests.md`.

Regras relevantes:

- `spring.md` §2: injeção pelo construtor com `@RequiredArgsConstructor`, sem `@Autowired`.
- `spring.md` §4: `@Transactional` nos métodos públicos do serviço, com `readOnly = true` na listagem, e transações curtas.
- `spring.md` §5: exceção específica, e o serviço não conhece HTTP.
- `spring.md` §6: paginação com ordenação estável; entidades não saem da camada de serviço, que devolve records.
- `spring.md` §8: `@Schema` (descrição e exemplo) nos records, com os textos em constantes.
- `java.md` §1: `Optional` apenas como retorno, com `findById(...).orElseThrow(...)`.
- `java.md` §2: `Objects.isNull` ao aparar o nome.
- `java.md` §3, §5, §6, §7 e §8: records para os contratos; constantes `PAGE_SIZE` e `REGISTRATION_ZONE`; `final`; exceção própria; streams no mapeamento.
- `spring-infrastructure.md` §3: logs SLF4J com pares chave-valor, sem o nome do atleta (LGPD).
- `spring-infrastructure.md` §4: serviço e mapper testados com JUnit e Mockito, sem contexto Spring.
- `code-standarts.md` §2, §3 e §5: arquivos de até 100 linhas (dividir o `AthleteService` se passar do limite), métodos de até 30 linhas e no máximo 3 parâmetros.
- `tests.md` §4 a §6: `Clock.fixed`, Given/When/Then e um conceito por teste.

Desvios: nenhum. A pasta `dto/` e a pasta `exception/` são permitidas pela regra de pastas adicionais do `folder-structure.md`.
</rules>

<requirements>
- RF2: o tamanho da página é fixo em 10 (`PAGE_SIZE`) e não é aceito do cliente.
- RF3: a listagem é ordenada por `createdAt` e `id`, ambos decrescentes.
- RF6: `registeredOn` é o dia do cadastro em `America/Sao_Paulo`.
- RF9 e RF28: um pedido de página além da última devolve a última página existente, e o campo `page` da resposta indica a página efetivamente devolvida.
- RF11: o nome é aparado antes da validação e deve ter de 2 a 100 caracteres. Homônimos são permitidos.
- RF12: a posição é obrigatória.
- RF13: `createdAt` vem do `Clock` injetado.
- RF15: as regras de nome e posição são declaradas com Bean Validation no `AthleteRequest` e aplicadas pelo servidor.
- RF21: a alteração muda apenas nome e posição e preserva `createdAt`.
- RF24 e RF29: alterar ou excluir um id inexistente lança `AthleteNotFoundException` com o id e sem o nome do atleta.
- RF27: a exclusão é física.
- LGPD: logs e mensagens de exceção nunca contêm o nome do atleta.
</requirements>

## Subtarefas

- [x] 3.1 Criar os records `AthleteRequest`, `AthleteResponse`, `AthletePageResponse` e `InvalidField` em `dto/`, documentados com `@Schema`. O construtor compacto de `AthleteRequest` apara o nome, que é validado com `@NotNull` e `@Size(min = 2, max = 100)`; a posição é validada com `@NotNull`. As mensagens são as da tabela de `InvalidField`.
- [x] 3.2 Criar `exception/AthleteNotFoundException`.
- [x] 3.3 Criar `service/AthleteMapper` (`toResponse` e `toPageResponse`).
- [x] 3.4 Criar `service/AthleteService` com `list`, `create`, `update` e `delete`, registrando os logs previstos na TechSpec.
- [x] 3.5 Escrever os testes de unidade TU-01 a TU-14.
- [x] 3.6 Executar `./gradlew check` em `backend/` e garantir que passa.

## Detalhes de implementação

Consulte no `techspec.md`:

- "Visão dos componentes" → **Backend — módulo `athlete` (novo)**: linhas de `dto/`, `service/` e `exception/`.
- "Design de implementação" → "Principais interfaces": `AthleteService`, `AthleteMapper`, `AthleteNotFoundException` e o parágrafo "Comportamento de `AthleteService`".
- "Modelos de dados": `AthleteRequest`, `AthleteResponse`, `AthletePageResponse`, `InvalidField` (com a tabela de mensagens), "Mapeamento `AthleteEntity` → `AthleteResponse`" e "Parâmetros fixos da consulta de listagem".
- "Monitoramento e observabilidade": eventos de log, níveis e campos.
- "Considerações técnicas" → "Principais decisões": contrato de paginação próprio, ajuste de página no servidor, `registeredOn` calculado no backend e nome aparado no construtor compacto.

A mensagem "Escolha uma das posições da lista." para valores fora do enum não vem do Bean Validation: ela é gerada na camada HTTP (tarefa 4.0), quando a desserialização falha.

## Critérios de aceitação relacionados

- CA-01
- CA-02
- CA-04
- CA-05
- CA-07
- CA-08
- CA-09
- CA-10
- CA-12
- CA-13
- CA-15
- CA-16
- CA-18
- CA-20
- CA-21

## Testes da tarefa

### Testes de unidade

- [x] TU-01 — `AthleteRequest` remove espaços das extremidades do nome
- [x] TU-02 — Validação de `AthleteRequest` rejeita nome ausente, vazio, só com espaços, com 1 ou com 101 caracteres
- [x] TU-03 — Validação de `AthleteRequest` aceita nomes com 2 e com 100 caracteres
- [x] TU-04 — Validação de `AthleteRequest` rejeita posição ausente
- [x] TU-05 — `AthleteService.create` grava nome aparado, posição e `createdAt` do relógio
- [x] TU-06 — `AthleteService.update` altera nome e posição e preserva `createdAt`
- [x] TU-07 — `AthleteService.update` com id inexistente lança `AthleteNotFoundException`
- [x] TU-08 — `AthleteService.delete` exclui atleta existente
- [x] TU-09 — `AthleteService.delete` com id inexistente lança `AthleteNotFoundException`
- [x] TU-10 — `AthleteService.list` pede 10 itens ordenados por `createdAt` e `id` decrescentes
- [x] TU-11 — `AthleteService.list` com página além da última devolve a última página
- [x] TU-12 — `AthleteService.list` sem atletas devolve página vazia sem nova consulta
- [x] TU-13 — `AthleteMapper` converte `createdAt` para o dia de Brasília
- [x] TU-14 — `AthleteMapper` converte `Page` em `AthletePageResponse`

## Arquivos relevantes

- `backend/src/main/java/com/ericpinto/financeapp/athlete/dto/AthleteRequest.java` (novo)
- `backend/src/main/java/com/ericpinto/financeapp/athlete/dto/AthleteResponse.java` (novo)
- `backend/src/main/java/com/ericpinto/financeapp/athlete/dto/AthletePageResponse.java` (novo)
- `backend/src/main/java/com/ericpinto/financeapp/athlete/dto/InvalidField.java` (novo)
- `backend/src/main/java/com/ericpinto/financeapp/athlete/exception/AthleteNotFoundException.java` (novo)
- `backend/src/main/java/com/ericpinto/financeapp/athlete/service/AthleteMapper.java` (novo)
- `backend/src/main/java/com/ericpinto/financeapp/athlete/service/AthleteService.java` (novo)
- `backend/src/test/java/com/ericpinto/financeapp/athlete/dto/AthleteRequestTest.java` (novo)
- `backend/src/test/java/com/ericpinto/financeapp/athlete/service/AthleteServiceTest.java` (novo)
- `backend/src/test/java/com/ericpinto/financeapp/athlete/service/AthleteMapperTest.java` (novo)
- `backend/src/main/java/com/ericpinto/financeapp/athlete/persistence/{AthleteEntity,AthleteRepository}.java` (criados na tarefa 2.0)
- `backend/src/main/java/com/ericpinto/financeapp/config/ClockConfig.java` (criado na tarefa 1.0)
