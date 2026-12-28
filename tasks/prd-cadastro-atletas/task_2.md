# Tarefa 2.0: Domínio e persistência de atletas

## Visão geral

Cria a base de dados do módulo `com.ericpinto.financeapp.athlete`: o enum `Position`, a entidade `AthleteEntity`, a migração `V2__create_athlete.sql` (tabela, `CHECK` de posição e índice de ordenação) e o `AthleteRepository`. Os testes usam PostgreSQL real para confirmar que a paginação é estável e que o banco recusa posições fora da lista.

**Depende de:** 1.0. **Bloqueia:** 3.0.

<skills>
### Conformidade com skills

Nenhuma skill de `.claude/skills/` se aplica diretamente a esta tarefa de backend. O código segue as rules listadas abaixo.
</skills>

<rules>
### Conformidade com o CLAUDE.md e as rules

Foram lidos o `.claude/CLAUDE.md` e todas as rules em `.claude/rules/`: `code-standarts.md`, `folder-structure.md`, `java.md`, `spring.md`, `spring-infrastructure.md` e `tests.md`.

Regras relevantes:

- `spring.md` §3: `@Enumerated(EnumType.STRING)`; sem `@Data` nem `@EqualsAndHashCode` na entidade.
- `spring.md` §6: índice nas colunas de ordenação, paginação com ordenação estável e nenhuma coleção sem limite.
- `java.md` §3 e §4: a entidade é uma classe com `@Getter` e `@NoArgsConstructor(access = AccessLevel.PROTECTED)`, sem `@Setter`; o comportamento é exposto por `register(...)` e `update(...)`, que protegem as invariantes.
- `java.md` §6: `final` em parâmetros e variáveis.
- `code-standarts.md` §9: enum em vez de strings soltas.
- `folder-structure.md`: `enums/` e `persistence/` dentro do módulo `athlete`, com os testes espelhando a estrutura.
- `spring-infrastructure.md` §4: `@DataJpaTest` com Testcontainers para repositórios e consultas.
- `tests.md` §4: cada teste limpa a tabela antes de rodar e usa instantes fixos.

Desvios: nenhum.
</rules>

<requirements>
- RF3: a ordenação `created_at DESC, id DESC` é atendida pelo índice composto `ix_athlete_created_at_id` e é determinística mesmo com `created_at` empatado.
- RF12: as posições se limitam aos seis códigos do enum e à restrição `ck_athlete_position`, o que garante a integridade mesmo fora da API.
- RF13 e RF21: `created_at` é definido no cadastro e não pode ser alterado (`updatable = false`); `update(...)` altera apenas nome e posição.
- RF11: a coluna `name` é `VARCHAR(100)`.
- RF27: o repositório permite a exclusão física.
- Objetivo de desempenho do PRD: o índice atende à consulta paginada com até 10.000 atletas (medido no TI-17, na tarefa 4.0).
</requirements>

## Subtarefas

- [x] 2.1 Criar `enums/Position` com `GOALKEEPER`, `DEFENDER`, `WINGER`, `MIDFIELDER`, `FORWARD` e `PIVOT`.
- [x] 2.2 Criar `persistence/AthleteEntity`, com a fábrica `register(name, position, createdAt)` e o método `update(name, position)`.
- [x] 2.3 Criar `db/migration/V2__create_athlete.sql` com a tabela `athlete`, a restrição `ck_athlete_position` e o índice `ix_athlete_created_at_id`.
- [x] 2.4 Criar `persistence/AthleteRepository` (`JpaRepository<AthleteEntity, UUID>`).
- [x] 2.5 Escrever os testes de persistência TI-11 e TI-12 com `@DataJpaTest` e Testcontainers.
- [x] 2.6 Executar `./gradlew check` em `backend/` e garantir que passa.

## Detalhes de implementação

Consulte no `techspec.md`:

- "Visão dos componentes" → **Backend — módulo `athlete` (novo)**: linhas de `enums/`, `persistence/` e `resources/db/migration/`.
- "Design de implementação" → "Principais interfaces": `AthleteEntity` e `AthleteRepository`.
- "Modelos de dados" → "Tabela `athlete` — esquema do banco (`V2__create_athlete.sql`)", "`Position` — posições permitidas" e "Parâmetros fixos da consulta de listagem".
- "Considerações técnicas" → "Principais decisões": ordenação com índice composto, Flyway com `ddl-auto: validate`, exclusão física e ausência de `@Version`.

## Critérios de aceitação relacionados

- CA-02
- CA-03
- CA-04
- CA-13
- CA-25 (o índice criado aqui é medido no TI-17, na tarefa 4.0)

## Testes da tarefa

### Testes de integração

- [x] TI-11 — Repositório pagina 23 atletas em 10, 10 e 3, sem repetir nem omitir, inclusive com `created_at` empatado
- [x] TI-12 — O schema do Flyway recusa posição fora da lista inserida diretamente

## Arquivos relevantes

- `backend/src/main/java/com/ericpinto/financeapp/athlete/enums/Position.java` (novo)
- `backend/src/main/java/com/ericpinto/financeapp/athlete/persistence/AthleteEntity.java` (novo)
- `backend/src/main/java/com/ericpinto/financeapp/athlete/persistence/AthleteRepository.java` (novo)
- `backend/src/main/resources/db/migration/V2__create_athlete.sql` (novo)
- `backend/src/test/java/com/ericpinto/financeapp/athlete/persistence/AthleteRepositoryTest.java` (novo)
- `backend/src/test/java/com/ericpinto/financeapp/TestcontainersConfiguration.java` (criado na tarefa 1.0)
