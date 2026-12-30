# Especificação técnica

## Resumo

Esta especificação implementa o PRD [`prd.md`](prd.md): a **Nota** opcional do atleta, de 0,0 a 10,0 com uma casa decimal. Ela amplia o módulo de Atletas existente, sem endpoint, módulo ou dependência nova. No backend, a tabela `athlete` ganha a coluna `rating DECIMAL(3,1)`, que aceita nulo, e os contratos `AthleteRequest` e `AthleteResponse` ganham o campo `rating`. A nota trafega como **número JSON ou `null`** (decisão do usuário). Um desserializador restrito a esse campo recusa textos, e uma restrição própria do Bean Validation aplica faixa e casas decimais, com uma única mensagem por recusa. O valor nunca é arredondado: a normalização para uma casa decimal acontece depois da validação e falha se precisar descartar dígitos.

No frontend, o formulário guarda a nota como texto, do jeito que foi digitada. Uma função pura converte esse texto em número, `null` ou mensagem de erro no momento de salvar. A listagem ganha a coluna "Nota", com um tom novo e mais discreto para "Sem avaliação". Como a coluna adicional não cabe em 640 px, o formato de cartões passa a valer até 767 px (decisão do usuário). A implementação começa pelo banco e pelo contrato, segue pelo formulário e pela listagem e termina nos testes E2E.

Os comportamentos do Jackson, do Bean Validation, do springdoc, do PostgreSQL 18 e do layout citados aqui foram verificados em um protótipo descartável, com as versões do projeto.

## Arquitetura do sistema

### Visão dos componentes

**Fluxo de dados (salvar):** `AthleteRatingField` (texto) → `useAthleteForm` → `validateAthleteInput` → `parseRating` (texto → `number | null`) → `useSaveAthlete` → `athletesService` → `POST` ou `PUT /api/athletes` → `RatingDeserializer` (tipo) → `@ValidRating` (faixa e casas) → `AthleteService` → `AthleteMapper.toProfile` → `AthleteProfile` (normaliza para uma casa) → `AthleteEntity` → `athlete.rating`.

**Fluxo de dados (consultar):** `athlete.rating` → `AthleteMapper.toResponse` → `AthleteResponse.rating` → `isAthlete` (guard) → `AthleteRatingCell` → `formatRating` ("8,5") ou "Sem avaliação".

**Backend** — `com.ericpinto.financeapp.athlete`

| Pasta | Componente | Situação | Responsabilidade |
| --- | --- | --- | --- |
| `resources/db/migration/` | `V3__add_athlete_rating.sql` | novo | Adiciona a coluna `rating` e o `CHECK` de faixa. |
| `persistence/` | `AthleteProfile` | novo | Record com os dados editáveis (`name`, `position`, `rating`). Exige nome e posição e normaliza a nota para uma casa decimal sem arredondar. Evita que `AthleteEntity.register` passe de três parâmetros. |
| `persistence/` | `AthleteEntity` | modificado | Campo `rating` (`precision = 3, scale = 1`, aceita nulo). `register` e `update` passam a receber `AthleteProfile`. Expõe `RATING_PRECISION` e `RATING_SCALE`, como já faz com `MAX_NAME_LENGTH`. |
| `dto/` | `AthleteRequest` | modificado | Campo `rating` com `@ValidRating`, `@JsonDeserialize` e `@Schema`. |
| `dto/` | `ValidRating`, `RatingValidator` | novos | Restrição do Bean Validation: nulo é válido; faixa antes de casas decimais; uma violação por nota. |
| `dto/` | `RatingDeserializer` | novo | Aceita só número JSON; recusa texto, booleano, objeto e lista. |
| `dto/` | `AthleteResponse` | modificado | Campo `rating` entre `position` e `registeredOn`. |
| `enums/` | `AthleteField` | modificado | Novo valor `RATING`, depois de `POSITION`. A ordem do enum define a ordem de `errors`. |
| `service/` | `AthleteMapper` | modificado | Novo `toProfile(AthleteRequest)`; `toResponse` inclui a nota. |
| `service/` | `AthleteService` | modificado | Usa `mapper.toProfile(request)` em `create` e `update`. Sem regra nova e sem a nota nos logs. |
| `controller/` | `AthleteRequestExceptionHandler` | modificado | Traduz a falha de tipo em `rating` para um erro do campo Nota. O tratamento de `position` não muda. |
| `controller/` | `AthleteApiDocs` | modificado | `UPDATE_SUMMARY` passa a "Altera o nome, a posição e a nota de um atleta". |

`AthleteController`, `AthleteProblemFactory`, `AthleteExceptionHandler`, `AthleteRepository` e `application.yaml` não mudam.

**Frontend** — `src/athletes/`

| Pasta | Componente | Situação | Responsabilidade |
| --- | --- | --- | --- |
| `types/` | `athlete.ts` | modificado | `rating: number \| null` em `Athlete` e `AthleteInput`; `rating: string` em `AthleteFormValues`; `rating?: string` em `AthleteFieldErrors`. |
| `lib/` | `athleteRating.ts` | novo | `parseRating` (texto → nota ou mensagem) e `formatRating` (nota → "8,5"). |
| `lib/` | `athleteFormValues.ts` | novo | `toFormValues(athlete?)`: valores iniciais do formulário, vazios no cadastro. Substitui a lógica hoje embutida em `AthleteFormDialog`. |
| `lib/` | `athleteValidation.ts` | modificado | Inclui a nota e reúne os erros de todos os campos. |
| `lib/` | `athleteMessages.ts`, `fieldClasses.ts` | modificados | Textos da nota; classe `hint` para a orientação. |
| `services/` | `athleteGuards.ts` | modificado | `isAthlete` exige `rating` numérico ou `null`; `InvalidField.field` aceita `"rating"`. |
| `hooks/` | `useAthleteForm.ts` | modificado | Novo `setRating`. |
| `components/` | `AthleteRatingField` | novo | Campo de texto com rótulo, orientação sempre visível e erro. |
| `components/` | `OptionalFieldLabel` | novo | Rótulo com a marca "(opcional)", para manter `AthleteRatingField` em até 30 linhas. |
| `components/` | `FieldError` | novo | Parágrafo de erro, hoje repetido em `AthleteNameField` e `AthletePositionField`, que passam a usá-lo. |
| `components/` | `AthleteRatingCell` | novo | Célula da listagem: número ou "Sem avaliação". |
| `components/` | `AthleteForm`, `AthleteFormDialog` | modificados | Exibem o campo depois de Posição; usam `toFormValues`. |
| `components/` | `AthleteRow`, `AthletesTableHead` | modificados | Coluna "Nota" entre "Posição" e "Data de cadastro". |
| `components/` | `AthleteRow`, `AthleteRowActions`, `AthletesTable`, `AthletesTableHead` | modificados | Troca de `sm:`/`max-sm:` por `md:`/`max-md:`. |
| `src/index.css` | token `ink-subtle` | novo | Tom mais discreto que `ink-muted`, com valor claro e escuro. |

`useFormSubmission`, `useSaveAthlete`, `useSaveReactions`, `useAthletesPage` e `athletesService` não mudam. O foco no primeiro campo inválido, a preservação dos valores e a atualização da listagem já funcionam para qualquer campo.

> **Ponto de atenção:** se `athleteGuards.ts` não aceitar `"rating"` em `InvalidField.field`, o corpo do erro 400 é tratado como desconhecido. O usuário veria "Não foi possível salvar o atleta" em vez da mensagem no campo Nota (RF14).

## Design de implementação

### Principais interfaces

**Backend**

```java
public record AthleteProfile(String name, Position position, BigDecimal rating) {
    public AthleteProfile {
        Objects.requireNonNull(name);
        Objects.requireNonNull(position);
        rating = Objects.isNull(rating) ? null : rating.setScale(AthleteEntity.RATING_SCALE);
    }
}

public static AthleteEntity register(final AthleteProfile profile, final Instant createdAt)
public void update(final AthleteProfile profile)
public AthleteProfile toProfile(final AthleteRequest request)
```

`setScale` sem modo de arredondamento lança `ArithmeticException` se precisar descartar dígitos. É uma proteção contra erro de programação, como `requireNonNull`; uma requisição inválida é recusada antes.

```java
class RatingValidator implements ConstraintValidator<ValidRating, BigDecimal> {
    public boolean isValid(final BigDecimal rating, final ConstraintValidatorContext context) {
        if (Objects.isNull(rating)) return true;
        if (isOutOfRange(rating)) return refuse(context, RANGE_MESSAGE);
        return rating.scale() <= AthleteEntity.RATING_SCALE;
    }
}

class RatingDeserializer extends StdDeserializer<BigDecimal> {
    public BigDecimal deserialize(final JsonParser parser, final DeserializationContext context) {
        if (parser.currentToken().isNumeric()) return parser.getDecimalValue();
        return (BigDecimal) context.handleUnexpectedToken(BigDecimal.class, parser);
    }
}
```

O tratamento em `AthleteRequestExceptionHandler` reconhece a falha pelo tipo `MismatchedInputException` com `rating` no caminho. `position` continua restrita a `InvalidFormatException`, para não alterar as respostas atuais.

**Frontend**

```ts
export type RatingParse =
  | { isValid: true; rating: number | null }
  | { isValid: false; error: string };

export function parseRating(text: string): RatingParse;
export function formatRating(rating: number): string;
export function toFormValues(athlete?: Athlete): AthleteFormValues;
```

`parseRating` aplica as regras nesta ordem e para na primeira violada:

1. Remove os espaços das extremidades. Texto vazio resulta em `null` (sem nota).
2. Exige o formato `^-?\d+(?:[.,]\d+)?$`; caso contrário, erro de não numérico.
3. Converte com `Number`, trocando a vírgula por ponto, e exige de 0 a 10; caso contrário, erro de faixa.
4. Exige no máximo um dígito depois do separador; caso contrário, erro de casas decimais.

```tsx
interface AthleteRatingFieldProps {
  value: string;
  error?: string;
  onChange: (rating: string) => void;
}

interface AthleteRatingCellProps {
  rating: number | null;
}
```

**Campo e célula: requisitos de marcação**

| Elemento | Definição |
| --- | --- |
| Campo | `<input type="text" inputMode="decimal" autoComplete="off">`. Não usa `type="number"`, `pattern`, `min`, `max`, `step` nem `maxLength`: o campo não bloqueia nem reformata. |
| Rótulo | "Nota" seguido de "(opcional)" em `text-ink-muted`. Nome acessível: "Nota (opcional)". |
| Orientação | Entre o rótulo e o campo, sempre visível, em `text-ink-muted`. |
| Associação | `aria-describedby` aponta para a orientação e, quando há erro, também para a mensagem, nessa ordem. `aria-invalid` como nos demais campos. Ids com `useId`. |
| Célula com nota | `<td role="cell">` em `text-ink-muted` e `tabular-nums`. Abaixo de 768 px, exibe o prefixo "Nota " com `aria-hidden="true"`, como já faz a data, para o leitor de tela não repetir o nome da coluna. |
| Célula sem nota | "Sem avaliação" em `text-ink-subtle` e `whitespace-nowrap`, sem prefixo. |

#### Textos da interface

| Uso | Texto |
| --- | --- |
| Rótulo e coluna | "Nota" |
| Marca de opcional | "(opcional)" |
| Orientação | "De 0,0 a 10,0, com uma casa decimal." |
| Ausência de nota | "Sem avaliação" |
| Não numérico | "Informe a nota em números, por exemplo 7,5." |
| Fora da faixa | "Informe uma nota de 0,0 a 10,0." |
| Casas decimais | "Informe a nota com no máximo uma casa decimal, por exemplo 7,5." |

O backend usa as mesmas três mensagens de erro.

#### Tokens de cor — `src/index.css`

| Token | Claro | Escuro | Contraste sobre `surface` |
| --- | --- | --- | --- |
| `--color-ink-subtle` (novo) | `slate-500` | `slate-400` | 4,76:1 (claro) e 6,78:1 (escuro) |
| `--color-ink-muted` (existente) | `slate-600` | `slate-300` | 7,58:1 (claro) e 12,0:1 (escuro) |

### Modelos de dados

#### `AthleteRequest` — corpo de cadastro e alteração (frontend: `AthleteInput`)

| Campo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `name` | string | sim | Sem alteração. |
| `position` | `Position` | sim | Sem alteração. |
| `rating` | número ou `null` | não | Nota de 0 a 10, com no máximo uma casa decimal. Ausente ou `null` significa sem nota. |

```json
{ "name": "Ana Lima", "position": "GOALKEEPER", "rating": 8.5 }
```

> **Sem nota:** `{ "name": "Ana Lima", "position": "GOALKEEPER" }` continua válido e equivale a `"rating": null`. O frontend sempre envia o campo, com `null` quando está vazio.

**Tratamento de cada valor de `rating`** (verificado no protótipo):

| Valor no JSON | Resultado |
| --- | --- |
| ausente, `null` | Sem nota |
| `0`, `0.0`, `0.1`, `7`, `9.9`, `10.0` | Salvo com uma casa decimal; `7` vira `7.0` |
| `1e1` | Salvo como `10.0`: é um número JSON válido e igual a 10. O texto "1e1" digitado na tela é recusado (RF10) |
| `-1`, `10.1`, `11`, `10.05` | 400, faixa |
| `4.85`, `7.50` | 400, casas decimais. O zero final é preservado na leitura e conta como casa |
| `"8.5"`, `"abc"`, `""`, `" "`, `true`, `{}`, `[8.5]` | 400, não numérico |
| `NaN` sem aspas | 400, "Requisição malformada": não é JSON válido |

#### `AthleteResponse` — atleta (frontend: `Athlete`)

| Campo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `id` | UUID | sim | Sem alteração. |
| `name` | string | sim | Sem alteração. |
| `position` | `Position` | sim | Sem alteração. |
| `rating` | número ou `null` | sim | Nota com uma casa decimal; `null` quando não há nota. Está sempre presente. |
| `registeredOn` | data ISO | sim | Sem alteração. |

```json
{
  "id": "5b0c6f7e-2a4d-4d0e-9f38-1c2a7d9e4b11",
  "name": "Ana Lima",
  "position": "GOALKEEPER",
  "rating": 8.5,
  "registeredOn": "2026-03-15"
}
```

> **Atleta sem nota:** o mesmo corpo, com `"rating": null`. `AthletePageResponse` não muda de formato; cada item de `content` passa a ter `rating`.

#### `AthleteFormValues` — estado do formulário (somente frontend)

| Campo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `name` | string | sim | Sem alteração. |
| `position` | `Position \| ""` | sim | Sem alteração. |
| `rating` | string | sim | Texto exatamente como digitado. `""` no cadastro e em atletas sem nota; "8,0" ou "0,0" na edição. |

```json
{ "name": "Ana Lima", "position": "GOALKEEPER", "rating": "8,5" }
```

#### `InvalidField` — item de `errors` no `ProblemDetail`

O envelope de erro (RFC 9457) não muda. `field` passa a aceitar `"rating"`, com exatamente um item por nota recusada.

| `field` | HTTP | `message` |
| --- | --- | --- |
| `rating` | 400 | "Informe a nota em números, por exemplo 7,5." |
| `rating` | 400 | "Informe uma nota de 0,0 a 10,0." |
| `rating` | 400 | "Informe a nota com no máximo uma casa decimal, por exemplo 7,5." |

```json
{
  "type": "about:blank",
  "title": "Dados inválidos",
  "status": 400,
  "detail": "Corrija os campos indicados e tente novamente.",
  "instance": "/api/athletes",
  "errors": [
    { "field": "name", "message": "Informe um nome com 2 a 100 caracteres." },
    { "field": "rating", "message": "Informe uma nota de 0,0 a 10,0." }
  ]
}
```

> **Limite conhecido:** um erro de **tipo** (por exemplo, `"rating": "abc"`) interrompe a leitura do corpo, e a resposta traz só esse campo, mesmo que o nome também seja inválido. `position` já funciona assim. Não afeta a interface, que valida todos os campos antes de enviar (RF13).

#### Tabela `athlete` — `V3__add_athlete_rating.sql`

| Coluna | Tipo | Nulo | Descrição |
| --- | --- | --- | --- |
| `rating` | `DECIMAL(3, 1)` | sim | Nota do atleta. Sem valor padrão; nulo significa sem nota. |

```sql
ALTER TABLE athlete
    ADD COLUMN rating DECIMAL(3, 1),
    ADD CONSTRAINT ck_athlete_rating CHECK (rating BETWEEN 0 AND 10);
```

- Os atletas existentes ficam com `NULL`, e nenhuma outra coluna é alterada (RF21).
- A migração não reescreve a tabela: levou cerca de 4 ms com 10.000 linhas no protótipo.
- O `CHECK` é uma segunda barreira para a **faixa**, não para as casas decimais. O PostgreSQL arredonda antes de avaliá-lo: `10.04` seria gravado como `10.0`. Por isso, a validação do backend é obrigatória.
- Não há índice em `rating`: ordenar e filtrar por nota está fora do escopo.

#### Mapeamento `AthleteEntity` → `AthleteResponse`

| Origem | Destino |
| --- | --- |
| `rating` (`BigDecimal` de escala 1, ou nulo) | `rating` (número ou `null`), sem conversão |

### Endpoints da API

Nenhuma rota é criada. As respostas 404, 503 e "Requisição malformada" continuam como no PRD de Cadastro de Atletas.

#### Visão geral

| Método | Rota | Mudança |
| --- | --- | --- |
| `GET` | `/api/athletes` | Cada atleta traz `rating` |
| `POST` | `/api/athletes` | Aceita `rating` opcional |
| `PUT` | `/api/athletes/{id}` | Aceita `rating` opcional; ausente ou `null` remove a nota |
| `DELETE` | `/api/athletes/{id}` | Nenhuma |

---

#### `GET /api/athletes`

Lista uma página de atletas. O parâmetro `page`, a ordenação (`createdAt`, `id`, decrescentes) e a paginação não mudam (RF20).

**Respostas**

| Status | Corpo | Quando |
| --- | --- | --- |
| `200` | `AthletePageResponse` | Página encontrada, inclusive lista vazia |
| `400` | `ProblemDetail` | `page` inválido |
| `503` | `ProblemDetail` | Banco indisponível |

**Exemplo — sucesso**

```http
GET /api/athletes?page=0
```

```json
{
  "content": [
    { "id": "5b0c6f7e-2a4d-4d0e-9f38-1c2a7d9e4b11", "name": "Ana Lima", "position": "GOALKEEPER", "rating": 0.0, "registeredOn": "2026-03-15" },
    { "id": "0c9d3b52-77a1-4b7e-8a55-6f2f1e0b9d34", "name": "Bruna Reis", "position": "PIVOT", "rating": null, "registeredOn": "2026-03-14" }
  ],
  "page": 0,
  "size": 10,
  "totalElements": 2,
  "totalPages": 1
}
```

> A interface exibe "0,0" na primeira linha e "Sem avaliação" na segunda. Com a lista vazia, a resposta e a tela não mudam.

---

#### `POST /api/athletes`

Cadastra um atleta, com ou sem nota.

**Corpo:** `AthleteRequest`

| Parâmetro | Tipo | Padrão | Regras |
| --- | --- | --- | --- |
| `rating` | número ou `null` | `null` | De 0 a 10, no máximo uma casa decimal, sem arredondamento |

**Respostas**

| Status | Corpo | Quando |
| --- | --- | --- |
| `201` | `AthleteResponse` | Atleta cadastrado |
| `400` | `ProblemDetail` com `errors` | Nome, posição ou nota inválidos |
| `400` | `ProblemDetail` | JSON malformado |
| `503` | `ProblemDetail` | Banco indisponível |

**Exemplo — nota inteira**

```http
POST /api/athletes
{ "name": "Ana Lima", "position": "GOALKEEPER", "rating": 7 }
```

A resposta é `201`, no formato de `AthleteResponse`, com `"rating": 7.0`.

**Exemplo — nota não numérica**

```http
POST /api/athletes
{ "name": "Ana Lima", "position": "GOALKEEPER", "rating": "8.5" }
```

A resposta é `400`, no envelope de `InvalidField`, com um único item: `{ "field": "rating", "message": "Informe a nota em números, por exemplo 7,5." }`.

> Se o servidor recusar a nota com o formulário aberto, a mensagem aparece no campo Nota, que recebe o foco se for o primeiro inválido.

---

#### `PUT /api/athletes/{id}`

Substitui todos os dados editáveis do atleta: nome, posição e nota. As regras de `rating` são as mesmas do `POST`.

**Respostas**

| Status | Corpo | Quando |
| --- | --- | --- |
| `200` | `AthleteResponse` | Atleta alterado |
| `400` | `ProblemDetail`, com `errors` se houver campo inválido | Dados inválidos, JSON malformado ou `id` que não é UUID |
| `404` | `ProblemDetail` | Atleta não existe |
| `503` | `ProblemDetail` | Banco indisponível |

**Exemplo — remover a nota**

```http
PUT /api/athletes/5b0c6f7e-2a4d-4d0e-9f38-1c2a7d9e4b11
{ "name": "Ana Lima", "position": "GOALKEEPER", "rating": null }
```

A resposta é `200`, no formato de `AthleteResponse`, com `"rating": null`.

> Omitir `rating` tem o mesmo efeito de `null`: remove a nota. É a premissa do PRD de que a alteração substitui todos os dados editáveis. A interface envia sempre a nota atual, e por isso alterar só a posição mantém a nota (RF7).

---

**OpenAPI:** `rating` é documentado nos dois records com `@Schema(types = {"number", "null"})`, descrição e exemplo. O request inclui também `minimum`, `maximum` e `multipleOf`. A especificação gerada é a 3.1, em que `"null"` faz parte de `type`. O enum de `InvalidField.field` passa a listar `name`, `position` e `rating`.

## Pontos de integração

Não se aplica: não há integração externa. A única comunicação é a que já existe entre o frontend e o backend, com timeout de 10 segundos em `http.ts`. O `PUT` é idempotente, o `POST` não é, e o cliente não repete requisições.

## Abordagem de testes

Meta de cobertura: **mínimo de 80%** no backend (`./gradlew check`) e no frontend (`npm run test:coverage`), conforme o `CLAUDE.md` e o `tests.md`. Os testes seguem FIRST e Given/When/Then, sem comentários.

### Testes de unidade

**Backend** (JUnit, Mockito e AssertJ, sem contexto Spring)

| ID | Nome do caso de teste | Critérios de aceitação | Resultado esperado |
|----|-----------------------|------------------------|--------------------|
| TU-01 | Validação aceita nota nula, 0, 0.0, 0.1, 7, 9.9, 10 e 10.0 | CA-02, CA-04, CA-05 | Nenhuma violação. |
| TU-02 | Validação recusa -0.1, -1, 10.1, 11 e 1e999999999 | CA-07, CA-15 | Uma violação em `rating`, com a mensagem de faixa. |
| TU-03 | Validação recusa 4.85, 7.50 e 1e-999999999 | CA-09, CA-15 | Uma violação em `rating`, com a mensagem de casas decimais. |
| TU-04 | Validação de 10.05 e -0.05 informa só a faixa | CA-10 | Exatamente uma violação, de faixa. |
| TU-05 | `AthleteProfile` normaliza a nota para uma casa | CA-04, CA-06 | 7 → 7.0; 1E+1 → 10.0; 0 → 0.0; nulo continua nulo. |
| TU-06 | `AthleteProfile` não arredonda | CA-09 | 7.55 lança `ArithmeticException`. |
| TU-07 | `AthleteEntity.update` troca nome, posição e nota e preserva `createdAt` | CA-12, CA-13, CA-17 | Novos valores, inclusive nota nula; `createdAt` original. |
| TU-08 | `AthleteMapper` diferencia nota 0.0 de nota ausente | CA-06 | `rating` 0.0 e `null`, respectivamente. |
| TU-09 | `AthleteService.create` grava a nota informada | CA-01 | A entidade salva e a resposta têm a nota. |
| TU-10 | `AthleteService.update` altera e remove a nota | CA-12, CA-13 | A resposta tem a nova nota ou `null`. |
| TU-11 | Logs do serviço não registram a nota | Privacidade (LGPD) | Os eventos de cadastro e alteração não têm a chave `rating`. |

**Frontend** (Vitest e Testing Library)

| ID | Nome do caso de teste | Critérios de aceitação | Resultado esperado |
|----|-----------------------|------------------------|--------------------|
| TU-12 | `parseRating` aceita vírgula, ponto, inteiros, limites e espaços nas extremidades | CA-03, CA-04, CA-05 | "4,8" e "4.8" → 4.8; "7" → 7; "0", "0,0", "0,1", "9,9", "10,0" e " 7,5 " → valor correspondente. |
| TU-13 | `parseRating` trata vazio e só espaços como sem nota | CA-02 | `rating: null`. |
| TU-14 | `parseRating` recusa "abc", "8,", ",5", "1.000,5" e "1e1" | CA-08 | Mensagem de não numérico. |
| TU-15 | `parseRating` recusa "-1", "10,1" e "11" | CA-07 | Mensagem de faixa. |
| TU-16 | `parseRating` recusa "4,85" e "7,50" | CA-09 | Mensagem de casas decimais. |
| TU-17 | `parseRating` informa a faixa antes das casas decimais | CA-10 | "10,05" e "-0,05" → mensagem de faixa. |
| TU-18 | `formatRating` usa vírgula e uma casa | CA-01, CA-04, CA-06 | 0 → "0,0"; 4.8 → "4,8"; 7 → "7,0"; 10 → "10,0". |
| TU-19 | As 101 notas possíveis sobrevivem à ida e volta entre texto e número | CA-05 | `parseRating(formatRating(n))` devolve `n` de 0,0 a 10,0. |
| TU-20 | `validateAthleteInput` reúne erros de nome e nota | CA-11 | `errors.name` e `errors.rating` na mesma validação. |
| TU-21 | `toFormValues` preenche a nota da edição | CA-06, CA-12 | 6 → "6,0"; 0 → "0,0"; `null` → "". |
| TU-22 | `AthleteRatingField` expõe rótulo, opcionalidade, orientação e erro | CA-19 | Nome "Nota (opcional)"; descrição com a orientação e, no erro, também a mensagem; campo inválido; `inputmode="decimal"`. |
| TU-23 | `AthleteRatingCell` exibe a nota ou a ausência | CA-06, CA-20 | Célula de nome "8,5", "0,0" ou "Sem avaliação"; o prefixo "Nota" fica fora do nome acessível. |
| TU-24 | A tabela exibe "Nota" entre "Posição" e "Data de cadastro" | CA-20 | Cabeçalhos e células na ordem do RF15. |
| TU-25 | `isAthlete` exige nota numérica ou nula | CA-06 | Aceita 8.5 e `null`; recusa `"8.5"` e campo ausente. |
| TU-26 | Erro 400 com `field: "rating"` vira erro do campo | CA-15 | `AthleteApiError` do tipo `invalid`, com `fieldErrors.rating`. |

### Testes de integração

**Backend** (`@WebMvcTest`, `@DataJpaTest` e `@SpringBootTest` com PostgreSQL via Testcontainers)

| ID | Nome do caso de teste | Critérios de aceitação | Resultado esperado |
|----|-----------------------|------------------------|--------------------|
| TI-01 | Contrato JSON do cadastro com nota, com `null` e sem o campo | CA-01, CA-02 | 201; JSON estrito com `rating` 8.5 ou `null`. |
| TI-02 | `POST` e `PUT` recusam `"8.5"`, `"abc"`, `""`, `" "`, `true`, `{}` e `[8.5]` | CA-15 | 400, só o campo `rating`, mensagem de não numérico; serviço não chamado. |
| TI-03 | `POST` e `PUT` recusam notas fora da faixa e com duas casas | CA-07, CA-09, CA-10, CA-15 | 400, um item em `errors`, com a mensagem da regra. |
| TI-04 | Nome vazio e nota 11 são recusados juntos | CA-11 | `errors` com `name` e `rating`, nessa ordem. |
| TI-05 | Nota recusada não aparece no log | Privacidade (LGPD) | O log tem `fields="[rating]"` e não tem o valor enviado. |
| TI-06 | Cadastrar, alterar e remover a nota persiste e não muda a ordem | CA-01, CA-12, CA-13, CA-17 | A listagem devolve cada nota salva, na ordem de cadastro. |
| TI-07 | Requisição com nota inválida não altera o banco | CA-15 | Nenhum atleta criado; o existente mantém os dados. |
| TI-08 | A nota persiste com exatidão | CA-05, CA-06 | 0.0, 0.1, 9.9, 10.0 e nulo relidos do banco com o mesmo valor. |
| TI-09 | `ck_athlete_rating` recusa notas fora da faixa inseridas por SQL | CA-15 | `DataIntegrityViolationException` para 10.1 e -0.1. |
| TI-10 | A migração V3 preserva os atletas cadastrados na V2 | CA-16 | Mesmos id, nome, posição e `created_at`; `rating` nulo. |
| TI-11 | p95 de listar, cadastrar e alterar com 10.000 atletas, com e sem nota | CA-23 | Cada operação em menos de 1 segundo. |
| TI-12 | OpenAPI descreve a nota | Documentação da API | `rating` nos dois schemas, com tipo e limites; `rating` no enum de `InvalidField.field`. |

> **TI-10:** usa a API do Flyway em um esquema separado do mesmo contêiner: migra até a versão 2, insere os atletas, migra até a última e compara. O teste não pode rodar em uma transação do Spring (`@DataJpaTest` abre uma por padrão), porque o `ALTER TABLE` esperaria pelo bloqueio das linhas não confirmadas.

**Frontend** (tela completa, com o serviço ou o `fetch` substituído)

| ID | Nome do caso de teste | Critérios de aceitação | Resultado esperado |
|----|-----------------------|------------------------|--------------------|
| TI-13 | Cadastrar com "8,5" e com "4.8" envia números | CA-01, CA-03 | Corpo com `rating: 8.5` e `rating: 4.8`. |
| TI-14 | Cadastrar com a nota vazia ou só com espaços envia `null` | CA-02 | Corpo com `rating: null`. |
| TI-15 | Nota inválida não é enviada e mantém o texto digitado | CA-07, CA-08, CA-09, CA-10 | Serviço não chamado; uma mensagem; valor mantido; foco no campo. |
| TI-16 | Nome vazio e nota "11" mostram os dois erros e podem ser corrigidos | CA-11 | Duas mensagens; posição e nota mantidas; ao corrigir, o atleta é enviado. |
| TI-17 | Nota recusada pelo servidor aparece no campo Nota | CA-15 | Mensagem do servidor no campo; formulário aberto. |
| TI-18 | Editar mostra "6,0" e salva "7,5" na mesma página | CA-12 | Campo preenchido; `PUT` com 7.5; listagem recarregada na página atual. |
| TI-19 | Limpar a nota na edição a remove | CA-13 | `PUT` com `rating: null`. |
| TI-20 | Alterar só a posição mantém a nota | CA-14 | `PUT` com a nota original. |
| TI-21 | A tecla Tab leva de Posição para Nota | CA-18 | Foco no campo Nota. |

### Testes E2E

| ID | Nome do caso de teste | Critérios de aceitação | Resultado esperado |
|----|-----------------------|------------------------|--------------------|
| E2E-01 | Cadastrar com nota, ver na listagem, alterar e remover | CA-01, CA-12, CA-13 | "8,5" → "7,5" → "Sem avaliação", que se mantém após recarregar. |
| E2E-02 | Cadastrar com nota usando só o teclado | CA-18 | A nota é preenchida depois da posição, com foco visível. |
| E2E-03 | axe na listagem com e sem nota e no formulário com e sem erro na nota, nos dois temas | CA-19, CA-22 | Nenhuma violação crítica ou séria. |
| E2E-04 | Listagem em 360, 640, 768 e 1280 px, nos dois temas | CA-21 | Sem rolagem horizontal, com nota "10,0", sem nota e nome de 100 caracteres. |
| E2E-05 | Em 360 px, a nota continua associada à coluna | CA-20 | Existe o cabeçalho de coluna "Nota"; a célula tem nome "8,5" e exibe "Nota 8,5". |
| E2E-06 | Cores da nota, de "Sem avaliação", da orientação e de "(opcional)" nos dois temas | CA-21 | Cores iguais às dos tokens definidos. |

E2E-04 verifica também que o nome ocupa uma largura mínima (por exemplo, 90 px), porque a ausência de rolagem não garante a legibilidade.

**Testes existentes que precisam mudar**

| Arquivo | Motivo |
| --- | --- |
| `AthleteApiSpecificationTest` | Enum de `InvalidField.field` com `rating`. |
| `AthleteControllerCreateTest`, `AthleteControllerListTest` | JSON estrito passa a ter `rating`. |
| Demais testes do backend que usam `AthleteRequest`, `AthleteResponse`, `register` ou `update` | Novas assinaturas. |
| `AthleteListPerformanceTest` | Dados com e sem nota. |
| `athleteFormDialog.test.tsx` | Espera dois campos; passam a ser três. |
| `athleteFixtures.ts` e literais de `Athlete`, `AthleteInput` e `AthleteFormValues` | Campo `rating` obrigatório no tipo. |
| Testes que conferem o corpo enviado (`athletesCreate`, `athletesEdit`, `athletesKeyboard`, `useAthleteForm`, `athleteValidation`) | Corpo passa a ter `rating: null`. |
| `e2e/tests/support/mockApi.ts` | Sem `rating` em `SAMPLE`, o guard recusa a resposta e a listagem mostra erro. O typecheck do E2E não detecta isso. |
| `e2e/tests/support/athletes.ts`, `screen.ts` | `register` com nota opcional; localizador do campo Nota. |

**Limite de 100 linhas:** `AthleteServiceTest` (97), `athletes.spec.ts` (95), `paletteList.ts` (95), `AthleteApiSpecificationTest` (91), `accessibilityStates.ts` (91) e `AthleteControllerFailureTest` (87) quase não têm espaço. Os casos novos vão para os arquivos listados em "Arquivos relevantes e dependentes".

## Sequenciamento do desenvolvimento

### Ordem de construção

1. **Banco, persistência e domínio:** `V3`, `AthleteProfile`, `AthleteEntity`, `AthleteMapper.toProfile` e `AthleteService`, com TU-05 a TU-07 e TI-08 a TI-10. É a base de tudo, e a migração é a parte de maior impacto nos dados existentes.
2. **Contrato e validação da API:** `ValidRating`, `RatingValidator`, `RatingDeserializer`, `AthleteRequest`, `AthleteResponse`, `AthleteField`, tratamento de erro e OpenAPI, com TU-01 a TU-04, TU-08 a TU-11, TI-01 a TI-07, TI-11 e TI-12. Depende do passo 1. No fim, o backend está completo e compatível com o frontend atual.
3. **Regras e contrato do frontend:** tipos, `athleteRating.ts`, `athleteFormValues.ts`, `athleteValidation.ts`, mensagens e guards, com TU-12 a TU-21, TU-25 e TU-26. Depende do contrato do passo 2.
4. **Formulário:** `FieldError`, `OptionalFieldLabel`, `AthleteRatingField`, `useAthleteForm`, `AthleteForm` e `AthleteFormDialog`, com TU-22 e TI-13 a TI-21. Depende do passo 3.
5. **Listagem:** token `ink-subtle`, `AthleteRatingCell`, coluna e mudança do ponto de quebra, com TU-23 e TU-24. Depende do passo 3 e pode ser feita em paralelo com o passo 4.
6. **E2E:** suporte (`mockApi.ts`, `athletes.ts`, `screen.ts`) e E2E-01 a E2E-06. Depende dos passos 4 e 5.

Os passos 3 a 5 devem ser entregues juntos: um formulário sem o campo enviaria a alteração sem a nota e a apagaria.

### Dependências técnicas

- Nenhuma biblioteca nova. O projeto já tem Bean Validation, Jackson 3, Flyway, springdoc e Testcontainers.
- Docker, para os testes de integração e E2E, e JDK 27, como hoje.
- O backend precisa ser reiniciado para aplicar a `V3` antes do E2E: fora do CI, o Playwright reutiliza um servidor que já esteja no ar.

## Monitoramento e observabilidade

O projeto não tem Actuator nem métricas, e esta funcionalidade não os adiciona. Os eventos de log continuam os mesmos, e **a nota nunca é registrada** (LGPD).

| Evento | Nível | Mudança |
| --- | --- | --- |
| Atleta cadastrado, atleta alterado | `INFO` | Nenhuma: continuam só com `athleteId` e `position` |
| Requisição recusada por validação | `DEBUG` | `fields` pode conter `rating`: o nome do campo, nunca o valor |

A exceção do Jackson pode citar o valor recebido, por isso o handler não a registra. `spring.mvc.log-resolved-exception: false` continua necessário pelo mesmo motivo.

## Considerações técnicas

### Principais decisões

- **Número JSON estrito para a nota (decisão do usuário):** é exato para uma casa decimal nas duas pontas (TU-19 percorre todos os valores) e fica pronto para a montagem de times. *Alternativas descartadas:* texto decimal, que obrigaria todo consumidor a converter; número tolerante, em que `""` vira nulo sem erro e apaga a nota.
- **Desserializador no campo, em vez de configuração global:** `spring.jackson.mapper.allow-coercion-of-scalars: false` recusa `"8.5"` e `""`, mas ainda aceita `" "` como nulo e afetaria todos os contratos da aplicação. O desserializador cobre os três casos e só vale para a nota.
- **Restrição própria (`@ValidRating`), em vez de `@DecimalMin`, `@DecimalMax` e `@Digits`:** com as anotações padrão, `10.05` gera duas mensagens para o mesmo campo, e o RF12 pede uma, em ordem definida. O custo são dois arquivos pequenos.
- **`AthleteProfile` como objeto de parâmetros:** `register` teria quatro parâmetros, acima do limite de três, e a normalização da nota ganha um lugar único. *Alternativa descartada:* passar `AthleteRequest` à entidade, o que acoplaria a persistência ao contrato HTTP.
- **Normalização depois da validação:** se fosse feita no construtor de `AthleteRequest`, como a remoção de espaços do nome, "7.50" viraria 7.5 e deixaria de ser recusado.
- **`CHECK` no banco:** o PRD pede só a coluna. A restrição protege a faixa contra escrita direta, segue o padrão de `ck_athlete_position` e não tem custo perceptível.
- **Texto no estado do formulário:** é o que permite manter "4,85" ou "abc" como foi digitado (RF12) e não reformatar durante a digitação.
- **`type="text"` com `inputMode="decimal"`:** `type="number"` descarta entradas inválidas sem avisar, o que impediria de mostrar a mensagem certa, e trata a vírgula de forma diferente em cada navegador.
- **Formatação com `toFixed(1)` e troca do ponto por vírgula:** o valor já tem no máximo uma casa, então não há arredondamento, e o resultado não depende do idioma do ambiente. Segue o estilo de `formatRegistrationDate`.
- **Cartões até 767 px (decisão do usuário):** com a coluna nova, a tabela em 640 px estoura a largura em 10 px e deixa 13 px para o nome. Com a mudança, não há rolagem em 360, 640, 767 e 768 px, e o nome tem 116 px em 768 px. *Alternativas descartadas:* cartões até 1023 px; compactar a tabela em todas as larguras.
- **Token `ink-subtle`:** o número usa `ink-muted`, como as demais colunas (RF18), e não havia um tom mais discreto que ele. Aplicar opacidade criaria uma cor fora dos tokens, com contraste variável.
- **Nome `rating` no código e na API:** o código do projeto é em inglês, e a interface exibe "Nota".

### Riscos conhecidos

- **Frontend antigo aberto durante a entrega:** uma aba carregada antes da atualização envia a alteração sem `rating` e remove a nota. *Mitigação:* publicar backend e frontend juntos. O risco é baixo, porque as notas só existem depois da entrega.
- **Frontend novo com backend antigo:** a resposta sem `rating` é recusada pelo guard, e a listagem mostra erro. *Mitigação:* publicar o backend primeiro.
- **Volta à versão anterior do backend:** é segura. A coluna é aditiva, e a validação do Hibernate ignora colunas não mapeadas.
- **Teclado em celulares:** alguns aparelhos podem não mostrar a vírgula com `inputmode="decimal"`, e há guias de design que desaconselham seu uso por isso. *Mitigação:* o ponto também é aceito (RF9); verificar no QA em Android e iOS.
- **Precisão extrema na digitação:** "10,00000000000000000001" recebe a mensagem de casas decimais em vez da de faixa, porque `Number` o lê como 10. A nota é recusada do mesmo jeito, portanto o risco é aceito.
- **Zeros à esquerda e "-0":** o PRD não trata "07" nem "-0". Premissa: são aceitos como 7,0 e 0,0, porque têm o mesmo valor.
- **Barra de rolagem em 768 px:** ela reduz a largura útil para o nome a cerca de 100 px. *Mitigação:* E2E-04 verifica a largura mínima.
- **Dados pessoais no erro do banco:** uma violação do `CHECK` traz a linha inteira no detalhe da mensagem do PostgreSQL. A API não chega a esse ponto, porque valida antes. É o mesmo risco que já existe com `ck_athlete_position`.
- **Edições simultâneas:** a última gravação prevalece, como hoje.

### Conformidade com o AGENTS.md e as rules

Neste projeto, o arquivo de instruções é o `.claude/CLAUDE.md`, e as rules ficam em `.claude/rules/`. Foram lidos o `CLAUDE.md`, `code-standarts.md`, `folder-structure.md`, `java.md`, `spring.md`, `spring-infrastructure.md` e `tests.md`.

- **CLAUDE.md:** a cor nova é um token semântico com valor claro e escuro; os componentes não usam classes de paleta.
- **code-standarts.md:** no máximo três parâmetros (`AthleteProfile`); limites, escala e mensagens em constantes; guard clauses; arquivos de até 100 linhas e funções de até 30. O único comentário previsto explica a expressão regular de `parseRating`, exceção que a regra permite. `AthleteService` (92 linhas) não cresce.
- **folder-structure.md:** tudo fica no módulo de atletas. Não se cria `shared/`, porque não há um segundo módulo que use a nota.
- **java.md:** `AthleteProfile` é um record; `Objects.isNull` em vez de `== null`; `final` em parâmetros e variáveis; Lombok na entidade.
  - *Desvio:* o getter da nota devolve `BigDecimal` nulo, e não `Optional`. É um componente de record e um campo JPA, em que a regra não recomenda `Optional`, e o nulo faz parte do contrato.
  - *Desvio:* `setScale` pode lançar `ArithmeticException`, que não é uma exceção própria. Ela indica erro de programação, não um erro de negócio.
- **spring.md:** Bean Validation no controller; erros em `ProblemDetail`; `BigDecimal` com precisão e escala explícitas; transações sem mudança; OpenAPI atualizado junto com os endpoints.
- **spring-infrastructure.md:** sem configuração nova; logs sem dado pessoal; testes por camada, com PostgreSQL real.
- **tests.md:** 80% de cobertura; pirâmide com 26 casos de unidade, 21 de integração e 6 E2E; dados próprios em cada teste. Nenhum teste existente é enfraquecido: os que mudam acompanham o contrato novo.

### Conformidade com skills

| Skill | Aplicação | Desvios e justificativas |
| --- | --- | --- |
| `react` | Obrigatória em `frontend/`: componentes de até 30 linhas (daí `OptionalFieldLabel` e `FieldError`), props explícitas, regra em `lib/`, sem `useEffect` novo, `useId`, `aria-*`, guards em vez de `as`. | Nenhum. |
| `impeccable` | Recomendada para revisar o campo, a célula e o layout de cartões. | Só como orientação; as regras da skill `react` e os tokens do projeto prevalecem. |

### Arquivos relevantes e dependentes

**Backend** (`backend/src/main/java/com/ericpinto/financeapp/athlete/`, salvo indicação)

- Novos: `persistence/AthleteProfile.java`, `dto/{ValidRating,RatingValidator,RatingDeserializer}.java` e `backend/src/main/resources/db/migration/V3__add_athlete_rating.sql`
- Modificados: `persistence/AthleteEntity.java`, `dto/{AthleteRequest,AthleteResponse}.java`, `enums/AthleteField.java`, `service/{AthleteMapper,AthleteService}.java`, `controller/{AthleteRequestExceptionHandler,AthleteApiDocs}.java`
- Testes novos (em `backend/src/test/java/com/ericpinto/financeapp/athlete/`): `dto/AthleteRequestRatingTest`, `persistence/{AthleteProfileTest,AthleteRatingPersistenceTest,AthleteRatingMigrationTest}`, `service/AthleteServiceRatingTest`, `controller/{AthleteControllerRatingTest,AthleteApiRatingFlowTest,AthleteRatingSpecificationTest,AthleteWritePerformanceTest}`

**Frontend** (`frontend/src/athletes/`, salvo indicação)

- Novos: `lib/{athleteRating,athleteFormValues}.ts`, `components/{AthleteRatingField,AthleteRatingCell,OptionalFieldLabel,FieldError}.tsx`
- Modificados: `types/athlete.ts`, `lib/{athleteMessages,athleteValidation,fieldClasses}.ts`, `services/athleteGuards.ts`, `hooks/useAthleteForm.ts`, `components/{AthleteForm,AthleteFormDialog,AthleteNameField,AthletePositionField,AthleteRow,AthleteRowActions,AthletesTable,AthletesTableHead}.tsx` e `frontend/src/index.css`
- Testes novos (em `test/`): `athleteRating.test.ts`, `athleteFormValues.test.ts`, `athleteGuards.test.ts`, `athleteRatingField.test.tsx`, `athletesTable.test.tsx`, `athletesCreateRating.test.tsx`, `athletesEditRating.test.tsx`

**E2E** (`e2e/tests/`)

- Novos: `athleteRating.spec.ts`, `support/ratingJourney.ts`, `support/paletteRating.ts`
- Modificados: `support/{athletes,screen,mockApi,palette}.ts`

**Documentos**

- `tasks/prd-nota-atleta/prd.md`: requisitos (RF*) e critérios de aceitação (CA-*).
- `tasks/prd-cadastro-atletas/prd.md` e `techspec.md`: regras e contratos que continuam valendo.

**Referências consultadas**

- [PostgreSQL 18: tipos numéricos](https://www.postgresql.org/docs/18/datatype-numeric.html) — arredondamento para a escala da coluna.
- [GOV.UK: por que mudaram o tipo do campo numérico](https://technology.blog.gov.uk/2020/02/24/why-the-gov-uk-design-system-team-changed-the-input-type-for-numbers/) — problemas de `type="number"`.
- [Design system do governo do Chipre: campos numéricos](https://gov-cy.github.io/govcy-design-system-docs/patterns/numeric_inputs) — ressalva sobre `inputmode="decimal"`.
