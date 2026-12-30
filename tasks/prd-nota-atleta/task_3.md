# Tarefa 3.0: Regras e contrato da nota no frontend

## Visão geral

Leva a nota aos tipos, às regras e ao contrato do módulo de atletas no frontend. Cria as funções puras que convertem o texto digitado em nota (`parseRating`), a nota em texto (`formatRating`) e o atleta nos valores do formulário (`toFormValues`). A validação passa a incluir a nota, e os guards passam a exigi-la nas respostas.

Nada muda na tela. Mesmo sem o campo visível, editar um atleta já envia a nota atual e, portanto, não a apaga.

**Depende de:** 2.0. **Bloqueia:** 4.0 e 5.0.

**Publicação:** as tarefas 3.0 a 5.0 podem entrar na `main` uma a uma, mas só devem ser publicadas para os usuários depois da 5.0, com o backend primeiro.

<skills>
### Conformidade com skills

- **`react`** (obrigatória): regras da nota em `lib/`, fora dos componentes e hooks; tipos explícitos, sem `any`; guards em vez de `as` (regra 11).

A skill `impeccable` não se aplica, porque a interface não muda.
</skills>

<rules>
### Conformidade com o CLAUDE.md e as rules

Foram lidos o `.claude/CLAUDE.md` e todas as rules em `.claude/rules/`: `code-standarts.md`, `folder-structure.md`, `java.md`, `spring.md`, `spring-infrastructure.md` e `tests.md`. As três de backend não se aplicam, porque o backend não muda.

Regras relevantes:

- `code-standarts.md` §1: o único comentário permitido explica a expressão regular de `parseRating`.
- `code-standarts.md` §4, §6 e §7: guard clauses na ordem das regras, sem linhas em branco dentro de funções; limites e mensagens em constantes.
- `code-standarts.md` §9: `RatingParse` como união discriminada.
- `folder-structure.md`: tudo em `src/athletes/`; não se cria `shared/`, porque só este módulo usa a nota.
- `tests.md` §1 e §6: cobertura mínima de 80% e um conceito por teste.

Desvios: nenhum.
</rules>

<requirements>
- RF2: campo vazio ou só com espaços significa sem nota.
- RF5: na edição, o valor inicial é a nota com vírgula e uma casa decimal; a nota 0,0 é "0,0", e a ausência é vazio.
- RF7: alterar só o nome ou a posição mantém a nota.
- RF8 e RF9: são aceitos valores de 0 a 10, com vírgula ou ponto e com espaços nas extremidades.
- RF10 a RF12: notas inválidas são recusadas sem ajuste, com uma única mensagem, na ordem não numérico, faixa e casas decimais.
- RF13: os erros de todos os campos são reunidos na mesma validação.
- RF14: um erro do servidor no campo `rating` vira erro do campo Nota.
- RF16: a nota é formatada sempre com vírgula e uma casa decimal.
</requirements>

## Subtarefas

- [ ] 3.1 Acrescentar `rating` aos tipos de `types/athlete.ts` e as três mensagens de erro a `athleteMessages.ts`.
- [ ] 3.2 Criar `lib/athleteRating.ts`, com os testes TU-12 a TU-19.
- [ ] 3.3 Incluir a nota em `validateAthleteInput`, com o TU-20.
- [ ] 3.4 Criar `lib/athleteFormValues.ts` e usá-lo em `AthleteFormDialog`, no lugar da lógica atual, com os testes TU-21 e TI-20.
- [ ] 3.5 Incluir `rating` em `isAthlete` e `"rating"` em `InvalidField.field`, com os testes TU-25 e TU-26.
- [ ] 3.6 Atualizar as fixtures, os literais e os corpos esperados nos testes existentes.
- [ ] 3.7 Acrescentar `rating` a `SAMPLE` em `e2e/tests/support/mockApi.ts`.
- [ ] 3.8 Executar `npm run typecheck && npm run lint && npm run test:coverage` em `frontend/` e `npm run typecheck && npm test` em `e2e/`, garantindo que tudo passa e que a cobertura é de no mínimo 80%.

## Detalhes de implementação

Consulte no `techspec.md`:

- "Visão dos componentes" → **Frontend**: linhas de `types/`, `lib/` e `services/`, e o ponto de atenção sobre `athleteGuards.ts`.
- "Principais interfaces" → **Frontend**: assinaturas e a ordem das regras de `parseRating`.
- "Textos da interface": as três mensagens de erro.
- "Modelos de dados": `AthleteRequest`, `AthleteResponse`, `AthleteFormValues` e `InvalidField`.
- "Testes existentes que precisam mudar".
- "Principais decisões": texto no estado do formulário e formatação com `toFixed(1)`.
- "Riscos conhecidos": precisão extrema, zeros à esquerda e "-0".
- "Sequenciamento do desenvolvimento" → passo 3 da "Ordem de construção".

Diferenças em relação à "Ordem de construção" da TechSpec, porque cada tarefa concluída vai para a `main`:

- **`AthleteFormDialog` muda aqui, e não no passo 4.** Os tipos novos não compilam sem isso, e é o que preserva a nota na edição enquanto o campo não existe.
- **`mockApi.ts` muda aqui, e não no passo 6.** Sem `rating` em `SAMPLE`, o guard novo recusa a resposta, e a listagem mostra erro nos testes E2E atuais. O typecheck do E2E não detecta isso.

Pontos de atenção:

- **`ANA` sem nota.** Em `athleteFixtures.ts`, use `rating: null`: os testes atuais que conferem o corpo enviado passam a esperar `rating: null`. Os testes da nota definem o próprio valor.
- **TI-20 sem o campo na tela.** Aqui o teste prova que a edição preserva a nota; ele deve continuar passando, sem mudanças, na tarefa 4.0.

## Critérios de aceitação relacionados

- CA-01
- CA-02
- CA-03
- CA-04
- CA-05
- CA-06
- CA-07
- CA-08
- CA-09
- CA-10
- CA-11
- CA-12
- CA-14
- CA-15

## Testes da tarefa

### Testes de unidade

- [ ] TU-12 — `parseRating` aceita vírgula, ponto, inteiros, limites e espaços nas extremidades
- [ ] TU-13 — `parseRating` trata vazio e só espaços como sem nota
- [ ] TU-14 — `parseRating` recusa "abc", "8,", ",5", "1.000,5" e "1e1"
- [ ] TU-15 — `parseRating` recusa "-1", "10,1" e "11"
- [ ] TU-16 — `parseRating` recusa "4,85" e "7,50"
- [ ] TU-17 — `parseRating` informa a faixa antes das casas decimais
- [ ] TU-18 — `formatRating` usa vírgula e uma casa
- [ ] TU-19 — As 101 notas possíveis sobrevivem à ida e volta entre texto e número
- [ ] TU-20 — `validateAthleteInput` reúne erros de nome e nota
- [ ] TU-21 — `toFormValues` preenche a nota da edição
- [ ] TU-25 — `isAthlete` exige nota numérica ou nula
- [ ] TU-26 — Erro 400 com `field: "rating"` vira erro do campo

### Testes de integração

- [ ] TI-20 — Alterar só a posição mantém a nota

## Arquivos relevantes

- `frontend/src/athletes/lib/{athleteRating,athleteFormValues}.ts` (novos)
- `frontend/src/athletes/types/athlete.ts` (modificado)
- `frontend/src/athletes/lib/{athleteMessages,athleteValidation}.ts` (modificados)
- `frontend/src/athletes/services/athleteGuards.ts` (modificado)
- `frontend/src/athletes/services/athleteApiError.ts` (referência para o TU-26)
- `frontend/src/athletes/components/AthleteFormDialog.tsx` (modificado)
- `frontend/src/athletes/test/{athleteRating,athleteFormValues,athleteGuards}.test.ts` (novos)
- `frontend/src/athletes/test/athletesEditRating.test.tsx` (novo, com o TI-20)
- `frontend/src/athletes/test/athleteFixtures.ts` (modificado)
- `frontend/src/athletes/test/{athleteValidation,athletesService,athletesServiceErrors,useSaveAthlete}.test.ts` (modificados)
- `frontend/src/athletes/test/{athletesCreate,athletesEdit,athletesKeyboard,athletesScreenList,useAthleteForm}.test.tsx` (modificados)
- `e2e/tests/support/mockApi.ts` (modificado)
