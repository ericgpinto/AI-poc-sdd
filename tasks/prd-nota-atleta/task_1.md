# Tarefa 1.0: Persistência da nota

## Visão geral

Prepara o banco e o domínio para guardar a nota. A migração `V3` adiciona a coluna `rating` à tabela `athlete` e preserva os atletas já cadastrados. O record `AthleteProfile` reúne os dados editáveis e normaliza a nota para uma casa decimal, sem arredondar. `AthleteEntity` passa a recebê-lo em `register` e `update`.

A API não muda nesta tarefa: `AthleteRequest` ainda não tem o campo, e por isso `AthleteMapper.toProfile` cria o perfil sem nota.

**Depende de:** nenhuma. **Bloqueia:** 2.0.

<skills>
### Conformidade com skills

Nenhuma skill de `.claude/skills/` se aplica diretamente a esta tarefa de backend. O código segue as rules listadas abaixo.
</skills>

<rules>
### Conformidade com o CLAUDE.md e as rules

Foram lidos o `.claude/CLAUDE.md` e todas as rules em `.claude/rules/`: `code-standarts.md`, `folder-structure.md`, `java.md`, `spring.md`, `spring-infrastructure.md` e `tests.md`.

Regras relevantes:

- `code-standarts.md` §5: no máximo três parâmetros, daí o `AthleteProfile` em vez de um quarto parâmetro em `register`.
- `code-standarts.md` §7 e `java.md` §5: precisão e escala da nota em constantes de `AthleteEntity`, que é a dona do conceito.
- `java.md` §2, §3, §4 e §6: `Objects.isNull`, record para dados, Lombok na entidade e `final` em parâmetros e variáveis.
- `spring.md` §6: `BigDecimal` com precisão e escala explícitas.
- `spring-infrastructure.md` §4: testes de persistência com PostgreSQL real, importando `TestcontainersConfiguration`.
- `tests.md` §4 a §6: cada teste cria os próprios dados; um conceito por teste.

Desvios justificados (TechSpec, "Conformidade com o AGENTS.md e as rules"):

- A nota ausente é `null`, e não `Optional`, porque é um componente de record e um campo JPA.
- `setScale` pode lançar `ArithmeticException`, que não é uma exceção própria. Ela indica erro de programação, não um erro de negócio.
</rules>

<requirements>
- Restrição de armazenamento do PRD: `DECIMAL(3,1)`, permitindo nulo. Nulo representa a ausência de nota.
- RF3: cada atleta tem no máximo uma nota, e a nova substitui a anterior.
- RF11: a nota nunca é arredondada, truncada nem ajustada.
- RF20: a nota não muda a ordem da listagem; `createdAt` é preservado na alteração.
- RF21 e objetivo "Sem perda de dados": os atletas já cadastrados ficam sem nota, com nome, posição e data de cadastro inalterados.
- A nota 0,0 e a ausência de nota são gravadas de formas diferentes.
</requirements>

## Subtarefas

- [x] 1.1 Criar a migração `V3__add_athlete_rating.sql`, com a coluna `rating` e a restrição `ck_athlete_rating`.
- [x] 1.2 Criar `persistence/AthleteProfile`, com os testes TU-05 e TU-06.
- [x] 1.3 Acrescentar o campo `rating` e as constantes `RATING_PRECISION` e `RATING_SCALE` a `AthleteEntity` e mudar `register` e `update` para receber `AthleteProfile`, com o TU-07.
- [x] 1.4 Criar `AthleteMapper.toProfile`, ainda sem nota, e usá-lo em `create` e `update` de `AthleteService`.
- [x] 1.5 Adaptar os testes existentes às novas assinaturas de `register` e `update`, sem remover nem enfraquecer verificações.
- [x] 1.6 Escrever os testes de integração TI-08 e TI-09 (persistência e restrição) e TI-10 (migração).
- [x] 1.7 Executar `./gradlew check` em `backend/` e garantir que passa, com cobertura de no mínimo 80%.

## Detalhes de implementação

Consulte no `techspec.md`:

- "Visão dos componentes" → **Backend**: linhas da migração, `AthleteProfile`, `AthleteEntity`, `AthleteMapper` e `AthleteService`.
- "Principais interfaces" → **Backend**: `AthleteProfile` e as assinaturas de `register`, `update` e `toProfile`.
- "Modelos de dados" → "Tabela `athlete`": SQL da migração e o que o `CHECK` garante.
- "Testes de integração": nota sobre o TI-10.
- "Testes existentes que precisam mudar" e "Limite de 100 linhas".
- "Principais decisões": `AthleteProfile` como objeto de parâmetros, normalização depois da validação e `CHECK` no banco.
- "Sequenciamento do desenvolvimento" → passo 1 da "Ordem de construção".

Pontos de atenção:

- **O `CHECK` não protege as casas decimais.** O PostgreSQL arredonda antes de avaliá-lo: `10.04` seria gravado como `10.0`. O TI-09 verifica somente a faixa.
- **O TI-10 não pode rodar em uma transação do Spring.** O `ALTER TABLE` esperaria pelo bloqueio das linhas não confirmadas, e o teste travaria.
- **`AthleteServiceTest` tem 97 linhas.** Só as chamadas mudam; casos novos do serviço vão para outro arquivo, na tarefa 2.0.

## Critérios de aceitação relacionados

- CA-04
- CA-05
- CA-06
- CA-09
- CA-12
- CA-13
- CA-15
- CA-16
- CA-17

## Testes da tarefa

### Testes de unidade

- [x] TU-05 — `AthleteProfile` normaliza a nota para uma casa
- [x] TU-06 — `AthleteProfile` não arredonda
- [x] TU-07 — `AthleteEntity.update` troca nome, posição e nota e preserva `createdAt`

### Testes de integração

- [x] TI-08 — A nota persiste com exatidão
- [x] TI-09 — `ck_athlete_rating` recusa notas fora da faixa inseridas por SQL
- [x] TI-10 — A migração V3 preserva os atletas cadastrados na V2

## Arquivos relevantes

- `backend/src/main/resources/db/migration/V3__add_athlete_rating.sql` (novo)
- `backend/src/main/java/com/ericpinto/financeapp/athlete/persistence/AthleteProfile.java` (novo)
- `backend/src/main/java/com/ericpinto/financeapp/athlete/persistence/AthleteEntity.java` (modificado)
- `backend/src/main/java/com/ericpinto/financeapp/athlete/service/{AthleteMapper,AthleteService}.java` (modificados)
- `backend/src/test/java/com/ericpinto/financeapp/athlete/persistence/{AthleteProfileTest,AthleteRatingPersistenceTest,AthleteRatingMigrationTest}.java` (novos)
- `backend/src/test/java/com/ericpinto/financeapp/athlete/persistence/{AthleteEntityTest,AthleteRepositoryTest}.java` (modificados)
- `backend/src/test/java/com/ericpinto/financeapp/athlete/service/{AthleteMapperTest,AthleteServiceTest,AthleteServiceListTest,AthleteServiceLoggingTest}.java` (modificados)
- `backend/src/test/java/com/ericpinto/financeapp/athlete/controller/{AthleteApiFlowTest,AthleteApiChangeFlowTest,AthleteConcurrentRemovalTest}.java` (modificados)
- `backend/src/test/java/com/ericpinto/financeapp/TestcontainersConfiguration.java` (referência)
