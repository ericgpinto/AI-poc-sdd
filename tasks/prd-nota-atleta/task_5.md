# Tarefa 5.0: Nota na listagem

## Visão geral

Exibe a nota de cada atleta na listagem, em uma coluna "Nota" entre a posição e a data de cadastro. O atleta sem nota mostra "Sem avaliação", em um tom mais discreto que o número, com um token de cor novo.

Como a coluna adicional não cabe em 640 px, o formato de cartões passa a valer até 767 px, e a tabela, a partir de 768 px.

**Depende de:** 3.0. **Bloqueia:** 6.0. Pode ser feita em paralelo com a 4.0.

**Publicação:** com as tarefas 4.0 e 5.0 concluídas, a funcionalidade está completa para o usuário. Publique o backend antes do frontend.

<skills>
### Conformidade com skills

- **`react`** (obrigatória): `AthleteRatingCell` como componente próprio, para manter `AthleteRow` em até 30 linhas; props explícitas; classes do Tailwind completas, sem interpolação de partes do nome.
- **`impeccable`** (recomendada, modo *Operate*): hierarquia entre o número e "Sem avaliação" e distribuição dos dados no cartão. Desvio: a skill serve só como orientação; as regras da skill `react` e os tokens do projeto prevalecem.
</skills>

<rules>
### Conformidade com o CLAUDE.md e as rules

Foram lidos o `.claude/CLAUDE.md` e todas as rules em `.claude/rules/`: `code-standarts.md`, `folder-structure.md`, `java.md`, `spring.md`, `spring-infrastructure.md` e `tests.md`. As três de backend não se aplicam, porque o backend não muda.

Regras relevantes:

- `CLAUDE.md`: a cor nova é um token em `src/index.css`, com valor claro e escuro; os componentes não usam classes de paleta.
- `code-standarts.md` §3, §6 e §7: componentes de até 30 linhas, sem linhas em branco dentro de funções; textos em `athleteMessages.ts`.
- `folder-structure.md`: componente em `src/athletes/components/`.
- `tests.md` §3 e §6: conteúdo e ordem das colunas verificados com Testing Library; larguras e cores ficam para o E2E, porque o jsdom não calcula layout.

Desvios: nenhum.
</rules>

<requirements>
- RF15: a coluna "Nota" fica entre a posição e a data de cadastro.
- RF16: a nota é exibida com vírgula e uma casa decimal.
- RF17: sem nota, a célula mostra "Sem avaliação"; a nota 0,0 mostra "0,0".
- RF18: a nota é texto simples, no estilo das demais colunas; "Sem avaliação" tem tom mais discreto.
- RF20: a ordem da listagem e a paginação não mudam.
- RF21: os atletas anteriores à entrega mostram "Sem avaliação".
- UI/UX: em telas estreitas, a nota aparece como "Nota 8,5"; "Sem avaliação" dispensa o prefixo e não quebra em duas linhas.
- Acessibilidade: contraste mínimo de 4,5:1 nos dois temas; a nota continua associada à coluna "Nota" para leitores de tela, inclusive em telas estreitas.
</requirements>

## Subtarefas

- [x] 5.1 Criar o token `--color-ink-subtle` em `src/index.css`, com valor claro e escuro.
- [x] 5.2 Acrescentar o texto "Sem avaliação" e o nome da coluna a `athleteMessages.ts` e criar `AthleteRatingCell`, com o TU-23.
- [x] 5.3 Acrescentar a coluna a `AthletesTableHead` e a célula a `AthleteRow`, com o TU-24.
- [x] 5.4 Trocar `sm:` e `max-sm:` por `md:` e `max-md:` em `AthleteRow`, `AthleteRowActions`, `AthletesTable` e `AthletesTableHead`.
- [x] 5.5 Conferir a listagem no navegador em 360, 640, 767, 768 e 1280 px, nos dois temas, com nota "10,0", sem nota e com nome de 100 caracteres.
- [x] 5.6 Executar `npm run typecheck && npm run lint && npm run test:coverage` em `frontend/` e `npm test` em `e2e/`, garantindo que tudo passa e que a cobertura é de no mínimo 80%.

## Detalhes de implementação

Consulte no `techspec.md`:

- "Visão dos componentes" → **Frontend**: linhas de `AthleteRatingCell`, `AthleteRow`, `AthletesTableHead`, da troca do ponto de quebra e do token.
- "Principais interfaces" → **Frontend**: `AthleteRatingCellProps` e, na tabela "Campo e célula: requisitos de marcação", as linhas de célula com e sem nota.
- "Textos da interface" e "Tokens de cor — `src/index.css`".
- "Principais decisões": cartões até 767 px e token `ink-subtle`.
- "Riscos conhecidos": barra de rolagem em 768 px.
- "Sequenciamento do desenvolvimento" → passo 5 da "Ordem de construção".

Pontos de atenção:

- **Troca completa do ponto de quebra.** Um `sm:` esquecido em um dos quatro componentes mistura tabela e cartão entre 640 e 767 px. Os demais componentes da tela não mudam.
- **Prefixo "Nota".** Só aparece abaixo de 768 px e tem `aria-hidden="true"`, como o prefixo da data, para o leitor de tela não repetir o nome da coluna.
- **Classes da célula.** `CELL_CLASSES` hoje é privada de `AthleteRow`; reaproveite-a na célula da nota, sem copiar o texto das classes.

## Critérios de aceitação relacionados

- CA-01
- CA-02
- CA-03
- CA-04
- CA-05
- CA-06
- CA-12
- CA-13
- CA-14
- CA-16
- CA-17
- CA-20
- CA-21

## Testes da tarefa

### Testes de unidade

- [x] TU-23 — `AthleteRatingCell` exibe a nota ou a ausência
- [x] TU-24 — A tabela exibe "Nota" entre "Posição" e "Data de cadastro"

As larguras, as cores e a associação da nota à coluna em telas estreitas (CA-20 e CA-21) são verificadas pelos testes E2E-04, E2E-05 e E2E-06, na tarefa 6.0.

## Arquivos relevantes

- `frontend/src/athletes/components/AthleteRatingCell.tsx` (novo)
- `frontend/src/athletes/components/{AthleteRow,AthleteRowActions,AthletesTable,AthletesTableHead}.tsx` (modificados)
- `frontend/src/athletes/lib/athleteMessages.ts` (modificado)
- `frontend/src/athletes/lib/athleteRating.ts` (criado na tarefa 3.0, referência)
- `frontend/src/index.css` (modificado)
- `frontend/src/athletes/test/athletesTable.test.tsx` (novo)
- `frontend/src/athletes/test/athleteRow.test.tsx` (referência)
