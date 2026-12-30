# Documento de Requisitos do Produto (PRD)

## Visão geral

Hoje o frontend existe apenas em uma versão clara. Quem prefere interfaces escuras não tem como mudar a aparência, e a aplicação ignora a preferência que a pessoa já configurou no sistema operacional. Esta funcionalidade adiciona um **tema escuro** a todo o frontend e um **botão no cabeçalho**, presente em todas as telas, que alterna entre os temas claro e escuro.

Na primeira visita, a aplicação adota o tema do sistema operacional. A partir do momento em que o usuário aciona o botão, vale a escolha dele enquanto a aba estiver aberta. O público é toda pessoa que usa a aplicação, e o valor é deixar cada uma usar a aparência que prefere, com todas as telas, diálogos e mensagens legíveis e coerentes nos dois temas.

## Objetivos

- **Troca imediata:** o usuário muda o tema com 1 interação, a partir de qualquer tela, e a interface inteira muda em até 100 ms, sem recarregar a página.
- **Escolha respeitada:** depois que o usuário escolhe um tema, 100% das navegações e recargas na mesma aba mantêm esse tema.
- **Tema inicial correto:** 100% dos acessos sem escolha prévia usam o tema do sistema operacional, com 0 ocorrências de exibição momentânea do tema errado durante o carregamento.
- **Cobertura total:** 100% das telas, diálogos e estados listados em RF14 têm versão clara e escura, com 0 elementos ilegíveis ou presos ao outro tema.
- **Sem regressão:** o tema claro mantém a aparência atual. A única diferença visível é o novo botão no cabeçalho.
- **Acessibilidade:** 0 violações críticas ou sérias em verificação automatizada de acessibilidade, em cada um dos dois temas, e botão utilizável apenas com o teclado.
- **Qualidade:** cobertura de testes automatizados do frontend de pelo menos 80%, e a jornada principal (trocar o tema, navegar e recarregar) coberta por teste E2E.

## Histórias de usuário

Perfil principal: **usuário da aplicação** (hoje, o gestor do elenco). Perfil secundário: **usuário de tecnologias assistivas**, que usa teclado ou leitor de tela. Premissa: não há distinção de permissões, porque a aplicação ainda não tem autenticação.

- **US1:** Como usuário da aplicação, quero alternar entre os temas claro e escuro com um botão para usar a aparência que prefiro.
- **US2:** Como usuário da aplicação, quero que a primeira visita já use o tema do meu sistema operacional para não precisar ajustar nada.
- **US3:** Como usuário da aplicação, quero que o tema escolhido continue valendo enquanto navego e recarrego a página para não ter que escolher de novo.
- **US4:** Como usuário da aplicação, quero que todas as telas, diálogos e mensagens acompanhem o tema para ler e operar tudo com o mesmo conforto nos dois.
- **US5:** Como usuário de teclado ou leitor de tela, quero encontrar o botão, entender o que ele faz e acioná-lo sem mouse para trocar o tema com autonomia.

Casos de borda cobertos:

- **US6:** Como usuário da aplicação, quando o tema muda no meio de uma tarefa, quero continuar de onde estava, sem perder a página da listagem nem o que preenchi.
- **US7:** Como usuário da aplicação, quando meu navegador não informa uma preferência ou impede guardar a escolha, quero que a aplicação continue funcionando e que o botão ainda troque o tema.

## Principais funcionalidades

### F1. Botão de tema

Dá ao usuário o controle da aparência em qualquer ponto da aplicação.

- **RF1:** O cabeçalho exibe um botão de tema, junto à navegação, em todas as telas da aplicação. O botão mostra apenas um ícone, sem texto visível.
- **RF2:** Cada acionamento alterna entre dois temas: claro e escuro. Não há outras opções.
- **RF3:** O ícone representa o tema que será ativado: lua quando o tema atual é o claro, sol quando é o escuro.
- **RF4:** O nome acessível do botão descreve a ação e acompanha o tema atual: "Ativar tema escuro" no tema claro e "Ativar tema claro" no tema escuro.
- **RF5:** O botão continua disponível enquanto uma tela carrega e quando ela falha ao carregar. Com um diálogo aberto, o botão fica inacessível, como o restante da página.

### F2. Tema inicial e duração da escolha

Define qual tema vale em cada momento, para que o resultado seja previsível.

- **RF6:** Enquanto o usuário não acionar o botão na aba atual, a aplicação usa o tema configurado no sistema operacional.
- **RF7:** Se o navegador não informar uma preferência, a aplicação usa o tema claro.
- **RF8:** Se o usuário ainda não escolheu um tema e a preferência do sistema operacional muda com a aplicação aberta, a interface acompanha a mudança sem recarregar.
- **RF9:** Depois que o usuário aciona o botão, a escolha dele prevalece sobre o sistema operacional, inclusive se a preferência do sistema mudar em seguida.
- **RF10:** A escolha é mantida ao navegar entre telas e ao recarregar a página na mesma aba.
- **RF11:** A escolha vale somente para a aba em que foi feita e termina quando ela é fechada. Uma nova visita, em uma nova aba, volta a seguir RF6. Outras abas abertas não são afetadas.
- **RF12:** Ao abrir ou recarregar a aplicação, a página já aparece no tema correto, sem mostrar o outro tema em nenhum momento do carregamento, inclusive no fundo da página ainda vazia.
- **RF13:** Se o navegador impedir que a escolha seja guardada, o botão continua alternando o tema até a página ser recarregada, sem exibir erro.

### F3. Aparência coerente em todo o frontend

Garante que a troca de tema alcance tudo o que o usuário vê.

- **RF14:** Os dois temas cobrem todos os elementos do frontend:
  - estrutura: fundo da página, cabeçalho, nome da aplicação, navegação (item atual e demais itens) e botão de tema;
  - listagem de atletas: título, tabela, avatar, ações de cada linha e paginação;
  - estados da listagem: carregando, vazia e erro ao carregar;
  - diálogos: cadastro, alteração e exclusão, incluindo campos, rótulos, mensagens de validação, erros e o fundo que cobre a página;
  - mensagens de sucesso e de erro;
  - carregamento de tela e falha ao exibir uma tela.
- **RF15:** Os elementos desenhados pelo navegador, como a lista de opções de Posição e as barras de rolagem, também acompanham o tema.
- **RF16:** O tema claro mantém as cores e a aparência atuais.
- **RF17:** Os significados visuais existentes continuam distinguíveis nos dois temas: ação principal, ação destrutiva, sucesso, erro, campo inválido, item atual da navegação, foco e controle desabilitado.
- **RF18:** A troca de tema muda apenas a aparência. São preservados a página atual da listagem, a posição de rolagem, o foco, as mensagens visíveis, o diálogo aberto e os dados preenchidos, e nenhuma informação é buscada de novo no servidor.
- **RF19:** A interface inteira muda de uma só vez, em até 100 ms, sem partes que fiquem no tema anterior.

## Critérios de aceitação

- **CA-01 (US1, RF1–RF3):** Dada a listagem de atletas no tema claro, quando o usuário aciona o botão com a lua no cabeçalho, então a interface inteira passa ao tema escuro e o botão passa a mostrar o sol; ao acionar de novo, a interface volta ao tema claro e o botão volta a mostrar a lua.
- **CA-02 (US2, RF6):** Dado um sistema operacional configurado com tema escuro e nenhuma escolha feita, quando o usuário abre a aplicação, então ela aparece no tema escuro; com o sistema no tema claro, aparece no tema claro.
- **CA-03 (US7, RF7):** Dado um navegador que não informa preferência de tema, quando o usuário abre a aplicação, então ela aparece no tema claro.
- **CA-04 (US2, RF8):** Dado que o usuário ainda não acionou o botão, quando o sistema operacional muda de claro para escuro com a aplicação aberta, então a interface passa ao tema escuro sem recarregar.
- **CA-05 (US3, RF9):** Dado que o usuário escolheu o tema claro com o sistema operacional no escuro, quando recarrega a página ou a preferência do sistema muda, então a interface continua no tema claro.
- **CA-06 (US3, RF10):** Dado que o usuário escolheu o tema escuro, quando navega entre telas e recarrega a página na mesma aba, então a interface continua no tema escuro.
- **CA-07 (US3, RF11):** Dado que o usuário escolheu o tema escuro com o sistema operacional no claro, quando fecha a aba e abre a aplicação em uma nova, então ela aparece no tema claro.
- **CA-08 (US3, RF11):** Dada a aplicação aberta em duas abas independentes, quando o usuário troca o tema em uma delas, então a outra mantém o tema que tinha.
- **CA-09 (US2, US3, RF12):** Dado que o tema aplicável é o escuro, pelo sistema operacional ou por escolha, quando a página é aberta ou recarregada, inclusive em conexão lenta, então nenhum momento do carregamento exibe fundo ou elementos do tema claro.
- **CA-10 (US7, RF13):** Dado um navegador que impede guardar dados da aplicação, quando o usuário aciona o botão, então o tema alterna normalmente e nenhuma mensagem de erro é exibida.
- **CA-11 (US4, RF14, RF15):** Dado o tema escuro, quando o usuário percorre cada tela, diálogo e estado listado em RF14 e abre a lista de Posição, então todos os textos, campos, ícones e bordas são legíveis e nenhum elemento mantém as cores do tema claro.
- **CA-12 (US4, RF16):** Dado o tema claro, quando as telas são comparadas com as da versão anterior, então a única diferença visível é o botão de tema no cabeçalho.
- **CA-13 (US4, RF17):** Dado qualquer um dos temas, quando o usuário vê as ações "Novo atleta" e "Excluir", um campo inválido, uma mensagem de sucesso e uma de erro, então consegue distinguir cada uma, e nenhuma depende só da cor para ser entendida.
- **CA-14 (US6, RF18):** Dado o usuário na página 2 da listagem, quando troca o tema, então continua na página 2, com os mesmos atletas, o foco no botão de tema e nenhuma nova consulta ao servidor.
- **CA-15 (US6, RF8, RF18):** Dado o formulário de cadastro aberto com o nome "Ana Lima" preenchido e nenhuma escolha de tema feita, quando o sistema operacional muda de tema, então o diálogo continua aberto, com "Ana Lima" preenchido, no novo tema.
- **CA-16 (RF19):** Dada uma página com 10 atletas, quando o usuário aciona o botão, então a interface inteira está no novo tema em até 100 ms.
- **CA-17 (RF5):** Dado que o servidor está indisponível, quando a listagem mostra a mensagem de erro, então o botão de tema continua visível e alterna o tema.
- **CA-18 (US5, RF4):** Dado o tema claro e um leitor de tela ativo, quando o foco chega ao botão, então ele é anunciado como botão "Ativar tema escuro"; depois de acionado, o nome passa a ser "Ativar tema claro".
- **CA-19 (US5, RF1, RF2):** Dada qualquer tela, quando o usuário usa apenas o teclado, então alcança o botão com Tab, vê o foco nos dois temas, alterna o tema com Enter ou Espaço e o foco permanece no botão.
- **CA-20 (US4, US5):** Dadas a listagem, os diálogos de cadastro, alteração e exclusão e os estados vazio e de erro, quando a verificação automatizada de acessibilidade é executada em cada tema, então não há violações críticas nem sérias.
- **CA-21 (RF1):** Dada uma tela de 360 px de largura, quando o usuário abre a aplicação em qualquer tema, então o nome da aplicação, a navegação e o botão de tema aparecem por inteiro, sem rolagem horizontal.

## Experiência do usuário

### Perfis e necessidades

- **Usuário da aplicação:** quer usar a aparência que prefere sem procurar uma tela de configurações, e não quer refazer a escolha a cada clique. Usa principalmente computador, mas também celular.
- **Usuário de tecnologias assistivas:** precisa saber, sem depender do ícone, o que o botão faz, e precisa de contraste suficiente nos dois temas.

### Fluxos principais

1. **Primeira visita:** o usuário abre a aplicação e ela já aparece no tema do sistema operacional. Nenhuma pergunta ou aviso é exibido.
2. **Trocar o tema:** o usuário aciona o botão no cabeçalho; a interface muda imediatamente e o ícone passa a indicar o outro tema.
3. **Continuar usando:** o usuário navega, cadastra, altera, exclui e recarrega a página sempre no tema escolhido.
4. **Nova visita:** o usuário fecha a aba e volta depois; a aplicação aparece novamente no tema do sistema operacional.

Premissa: depois de escolher um tema, a forma de voltar a seguir o sistema operacional é abrir a aplicação em uma nova aba, já que o botão tem apenas dois estados.

### Requisitos de UI/UX

- O botão fica sempre no mesmo lugar do cabeçalho, em todas as telas e larguras, e segue o estilo dos demais controles.
- A área de toque do botão tem pelo menos 44 × 44 px.
- O tema escuro mantém a identidade da aplicação: mesma hierarquia visual, mesmos espaçamentos e tamanhos, com o verde como cor de destaque e o vermelho para ações destrutivas e erros.
- Superfícies sobrepostas (cartões, diálogos e mensagens) continuam distinguíveis do fundo no tema escuro, mesmo onde o tema claro usa sombra para separá-las.
- A troca não exibe mensagem de confirmação: a própria mudança é o retorno.
- A troca não usa animações de movimento.
- Textos em português do Brasil.

### Acessibilidade

- Conformidade com WCAG 2.1 nível AA em cada um dos dois temas, avaliados separadamente.
- Contraste mínimo de 4,5:1 para textos e de 3:1 para textos grandes, ícones com significado, bordas de campos e indicador de foco. Controles desabilitados são exceção prevista na norma.
- O contraste de bordas, ícones e foco é conferido também manualmente, porque a verificação automatizada cobre principalmente textos.
- O ícone é decorativo para leitores de tela; quem comunica a ação é o nome acessível do botão.
- O botão é alcançado por teclado em ordem lógica, com foco visível nos dois temas.
- Se o usuário ativa o modo de alto contraste do sistema operacional, a aplicação continua utilizável e o botão continua identificável.

## Restrições técnicas de alto nível

- **Sistemas existentes:** a funcionalidade altera apenas o frontend existente. O backend, a API e o banco de dados não mudam.
- **Integrações externas:** nenhuma.
- **Armazenamento:** a escolha fica somente no navegador do usuário e dura no máximo o tempo de vida da aba. Premissa: se o navegador restaurar ou duplicar uma aba, vale o comportamento do próprio navegador, que pode manter a escolha.
- **Privacidade (LGPD):** a preferência de tema não identifica o usuário, não é enviada ao servidor e não é registrada em logs.
- **Desempenho:** a troca de tema é concluída em até 100 ms, e o suporte a temas não atrasa de forma perceptível a primeira exibição da página.
- **Compatibilidade:** versões atuais de Chrome, Edge, Firefox e Safari, em computador e celular. Premissa: os testes E2E continuam sendo executados no Chromium, como no restante do projeto.
- **Qualidade:** testes automatizados com cobertura mínima de 80% no frontend e teste E2E da jornada principal, conforme as regras do projeto. Os testes existentes continuam passando.

## Fora do escopo

- Opção "Sistema" no botão ou qualquer terceira opção de tema.
- Manter a escolha depois de fechar a aba, sincronizá-la entre abas ou dispositivos ou salvá-la no servidor.
- Tela de configurações ou de preferências do usuário.
- Outros temas, paletas personalizadas, escolha de cor de destaque ou um tema próprio de alto contraste.
- Tema diferente por tela ou módulo e troca automática por horário.
- Redesenho do tema claro ou mudanças de layout, textos e fluxos das telas existentes.
- Ícone da aba do navegador e aparência de impressão.
- Páginas servidas pelo backend, como a documentação da API.
- Idiomas além do português do Brasil.
