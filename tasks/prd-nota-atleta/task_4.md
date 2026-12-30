# Tarefa 4.0: Campo Nota no cadastro e na edição

## Visão geral

Coloca o campo "Nota" no formulário de atletas, depois de Nome e Posição. O usuário passa a informar, alterar e remover a nota, com vírgula ou ponto, e vê no próprio campo o motivo de uma recusa, sem perder o que digitou.

A mensagem de erro, hoje repetida em Nome e Posição, passa a ser um componente único, usado pelos três campos.

**Depende de:** 3.0. **Bloqueia:** 6.0. Pode ser feita em paralelo com a 5.0.

**Publicação:** até a tarefa 5.0, a nota salva não aparece na listagem. Publique para os usuários só depois dela.

<skills>
### Conformidade com skills

- **`react`** (obrigatória): componentes de até 30 linhas, daí `OptionalFieldLabel` e `FieldError`; props explícitas, sem spread; ids com `useId`; `aria-describedby` e `aria-invalid`; nenhum `useEffect` novo.
- **`impeccable`** (recomendada, modo *Operate*): peso visual de "(opcional)" e da orientação, espaçamento e estado de erro do campo. Desvio: a skill serve só como orientação; as regras da skill `react` e os tokens do projeto prevalecem.
</skills>

<rules>
### Conformidade com o CLAUDE.md e as rules

Foram lidos o `.claude/CLAUDE.md` e todas as rules em `.claude/rules/`: `code-standarts.md`, `folder-structure.md`, `java.md`, `spring.md`, `spring-infrastructure.md` e `tests.md`. As três de backend não se aplicam, porque o backend não muda.

Regras relevantes:

- `CLAUDE.md`: cores só por tokens semânticos (`text-ink-muted`), sem classes de paleta.
- `code-standarts.md` §2, §3 e §6: arquivos de até 100 linhas, funções de até 30 e sem linhas em branco dentro de funções.
- `code-standarts.md` §7: textos do campo em `athleteMessages.ts` e classes em `fieldClasses.ts`.
- `folder-structure.md`: componentes em `src/athletes/components/`.
- `tests.md` §3, §5 e §6: comportamento verificado pela tela, com um conceito por teste e estrutura Given/When/Then.

Desvios: nenhum.
</rules>

<requirements>
- RF1: o campo "Nota" aparece no cadastro e na edição, depois de Nome e Posição.
- RF2 e RF4: o campo é opcional e começa vazio no cadastro.
- RF5: na edição, o campo vem preenchido com a nota atual, ou vazio se não há nota.
- RF6: limpar o campo e salvar remove a nota.
- RF7: alterar só o nome ou a posição mantém a nota.
- RF9: vírgula e ponto são aceitos na digitação.
- RF12: a nota inválida não é enviada, o texto digitado é mantido em todos os campos e o campo mostra uma única mensagem.
- RF13: as mensagens de todos os campos inválidos aparecem juntas.
- RF14: a nota recusada pelo servidor mostra a mensagem no campo Nota.
- RF19: depois de salvar uma edição, a listagem é recarregada na mesma página.
- UI/UX: "(opcional)" visível no rótulo; orientação sempre visível; o campo não bloqueia nem reformata a digitação; teclado numérico com separador decimal em celulares; mesmo estilo dos demais campos.
- Acessibilidade: orientação e mensagem de erro associadas ao campo; foco, teclado e tecla Esc sem mudança.
</requirements>

## Subtarefas

- [ ] 4.1 Criar `FieldError` e usá-lo em `AthleteNameField` e `AthletePositionField`, sem mudar o comportamento.
- [ ] 4.2 Acrescentar os textos do campo a `athleteMessages.ts` e a classe `hint` a `fieldClasses.ts`.
- [ ] 4.3 Criar `OptionalFieldLabel` e `AthleteRatingField`, com o TU-22.
- [ ] 4.4 Acrescentar `setRating` a `useAthleteForm` e exibir o campo em `AthleteForm`, depois de Posição.
- [ ] 4.5 Acrescentar o localizador do campo a `athleteFormDriver.ts` e atualizar a contagem de campos em `athleteFormDialog.test.tsx`, de dois para três.
- [ ] 4.6 Escrever os testes de cadastro TI-13 a TI-17.
- [ ] 4.7 Escrever os testes de edição TI-18 e TI-19 e confirmar que o TI-20 continua passando com o campo na tela.
- [ ] 4.8 Escrever o TI-21.
- [ ] 4.9 Executar `npm run typecheck && npm run lint && npm run test:coverage` em `frontend/` e `npm test` em `e2e/`, garantindo que tudo passa e que a cobertura é de no mínimo 80%.

## Detalhes de implementação

Consulte no `techspec.md`:

- "Visão dos componentes" → **Frontend**: linhas de `useAthleteForm.ts`, `AthleteRatingField`, `OptionalFieldLabel`, `FieldError` e `AthleteForm`, e a lista do que não muda.
- "Principais interfaces" → **Frontend**: `AthleteRatingFieldProps` e a tabela "Campo e célula: requisitos de marcação".
- "Textos da interface": rótulo, marca de opcional e orientação.
- "Modelos de dados" → "`AthleteFormValues`".
- "Endpoints da API" → "`PUT /api/athletes/{id}`": efeito de omitir a nota.
- "Testes existentes que precisam mudar" e "Limite de 100 linhas".
- "Principais decisões": `type="text"` com `inputMode="decimal"` e texto no estado do formulário.
- "Sequenciamento do desenvolvimento" → passo 4 da "Ordem de construção".

Pontos de atenção:

- **Ordem de `aria-describedby`.** Primeiro a orientação e, quando há erro, também a mensagem.
- **Foco e preservação dos valores.** `useFormSubmission` já trata os dois para qualquer campo com `aria-invalid`; não crie lógica própria para a nota.
- **`AthleteFormDialog` já usa `toFormValues`** desde a tarefa 3.0 e não precisa mudar.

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
- CA-13
- CA-14
- CA-15
- CA-18
- CA-19

## Testes da tarefa

### Testes de unidade

- [ ] TU-22 — `AthleteRatingField` expõe rótulo, opcionalidade, orientação e erro

### Testes de integração

- [ ] TI-13 — Cadastrar com "8,5" e com "4.8" envia números
- [ ] TI-14 — Cadastrar com a nota vazia ou só com espaços envia `null`
- [ ] TI-15 — Nota inválida não é enviada e mantém o texto digitado
- [ ] TI-16 — Nome vazio e nota "11" mostram os dois erros e podem ser corrigidos
- [ ] TI-17 — Nota recusada pelo servidor aparece no campo Nota
- [ ] TI-18 — Editar mostra "6,0" e salva "7,5" na mesma página
- [ ] TI-19 — Limpar a nota na edição a remove
- [ ] TI-20 — Alterar só a posição mantém a nota (criado na tarefa 3.0; aqui, com o campo na tela)
- [ ] TI-21 — A tecla Tab leva de Posição para Nota

## Arquivos relevantes

- `frontend/src/athletes/components/{AthleteRatingField,OptionalFieldLabel,FieldError}.tsx` (novos)
- `frontend/src/athletes/components/{AthleteForm,AthleteNameField,AthletePositionField}.tsx` (modificados)
- `frontend/src/athletes/hooks/useAthleteForm.ts` (modificado)
- `frontend/src/athletes/hooks/useFormSubmission.ts` (referência: foco e erros)
- `frontend/src/athletes/lib/{athleteMessages,fieldClasses}.ts` (modificados)
- `frontend/src/athletes/lib/{athleteRating,athleteFormValues,athleteValidation}.ts` (alterados na tarefa 3.0, referência)
- `frontend/src/athletes/test/{athleteRatingField,athletesCreateRating}.test.tsx` (novos)
- `frontend/src/athletes/test/athletesEditRating.test.tsx` (criado na tarefa 3.0, modificado aqui)
- `frontend/src/athletes/test/{athleteFormDialog,athletesKeyboard}.test.tsx` (modificados)
- `frontend/src/athletes/test/athleteFormDriver.ts` (modificado)
