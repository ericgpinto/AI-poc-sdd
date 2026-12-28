# Tarefa 8.0: Cadastro e edição de atletas

## Visão geral

Adiciona o diálogo de formulário de cadastro e edição, a região de mensagens de sucesso e erro e a orquestração da tela (`useAthletesScreen`). Liga "Novo atleta", "Cadastrar primeiro atleta" e "Editar {nome}" ao diálogo e aplica as reações depois de salvar: voltar à página 1 no cadastro e permanecer na página atual na edição. Também trata o caso de atleta não encontrado e o de servidor indisponível.

**Depende de:** 7.0. **Bloqueia:** 9.0.

<skills>
### Conformidade com skills

- **`react`** (obrigatória): componentes de até 30 linhas; props explícitas, sem spread; `useEffect` só para APIs do navegador (`showModal` no `ModalDialog`) e timers (`useStatusMessage`); hooks que recebem objetos de opções; `useId` para os ids de título, erro e campo; estado imutável; estados assíncronos completos; sem Context. Desvio: a regra 6 cita `features/<domain>/`, mas esta tarefa segue o `folder-structure.md` (`src/athletes/`), conforme a TechSpec.
- **`impeccable`** (recomendada, modo *Operate*): layout do formulário, mensagens de validação junto ao campo, mensagens de sucesso que não bloqueiam a tela, foco visível e contraste AA. Desvio: sem `PRODUCT.md` ou `DESIGN.md`; a skill serve só como orientação de design, e as regras da skill `react` prevalecem.
</skills>

<rules>
### Conformidade com o CLAUDE.md e as rules

Foram lidos o `.claude/CLAUDE.md` e todas as rules em `.claude/rules/`: `code-standarts.md`, `folder-structure.md`, `java.md`, `spring.md`, `spring-infrastructure.md` e `tests.md`.

Regras relevantes:

- `code-standarts.md` §2 e §3: arquivos de até 100 linhas e funções de até 30, daí a divisão do formulário em `AthleteNameField`, `AthletePositionField` e `AthleteFormActions`.
- `code-standarts.md` §5: no máximo 3 parâmetros; os hooks recebem objetos de opções.
- `code-standarts.md` §7: constantes `STATUS_MESSAGE_DURATION_MS = 5_000` e textos de `athleteMessages.ts`.
- `folder-structure.md`: `components/`, `hooks/` e `test/` dentro de `src/athletes/`.
- `tests.md` §4 a §6: timers falsos no TU-29, `athletesService` mockado nos testes de integração e um conceito por teste.

Desvios: apenas os das skills, descritos acima.
</rules>

<requirements>
- RF10: "Novo atleta" abre o formulário com os campos Nome e Posição e o título "Novo atleta".
- RF11, RF12 e RF14: a validação roda antes do envio e mostra as mensagens junto aos campos (`aria-invalid` e `aria-describedby`), mantendo os valores. O campo Nome não tem `maxLength`, para que a mensagem de limite apareça (CA-09). O campo Posição tem a opção vazia "Selecione a posição" seguida das seis posições.
- RF13 e RF21: o formulário não tem campo de data.
- RF15: um `invalid` vindo do servidor mostra os `fieldErrors` junto aos campos.
- RF16 e RF25: o botão de salvar fica desabilitado durante o envio.
- RF17: no cadastro bem-sucedido, o diálogo fecha, "Atleta cadastrado com sucesso." é anunciado, a listagem vai para a página 1 (ou recarrega, se já estiver nela) e o foco volta para "Novo atleta".
- RF18 e RF25: com o servidor indisponível, o diálogo continua aberto com os dados e mostra o erro em `role="alert"` dentro dele, e o botão de salvar volta a ficar habilitado.
- RF19 e RF23: "Cancelar" e Esc fecham o diálogo sem chamar o serviço, e o foco volta ao gatilho.
- RF20: "Editar" abre o formulário preenchido com o nome e a posição atuais e o título "Editar atleta".
- RF22: na edição bem-sucedida, o diálogo fecha, "Atleta atualizado com sucesso." é anunciado, a mesma página é recarregada e o foco volta para "Editar {nome}".
- RF24: se o atleta não existir mais ao salvar, o diálogo fecha, a mensagem de não encontrado é anunciada e a listagem é recarregada.
- Acessibilidade: `<dialog>` nativo, com foco preso e `aria-labelledby` apontando para o título; mensagens em uma região permanente com `role="status"` (sucesso) e `role="alert"` (erro), ocultadas após 5 s.
</requirements>

## Subtarefas

- [ ] 8.1 Criar `ModalDialog` sobre o `<dialog>` nativo (`showModal()` ao montar, `onCancel` chamando `onClose` e `aria-labelledby` com `useId`).
- [ ] 8.2 Criar `useAthleteDialogs`, com o estado `DialogState` (cadastro, edição e exclusão), o gatilho guardado e o foco devolvido ao fechar.
- [ ] 8.3 Criar `useAthleteForm`, `AthleteNameField`, `AthletePositionField`, `AthleteFormActions` e `AthleteFormDialog`.
- [ ] 8.4 Criar `useSaveAthlete`, que traduz `AthleteApiError` em `SaveResult`.
- [ ] 8.5 Criar `useStatusMessage` e `StatusMessage`.
- [ ] 8.6 Criar `useAthletesScreen` com as reações de cadastro e edição, e atualizar a `AthletesView` para renderizar o diálogo de formulário e o `StatusMessage` e ligar "Novo atleta", "Cadastrar primeiro atleta" e "Editar {nome}".
- [ ] 8.7 Escrever os testes TU-26, TU-29 a TU-31, TI-24 a TI-28 e o cenário de edição do TI-29.
- [ ] 8.8 Executar `npm run typecheck && npm run lint && npm run test:coverage` em `frontend/` e `npm test` em `e2e/`, garantindo que tudo passa.

## Detalhes de implementação

Consulte no `techspec.md`:

- "Visão dos componentes" → **Frontend — módulo `src/athletes/` (novo)**: linhas dos hooks `useAthleteDialogs`, `useAthleteForm`, `useSaveAthlete`, `useStatusMessage` e `useAthletesScreen` e dos componentes `ModalDialog`, `AthleteFormDialog`, `AthleteNameField`, `AthletePositionField`, `AthleteFormActions` e `StatusMessage`.
- "Design de implementação" → "Principais interfaces": assinaturas dos hooks, `DialogState` e `SaveResult`.
- "Design de implementação" → tabela "Reações de `useAthletesScreen`": linhas de cadastro salvo, alteração salva, `not-found`, `unavailable`, `invalid` e Esc ou "Cancelar".
- "Design de implementação" → "Textos da interface": mensagens de validação, de sucesso, de falha ao salvar e de não encontrado.
- "Endpoints da API" → `POST` e `PUT`: nota sobre o 400 do servidor exibido junto ao campo.
- "Considerações técnicas" → "Principais decisões" (`<dialog>` nativo) e "Riscos conhecidos" (`<dialog>` no jsdom, coberto pelo polyfill da tarefa 5.0).

## Critérios de aceitação relacionados

- CA-07
- CA-08
- CA-09
- CA-12
- CA-14
- CA-15
- CA-16
- CA-17
- CA-18
- CA-23
- CA-24

## Testes da tarefa

### Testes de unidade

- [ ] TU-26 — `useAthleteForm` não envia com dados inválidos, desabilita durante o envio e mantém os valores em caso de falha
- [ ] TU-29 — `StatusMessage` anuncia sucesso em `role="status"` e erro em `role="alert"`, e some após o tempo definido
- [ ] TU-30 — `AthleteFormDialog` em edição vem preenchido e não tem campo de data
- [ ] TU-31 — `ModalDialog` fecha com Esc e devolve o foco ao gatilho

### Testes de integração

- [ ] TI-24 — Cadastro com sucesso volta para a página 1
- [ ] TI-25 — Cadastro com dados inválidos não chama o serviço
- [ ] TI-26 — Cadastro com servidor indisponível mantém o formulário
- [ ] TI-27 — Edição salva na página 2 permanece na página 2
- [ ] TI-28 — Edição cancelada não altera nada
- [ ] TI-29 — "Não encontrado" ao editar ou excluir atualiza a listagem (cenário de edição; o de exclusão fica na tarefa 9.0)

## Arquivos relevantes

- `frontend/src/athletes/components/ModalDialog.tsx` (novo)
- `frontend/src/athletes/components/{AthleteFormDialog,AthleteNameField,AthletePositionField,AthleteFormActions}.tsx` (novos)
- `frontend/src/athletes/components/StatusMessage.tsx` (novo)
- `frontend/src/athletes/hooks/{useAthleteDialogs,useAthleteForm,useSaveAthlete,useStatusMessage,useAthletesScreen}.ts` (novos)
- `frontend/src/athletes/views/AthletesView.tsx` (modificado)
- `frontend/src/athletes/components/{AthletesHeader,AthletesEmptyState,AthleteRowActions}.tsx` (criados na tarefa 7.0; recebem os callbacks)
- `frontend/src/athletes/test/…` (novos)
- `frontend/src/shared/test/setup.ts` (polyfill do `<dialog>`, criado na tarefa 5.0)
