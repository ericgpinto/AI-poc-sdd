# Documento de Requisitos do Produto (PRD)

## Visão geral

Hoje o cadastro de atletas guarda apenas nome, posição e data de cadastro. O nível técnico de cada atleta fica na memória ou em anotações de quem gerencia o elenco, e a aplicação não tem um dado que permita, no futuro, montar times equilibrados. Esta funcionalidade adiciona ao atleta uma **Nota** opcional, de 0,0 a 10,0 com uma casa decimal, informada manualmente no cadastro ou na edição e exibida na listagem.

O público é quem gerencia o elenco (técnico, coordenador ou responsável pela equipe). O valor imediato é registrar e consultar a nota de cada atleta em um único lugar. O valor seguinte é formar uma base confiável para uma funcionalidade futura de montagem de times: notas exatas, na mesma escala, e com a ausência de nota claramente separada da nota 0,0. A montagem de times não faz parte desta entrega.

## Objetivos

- **Nota gerenciada pela interface:** informar, ver, alterar e remover a nota ficam disponíveis na interface, sem acesso direto ao banco de dados. Meta: 4 de 4 operações entregues.
- **Base confiável para montar times:** 100% das notas salvas estão entre 0,0 e 10,0, têm no máximo uma casa decimal e são iguais ao valor informado, com 0 arredondamentos. Isso vale também para dados que chegam ao servidor sem passar pela interface.
- **Ausência sem ambiguidade:** 100% dos atletas sem nota aparecem como "Sem avaliação", e 0 deles são tratados ou exibidos como nota 0,0.
- **Cadastro continua rápido:** informar a nota acrescenta no máximo 1 interação ao cadastro, que passa a ter no máximo 5 (abrir o formulário, preencher nome, escolher posição, preencher nota, salvar) e continua podendo ser concluído em até 30 segundos. Quem não informa a nota mantém as 4 interações atuais.
- **Sem perda de dados:** 100% dos atletas já cadastrados continuam disponíveis após a entrega, com nome, posição, data de cadastro e ordem na listagem inalterados.
- **Desempenho:** listagem, cadastro e alteração continuam respondendo em até 1 segundo (p95) com até 10.000 atletas cadastrados.
- **Acessibilidade:** 0 violações críticas ou sérias em verificação automatizada de acessibilidade na listagem e no formulário, nos temas claro e escuro.
- **Qualidade:** cobertura de testes automatizados de pelo menos 80% no backend e no frontend, e a jornada principal (cadastrar com nota, ver na listagem, alterar e remover a nota) coberta por teste E2E.

## Histórias de usuário

Perfil principal: **gestor do elenco**, a pessoa que mantém o cadastro de atletas. Perfil secundário: **usuário de tecnologias assistivas**, que usa teclado ou leitor de tela. Premissa: não há distinção de permissões, porque a aplicação ainda não tem autenticação.

- **US1:** Como gestor do elenco, quero informar a nota de um atleta no momento do cadastro para registrar o nível dele junto com os demais dados.
- **US2:** Como gestor do elenco, quero ver a nota de cada atleta na listagem para consultar o nível do elenco de relance.
- **US3:** Como gestor do elenco, quero alterar a nota de um atleta para acompanhar a evolução dele.
- **US4:** Como gestor do elenco, quero cadastrar um atleta sem nota, ou remover a nota de um atleta, para não registrar uma avaliação que ainda não fiz ou que deixou de valer.
- **US5:** Como gestor do elenco, quero entender por que uma nota foi recusada para corrigi-la sem perder o que preenchi.
- **US6:** Como usuário de teclado ou leitor de tela, quero preencher, corrigir e consultar a nota com autonomia.

Casos de borda cobertos:

- **US7:** Como gestor do elenco, quero diferenciar um atleta com nota 0,0 de um atleta sem avaliação para não tirar conclusões erradas.
- **US8:** Como gestor do elenco que já tem atletas cadastrados, quero que eles continuem na listagem, sem avaliação, para dar notas a eles quando quiser.

## Principais funcionalidades

As regras do PRD de Cadastro de Atletas (`tasks/prd-cadastro-atletas/prd.md`) continuam valendo para tudo o que não é alterado aqui, como regras de nome e posição, paginação, mensagens de sucesso, falhas de salvamento e atleta não encontrado. Os números de requisitos e critérios abaixo pertencem somente a este PRD.

### F1. Nota no cadastro e na edição

Permite registrar, alterar e remover a nota no mesmo formulário já usado para nome e posição.

- **RF1:** Os formulários de cadastro e de edição têm o campo "Nota", depois de Nome e Posição.
- **RF2:** O campo é opcional. O atleta pode ser salvo com o campo vazio e, nesse caso, fica sem nota. Um campo preenchido apenas com espaços equivale a vazio.
- **RF3:** Cada atleta tem no máximo uma nota, informada manualmente. Ao salvar uma nova nota, ela substitui a anterior, que não é guardada.
- **RF4:** No cadastro, o campo começa vazio, sem valor sugerido.
- **RF5:** Na edição, o campo vem preenchido com a nota atual, com vírgula e uma casa decimal (por exemplo, "8,0"), ou vazio se o atleta não tem nota. A nota 0,0 aparece como "0,0", nunca como campo vazio.
- **RF6:** Para remover a nota, o usuário limpa o campo e salva. O atleta passa a não ter nota.
- **RF7:** Alterar somente o nome ou a posição na edição mantém a nota do atleta.

### F2. Regras de validação da nota

Garante que toda nota salva seja válida e comparável com as demais.

- **RF8:** A nota aceita valores de 0,0 a 10,0, incluindo os dois limites, com no máximo uma casa decimal. Números inteiros são aceitos e equivalem à nota com casa decimal zero ("7" é a nota 7,0).
- **RF9:** Na digitação, a vírgula e o ponto são aceitos como separador decimal: "4,8" e "4.8" são a mesma nota. Espaços no início e no fim são desconsiderados.
- **RF10:** São recusados:
  - valores menores que 0 ou maiores que 10, como "-1", "10,1" e "11";
  - valores não numéricos ou incompletos, como "abc", "8,", ",5", "1.000,5" e "1e1";
  - valores com mais de uma casa decimal, como "4,85" e "7,50". Zeros no fim também contam como casa decimal.
- **RF11:** A nota nunca é arredondada, truncada ou ajustada para caber na regra: ou é salva exatamente como informada, ou é recusada.
- **RF12:** Quando a nota é recusada, o atleta não é salvo, os valores preenchidos em todos os campos são mantidos como foram digitados e o campo Nota mostra uma única mensagem, que explica o erro e como corrigi-lo. Se mais de uma regra for violada, vale a primeira nesta ordem:
  1. não numérico: "Informe a nota em números, por exemplo 7,5.";
  2. fora da faixa: "Informe uma nota de 0,0 a 10,0.";
  3. casas decimais: "Informe a nota com no máximo uma casa decimal, por exemplo 7,5."
- **RF13:** Se houver erros também em Nome ou Posição, as mensagens de todos os campos inválidos aparecem na mesma tentativa de salvar.
- **RF14:** O servidor aplica as mesmas regras de faixa, tipo numérico e casas decimais. Ele recusa notas inválidas mesmo quando enviadas sem passar pela interface, identifica o campo Nota e informa o motivo em uma mensagem clara. Se o servidor recusar a nota de um formulário aberto, a mensagem aparece no campo Nota.

### F3. Nota na listagem

Permite consultar a nota de todos os atletas na tela que o usuário já usa.

- **RF15:** A listagem exibe a nota de cada atleta em uma coluna "Nota", entre a posição e a data de cadastro.
- **RF16:** A nota é exibida sempre com vírgula e uma casa decimal: "0,0", "4,8", "7,0", "10,0".
- **RF17:** O atleta sem nota exibe o texto "Sem avaliação" no lugar do número. A nota 0,0 é exibida como "0,0".
- **RF18:** A nota é exibida como texto simples, no estilo das demais colunas, sem cores, ícones ou destaque por faixa. "Sem avaliação" aparece em tom mais discreto que o número.
- **RF19:** Depois de salvar um cadastro ou uma edição, a listagem mostra a nota atualizada sem que o usuário recarregue a página.
- **RF20:** A nota não muda a ordem da listagem, que continua do cadastro mais recente para o mais antigo, nem a paginação.
- **RF21:** Os atletas cadastrados antes desta entrega ficam sem nota e exibem "Sem avaliação" até que uma nota seja informada.

## Critérios de aceitação

- **CA-01 (US1, US2, RF1, RF8, RF15, RF16):** Dado o formulário de cadastro aberto, quando o usuário informa "Ana Lima", "Goleiro" e a nota "8,5" e salva, então vê a mensagem de sucesso e, no topo da listagem, "Ana Lima" com a nota "8,5".
- **CA-02 (US4, RF2, RF4, RF17):** Dado o formulário de cadastro aberto com o campo Nota vazio, quando o usuário informa nome e posição e salva, então o atleta é cadastrado e aparece na listagem com "Sem avaliação"; com o campo Nota preenchido só com espaços, o resultado é o mesmo.
- **CA-03 (US1, RF9, RF16):** Dado o formulário de cadastro, quando o usuário salva um atleta com a nota "4.8" e outro com a nota "4,8", então os dois aparecem na listagem com "4,8".
- **CA-04 (US1, RF8, RF16):** Dado o formulário de cadastro, quando o usuário salva um atleta com a nota "7" e outro com a nota "10", então a listagem exibe "7,0" e "10,0".
- **CA-05 (US1, RF8):** Dado o formulário de cadastro, quando o usuário informa "0", "0,0", "0,1", "9,9" ou "10,0" e salva, então o atleta é salvo com a nota correspondente.
- **CA-06 (US7, RF5, RF17):** Dados um atleta com nota 0,0 e outro sem nota, quando o usuário abre a listagem, então vê "0,0" no primeiro e "Sem avaliação" no segundo; ao abrir a edição de cada um, o campo Nota mostra "0,0" no primeiro e está vazio no segundo.
- **CA-07 (US5, RF10, RF12):** Dado o formulário de cadastro ou de edição, quando o usuário informa "-1", "10,1" ou "11" e salva, então nada é salvo e o campo Nota mostra "Informe uma nota de 0,0 a 10,0."
- **CA-08 (US5, RF10, RF12):** Dado o formulário de cadastro ou de edição, quando o usuário informa "abc", "8,", ",5", "1.000,5" ou "1e1" e salva, então nada é salvo e o campo Nota mostra "Informe a nota em números, por exemplo 7,5."
- **CA-09 (US5, RF10–RF12):** Dado o formulário de cadastro ou de edição, quando o usuário informa "4,85" ou "7,50" e salva, então nada é salvo, o campo Nota mostra "Informe a nota com no máximo uma casa decimal, por exemplo 7,5." e o valor digitado continua no campo, sem arredondamento.
- **CA-10 (US5, RF12):** Dado o formulário de cadastro, quando o usuário informa "10,05" e salva, então o campo Nota mostra somente "Informe uma nota de 0,0 a 10,0."
- **CA-11 (US5, RF12, RF13):** Dado o formulário de cadastro com o nome vazio, a posição "Meia" e a nota "11", quando o usuário salva, então vê ao mesmo tempo a mensagem de erro do Nome e a da Nota, e a posição escolhida e a nota digitada são mantidas; ao corrigir os dois campos e salvar, o atleta é cadastrado.
- **CA-12 (US3, RF3, RF5, RF19):** Dado um atleta com nota 6,0, quando o usuário abre a edição, então o campo Nota mostra "6,0"; ao alterar para "7,5" e salvar, então a listagem permanece na mesma página e mostra "7,5" para o atleta.
- **CA-13 (US4, RF6, RF19):** Dado um atleta com nota 6,0, quando o usuário limpa o campo Nota na edição e salva, então a listagem mostra "Sem avaliação" para o atleta, e isso se mantém após recarregar a página.
- **CA-14 (US3, RF7):** Dado um atleta com nota 6,0, quando o usuário altera somente a posição e salva, então o atleta continua com a nota "6,0".
- **CA-15 (RF14):** Dada uma requisição de cadastro ou de alteração enviada diretamente ao servidor com nota menor que 0, maior que 10, não numérica ou com mais de uma casa decimal, quando ela é processada, então o servidor a recusa, identifica o campo Nota com o motivo e nenhum atleta é criado ou alterado.
- **CA-16 (US8, RF21):** Dados atletas cadastrados antes desta entrega, quando o usuário abre a listagem depois dela, então todos aparecem com "Sem avaliação" e com o mesmo nome, posição, data de cadastro e ordem de antes.
- **CA-17 (US2, RF20):** Dados atletas com notas diferentes e sem nota, quando o usuário percorre as páginas da listagem, então eles aparecem do cadastro mais recente para o mais antigo; quando a nota de um deles é alterada, a posição dele na listagem não muda.
- **CA-18 (US6, RF1, RF12):** Dado o formulário aberto, quando o usuário usa apenas o teclado, então alcança o campo Nota depois do campo Posição, preenche e salva, com o foco sempre visível.
- **CA-19 (US6, RF12):** Dado um leitor de tela ativo, quando o foco chega ao campo Nota, então são anunciados o rótulo, a indicação de que é opcional e a orientação de preenchimento; quando a nota é recusada, o campo é anunciado como inválido, com a mensagem de erro.
- **CA-20 (US6, RF15, RF17):** Dado um leitor de tela ativo, quando o usuário percorre uma linha da listagem, então a nota, ou o texto "Sem avaliação", é anunciada associada à coluna "Nota", inclusive em telas estreitas.
- **CA-21 (US2, RF15, RF18):** Dadas larguras de 360, 640, 768 e 1280 px, nos temas claro e escuro, quando o usuário abre uma listagem com atletas com nota "10,0", sem nota e com nome de 100 caracteres, então nome, posição, nota, data e ações são legíveis e não há rolagem horizontal.
- **CA-22 (US6, objetivo de acessibilidade):** Dados a listagem e o formulário com e sem erro no campo Nota, quando a verificação automatizada de acessibilidade é executada em cada tema, então não há violações críticas nem sérias.
- **CA-23 (objetivo de desempenho):** Dados 10.000 atletas, com e sem nota, quando qualquer página da listagem é solicitada ou um atleta é cadastrado ou alterado, então a resposta chega em até 1 segundo no percentil 95.

## Experiência do usuário

### Perfis e necessidades

- **Gestor do elenco:** quer registrar a nota sem uma etapa extra, consultá-la de relance e corrigi-la quando o atleta evolui. Digita a nota do jeito que está acostumado, com vírgula ou ponto, no computador ou no celular.
- **Usuário de tecnologias assistivas:** precisa saber que o campo é opcional, qual é a faixa aceita e o motivo de uma recusa, sem depender de recursos visuais.

### Fluxos principais

1. **Cadastrar com nota:** na listagem, o usuário aciona "Novo atleta", preenche Nome, escolhe a Posição, digita a Nota e salva. O novo atleta aparece no topo da primeira página com a nota.
2. **Cadastrar sem nota:** o mesmo fluxo, deixando o campo Nota vazio. O atleta aparece com "Sem avaliação".
3. **Dar ou alterar a nota:** na linha do atleta, o usuário aciona "Editar", preenche ou altera a Nota e salva. Ele permanece na página em que estava e vê a nota atualizada.
4. **Remover a nota:** o usuário aciona "Editar", limpa o campo Nota e salva. O atleta passa a exibir "Sem avaliação".
5. **Corrigir uma nota recusada:** ao salvar com nota inválida, o formulário continua aberto, com os dados mantidos e a mensagem junto ao campo. O usuário corrige e salva de novo.

Premissa: limpar o campo é suficiente para remover a nota. Não há botão específico nem confirmação, porque a nota pode ser informada de novo a qualquer momento.

### Requisitos de UI/UX

- O rótulo do campo é "Nota", com a indicação visível de que é opcional.
- Uma orientação curta fica sempre visível junto ao campo, como "De 0,0 a 10,0, com uma casa decimal.", e não desaparece quando o usuário começa a digitar.
- A nota é digitada livremente. O campo não bloqueia, não corrige e não reformata o valor durante a digitação.
- Em celulares, o teclado exibido facilita a digitação de números e do separador decimal.
- O campo segue o estilo dos campos existentes, inclusive no estado de erro.
- Em telas estreitas, em que o cabeçalho da tabela não é visível, a nota aparece identificada ("Nota 8,5"), para não ser confundida com outro número. O texto "Sem avaliação" dispensa essa identificação.
- "Sem avaliação" não quebra em duas linhas.
- As mensagens de sucesso do cadastro e da edição não mudam.
- Textos, mensagens e números em português do Brasil.

### Acessibilidade

- Conformidade com WCAG 2.1 nível AA nos temas claro e escuro, incluindo contraste mínimo de 4,5:1 para a nota, a orientação do campo e o texto "Sem avaliação", mesmo em tom mais discreto.
- O campo tem rótulo visível, e a orientação e a mensagem de erro são associadas a ele para leitores de tela.
- A diferença entre ter e não ter nota é comunicada por texto, nunca apenas pela cor.
- O formulário mantém o comportamento atual de foco, de teclado e da tecla Esc.

## Restrições técnicas de alto nível

- **Sistemas existentes:** a funcionalidade amplia o módulo de Atletas já existente no frontend e no backend. O frontend acessa os dados somente pela API do backend, sob o prefixo `/api`.
- **Armazenamento:** a nota é armazenada no PostgreSQL como `DECIMAL(3,1)`, permitindo nulo, conforme definido pelo solicitante. Nulo representa a ausência de nota. O tipo sozinho não garante as regras, porque arredonda casas decimais excedentes e aceita valores acima de 10; por isso, a validação acontece antes de armazenar.
- **Dados existentes:** a mudança no banco de dados preserva os atletas já cadastrados, que ficam sem nota.
- **Validação no servidor:** o backend é a fonte da verdade das regras da nota e recusa dados inválidos independentemente da interface.
- **Compatibilidade da API:** a nota é opcional também na API, e uma requisição de cadastro que informa apenas nome e posição continua válida. Premissa: a alteração continua substituindo todos os dados editáveis do atleta, então uma alteração enviada sem nota deixa o atleta sem nota.
- **Formato na API:** a exigência de aceitar vírgula e ponto vale para o que o usuário digita na interface. Premissa: o formato em que a nota trafega entre a interface e o servidor é definido na TechSpec, desde que o valor não perca exatidão.
- **Uso futuro:** a nota fica disponível como valor numérico exato, com a ausência distinguível de 0,0, para que uma funcionalidade futura de montagem de times possa usá-la sem converter textos.
- **Integrações externas:** nenhuma.
- **Documentação da API:** a nota é incluída na documentação OpenAPI das operações existentes.
- **Desempenho e escala:** até 10.000 atletas cadastrados, com resposta em até 1 segundo (p95) para listagem, cadastro e alteração.
- **Privacidade (LGPD):** associada ao nome, a nota é um dado pessoal, porque expressa uma avaliação sobre uma pessoa identificada. Notas e nomes não aparecem em logs nem em mensagens de erro técnicas.
- **Segurança:** a aplicação não tem autenticação. Premissa: a nota fica visível e editável para quem acessa a aplicação, como os demais dados do atleta, até que exista controle de acesso.
- **Qualidade:** testes automatizados com cobertura mínima de 80% no backend e no frontend, e teste E2E da jornada principal, conforme as regras do projeto.

## Fora do escopo

- Montagem, sorteio ou divisão equilibrada de times e escalação. É a evolução prevista para a nota, em outro PRD.
- Ordenar, filtrar ou buscar atletas por nota.
- Destaque da nota por cor, ícone, estrelas, gráfico ou classificação por faixa.
- Várias avaliações por atleta, média, nota calculada, nota por partida ou por fundamento.
- Histórico de notas, data da avaliação, autor da avaliação e comentários.
- Estatísticas do elenco, como nota média geral ou por posição.
- Alterar a nota diretamente na listagem, sem abrir a edição, ou alterar notas de vários atletas de uma vez.
- Importação e exportação de notas.
- Permissões para ver ou editar a nota e visualização pelo próprio atleta.
- Configuração da escala ou do número de casas decimais.
- Mudanças nas regras de nome, posição, data de cadastro, paginação e exclusão.
- Idiomas além do português do Brasil.
