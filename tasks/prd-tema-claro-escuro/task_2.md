# Tarefa 2.0: Regra do tema, carregamento e botão no cabeçalho

## Visão geral

Entrega a funcionalidade ao usuário. Cria o módulo `src/theme/`, que decide o tema em vigor a partir da escolha guardada na aba e da preferência do sistema operacional. Acrescenta ao `index.html` o script que define o tema antes da primeira pintura e coloca no cabeçalho o botão que alterna entre claro e escuro.

O script e o botão entram juntos: assim, a `main` nunca fica com o tema escuro ativo sem uma forma de trocá-lo.

**Depende de:** 1.0. **Bloqueia:** 3.0.

<skills>
### Conformidade com skills

- **`react`** (obrigatória): componentes de até 30 linhas; lógica no hook `useTheme`; props explícitas; `aria-label` no botão e `aria-hidden` nos ícones; estado em `ThemeToggle`, seu único consumidor (regra 15), sem Context (regra 16). O efeito de `useTheme` sincroniza com o `<html>`, que é externo ao React, como permite a regra 3. Desvio: a regra 6 cita `features/<domain>/`, mas esta tarefa segue o `folder-structure.md` (`src/theme/`).
- **`impeccable`** (recomendada, modo *Operate*): desenho dos ícones, peso visual do botão em relação à navegação e foco visível. Desvio: sem `PRODUCT.md` ou `DESIGN.md`; a skill serve só como orientação, e as regras da skill `react` prevalecem.
</skills>

<rules>
### Conformidade com o CLAUDE.md e as rules

Foram lidos o `.claude/CLAUDE.md` e todas as rules em `.claude/rules/`: `code-standarts.md`, `folder-structure.md`, `java.md`, `spring.md`, `spring-infrastructure.md` e `tests.md`. As três de backend não se aplicam, porque o backend não muda.

Regras relevantes:

- `code-standarts.md` §7 e §9: constantes para a chave do armazenamento, a consulta de mídia, os atributos e os textos; união `Theme` em vez de texto livre.
- `code-standarts.md` §1, §2, §3 e §6: sem comentários, arquivos de até 100 linhas, funções de até 30 e sem linhas em branco dentro de funções.
- `folder-structure.md`: módulo próprio em `src/theme/`, só com as pastas necessárias. `app/` depende de `theme/`; `theme/` e `athletes/` dependem só de `shared/`.
- `tests.md` §1: cobertura mínima de 80% no frontend.
- `tests.md` §4 a §6: cada teste limpa `sessionStorage` e remove `data-theme`; dublês só para `matchMedia` e para o armazenamento bloqueado; um conceito por teste.

Desvios: apenas o da skill `react`, descrito acima.
</rules>

<requirements>
- RF1 a RF4: o cabeçalho exibe, junto à navegação, um botão só com ícone, que alterna entre claro e escuro. A lua e "Ativar tema escuro" aparecem no tema claro; o sol e "Ativar tema claro", no escuro.
- RF5: o botão continua disponível durante o carregamento e a falha de uma tela.
- RF6 a RF8: sem escolha na aba, vale o tema do sistema operacional, inclusive quando ele muda com a aplicação aberta; sem preferência informada, vale o claro.
- RF9 a RF11: a escolha prevalece sobre o sistema, é mantida ao navegar e recarregar e vale só para a aba.
- RF12: a página já aparece no tema correto, inclusive no fundo ainda vazio.
- RF13: com o armazenamento bloqueado, o botão continua alternando até a recarga, sem exibir erro.
- RF18: a troca preserva a página da listagem, o foco, o diálogo aberto e os dados preenchidos, e nada é buscado de novo no servidor.
- RF19: a interface inteira muda de uma só vez, sem transições em andamento.
- Requisito de UI/UX do PRD: área de toque do botão de pelo menos 44 × 44 px.
- Requisito de privacidade do PRD: a preferência não é enviada ao servidor nem registrada em logs.
</requirements>

## Subtarefas

- [ ] 2.1 Criar `types/theme.ts`, `lib/themeChoice.ts` e `lib/systemTheme.ts`, com o auxiliar `test/systemThemeStub.ts` e os testes TU-01 a TU-05.
- [ ] 2.2 Criar `lib/applyTheme.ts`, com o TU-06.
- [ ] 2.3 Criar `hooks/useTheme.ts`, com os testes TU-07 a TU-10.
- [ ] 2.4 Acrescentar ao `index.html` a `<meta name="color-scheme">` e o script inicial, nessa ordem, antes do `<title>`, com os testes TI-01 e TI-02.
- [ ] 2.5 Acrescentar a variante `icon` a `BUTTON_CLASSES`, passando o `px-4` da base para as variantes com texto.
- [ ] 2.6 Criar `lib/themeMessages.ts`, `MoonIcon`, `SunIcon` e `ThemeToggle`, com os testes TU-11 e TU-12.
- [ ] 2.7 Colocar o `ThemeToggle` no `AppLayout`, à direita da navegação, com os testes TI-03 a TI-06.
- [ ] 2.8 Criar `e2e/tests/support/theme.ts` e o E2E-04 em `e2e/tests/theme.spec.ts`.
- [ ] 2.9 Executar `npm run typecheck && npm run lint && npm run test:coverage` em `frontend/` e `npm run typecheck && npm test` em `e2e/`, garantindo que tudo passa e que a cobertura é de no mínimo 80%.

## Detalhes de implementação

Consulte no `techspec.md`:

- "Visão dos componentes": tabela de **Novos** (módulo `frontend/src/theme/`), linhas de `index.html`, `AppLayout` e `buttonClasses.ts` em **Modificados** e o fluxo de dados.
- "Principais interfaces": assinaturas, `useTheme` e comportamento de `applyTheme`.
- "Modelos de dados": contrato de `sdd-finance:theme`, atributos do `<html>`, "Script inicial" e "Estados de `ThemeToggle`".
- "Pontos de integração": tratamento de falhas de `sessionStorage` e `matchMedia`.
- "Testes de unidade" e "Testes de integração": notas sobre dublês, isolamento e jsdom.
- "Testes E2E": nota sobre como ler o fundo no E2E-04.
- "Sequenciamento do desenvolvimento" → passos 4 a 6 da "Ordem de construção".
- "Riscos conhecidos": regra repetida no `index.html` e no módulo.

Pontos de atenção:

- **`matchMedia` do jsdom.** Ele devolve sempre claro e muda se houver `<meta name="color-scheme">` no documento. Todo teste de tema escuro usa o `systemThemeStub`.
- **Script real nos testes.** TI-01 e TI-02 importam o `index.html` com `?raw` e executam o script que está nele, sem cópia.
- **Escolha no E2E-04.** O cenário "por escolha, com o sistema claro" recarrega a página com a escolha já guardada na aba e `src/main.tsx` retido.

## Critérios de aceitação relacionados

- CA-01
- CA-02
- CA-03
- CA-04
- CA-05
- CA-06
- CA-09
- CA-10
- CA-14
- CA-15
- CA-16
- CA-17
- CA-18
- CA-19

## Testes da tarefa

### Testes de unidade

- [ ] TU-01 — Escolha salva é lida de volta
- [ ] TU-02 — Valor desconhecido é ignorado
- [ ] TU-03 — Armazenamento bloqueado não gera erro
- [ ] TU-04 — Tema do sistema é traduzido
- [ ] TU-05 — Mudança do sistema é avisada até o cancelamento
- [ ] TU-06 — Tema é aplicado sem transições
- [ ] TU-07 — Sem escolha, o hook segue o sistema
- [ ] TU-08 — A escolha prevalece sobre o sistema
- [ ] TU-09 — O hook alterna nos dois sentidos
- [ ] TU-10 — O hook alterna com o armazenamento bloqueado
- [ ] TU-11 — Nome do botão acompanha o tema
- [ ] TU-12 — Teclado aciona o botão

### Testes de integração

- [ ] TI-01 — Script inicial e `useTheme` escolhem o mesmo tema
- [ ] TI-02 — Script inicial tolera armazenamento bloqueado
- [ ] TI-03 — Botão disponível quando a listagem falha
- [ ] TI-04 — Botão disponível durante o carregamento e a falha da tela
- [ ] TI-05 — Trocar o tema preserva a página da listagem
- [ ] TI-06 — Mudança do sistema preserva o formulário

### Testes E2E

- [ ] E2E-04 — Página ainda vazia já nasce no tema certo

## Arquivos relevantes

- `frontend/src/theme/types/theme.ts` (novo)
- `frontend/src/theme/lib/{themeChoice,systemTheme,applyTheme,themeMessages}.ts` (novos)
- `frontend/src/theme/hooks/useTheme.ts` (novo)
- `frontend/src/theme/components/{ThemeToggle,MoonIcon,SunIcon}.tsx` (novos)
- `frontend/src/theme/test/…` (novos, incluindo `systemThemeStub.ts`)
- `frontend/index.html` (modificado)
- `frontend/src/app/AppLayout.tsx` (modificado)
- `frontend/src/shared/lib/buttonClasses.ts` (movido na tarefa 1.0, modificado aqui)
- `frontend/src/index.css` (tokens e regra de `data-theme-switching` criados na tarefa 1.0)
- `frontend/src/app/test/AppRoutes.test.tsx` (referência para TI-03 a TI-06)
- `e2e/tests/theme.spec.ts` (novo)
- `e2e/tests/support/theme.ts` (novo)
