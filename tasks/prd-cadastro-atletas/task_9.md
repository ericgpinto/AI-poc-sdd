# Tarefa 9.0: Exclusão de atletas e jornada por teclado

## Visão geral

Adiciona o diálogo de confirmação de exclusão e liga "Excluir {nome}" a ele, com as reações depois da exclusão (recarga da página com o ajuste feito pelo servidor e foco no `h1`), o caso de atleta não encontrado e o de servidor indisponível. Fecha o frontend verificando a jornada completa feita apenas com o teclado. Ao final desta tarefa o frontend está completo, com cobertura de no mínimo 80%.

**Depende de:** 8.0. **Bloqueia:** 10.0.

<skills>
### Conformidade com skills

- **`react`** (obrigatória): componentes de até 30 linhas; props explícitas, sem spread; estado imutável; estados assíncronos completos (`isDeleting` e `error`); `aria-*` no diálogo. Desvio: a regra 6 cita `features/<domain>/`, mas esta tarefa segue o `folder-structure.md` (`src/athletes/`), conforme a TechSpec.
- **`impeccable`** (recomendada, modo *Operate*): botão de confirmação destrutivo e claro, aviso de ação irreversível, ordem de tabulação e foco visível na listagem, na paginação e nos dois diálogos. Desvio: sem `PRODUCT.md` ou `DESIGN.md`; a skill serve só como orientação de design, e as regras da skill `react` prevalecem.
</skills>

<rules>
### Conformidade com o CLAUDE.md e as rules

Foram lidos o `.claude/CLAUDE.md` e todas as rules em `.claude/rules/`: `code-standarts.md`, `folder-structure.md`, `java.md`, `spring.md`, `spring-infrastructure.md` e `tests.md`.

Regras relevantes:

- `code-standarts.md` §2 e §3: `useAthletesScreen` deve continuar com até 100 linhas; se as reações de exclusão o fizerem passar do limite, extraia um hook.
- `code-standarts.md` §7: textos do diálogo e mensagens de `athleteMessages.ts`.
- `tests.md` §1: cobertura mínima de 80% no frontend, verificada ao final desta tarefa.
- `tests.md` §3 a §6: `athletesService` mockado; jornada por teclado com `user-event` (`Tab`, `Enter` e `Esc`); um conceito por teste.

Desvios: apenas os das skills, descritos acima.
</rules>

<requirements>
- RF26: "Excluir" abre um diálogo de confirmação com o título "Excluir atleta?", o texto "Tem certeza de que deseja excluir {nome}? Esta ação não pode ser desfeita." e os botões "Cancelar" (com o foco inicial) e "Excluir atleta" (destrutivo).
- RF27: ao confirmar, o atleta é removido; ao cancelar, nada muda.
- RF28: depois da exclusão, o diálogo fecha, "Atleta excluído com sucesso." é anunciado e a página atual é recarregada. Se ela ficar vazia, o servidor devolve a página anterior e a URL é sincronizada com `replace`. O foco vai para o `h1`, porque a linha deixou de existir.
- RF29: se o atleta não existir mais ao confirmar, o diálogo fecha, a mensagem de não encontrado é anunciada e a listagem é recarregada.
- RF30: a confirmação fica desabilitada enquanto a exclusão está em andamento.
- Com o servidor indisponível, o diálogo continua aberto e mostra "Não foi possível excluir o atleta. Tente novamente." em `role="alert"`.
- US6: todas as jornadas podem ser feitas só com o teclado, em ordem lógica e com foco visível; Esc fecha qualquer diálogo e devolve o foco ao gatilho.
</requirements>

## Subtarefas

- [x] 9.1 Criar `useDeleteAthlete` (`remove`, `isDeleting`, `error` e `DeleteResult`).
- [x] 9.2 Criar `DeleteAthleteDialog` sobre o `ModalDialog`.
- [x] 9.3 Estender `useAthletesScreen` com as reações de exclusão e ligar "Excluir {nome}" na `AthletesView`.
- [x] 9.4 Revisar a ordem de tabulação e os estilos de foco visível na listagem, na paginação e nos dois diálogos.
- [x] 9.5 Escrever o cenário de exclusão do TI-29 e os testes TI-30 a TI-32.
- [x] 9.6 Executar `npm run typecheck && npm run lint && npm run test:coverage` em `frontend/` e `npm test` em `e2e/`, garantindo que tudo passa e que a cobertura é de no mínimo 80%.

## Detalhes de implementação

Consulte no `techspec.md`:

- "Visão dos componentes" → **Frontend — módulo `src/athletes/` (novo)**: linhas de `useDeleteAthlete`, `useAthletesScreen` e `DeleteAthleteDialog`.
- "Design de implementação" → "Principais interfaces": assinatura de `useDeleteAthlete`.
- "Design de implementação" → tabela "Reações de `useAthletesScreen`": linhas de exclusão concluída, `not-found`, `unavailable` e Esc ou "Cancelar".
- "Design de implementação" → "Textos da interface": diálogo de exclusão, sucesso, falha ao excluir e não encontrado.
- "Endpoints da API" → `DELETE /api/athletes/{id}`: nota sobre a recarga depois de 204 ou 404.
- "Modelos de dados" → variante "página além da última" de `AthletePageResponse`.

Nenhum caso de teste de unidade da TechSpec é específico desta tarefa: `useDeleteAthlete` e `DeleteAthleteDialog` são cobertos pelos TI-29 a TI-31.

## Critérios de aceitação relacionados

- CA-18
- CA-19
- CA-20
- CA-21
- CA-22
- CA-23

## Testes da tarefa

### Testes de integração

- [x] TI-29 — "Não encontrado" ao editar ou excluir atualiza a listagem (cenário de exclusão; o de edição foi feito na tarefa 8.0)
- [x] TI-30 — Exclusão pede confirmação com o nome
- [x] TI-31 — Exclusão do último item da página 2 leva à página 1
- [x] TI-32 — Jornada apenas por teclado

## Arquivos relevantes

- `frontend/src/athletes/hooks/useDeleteAthlete.ts` (novo)
- `frontend/src/athletes/components/DeleteAthleteDialog.tsx` (novo)
- `frontend/src/athletes/hooks/useAthletesScreen.ts` (modificado)
- `frontend/src/athletes/views/AthletesView.tsx` (modificado)
- `frontend/src/athletes/components/{ModalDialog,AthleteRowActions,AthletesHeader,AthletesPagination}.tsx` (criados nas tarefas 7.0 e 8.0)
- `frontend/src/athletes/hooks/{useAthleteDialogs,useStatusMessage,useAthletesPage}.ts` (criados nas tarefas 6.0 e 8.0)
- `frontend/src/athletes/test/…` (novos)
