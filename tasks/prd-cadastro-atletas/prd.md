# Documento de Requisitos do Produto (PRD)

## Visão geral

Hoje não há onde registrar os atletas de futebol do elenco: a informação fica espalhada em anotações e não pode ser consultada nem atualizada em um único lugar. Esta funcionalidade adiciona à aplicação existente (frontend e backend) um módulo de **Atletas**, em que o usuário vê todos os atletas cadastrados em uma listagem paginada de no máximo 10 por página, cadastra novos atletas, altera os dados dos existentes e os exclui.

Cada atleta tem **Nome**, **Posição** (Goleiro, Zagueiro, Ala, Meia, Atacante ou Pivô) e **Data de cadastro**, registrada automaticamente pelo sistema. Na listagem, cada atleta aparece com uma imagem de avatar, por enquanto um ícone estático e igual para todos. O público é quem gerencia o elenco (técnico, coordenador ou responsável pela equipe), e o valor é manter um cadastro único, consistente e fácil de consultar, que sirva de base para funcionalidades futuras.

## Objetivos

- **Gestão completa pela interface:** as quatro operações (listar, cadastrar, alterar e excluir) ficam disponíveis na interface, sem acesso direto ao banco de dados. Meta: 4 de 4 operações entregues.
- **Cadastro rápido:** um usuário que nunca usou a tela cadastra um atleta em até 30 segundos, partindo da listagem, com no máximo 4 interações (abrir o formulário, preencher nome, escolher posição, salvar).
- **Paginação correta:** nenhuma página exibe mais de 10 atletas, e 100% dos atletas cadastrados podem ser alcançados navegando pelas páginas.
- **Integridade dos dados:** 0 atletas salvos com nome fora das regras ou posição fora da lista permitida, inclusive quando os dados chegam ao servidor sem passar pela interface.
- **Desempenho:** a listagem de uma página e as operações de cadastro, alteração e exclusão respondem em até 1 segundo (p95) com até 10.000 atletas cadastrados.
- **Acessibilidade:** 0 violações críticas ou sérias em verificação automatizada de acessibilidade nas telas da funcionalidade, e todas as jornadas podem ser concluídas apenas com o teclado.
- **Qualidade:** cobertura de testes automatizados de pelo menos 80% no backend e no frontend, e a jornada principal (cadastrar, ver na listagem, alterar e excluir) coberta por teste E2E.

## Histórias de usuário

Perfil principal: **gestor do elenco**, a pessoa que mantém o cadastro de atletas. Premissa: há um único perfil, sem distinção de permissões, porque a aplicação ainda não tem autenticação.

- **US1:** Como gestor do elenco, quero ver a lista de atletas cadastrados, com avatar, nome, posição e data de cadastro, para consultar rapidamente quem faz parte do elenco.
- **US2:** Como gestor do elenco, quero navegar entre as páginas da listagem para encontrar atletas além dos 10 primeiros.
- **US3:** Como gestor do elenco, quero cadastrar um atleta informando nome e posição para manter o elenco atualizado, sem precisar informar a data de cadastro.
- **US4:** Como gestor do elenco, quero alterar o nome e a posição de um atleta para corrigir erros de digitação ou registrar uma mudança de posição.
- **US5:** Como gestor do elenco, quero excluir um atleta, confirmando antes, para remover quem não faz mais parte do elenco sem risco de exclusão acidental.
- **US6:** Como gestor do elenco que usa teclado ou leitor de tela, quero realizar todas as ações acima sem mouse e com o retorno anunciado, para usar a funcionalidade com autonomia.

Casos de borda cobertos:

- **US7:** Como gestor do elenco, quando ainda não há atletas, quero ver uma mensagem clara e um atalho para cadastrar o primeiro atleta.
- **US8:** Como gestor do elenco, quando uma operação falha (servidor indisponível, atleta já excluído), quero entender o que aconteceu e poder tentar novamente sem perder o que preenchi.

## Principais funcionalidades

### F1. Listagem paginada de atletas

Mostra os atletas cadastrados em páginas de até 10 itens. É a tela de entrada do módulo e o ponto de partida para cadastrar, alterar e excluir.

- **RF1:** A listagem exibe, para cada atleta, o avatar, o nome, a posição e a data de cadastro.
- **RF2:** Cada página exibe no máximo 10 atletas. O tamanho da página é fixo.
- **RF3:** Os atletas são ordenados do cadastro mais recente para o mais antigo. Atletas com o mesmo momento de cadastro aparecem sempre na mesma ordem relativa, para que nenhum seja repetido ou omitido entre páginas.
- **RF4:** A listagem mostra controles de paginação com "Anterior", "Próxima", o número da página atual, o total de páginas e o total de atletas cadastrados. "Anterior" fica desabilitado na primeira página e "Próxima" na última.
- **RF5:** O avatar é um ícone genérico de pessoa, estático e igual para todos os atletas.
- **RF6:** A data de cadastro é exibida no formato dd/mm/aaaa e corresponde ao dia do cadastro no fuso horário de Brasília (America/Sao_Paulo).
- **RF7:** Sem atletas cadastrados, a listagem mostra uma mensagem de estado vazio e uma ação para cadastrar o primeiro atleta. A paginação não é exibida nesse caso.
- **RF8:** Enquanto os dados carregam, a listagem indica o carregamento. Se o carregamento falhar, mostra uma mensagem de erro e uma ação "Tentar novamente".
- **RF9:** Se for solicitada uma página que não existe (por exemplo, depois que atletas foram excluídos), o sistema exibe a última página existente.

### F2. Cadastro de atleta

Permite incluir um novo atleta informando apenas nome e posição.

- **RF10:** Uma ação "Novo atleta", sempre visível na listagem, abre o formulário de cadastro com os campos Nome e Posição.
- **RF11:** O Nome é obrigatório e deve ter de 2 a 100 caracteres, contados depois de remover os espaços do início e do fim. Esses espaços são removidos ao salvar. Atletas com o mesmo nome (homônimos) são permitidos.
- **RF12:** A Posição é obrigatória e deve ser exatamente uma destas: Goleiro, Zagueiro, Ala, Meia, Atacante, Pivô. A lista é fechada; não é possível informar outra posição.
- **RF13:** A data de cadastro é registrada automaticamente pelo sistema no momento em que o atleta é salvo. O usuário não a informa.
- **RF14:** Com dados inválidos, o atleta não é salvo: cada campo com problema mostra uma mensagem que explica o erro, e os valores preenchidos são mantidos.
- **RF15:** As regras de RF11 e RF12 também são aplicadas pelo servidor, que recusa dados inválidos mesmo quando enviados sem passar pela interface.
- **RF16:** Enquanto o salvamento está em andamento, a ação de salvar fica desabilitada, evitando cadastros duplicados por clique repetido.
- **RF17:** Ao salvar com sucesso, o formulário fecha, uma mensagem de sucesso é exibida e a listagem volta para a primeira página, com o novo atleta no topo.
- **RF18:** Se o salvamento falhar por indisponibilidade do servidor, o formulário continua aberto com os dados preenchidos e uma mensagem de erro é exibida, permitindo tentar novamente.
- **RF19:** A ação "Cancelar" fecha o formulário sem salvar nada.

### F3. Alteração de atleta

Permite corrigir ou atualizar o nome e a posição de um atleta existente.

- **RF20:** Cada atleta da listagem tem uma ação "Editar" que abre o formulário preenchido com o nome e a posição atuais.
- **RF21:** Apenas Nome e Posição podem ser alterados, com as mesmas regras de RF11, RF12, RF14 e RF15. A data de cadastro não pode ser alterada.
- **RF22:** Ao salvar com sucesso, o formulário fecha, uma mensagem de sucesso é exibida e a listagem permanece na página atual, mostrando os dados atualizados na mesma posição da ordenação.
- **RF23:** A ação "Cancelar" fecha o formulário e descarta as alterações.
- **RF24:** Se o atleta não existir mais (excluído em outra aba ou sessão), o sistema informa que o atleta não foi encontrado e atualiza a listagem.
- **RF25:** As regras de RF16 e RF18 também valem para a alteração.

### F4. Exclusão de atleta

Permite remover um atleta do cadastro de forma permanente, com confirmação.

- **RF26:** Cada atleta da listagem tem uma ação "Excluir" que abre um diálogo de confirmação com o nome do atleta.
- **RF27:** Ao confirmar, o atleta é removido permanentemente e deixa de aparecer na listagem. Ao cancelar, nada é alterado.
- **RF28:** Após a exclusão, uma mensagem de sucesso é exibida e a listagem é atualizada na página atual. Se a página atual ficar vazia e não for a primeira, a listagem passa para a página anterior.
- **RF29:** Se o atleta não existir mais no momento da confirmação, o sistema informa que ele não foi encontrado e atualiza a listagem.
- **RF30:** Enquanto a exclusão está em andamento, a confirmação fica desabilitada, evitando envios repetidos.

## Critérios de aceitação

- **CA-01 (US1, RF1, RF5, RF6):** Dado um atleta "Carlos Souza", Meia, cadastrado em 15/03/2026, quando o usuário abre a listagem, então vê uma linha com o ícone de avatar, "Carlos Souza", "Meia" e "15/03/2026".
- **CA-02 (US2, RF2, RF4):** Dados 23 atletas cadastrados, quando o usuário abre a listagem, então vê 10 atletas, a indicação "Página 1 de 3", o total de 23 atletas e o botão "Anterior" desabilitado.
- **CA-03 (US2, RF2, RF4):** Dados 23 atletas cadastrados, quando o usuário navega até a página 3, então vê 3 atletas e o botão "Próxima" desabilitado.
- **CA-04 (US2, RF3):** Dados 23 atletas cadastrados, quando o usuário percorre as 3 páginas, então cada atleta aparece exatamente uma vez, do mais recente para o mais antigo.
- **CA-05 (US7, RF7):** Dado que não há atletas cadastrados, quando o usuário abre a listagem, então vê a mensagem de estado vazio e a ação para cadastrar o primeiro atleta, sem controles de paginação.
- **CA-06 (US8, RF8):** Dado que o servidor está indisponível, quando o usuário abre a listagem, então vê uma mensagem de erro e a ação "Tentar novamente"; quando o servidor volta e o usuário aciona essa ação, então a listagem é exibida.
- **CA-07 (US3, RF10–RF13, RF17):** Dado o formulário de cadastro aberto, quando o usuário informa o nome "Ana Lima", escolhe "Goleiro" e salva, então vê uma mensagem de sucesso e "Ana Lima", "Goleiro" com a data de hoje no topo da primeira página.
- **CA-08 (US3, RF11, RF14):** Dado o formulário de cadastro, quando o usuário salva com o nome vazio, só com espaços ou com 1 caractere, então o atleta não é salvo e o campo Nome mostra a mensagem de erro correspondente.
- **CA-09 (US3, RF11, RF14):** Dado o formulário de cadastro, quando o usuário informa um nome com 101 caracteres, então o atleta não é salvo e o campo Nome mostra a mensagem de limite de tamanho; com exatamente 100 caracteres, o atleta é salvo.
- **CA-10 (US3, RF11):** Dado o nome "  Ana Lima  " (com espaços nas extremidades), quando o usuário salva, então o atleta aparece na listagem como "Ana Lima".
- **CA-11 (US3, RF11):** Dado que já existe um atleta "Ana Lima", quando o usuário cadastra outro atleta "Ana Lima", então o cadastro é aceito e ambos aparecem na listagem.
- **CA-12 (US3, RF12, RF14):** Dado o formulário de cadastro, quando o usuário salva sem escolher a posição, então o atleta não é salvo e o campo Posição mostra a mensagem de campo obrigatório.
- **CA-13 (RF15):** Dada uma requisição enviada diretamente ao servidor com nome vazio ou com uma posição fora da lista (por exemplo, "Lateral"), quando ela é processada, então o servidor a recusa informando o campo inválido, e nenhum atleta é criado ou alterado.
- **CA-14 (US8, RF16, RF18):** Dado o formulário de cadastro preenchido e o servidor indisponível, quando o usuário salva, então a ação de salvar fica desabilitada durante a tentativa, uma mensagem de erro é exibida, o formulário continua aberto com os dados e nenhum atleta é criado.
- **CA-15 (US4, RF20–RF22):** Dado o atleta "Carlos Souza", Meia, na página 2, quando o usuário o edita para "Carlos A. Souza", Atacante, e salva, então vê uma mensagem de sucesso e, ainda na página 2, o atleta aparece com os novos dados e a mesma data de cadastro.
- **CA-16 (US4, RF21):** Dado o formulário de edição aberto, quando o usuário o inspeciona, então não há como alterar a data de cadastro.
- **CA-17 (US4, RF23):** Dado o formulário de edição com alterações não salvas, quando o usuário cancela, então o atleta mantém os dados originais na listagem.
- **CA-18 (US8, RF24, RF29):** Dado que um atleta foi excluído em outra aba, quando o usuário tenta salvar a edição ou confirmar a exclusão desse atleta, então vê a mensagem de atleta não encontrado e a listagem atualizada sem ele.
- **CA-19 (US5, RF26, RF27):** Dado o atleta "Ana Lima" na listagem, quando o usuário aciona "Excluir", então vê um diálogo de confirmação que menciona "Ana Lima"; ao cancelar, o atleta continua na listagem.
- **CA-20 (US5, RF27, RF28):** Dado o diálogo de confirmação aberto para "Ana Lima", quando o usuário confirma, então vê uma mensagem de sucesso, "Ana Lima" deixa de aparecer na listagem e não volta após recarregar a página.
- **CA-21 (US5, RF28):** Dados 11 atletas e o usuário na página 2 (com 1 atleta), quando ele exclui esse atleta, então a listagem passa a exibir a página 1, com 10 atletas, e a paginação indica "Página 1 de 1".
- **CA-22 (US6):** Dada a listagem, quando o usuário usa apenas o teclado, então consegue abrir o cadastro, preencher e salvar, editar, excluir com confirmação e trocar de página, sempre com o foco visível.
- **CA-23 (US6):** Dado o formulário ou o diálogo de confirmação aberto, quando o usuário pressiona Esc, então o diálogo fecha sem salvar e o foco volta para a ação que o abriu.
- **CA-24 (US6):** Dado um leitor de tela ativo, quando o usuário percorre a listagem, então as ações de cada linha são anunciadas com o nome do atleta (por exemplo, "Editar Ana Lima"), o avatar não é anunciado, e as mensagens de sucesso e de erro são anunciadas sem que o usuário precise procurá-las.
- **CA-25 (Objetivo de desempenho):** Dados 10.000 atletas cadastrados, quando a listagem de qualquer página é solicitada, então a resposta chega em até 1 segundo no percentil 95.

## Experiência do usuário

### Perfis e necessidades

- **Gestor do elenco:** precisa consultar o elenco de relance, incluir atletas novos rapidamente e corrigir dados sem complicação. Usa principalmente computador, mas também pode usar o celular.
- **Usuário de tecnologias assistivas:** precisa operar tudo por teclado ou leitor de tela, com retorno claro de cada ação.

### Fluxos principais

1. **Consultar:** o usuário acessa o módulo Atletas pela navegação da aplicação e vê a primeira página da listagem, com os atletas mais recentes primeiro. Usa "Anterior" e "Próxima" para mudar de página.
2. **Cadastrar:** na listagem, aciona "Novo atleta"; um formulário abre sobre a listagem; preenche Nome, escolhe a Posição em uma lista com as 6 opções e salva. O formulário fecha, uma mensagem de sucesso aparece e o novo atleta é exibido no topo da primeira página.
3. **Alterar:** na linha do atleta, aciona "Editar"; o mesmo formulário abre preenchido; altera e salva. O usuário permanece na página em que estava e vê os dados atualizados.
4. **Excluir:** na linha do atleta, aciona "Excluir"; um diálogo pergunta se deseja excluir o atleta pelo nome, deixando claro que a ação não pode ser desfeita; ao confirmar, o atleta some da listagem e uma mensagem de sucesso aparece.

Premissa: o formulário de cadastro e alteração e a confirmação de exclusão abrem como diálogos sobre a listagem, para que o usuário não perca a página em que estava.

### Requisitos de UI/UX

- Textos da interface, mensagens e datas em português do Brasil.
- Cada linha da listagem mostra o avatar ao lado do nome, seguido da posição, da data de cadastro e das ações "Editar" e "Excluir".
- A ação "Excluir" é visualmente distinguível como destrutiva, e o botão de confirmação do diálogo deixa claro o que será feito (por exemplo, "Excluir atleta").
- Mensagens de validação aparecem junto ao campo, em linguagem simples, dizendo como corrigir (por exemplo, "Informe um nome com pelo menos 2 caracteres").
- Mensagens de sucesso são breves e não bloqueiam o uso da tela.
- A tela funciona sem rolagem horizontal em larguras a partir de 360 px, adaptando a listagem para telas estreitas.

### Acessibilidade

- Conformidade com WCAG 2.1 nível AA, incluindo contraste mínimo de 4,5:1 para textos.
- Todas as ações acessíveis por teclado, em ordem lógica e com foco sempre visível.
- Diálogos: ao abrir, o foco vai para o diálogo e permanece nele; Esc fecha; ao fechar, o foco volta ao elemento que o abriu.
- Campos com rótulos visíveis; mensagens de erro ligadas ao campo correspondente e anunciadas por leitores de tela.
- Mensagens de sucesso, erro e carregamento anunciadas automaticamente por leitores de tela.
- Ações de cada linha com nome acessível que inclui o nome do atleta ("Editar Ana Lima", "Excluir Ana Lima").
- O avatar é decorativo e ignorado por leitores de tela, já que o nome aparece ao lado.
- Os controles de paginação têm rótulos acessíveis e indicam a página atual.

## Restrições técnicas de alto nível

- **Sistemas existentes:** a funcionalidade é um novo módulo dentro do frontend e do backend já existentes. O frontend acessa os dados somente pela API do backend, sob o prefixo `/api`, e os atletas são persistidos no banco PostgreSQL usado pela aplicação.
- **Integrações externas:** nenhuma. A funcionalidade não usa a integração com a Anthropic nem outros serviços externos.
- **Validação no servidor:** o backend é a fonte da verdade das regras de nome e posição e recusa dados inválidos independentemente da interface.
- **Documentação da API:** as operações expostas pelo backend seguem o padrão de documentação OpenAPI adotado no projeto.
- **Desempenho e escala:** até 10.000 atletas cadastrados, com resposta em até 1 segundo (p95) para listagem, cadastro, alteração e exclusão. O volume esperado de uso é baixo (um gestor por vez).
- **Privacidade (LGPD):** o nome do atleta é um dado pessoal. Apenas os campos definidos neste PRD são coletados, e nomes não devem aparecer em logs nem em mensagens de erro técnicas.
- **Segurança:** a aplicação não tem autenticação. Premissa: a funcionalidade fica disponível para quem acessa a aplicação, como as demais telas, até que exista controle de acesso.
- **Qualidade:** testes automatizados com cobertura mínima de 80% no backend e no frontend, e testes E2E para a jornada principal, conforme as regras do projeto.
- **Domínio:** a lista de posições é fechada e definida pelo solicitante (Goleiro, Zagueiro, Ala, Meia, Atacante, Pivô). Ela combina termos do futebol de campo (Zagueiro, Meia) e do futsal (Ala, Pivô) e deve ser usada exatamente como está.

## Fora do escopo

- Envio ou troca de foto do atleta: o avatar é um ícone estático igual para todos nesta entrega.
- Busca por nome, filtro por posição e ordenação escolhida pelo usuário.
- Escolha do tamanho da página (fixo em 10).
- Outros dados do atleta, como data de nascimento, número da camisa, time, contato ou documentos.
- Edição da data de cadastro.
- Exclusão lógica, lixeira, desfazer exclusão e histórico de alterações.
- Ações em lote (excluir ou editar vários atletas de uma vez), importação e exportação.
- Vínculo de atletas com times, escalações, partidas ou estatísticas.
- Autenticação, perfis de acesso e permissões por usuário.
- Tratamento de edições simultâneas do mesmo atleta por mais de um usuário (vale a última alteração salva).
- Integração com as funcionalidades financeiras ou de IA da aplicação.
- Idiomas além do português do Brasil.
