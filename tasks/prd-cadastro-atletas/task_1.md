# Tarefa 1.0: Preparação do backend

## Visão geral

Prepara o backend para receber o módulo `athlete`. Move o pacote base para `com.ericpinto.financeapp`, adiciona as dependências de validação, Flyway, springdoc, Testcontainers e JaCoCo, configura o JPA e os perfis, cria a migração do registro de eventos do Spring Modulith, os beans `OpenAPI` e `Clock` e a infraestrutura de testes com PostgreSQL real. Também alinha a documentação do projeto às decisões da TechSpec (Java 27 e Testcontainers).

**Depende de:** nenhuma tarefa. **Bloqueia:** 2.0 e, em cadeia, 3.0, 4.0 e 10.0.

<skills>
### Conformidade com skills

Nenhuma skill de `.claude/skills/` se aplica diretamente a esta tarefa, que trata de backend e documentação. O código segue as rules listadas abaixo.
</skills>

<rules>
### Conformidade com o CLAUDE.md e as rules

Foram lidos o `.claude/CLAUDE.md` (equivalente ao `AGENTS.md` citado no template) e todas as rules em `.claude/rules/`: `code-standarts.md`, `folder-structure.md`, `java.md`, `spring.md`, `spring-infrastructure.md` e `tests.md`.

Regras relevantes:

- `spring.md` §1: analisar o `build.gradle` e `resources/` antes de mudar; adicionar dependências só quando a tarefa precisar delas, informando quais são (todas estão listadas na TechSpec).
- `spring.md` §6: `spring.jpa.open-in-view: false`.
- `spring.md` §8: um único bean `OpenAPI`, em um pacote `config`; Swagger UI e `/v3/api-docs` desabilitados em `application-prod.yaml`; versão do springdoc compatível com o Boot 4.2.
- `spring-infrastructure.md` §2: YAML com a extensão `.yaml`, perfis por ambiente e nenhum segredo em arquivos versionados.
- `spring-infrastructure.md` §4: Testcontainers com PostgreSQL para o que depende do banco real; `ApplicationModules.of(...).verify()` para as fronteiras de módulo.
- `java.md` §3, §4 e §6: records quando possível, Lombok e `final`.
- `code-standarts.md`: sem comentários, limites de tamanho e constantes.
- `folder-structure.md`: `config/` no nível da aplicação; os testes espelham a estrutura de `main`.
- `tests.md` §1: cobertura mínima de 80%, verificada pelo JaCoCo no `./gradlew check`.

Desvios justificados, por decisão do usuário registrada na seção "Conformidade com o AGENTS.md e as rules" da TechSpec:

- Java 27 em vez do Java 17 citado no `CLAUDE.md` e no `spring.md` §1. A documentação é atualizada nesta tarefa.
- O pacote `com.ericpinto.backend` é renomeado para `com.ericpinto.financeapp`, o nome usado nas rules.
- O `spring-infrastructure.md` §4 cita H2, que não existe no projeto. O trecho é atualizado para Testcontainers.
</rules>

<requirements>
- O pacote base do backend é `com.ericpinto.financeapp`, e `BackendApplication` e `BackendApplicationTests` ficam nele.
- O `./gradlew check` executa a verificação de cobertura do JaCoCo com limite mínimo de 80% (restrição de qualidade do PRD).
- O schema do banco é gerenciado pelo Flyway, e o Hibernate apenas o valida (`ddl-auto: validate`).
- Os instantes são gravados em UTC (`hibernate.jdbc.time_zone: UTC`) e obtidos de um `Clock` injetável, base para RF13 e RF6.
- A API é documentada com springdoc-openapi, e a documentação fica desabilitada no perfil `prod` (restrição "Documentação da API" do PRD).
- Os testes de integração usam PostgreSQL real via Testcontainers com a imagem `postgres:18-alpine`, a mesma do `compose.yaml`.
- Nenhuma credencial ou segredo é adicionado a arquivos versionados.
</requirements>

## Subtarefas

- [x] 1.1 Verificar os pré-requisitos: acesso do usuário ao Docker (`docker info`) e JDK 27 disponível para o toolchain do Gradle. Se o Docker não estiver acessível, parar e avisar o usuário, porque os testes desta tarefa e das próximas dependem dele.
- [x] 1.2 Mover `BackendApplication` e `BackendApplicationTests` de `com.ericpinto.backend` para `com.ericpinto.financeapp`.
- [x] 1.3 Atualizar o `build.gradle` com as dependências da TechSpec e o plugin `jacoco` (`toolVersion = 0.8.16`), com `jacocoTestCoverageVerification` de no mínimo 80% ligado ao `check`.
- [x] 1.4 Ajustar o `application.yaml` (JPA, fuso UTC e caminho do Swagger UI) e criar o `application-prod.yaml`, que desabilita o springdoc.
- [x] 1.5 Fixar a imagem `postgres:18-alpine` no `compose.yaml`.
- [x] 1.6 Criar `db/migration/V1__create_event_publication.sql` com o DDL do registro de eventos do Spring Modulith 2.2 para PostgreSQL.
- [x] 1.7 Criar `config/OpenApiConfig` (título, versão e descrição da API) e `config/ClockConfig` (`Clock.systemUTC()`).
- [x] 1.8 Criar `TestcontainersConfiguration` (`@TestConfiguration` com `PostgreSQLContainer` e `@ServiceConnection`), importá-la em `BackendApplicationTests` e criar `ModularityTest`.
- [x] 1.9 Atualizar o `.claude/CLAUDE.md` (stack real e datasource de dev via Docker Compose), o `.claude/rules/spring.md` §1 e o `.claude/rules/spring-infrastructure.md` §4.
- [x] 1.10 Executar `./gradlew check` em `backend/` e garantir que passa, incluindo o limite de cobertura.

## Detalhes de implementação

Consulte no `techspec.md`:

- "Visão dos componentes" → **Backend — preparação (modificado)**: dependências e versões, configurações do `application.yaml`, `application-prod.yaml`, `compose.yaml`, migração `V1`, `OpenApiConfig` e `ClockConfig`.
- "Sequenciamento do desenvolvimento" → passo 1 da "Ordem de construção" e "Dependências técnicas" (JDK 27, Docker e rede).
- "Riscos conhecidos": Java 27 e o ferramental (Lombok, JaCoCo 0.8.16), compatibilidade do springdoc 3.3.1 e tabela do registro de eventos do Modulith.
- "Conformidade com o AGENTS.md e as rules" → tabela de divergências entre a documentação e o código, com o que muda em cada documento.

O limite de 80% vale desde esta tarefa. Se o pouco código desta etapa dificultar o limite, cubra o comportamento com testes em vez de excluir classes da verificação (`tests.md` §1).

## Critérios de aceitação relacionados

Nenhum critério de aceitação do PRD é validado diretamente nesta tarefa. Ela prepara a base técnica das tarefas 2.0 a 4.0 e 10.0 e atende às restrições técnicas do PRD de persistência em PostgreSQL, documentação OpenAPI e cobertura mínima de testes.

## Testes da tarefa

### Testes de integração

- [x] TI-18 — Fronteiras de módulo do Spring Modulith

O `BackendApplicationTests` (contexto completo com Testcontainers) deve continuar passando, porque é ele que detecta falhas da migração `V1` e da validação do schema (TechSpec, "Riscos conhecidos").

## Arquivos relevantes

- `backend/build.gradle`
- `backend/compose.yaml`
- `backend/src/main/resources/application.yaml`
- `backend/src/main/resources/application-prod.yaml` (novo)
- `backend/src/main/resources/db/migration/V1__create_event_publication.sql` (novo)
- `backend/src/main/java/com/ericpinto/backend/BackendApplication.java` → `backend/src/main/java/com/ericpinto/financeapp/BackendApplication.java`
- `backend/src/main/java/com/ericpinto/financeapp/config/OpenApiConfig.java` (novo)
- `backend/src/main/java/com/ericpinto/financeapp/config/ClockConfig.java` (novo)
- `backend/src/test/java/com/ericpinto/backend/BackendApplicationTests.java` → `backend/src/test/java/com/ericpinto/financeapp/BackendApplicationTests.java`
- `backend/src/test/java/com/ericpinto/financeapp/TestcontainersConfiguration.java` (novo)
- `backend/src/test/java/com/ericpinto/financeapp/ModularityTest.java` (novo)
- `.claude/CLAUDE.md`, `.claude/rules/spring.md`, `.claude/rules/spring-infrastructure.md`
