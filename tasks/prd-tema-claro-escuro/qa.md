# Relatório de QA — Tema claro e escuro

As evidências estão em [`evidences/`](evidences/).

## Resumo

- Data: 29/12/2026
- Status: **APROVADO**
- Total de critérios de aceitação: 21
- Critérios de aceitação atendidos: 21
- Bugs encontrados: 1 (corrigido, com teste de regressão, e incorporado à `main`)

## Ambiente

| Serviço | Onde | Como foi iniciado |
| --- | --- | --- |
| PostgreSQL 18 | `127.0.0.1:55433` | contêiner descartável `qa-tema-pg` |
| Backend | `http://localhost:3021` | `java -jar` do `bootJar` (JDK 27), sem Docker Compose |
| Frontend (desenvolvimento) | `http://localhost:5121` | `vite --port 5121 --strictPort`, com proxy para `:3021` |
| Frontend (build de produção) | `http://localhost:5123` | `vite build` e `vite preview` |
| Versão anterior ao tema (`4167fd6`) | `http://localhost:5122` | `vite preview`, para a comparação do CA-12 |
| Navegador | Chromium | Playwright de `e2e/`, pela suíte e por roteiros descartáveis |

Os serviços do QA rodaram em worktrees separadas, sem tocar em `backend/build` nem no `node_modules` usados pelos processos já abertos.

**Encerramento:** os quatro processos iniciados pelo QA foram encerrados com `SIGTERM`, o contêiner e o volume removidos, as duas worktrees removidas e as portas `3021`, `5121`, `5122`, `5123` e `55433` liberadas. O backend em `8080` e o Postgres do Docker Compose continuavam no ar. O Vite em `5173`, que estava no ar no início, **não estava mais rodando ao final**; o QA não o encerrou. O daemon do Gradle, anterior à execução, foi mantido.

## Critérios de aceitação verificados

`PASSOU` é o resultado final. Onde houve falha, o bug está indicado.

| ID | Critério de aceitação | Casos de teste | Status | Evidência |
|----|-----------------------|----------------|--------|-----------|
| CA-01 | O botão alterna a interface e o ícone nos dois sentidos | TU-06, TU-09, TU-11, E2E-01 | PASSOU | [claro](evidences/ca01-1-claro.png), [escuro](evidences/ca01-2-escuro.png), [claro de novo](evidences/ca01-3-claro-de-novo.png) |
| CA-02 | Sem escolha, vale o tema do sistema | TU-02, TU-04, TU-07, TI-01, E2E-02 | PASSOU | [sistema escuro](evidences/ca02-sistema-dark.png), [sistema claro](evidences/ca02-sistema-light.png) |
| CA-03 | Sem preferência informada, vale o claro | TU-04, TI-01 | PASSOU | [registro](evidences/comportamentos-revalidacao.txt) |
| CA-04 | Sem escolha, a mudança do sistema é seguida sem recarregar | TU-05, TU-07, E2E-02 | PASSOU | [antes](evidences/ca04-1-antes.png), [depois](evidences/ca04-2-depois.png) |
| CA-05 | A escolha prevalece na recarga e na mudança do sistema | TU-08, TI-01 | PASSOU | [captura](evidences/ca05-escolha-clara-sistema-escuro.png) |
| CA-06 | A escolha é mantida ao navegar e recarregar | TU-01, TI-01, E2E-01 | PASSOU (BUG-01) | [captura](evidences/ca06-apos-navegar-e-recarregar.png), [voltar](evidences/bug01-depois-voltar.png) |
| CA-07 | Uma nova aba volta a seguir o sistema | E2E-03 | PASSOU | [captura](evidences/ca07-nova-aba.png) |
| CA-08 | Trocar o tema em uma aba não afeta a outra | E2E-03 | PASSOU | [outra aba](evidences/ca08-outra-aba.png), [registro](evidences/fluxos-resultados.txt) |
| CA-09 | Nenhum momento do carregamento mostra o tema claro | TI-01, E2E-04 | PASSOU | [quadros](evidences/ca09-quadros-pintados.txt), [pelo sistema](evidences/ca09-sistema-escuro-quadro-2.png), [por escolha](evidences/ca09-escolha-escura-sistema-claro-quadro-2.png) |
| CA-10 | Com o armazenamento bloqueado, alterna sem erro | TU-03, TU-10, TI-02 | PASSOU | [claro](evidences/ca10-armazenamento-bloqueado-light.png), [escuro](evidences/ca10-armazenamento-bloqueado-dark.png) |
| CA-11 | Telas, diálogos, estados e lista de Posição legíveis no escuro | E2E-05, E2E-07 | PASSOU | `evidences/escuro-*.png`, [lista de Posição](evidences/lista-de-posicao-dark.png), [barra de rolagem](evidences/barra-de-rolagem-dark.png) |
| CA-12 | No claro, só o botão é diferente da versão anterior | E2E-06 | PASSOU | [diferença de pixels](evidences/ca12-diferenca-de-pixels.txt), [antes](evidences/antes-lista-1280.png), [depois](evidences/claro-lista-1280.png) |
| CA-13 | Ações, campo inválido e mensagens distinguíveis, sem depender só da cor | E2E-05, E2E-07 | PASSOU | [campo inválido](evidences/escuro-cadastro-com-erros-1280.png), [sucesso](evidences/escuro-mensagem-de-sucesso-1280.png), [erro](evidences/escuro-mensagem-de-erro-1280.png) |
| CA-14 | Na página 2, a troca preserva página, atletas e foco, sem consulta | TI-05 | PASSOU | [captura](evidences/ca14-pagina-2-apos-troca.png) |
| CA-15 | A mudança do sistema preserva o formulário preenchido | TI-06 | PASSOU | [captura](evidences/ca15-formulario-apos-mudanca-do-sistema.png) |
| CA-16 | Com 10 atletas, a troca leva até 100 ms | TU-06, E2E-08 | PASSOU | [captura](evidences/ca16-10-atletas-apos-troca.png) |
| CA-17 | Com o servidor indisponível, o botão continua funcionando | TI-03, TI-04 | PASSOU | [erro](evidences/ca17-servidor-parado-light.png), [após a troca](evidences/ca17-servidor-parado-light-apos-troca.png) |
| CA-18 | O botão é anunciado como botão, com o nome da ação | TU-11, E2E-09 | PASSOU (sem leitor de tela real) | [árvore de acessibilidade](evidences/ca18-arvore-de-acessibilidade.yml) |
| CA-19 | Tab, Enter e Espaço, com foco visível que permanece no botão | TU-12, E2E-09 | PASSOU | [claro](evidences/ca19-foco-light.png), [escuro](evidences/ca19-foco-dark.png) |
| CA-20 | Sem violações críticas ou sérias em cada tema | E2E-05 | PASSOU | [registro da suíte](#testes-e2e-executados) |
| CA-21 | Em 360 px, cabeçalho inteiro e sem rolagem horizontal | E2E-10 | PASSOU | [claro](evidences/ca21-360px-light.png), [escuro](evidences/ca21-360px-dark.png) |

Medições próprias, além da suíte:

- **CA-09:** no build de produção, com o CSS atrasado 1,5 s e o JavaScript 3 s, todos os quadros pintados nos dois cenários escuros tiveram luminância média de até 30 (de 0 a 255). O controle no tema claro chegou a 255.
- **CA-12:** 26 comparações, em 360 e 1280 px, sem nenhum pixel diferente abaixo do cabeçalho. No cabeçalho, mudam apenas o botão e o deslocamento do link "Atletas".
- **CA-16:** no máximo 34 ms em 10 trocas, sem animações em andamento, também com a CPU 4 vezes mais lenta.
- **CA-10:** armazenamento bloqueado pela configuração do próprio Chromium, e não por dublê.
- **CA-17:** backend do QA realmente parado.

## Testes E2E executados

| ID | Fluxo | Resultado | Observações |
|----|-------|-----------|-------------|
| E2E-01 | Trocar, navegar e recarregar | PASSOU | |
| E2E-02 | Tema do sistema seguido com a aplicação aberta | PASSOU | |
| E2E-03 | Escolha vale só para a aba | PASSOU | |
| E2E-04 | Página ainda vazia já nasce no tema certo | PASSOU | 2 cenários |
| E2E-05 | Acessibilidade em cada tema | PASSOU | 7 estados em 2 temas |
| E2E-06 | Tema claro mantém as cores atuais | PASSOU | 11 estados |
| E2E-07 | Tema escuro alcança todos os elementos | PASSOU | 11 estados |
| E2E-08 | Interface inteira muda em até 100 ms | PASSOU | |
| E2E-09 | Botão usado só com o teclado | PASSOU | |
| E2E-10 | Cabeçalho em 360 px | PASSOU | nos 2 temas |
| E2E-11 | Botão inacessível com diálogo aberto | PASSOU | RF5 |
| E2E-12 | Botão identificável em alto contraste | PASSOU | nos 2 temas; [claro](evidences/alto-contraste-light.png), [escuro](evidences/alto-contraste-dark.png) |
| Atletas e `app.spec.ts` | Cadastro, falhas, teclado, axe e 360 px | PASSOU | sem regressão |

Suíte completa: 55 de 55, antes e depois da correção do BUG-01, contra o ambiente do QA (`E2E_BACKEND_PORT=3021 E2E_FRONTEND_PORT=5121 npm test`).

## Testes automatizados e cobertura

| Camada | ID | Resultado | Validação/comando | Observações |
|--------|----|-----------|-------------------|------------|
| Unidade | TU-01 a TU-12 | PASSOU | `npm run test:coverage` | `frontend/src/theme/test/` |
| Integração | TI-01 e TI-02 | PASSOU | `npm run test:coverage` | `initialScript.test.ts`, com o script real do `index.html` |
| Integração | TI-03 a TI-06 | PASSOU | `npm run test:coverage` | `AppTheme.test.tsx` e `AppThemeScreen.test.tsx` |
| Regressão | BUG-01 | PASSOU | `npm run test:coverage` | 2 casos em `useTheme.test.ts` |
| Tipos, lint e formato | — | PASSOU | `npm run typecheck`, `npm run lint`, `npm run format:check`, `typecheck` em `e2e/` | |
| Backend | — | NÃO APLICÁVEL | — | a funcionalidade não altera o backend |

- Frontend: 139 testes, nenhuma falha. Cobertura (v8): 98,90% de instruções, 95,02% de ramos, 100% de funções e de linhas.
- Meta do projeto: 80%.

## Acessibilidade

As telas são a listagem (com os estados de carregamento, vazio, erro e mensagens), o formulário de cadastro e alteração e a confirmação de exclusão, cada uma nos dois temas.

| Item | Listagem | Formulário | Confirmação de exclusão |
| --- | --- | --- | --- |
| Teclado (Tab, Enter, Esc) | OK | OK | OK |
| Elementos interativos com rótulos descritivos | OK | OK | OK |
| Imagens com texto alternativo apropriado | OK (avatar e ícones decorativos) | Sem imagens | Sem imagens |
| Contraste (axe, sem violações críticas ou sérias) | OK | OK | OK |
| Rótulos associados aos campos | Sem campos | OK | Sem campos |
| Mensagens de erro claras e acessíveis | OK | OK | OK |
| Tamanho de fonte (mínimo medido: 14 px) | OK | OK | OK |

- Contraste de ícones, bordas de campos e foco, medido à parte: no mínimo 4,7:1 no claro e 6,1:1 no escuro ([medições](evidences/contraste-bordas-icones-foco.txt)).
- Ordem de foco, Esc e retorno do foco nos diálogos, nos dois temas: [registro](evidences/teclado-dialogos.txt).

**Limites desta verificação:**

- Não houve teste com leitor de tela real. O CA-18 foi verificado pela árvore de acessibilidade.
- Apenas Chromium. Firefox e Safari não foram testados.
- A lista nativa de Posição aberta não pode ser capturada sem interface gráfica. Foram conferidos o `color-scheme` calculado das opções e a lista desenhada embutida.

## Visual e responsividade

Capturas de todos os estados em 360 e 1280 px, nos dois temas (`claro-*.png` e `escuro-*.png`), da versão anterior (`antes-*.png`) e, em 768 px, da listagem e do cadastro. Todos os estados também foram percorridos em 768 px: não houve rolagem horizontal em nenhuma largura, nem erro de JavaScript.

Nenhuma inconsistência introduzida pela funcionalidade.

## Bugs encontrados e corrigidos

| ID | Descrição | Severidade | Status | Correção | Teste de regressão | Evidência |
|----|-----------|------------|--------|----------|--------------------|-----------|
| BUG-01 | Ao usar Voltar ou Avançar do navegador, a página restaurada do cache exibia o tema que tinha ao ser deixada, ignorando a escolha feita depois na mesma aba (CA-06, RF9, RF10) | Média | Corrigido | `useTheme` relê a escolha no evento `pageshow` de página restaurada; com o armazenamento bloqueado, mantém a escolha em memória (`fix/tema_desatualizado_ao_voltar_no_historico`) | `useTheme.test.ts` (2 casos; o da escolha posterior falhava sem a correção) | antes: [registro](evidences/bug01-antes.txt), [voltar](evidences/bug01-antes-voltar.png), [avançar](evidences/bug01-antes-avancar.png); depois: [registro](evidences/bug01-depois.txt), [voltar](evidences/bug01-depois-voltar.png), [avançar](evidences/bug01-depois-avancar.png) |

**Como reproduzir o BUG-01 (antes da correção):** abrir a aplicação, carregá-la de novo na mesma aba (pela barra de endereço ou um favorito), acionar o botão e voltar no navegador.

A suíte não o revelava porque o Playwright desliga o cache de voltar e avançar por padrão. A reprodução religou esse cache.

Não foi medido se, na restauração, algum quadro com o tema anterior chega a ser pintado antes de a correção agir.

## Observações fora dos critérios

Não foram tratadas como bugs do PRD e não houve alteração:

- A borda do botão de tema (como a dos demais botões secundários) tem 1,49:1 no claro e 2,35:1 no escuro. O ícone identifica o controle (10,36:1 e 14,46:1), e a TechSpec já registrava a decisão.
- Em modo de alto contraste, o item atual do menu perde o destaque de fundo. O comportamento é anterior ao tema.
- Um endereço inexistente mostra a página em branco, sem cabeçalho e, portanto, sem o botão. O comportamento é anterior ao tema.

## Conclusão

**APROVADO.** Os 21 critérios de aceitação foram verificados e estão atendidos na `main`. O único bug apareceu em um caminho que nem o PRD nem a suíte exercitavam (voltar e avançar do navegador), foi corrigido na causa e tem teste de regressão. Ficam como pendências de verificação o leitor de tela real e os navegadores Firefox e Safari.
