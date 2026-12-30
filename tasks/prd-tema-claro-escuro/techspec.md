# Especificação técnica

## Resumo

Esta especificação implementa o PRD [`prd.md`](prd.md) somente no `frontend/`, sem dependências novas. O tema vigente fica no atributo `data-theme` do `<html>` (`light` ou `dark`). As cores deixam de ser escritas direto nos componentes e passam a **tokens semânticos** do Tailwind (`bg-surface`, `text-ink-muted`), com os valores claro e escuro definidos apenas em `src/index.css`. Os valores claros são os atuais, então o tema claro não muda (RF16).

Um novo módulo `src/theme/` concentra a regra: o hook `useTheme` combina a escolha guardada em `sessionStorage` com a preferência do sistema (`matchMedia`), e `ThemeToggle` é o botão do cabeçalho. Para que o tema errado nunca apareça no carregamento (RF12), um script curto no `<head>` do `index.html` define `data-theme` antes da primeira pintura. A troca desliga as transições de cor durante um instante, porque os botões atuais animam cores por 150 ms, o que violaria RF19. A implementação começa por um teste que fixa as cores atuais, segue com a migração para tokens e só depois adiciona o tema escuro e o botão.

As premissas de maior risco foram verificadas em um protótipo descartável, fora do repositório. Os resultados estão em “Principais decisões”.

## Arquitetura do sistema

### Visão dos componentes

**Novos: módulo `frontend/src/theme/`**

| Componente | Função |
| --- | --- |
| `types/theme.ts` | União `Theme = "light" \| "dark"`. |
| `lib/themeChoice.ts` | Lê e grava a escolha em `sessionStorage`. Ignora valores desconhecidos e absorve o bloqueio do armazenamento (RF10, RF11, RF13). |
| `lib/systemTheme.ts` | Lê `prefers-color-scheme` e avisa quando muda (RF6 a RF8). |
| `lib/applyTheme.ts` | Escreve `data-theme` no `<html>` com as transições suspensas (RF19). |
| `lib/themeMessages.ts` | Nomes acessíveis do botão por tema (RF4). |
| `hooks/useTheme.ts` | Regra central: `tema = escolha ?? sistema`. Expõe `theme` e `toggleTheme`. |
| `components/ThemeToggle.tsx` | Botão de ícone do cabeçalho (RF1 a RF4). |
| `components/MoonIcon.tsx`, `components/SunIcon.tsx` | SVG inline com `currentColor` e `aria-hidden="true"`. |

**Modificados**

| Componente | Mudança |
| --- | --- |
| `index.html` | `<meta name="color-scheme" content="light dark">` e o script inicial, nessa ordem, antes do `<title>` e do CSS. |
| `src/index.css` | Tokens em `@theme`, valores escuros em `:root[data-theme="dark"]`, `color-scheme` por tema e a regra que suspende transições. |
| `app/AppLayout.tsx` | Agrupa `nav` e `ThemeToggle` à direita do cabeçalho, nessa ordem; cores por token. |
| `athletes/lib/buttonClasses.ts` → `shared/lib/buttonClasses.ts` | Movido, porque passa a ser usado por dois módulos. Ganha a variante `icon`; o espaçamento `px-4` sai da base e fica nas variantes com texto. |
| `athletes/components/AthleteAvatar.tsx` | Passa de `<img>` para SVG inline com `fill-avatar` e `fill-avatar-figure`. `assets/athlete-avatar.svg` é removido. |
| `athletes/lib/fieldClasses.ts`, `app/ScreenErrorBoundary.tsx` e os componentes de `athletes/` com cor | Troca das classes de paleta pelos tokens, sem mudar marcação nem comportamento. |

**Relacionamentos e fluxo de dados**

```text
carregamento:  index.html (script) ── sessionStorage ?? matchMedia ──► <html data-theme>
                                                                            │
execução:      ThemeToggle ─► useTheme ─► applyTheme ───────────────────────┤
                                 ▲  └──► sessionStorage (só ao acionar)     ▼
                 matchMedia "change" (sistema)              index.css: tokens ─► utilitários
```

- `app/` depende de `theme/`; `theme/` e `athletes/` dependem só de `shared/`. O módulo `athletes/` não conhece o tema: ele usa apenas nomes de token.
- O estado fica em `ThemeToggle`, único consumidor. Trocar o tema renderiza de novo só o botão. A listagem, o diálogo e o formulário não são renderizados nem buscam dados (RF18).
- `ThemeToggle` fica em `AppLayout`, fora do `Suspense` e do `ScreenErrorBoundary`. Por isso continua disponível durante o carregamento e a falha de uma tela (RF5). Com um diálogo aberto, o `<dialog>` nativo já deixa o cabeçalho inerte.

## Design de implementação

### Principais interfaces

```ts
export type Theme = "light" | "dark";

export function readThemeChoice(): Theme | null;
export function saveThemeChoice(theme: Theme): void;

export function readSystemTheme(): Theme;
export function subscribeToSystemTheme(onChange: () => void): () => void;

export function applyTheme(theme: Theme): void;
```

```ts
export function useTheme() {
  const [choice, setChoice] = useState(readThemeChoice);
  const systemTheme = useSyncExternalStore(subscribeToSystemTheme, readSystemTheme);
  const theme = choice ?? systemTheme;
  useLayoutEffect(() => applyTheme(theme), [theme]);
  const toggleTheme = () => {
    const next = OPPOSITE_THEME[theme];
    saveThemeChoice(next);
    setChoice(next);
  };
  return { theme, toggleTheme };
}
```

- `useLayoutEffect` faz o ícone e o `data-theme` mudarem no mesmo quadro. O efeito sincroniza com algo externo ao React (o `<html>`), como a regra 3 da skill `react` permite.
- A escolha fica também em estado do React. Com o armazenamento bloqueado, o botão continua alternando até a recarga (RF13).
- `applyTheme` não faz nada se o tema já é o vigente. Caso contrário: liga `data-theme-switching`, muda `data-theme`, força o cálculo de estilo com `getBoundingClientRect()` e desliga `data-theme-switching`.

### Modelos de dados

Não há contrato JSON, entidade nem mudança no banco. Os contratos são os três abaixo.

#### `sdd-finance:theme` — escolha do usuário em `sessionStorage`

| Campo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| valor | `"light"` \| `"dark"` | não | Tema escolhido na aba. Gravado somente quando o botão é acionado. |

```text
sessionStorage["sdd-finance:theme"] = "dark"
```

> **Ausência, valor desconhecido ou armazenamento bloqueado:** equivalem a “sem escolha”, e vale o tema do sistema. Nenhum erro é exibido nem registrado.

#### `<html>` — tema vigente

| Atributo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `data-theme` | `"light"` \| `"dark"` | sim | Tema em vigor. Escrito pelo script inicial e, depois, por `applyTheme`. Sem ele, valem os tokens claros. |
| `data-theme-switching` | presença | não | Existe só durante `applyTheme`. Desliga as transições de todos os elementos, `::before`, `::after` e `::backdrop`. |

```text
<html lang="pt-BR" data-theme="dark">
```

**Script inicial (`index.html`).** Script clássico, inline e síncrono. Ele aplica a mesma regra de `useTheme`: escolha válida ou, na falta dela, `matchMedia("(prefers-color-scheme: dark)")`. A leitura do armazenamento fica em `try/catch`. O resultado vai para `data-theme` e para o `content` da `<meta name="color-scheme">`, que define a cor do fundo antes de o CSS chegar. A regra e a chave ficam repetidas no script e no módulo; TI-01 garante que os dois concordam.

#### Tokens de cor — `src/index.css`

Declarados em `@theme` como `--color-<token>` (valor claro) e redefinidos em `:root[data-theme="dark"]`. O contraste é o do tema escuro, calculado a partir da paleta do Tailwind instalado.

| Token | Claro (atual) | Escuro | Uso | Contraste no escuro |
| --- | --- | --- | --- | --- |
| `canvas` | `slate-50` | `slate-950` | Fundo da página | — |
| `surface` | `white` | `slate-900` | Cabeçalho, tabela, cartões, diálogos, campos, botões secundários | — |
| `surface-muted` | `slate-100` | `slate-800` | Cabeçalho da tabela, `hover` | — |
| `surface-edge` | `transparent` | `slate-700` | Contorno de tabela, cartões e diálogos | 1,95 com `canvas` |
| `scrim` | `slate-900` | `black` | Fundo do diálogo, com `/50` | — |
| `ink` | `slate-900` | `slate-100` | Texto principal | 16,3 em `surface` |
| `ink-soft` | `slate-700` | `slate-200` | Rótulos, navegação, texto de botão | 11,9 em `surface-muted` |
| `ink-muted` | `slate-600` | `slate-300` | Texto de apoio | 12,0 em `surface` |
| `line` | `slate-200` | `slate-800` | Divisórias | decorativo |
| `line-control` | `slate-300` | `slate-600` | Borda de botões | 2,4 (o texto ou ícone identifica) |
| `line-field` | `slate-500` | `slate-400` | Borda de campos | 6,8 em `surface` |
| `accent` | `emerald-800` | `emerald-700` | Ação principal, item atual da navegação | 5,4 com texto branco; 3,3 em `surface` |
| `accent-hover` | `emerald-900` | `emerald-800` | `hover` da ação principal | 7,6 com texto branco |
| `focus` | `emerald-700` | `emerald-400` | Indicador de foco | 9,2 em `surface` |
| `danger` | `red-700` | `red-400` | Texto de “Excluir”, borda de campo inválido | 6,2 em `surface`; 5,6 em `danger-surface` |
| `danger-surface` | `red-50` | `red-950` | `hover` de “Excluir”, fundo da mensagem de erro | — |
| `danger-line` | `red-300` | `red-800` | Borda de “Excluir” e da mensagem de erro | decorativo |
| `destructive` | `red-700` | `red-600` | Botão “Excluir atleta” | 4,8 com texto branco |
| `destructive-hover` | `red-800` | `red-700` | `hover` de “Excluir atleta” | 6,4 com texto branco |
| `error` | `red-800` | `red-300` | Mensagens de erro no texto | 9,3 em `surface` |
| `error-strong` | `red-900` | `red-100` | Texto da mensagem de erro | 13,2 em `danger-surface` |
| `success` | `emerald-900` | `emerald-100` | Texto da mensagem de sucesso | 13,3 em `success-surface` |
| `success-surface` | `emerald-50` | `emerald-950` | Fundo da mensagem de sucesso | — |
| `success-line` | `emerald-300` | `emerald-700` | Borda da mensagem de sucesso | 3,8 em `canvas` |
| `avatar` | `#e2e8f0` | `slate-700` | Fundo do avatar | decorativo |
| `avatar-figure` | `#64748b` | `slate-400` | Figura do avatar | 3,9 com `avatar` |

- O avatar mantém os hexadecimais atuais porque o `slate-500` do Tailwind 4 difere levemente de `#64748b`.
- `text-white` continua literal sobre `accent` e `destructive`: é branco nos dois temas.
- `surface-edge` é aplicado com `ring-1` junto às sombras de tabela, cartões e diálogos. Não ocupa espaço e é invisível no claro.
- `:root` recebe `color-scheme: light` ou `dark`, o que faz barras de rolagem e a lista de Posição acompanharem o tema (RF15). No escuro, `:root` recebe também `background-color: var(--color-canvas)`, para a área além da página. No claro o fundo continua como hoje.
- Os tokens usam `@theme`, e não `@theme inline`. Com `inline`, o utilitário receberia o valor claro já resolvido, e redefinir `--color-<token>` não teria efeito.

#### Estados de `ThemeToggle`

| Tema atual | Ícone | Nome acessível | Ao acionar |
| --- | --- | --- | --- |
| `light` | lua | “Ativar tema escuro” | `dark` |
| `dark` | sol | “Ativar tema claro” | `light` |

`<button type="button">` com `aria-label` e a variante `icon` de `BUTTON_CLASSES`: 44 × 44 px, borda `line-control`, fundo `surface`, ícone `ink-soft` e foco `focus`. Sem `aria-pressed`, porque o nome já descreve a ação; usar os dois daria informação contraditória ao leitor de tela.

### Endpoints da API (se aplicável)

Não aplicável: nenhum endpoint é criado, alterado ou chamado.

## Pontos de integração

Não há integração externa. As APIs do navegador usadas são:

| API | Falha possível | Tratamento |
| --- | --- | --- |
| `sessionStorage` | Lança `SecurityError` no acesso ou erro de cota na gravação | `try/catch` na leitura e na gravação; a escolha fica só em memória. |
| `matchMedia` | Navegador sem preferência informada | A consulta por `dark` devolve `false`, e vale o claro (RF7). |

## Abordagem de testes

A regra do tema fica em testes de unidade e de integração com Vitest e jsdom. O jsdom não processa o CSS, então cores, foco visível, layout e tempo de troca são verificados no E2E. Isso explica a proporção de E2E maior que a do cadastro de atletas. Cobertura mínima de 80%, conforme `tests.md`.

### Testes de unidade

| ID | Nome do caso de teste | Critérios de aceitação | Resultado esperado |
| --- | --- | --- | --- |
| TU-01 | Escolha salva é lida de volta | CA-06 | `saveThemeChoice("dark")` e depois `readThemeChoice()` devolvem `dark`; `localStorage` continua vazio. |
| TU-02 | Valor desconhecido é ignorado | CA-02 | Com `purple` guardado, `readThemeChoice()` devolve `null`. |
| TU-03 | Armazenamento bloqueado não gera erro | CA-10 | Com `sessionStorage` lançando `SecurityError`, a leitura devolve `null` e a gravação não lança. |
| TU-04 | Tema do sistema é traduzido | CA-02, CA-03 | Preferência escura devolve `dark`; clara ou não informada devolve `light`. |
| TU-05 | Mudança do sistema é avisada até o cancelamento | CA-04 | O ouvinte é chamado na mudança e deixa de ser chamado após cancelar. |
| TU-06 | Tema é aplicado sem transições | CA-01, CA-16 | No cálculo de estilo forçado, `data-theme-switching` está presente e `data-theme` já é o novo; ao final só resta `data-theme`. |
| TU-07 | Sem escolha, o hook segue o sistema | CA-02, CA-04 | O tema inicial é o do sistema e muda junto com ele. |
| TU-08 | A escolha prevalece sobre o sistema | CA-05 | Depois de `toggleTheme()`, mudanças do sistema não alteram o tema. |
| TU-09 | O hook alterna nos dois sentidos | CA-01 | Dois acionamentos voltam ao tema original, e `data-theme` acompanha. |
| TU-10 | O hook alterna com o armazenamento bloqueado | CA-10 | O tema muda a cada acionamento, sem erro. |
| TU-11 | Nome do botão acompanha o tema | CA-01, CA-18 | “Ativar tema escuro” no claro e “Ativar tema claro” no escuro; o ícone tem `aria-hidden="true"`. |
| TU-12 | Teclado aciona o botão | CA-19 | Enter e Espaço alternam o tema, e o foco permanece no botão. |

- **Dublês:** só `matchMedia` e, nos casos de bloqueio, `sessionStorage`. Um auxiliar em `theme/test/systemThemeStub.ts` cria a preferência inicial e dispara mudanças.
- **Isolamento:** cada teste limpa `sessionStorage` e remove `data-theme`. A configuração do Vitest desfaz os dublês, mas não limpa o armazenamento.
- **Atenção ao jsdom:** o `matchMedia` dele devolve sempre claro e muda se houver `<meta name="color-scheme">` no documento. Todo teste de tema escuro usa o dublê.

### Testes de integração

| ID | Nome do caso de teste | Critérios de aceitação | Resultado esperado |
| --- | --- | --- | --- |
| TI-01 | Script inicial e `useTheme` escolhem o mesmo tema | CA-02, CA-03, CA-05, CA-06, CA-09 | Para cada par de sistema (claro, escuro) e escolha (nenhuma, clara, escura, inválida), o `data-theme` do script é igual ao tema do hook. |
| TI-02 | Script inicial tolera armazenamento bloqueado | CA-10 | Vale o tema do sistema, sem erro. |
| TI-03 | Botão disponível quando a listagem falha | CA-17 | Com o serviço rejeitando, o alerta aparece e o botão alterna o tema. |
| TI-04 | Botão disponível durante o carregamento e a falha da tela | CA-17 | O botão aparece com a tela pendente e quando ela lança erro na renderização. |
| TI-05 | Trocar o tema preserva a página da listagem | CA-14 | Na página 2, o acionamento mantém “Página 2 de 3”, os mesmos atletas e o foco no botão; `athletesService.list` não é chamado de novo. |
| TI-06 | Mudança do sistema preserva o formulário | CA-15 | Com “Ana Lima” preenchido, o diálogo continua aberto, com o valor, no novo tema. |

- TI-01 e TI-02 importam o `index.html` com `?raw` e executam o script real, sem cópia.
- TI-03 a TI-06 renderizam `AppRoutes` com `athletesService` simulado, como em `app/test/AppRoutes.test.tsx`.
- **Testes existentes:** `athleteRow.test.tsx` e `athletesScreenList.test.tsx` localizam o avatar por `querySelector("img")` e passam a usar `svg`. A verificação (oculto para tecnologias assistivas) continua a mesma. No protótipo, os outros 106 testes passaram sem mudança.

### Testes E2E

| ID | Nome do caso de teste | Critérios de aceitação | Resultado esperado |
| --- | --- | --- | --- |
| E2E-01 | Jornada principal: trocar, navegar e recarregar | CA-01, CA-06 | O tema passa ao escuro e continua nele após navegar pelo menu e recarregar; um novo acionamento volta ao claro. |
| E2E-02 | Tema do sistema é seguido com a aplicação aberta | CA-02, CA-04 | Abre no escuro com o sistema escuro. Com a página rolada, a mudança do sistema troca o tema e mantém a rolagem. |
| E2E-03 | Escolha vale só para a aba | CA-07, CA-08 | Outra aba do mesmo contexto mantém o tema do sistema; fechar a aba e abrir uma nova também volta a ele. |
| E2E-04 | Página ainda vazia já nasce no tema certo | CA-09 | Com `src/main.tsx` retido, o fundo é escuro quando o tema vem do sistema e quando vem da escolha com o sistema claro. |
| E2E-05 | Acessibilidade em cada tema | CA-11, CA-13, CA-20 | Zero violações críticas ou sérias na listagem, no estado vazio, no erro ao carregar, no cadastro com erros, na alteração, na exclusão e na mensagem de sucesso. |
| E2E-06 | Tema claro mantém as cores atuais | CA-12 | As cores computadas são iguais às capturadas antes da migração. |
| E2E-07 | Tema escuro alcança todos os elementos | CA-11, CA-13 | As cores computadas são as da tabela de tokens; o campo Posição tem `color-scheme` escuro. |
| E2E-08 | Interface inteira muda em até 100 ms | CA-16 | Com 10 atletas, dois quadros após o acionamento: tempo de até 100 ms, cores finais aplicadas e `document.getAnimations()` vazio. |
| E2E-09 | Botão usado só com o teclado | CA-18, CA-19 | Tab alcança o botão depois do menu, com contorno visível nos dois temas; Enter e Espaço alternam; o papel e o nome estão corretos. |
| E2E-10 | Cabeçalho em 360 px | CA-21 | Nome, navegação e botão inteiros na tela, sem rolagem horizontal; botão com pelo menos 44 × 44 px. |
| E2E-11 | Botão inacessível com diálogo aberto | — (RF5) | Com o cadastro aberto, o botão não recebe foco, e um clique na posição dele não muda o tema. |
| E2E-12 | Botão identificável em alto contraste | — (Acessibilidade do PRD) | Com `forcedColors: "active"`, o botão mantém borda e ícone com cor diferente do fundo. |

- **Execução:** Playwright no servidor de desenvolvimento, como hoje. O tema do sistema é simulado com `page.emulateMedia({ colorScheme })`. O padrão do Playwright é `light`, então os testes existentes continuam no claro.
- **E2E-04:** o fundo é lido pela cor de sistema `Canvas` em um elemento temporário. `getComputedStyle(...).colorScheme` não serve, porque devolve `normal` quando o tema vem da `<meta>`.
- **E2E-05:** os estados vazio e de erro são criados com `page.route` na consulta da listagem, porque o banco é compartilhado. Os demais usam a fixture `athletes`.
- **E2E-06 e E2E-07:** usam a mesma lista de elementos (`support/palette.ts`), com uma coluna de valores por tema.
- **Organização:** `theme.spec.ts` (comportamento) e `themeAppearance.spec.ts` (aparência), com auxiliares em `support/theme.ts` e `support/palette.ts`, todos com até 100 linhas.

**Verificações de QA, fora da suíte**

1. CA-09 no build de produção (`npm run build` e `npm run preview`), com o CSS e o JavaScript atrasados.
2. CA-12 por comparação visual com a versão anterior, em 360 px e em 1.280 px, em todos os estados de RF14.
3. Contraste de bordas, ícones e foco nos dois temas, a lista de Posição aberta e as barras de rolagem.
4. CA-18 com um leitor de tela real, se houver um disponível no ambiente.

## Sequenciamento do desenvolvimento

### Ordem de construção

1. **Fixar o tema claro atual.** Criar `support/palette.ts` e E2E-06 contra o código sem alterações. Vem primeiro porque é a proteção da migração.
2. **Migrar para tokens.** Declarar em `index.css` somente os valores claros, trocar as classes nos componentes, mover `buttonClasses.ts` e converter o avatar. E2E-06 e a suíte existente devem passar. Ao final, uma busca por classes `slate-`, `red-`, `emerald-` e `bg-white` em `src/` só pode encontrar resultados em `index.css`.
3. **Adicionar o tema escuro.** Valores escuros, `color-scheme`, contorno das superfícies e regra de suspensão de transições. E2E-07 pode definir `data-theme` diretamente até o botão existir.
4. **Criar a regra do tema.** `types/`, `lib/` e `useTheme`, com TU-01 a TU-10. Independe dos passos 2 e 3.
5. **Script inicial.** `index.html`, com TI-01, TI-02 e E2E-04. Depende do passo 4, por causa do contrato.
6. **Botão no cabeçalho.** Variante `icon`, ícones, `ThemeToggle` e `AppLayout`, com TU-11, TU-12 e TI-03 a TI-06. Depende dos passos 2 a 4.
7. **Demais E2E e documentação.** E2E-01 a E2E-03, E2E-05 e E2E-08 a E2E-12. Registrar no `CLAUDE.md` que as cores do frontend vêm dos tokens de `index.css`, para que as próximas telas nasçam com os dois temas.

Validação final: `npm run typecheck && npm run lint && npm run test:coverage` em `frontend/` e `npm test` em `e2e/`.

### Dependências técnicas

- Nenhum pacote novo. `@axe-core/playwright` já está em `e2e/`.
- Docker e JDK 27 para os E2E, como hoje.
- Nenhum bloqueio externo e nenhuma dependência do backend.

## Monitoramento e observabilidade

Não aplicável. A troca de tema acontece só no navegador, e o PRD proíbe enviá-la ao servidor ou registrá-la em logs. O frontend não tem ferramenta de telemetria, e esta funcionalidade não adiciona uma. As falhas de armazenamento são esperadas e tratadas em silêncio (RF13).

## Considerações técnicas

### Principais decisões

- **Tokens semânticos em vez da variante `dark:` (decisão do usuário).** A paleta fica em um só arquivo, e telas novas ganham o tema escuro automaticamente. O custo é trocar as classes nos arquivos com cor. *Descartado:* `dark:` em cada classe, que espalha a paleta e permite esquecer pares.
- **`data-theme` sempre resolvido por JavaScript.** CSS, testes e hook leem um único valor. *Descartado:* `prefers-color-scheme` ou `light-dark()` só em CSS, porque a mudança do sistema não passaria por `applyTheme`, e as transições dos botões apareceriam.
- **Script inline no `<head>`.** Funciona antes do CSS e sem requisição extra. *Descartado:* arquivo externo, que atrasaria a primeira pintura, e definir o tema só no React, que mostraria o tema errado.
- **Suspender as transições na troca.** Sem isso, o protótipo registrou 45 animações em andamento e botões ainda na cor antiga dois quadros depois. Com a suspensão, nenhuma animação e a cor final já aplicada. *Descartado:* remover `transition-colors`, que mudaria o `hover` atual.
- **Hook sem Context.** Só o botão usa o tema em JavaScript. Se surgir um segundo consumidor, o estado sobe para um `ThemeProvider`, como prevê a regra 16 da skill `react`.
- **`sessionStorage`.** Dura o tempo da aba, sobrevive à recarga e é isolado entre abas, exatamente o que RF10 e RF11 pedem.
- **Avatar em SVG inline.** Um SVG em `<img>` não enxerga os tokens da página, e o Safari ainda não aplica o `color-scheme` da página a imagens SVG de forma confiável.
- **Ícones próprios.** São dois desenhos simples; uma biblioteca de ícones não se justifica.
- **Ação principal em `emerald-700` com texto branco no escuro (decisão do usuário).** É a opção mais próxima do botão atual.
- **E2E em desenvolvimento e QA no build para o carregamento (decisão do usuário).** Evita um segundo servidor na suíte.
- **Cores computadas em vez de screenshots versionados (decisão do usuário).** São estáveis entre máquinas e não exigem regravar imagens.

**O que o protótipo confirmou (Chromium, API simulada)**

| Premissa | Resultado |
| --- | --- |
| Tema errado nunca pintado, com CSS e JavaScript retidos | Confirmado no build e em desenvolvimento, com o tema vindo do sistema e da escolha |
| Tema claro preservado com os tokens | Diferença zero em 5 dos 6 estados comparados; no cadastro, 7 pixels com variação de 1 em 255 |
| Acessibilidade nos dois temas | Nenhuma violação de axe em listagem, vazio, erro, cadastro com erros, exclusão e sucesso |
| Custo da troca com 10 atletas | 2,5 ms de cálculo de estilo; 13 ms até dois quadros |
| Contrato entre o script e o hook | Os 5 pares de sistema e escolha testados concordaram |

O protótipo não incluiu o botão, a alteração de atleta nem o alto contraste. A borda `danger-line` escura foi suavizada de `red-700` para `red-800` depois das capturas. Esses pontos dependem dos testes da implementação.

### Riscos conhecidos

- **Regra repetida no `index.html` e no módulo.** Uma mudança em só um dos lados mostraria o tema errado no carregamento. *Mitigação:* TI-01 executa o script real.
- **Política de segurança de conteúdo (CSP) futura.** Hoje não há nenhuma. Uma política restritiva bloquearia o script inline. *Mitigação:* autorizar o script por hash quando a hospedagem for definida.
- **Uso futuro de cores fixas.** Uma tela nova com `bg-white` ficaria presa ao tema claro. *Mitigação:* registro no `CLAUDE.md`, busca do passo 2 e revisão de código.
- **Medição de 100 ms em máquina lenta.** *Mitigação:* medir dentro da página, sem o tempo do Playwright; a folga medida é de cerca de 7 vezes.
- **Firefox e Safari.** A suíte só roda no Chromium. *Mitigação:* usar apenas recursos amplamente disponíveis e conferir manualmente no QA quando houver acesso a esses navegadores.
- **Tom do fundo antes do CSS.** Antes de o CSS chegar, o fundo escuro é o do navegador (`rgb(18, 18, 18)` no Chromium), e não `slate-950`. Não é o outro tema, e no build a página só é pintada depois do CSS.
- **Posição do link “Atletas”.** O link se desloca para a esquerda para dar lugar ao botão. É consequência direta de RF1, e a comparação de CA-12 deve considerá-la.

### Conformidade com o AGENTS.md e as rules

O projeto usa `.claude/CLAUDE.md` no papel de `AGENTS.md`, e as rules ficam em `.claude/rules/`. Foram lidos o `CLAUDE.md`, `code-standarts.md`, `folder-structure.md`, `tests.md`, `java.md`, `spring.md` e `spring-infrastructure.md`. As três últimas não se aplicam, porque o backend não muda.

- **`code-standarts.md`:** sem comentários; arquivos de até 100 linhas e funções de até 30; sem linhas em branco dentro de funções; união `Theme` em vez de texto livre; constantes para a chave, a consulta de mídia, os atributos e os textos.
- **`folder-structure.md`:** módulo próprio em `src/theme/`. `buttonClasses.ts` vai para `shared/lib/` somente agora, quando um segundo módulo passa a usá-lo; `fieldClasses.ts` continua em `athletes/`.
- **`tests.md`:** cobertura mínima de 80%, FIRST, um conceito por teste e E2E em `e2e/`. O script do `index.html` fica fora da medição de cobertura, mas é executado por TI-01 e TI-02.
- **`CLAUDE.md`:** sem segredos nem variáveis de ambiente novas; verificação final com os comandos do projeto.

### Conformidade com skills

| Skill | Aplicação | Desvios e justificativas |
| --- | --- | --- |
| `react` | Obrigatória para todo o código em `frontend/`: componentes de até 30 linhas, props explícitas, lógica em hook, `aria-*`, Tailwind e estado perto de quem usa. | A regra 9 pede estilo só com Tailwind. `index.css` continua sendo o único CSS e recebe tokens e regras globais, não estilos de componente. |
| `impeccable` | Recomendada na revisão visual do tema escuro, no modo *Operate*. | O projeto não tem `PRODUCT.md` nem `DESIGN.md`; a skill serve só de orientação, sem criá-los. As regras da skill `react` prevalecem. |

### Arquivos relevantes e dependentes

**Novos**

- `frontend/src/theme/types/theme.ts`
- `frontend/src/theme/lib/{themeChoice,systemTheme,applyTheme,themeMessages}.ts`
- `frontend/src/theme/hooks/useTheme.ts`
- `frontend/src/theme/components/{ThemeToggle,MoonIcon,SunIcon}.tsx`
- `frontend/src/theme/test/` (testes e `systemThemeStub.ts`)
- `e2e/tests/theme.spec.ts`, `e2e/tests/themeAppearance.spec.ts`
- `e2e/tests/support/{theme,palette}.ts`

**Modificados**

- `frontend/index.html`, `frontend/src/index.css`
- `frontend/src/app/{AppLayout,ScreenErrorBoundary}.tsx`
- `frontend/src/athletes/lib/buttonClasses.ts` → `frontend/src/shared/lib/buttonClasses.ts`
- `frontend/src/athletes/lib/fieldClasses.ts`
- Só a importação de `buttonClasses`: `AthleteFormActions`, `AthleteRowActions`, `DeleteAthleteActions` e `PageButton`, em `frontend/src/athletes/components/`
- Cores, na mesma pasta: `AthleteAvatar`, `AthleteRow`, `AthletesEmptyState`, `AthletesHeader`, `AthletesLoadError`, `AthletesLoading`, `AthletesPagination`, `AthletesTable`, `AthletesTableHead`, `DeleteAthleteDialog`, `DialogError`, `ModalDialog` e `StatusMessage`
- `frontend/src/athletes/test/{athleteRow,athletesScreenList}.test.tsx` (seletor do avatar)
- `.claude/CLAUDE.md` (convenção dos tokens)

**Removido**

- `frontend/src/athletes/assets/athlete-avatar.svg`

**Dependentes, sem mudança prevista**

- `frontend/src/main.tsx`, `frontend/src/app/{App,AppRoutes}.tsx`, `frontend/vite.config.ts`, `frontend/src/shared/test/setup.ts`
- `e2e/playwright.config.ts`, `e2e/tests/support/{athletes,checks,keyboard,screen}.ts`
- `tasks/prd-tema-claro-escuro/prd.md`: fonte dos requisitos (RF) e critérios (CA)

**Documentação consultada**

- [Tailwind CSS: Dark mode](https://tailwindcss.com/docs/dark-mode), [Theme variables](https://tailwindcss.com/docs/theme) e [Colors](https://tailwindcss.com/docs/colors)
- [web.dev: color-scheme e a tag meta](https://web.dev/articles/color-scheme)
- [MDN: sessionStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage) e [prefers-color-scheme](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-color-scheme)
- [WebKit 316640: `color-scheme` em SVG dentro de `<img>`](https://bugs.webkit.org/show_bug.cgi?id=316640)
