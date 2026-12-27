# Spring Rules

Rules for application code and data access in `backend/`. External integrations, configuration, observability and tests are in [spring-infrastructure.md](spring-infrastructure.md). Examples are illustrative. Spring code also follows [code-standarts.md](code-standarts.md), [tests.md](tests.md) and [folder-structure.md](folder-structure.md).

---

## 1. Analyze the project before applying any recommendation

Before writing or changing code, check:

- `backend/build.gradle`: Java version, Spring Boot version, available dependencies.
- `backend/src/main/resources/`: existing configuration and profiles.
- The module being changed and its neighbors: structure, naming, established conventions.

Do not blindly apply generic best practices when they conflict with the project's actual context. APIs and examples must be valid for the versions in use (currently Java 17, Spring Boot 4, Spring Framework 7), and features from newer Java versions (e.g. virtual threads from Java 21) are not available.

Some sections here and in [spring-infrastructure.md](spring-infrastructure.md) depend on libraries that may not be installed (MongoDB, Testcontainers, Actuator, Resilience4j, tracing). Check `build.gradle` first. Add a dependency only when the task needs it, and say so.

---

## 2. Constructor injection, never `@Autowired`

Always inject dependencies through the constructor, into `final` fields. Never use `@Autowired`, on fields, setters or constructors. With Lombok, use `@RequiredArgsConstructor`. This also applies to test classes where Spring allows it; for test doubles in a Spring context, use `@MockitoBean`.

```java
@Service
public class TransactionService {
    @Autowired
    private TransactionRepository repository;
}
```

The above is wrong: the dependency is hidden, mutable and hard to replace in a unit test.

```java
@Service
@RequiredArgsConstructor
public class TransactionService {
    private final TransactionRepository repository;
    private final TransactionMapper mapper;
}
```

---

## 3. Know every annotation you use

Never add an annotation without understanding its behavior and limitations. Common traps:

| Annotation | Trap |
| --- | --- |
| `@Transactional`, `@Async`, `@Cacheable`, `@Retryable` | Proxy-based: ignored on self-invocation and on private methods |
| `@Async`, `@Retryable` | Do nothing unless enabled (`@EnableAsync`, `@EnableResilientMethods`) |
| `@Data` on a JPA entity | Generated `equals`/`hashCode`/`toString` can trigger lazy loading or infinite recursion |
| `@ManyToOne`, `@OneToOne` | `EAGER` by default: declare `fetch = FetchType.LAZY` |
| `@Enumerated` | `ORDINAL` by default, which breaks when constants are reordered: use `EnumType.STRING` |
| `@Modifying` | Bypasses the persistence context, which may be left with stale entities |
| `@TransactionalEventListener` | Runs after commit by default, and does not run if there is no transaction |

---

## 4. Transactions

- Put `@Transactional` on public service methods that define a unit of work. Never on controllers.
- Use `@Transactional(readOnly = true)` for methods that only read.
- Keep transactions short. Never call an external API (including Anthropic) while holding one open.

### Propagation

- `REQUIRED` (default): joins the current transaction or creates one. Right for most cases.
- `REQUIRES_NEW`: independent transaction that commits even if the caller rolls back (e.g. an audit record). It takes a second connection from the pool.
- `MANDATORY`: fails if there is no transaction. Useful for operations that must never run on their own.

### Isolation

Keep the database default (`READ_COMMITTED` in PostgreSQL) unless there is a concrete concurrency problem. For concurrent updates to money, such as a balance, choose explicitly between optimistic locking (`@Version`), pessimistic locking (`@Lock`), an atomic update query or `SERIALIZABLE` with retries. A read-modify-write without any of these loses updates.

### Rollback

By default Spring rolls back on `RuntimeException` and `Error`, and **commits on checked exceptions**. Declare `rollbackFor` when a checked exception must undo the work. Catching an exception inside the method and not rethrowing it also prevents the rollback.

```java
@Transactional(rollbackFor = StatementParseException.class)
public void importStatement(StatementFile file) throws StatementParseException {
    List<Transaction> transactions = parser.parse(file);
    repository.saveAll(transactions);
}
```

### Proxy limitations

A call from one method to another in the same class does not go through the proxy, so the annotation is ignored.

```java
public void importAll(List<Entry> entries) {
    entries.forEach(this::importOne);
}

@Transactional
public void importOne(Entry entry) {
    repository.save(mapper.toEntity(entry));
}
```

Above, `importOne` runs without its transaction. Move it to another bean:

```java
@Service
@RequiredArgsConstructor
public class StatementImporter {
    private final EntryImporter entryImporter;

    public void importAll(List<Entry> entries) {
        entries.forEach(entryImporter::importOne);
    }
}
```

---

## 5. Exceptions and HTTP error responses

- Throw specific exceptions that name the problem (`AccountNotFoundException`, not `RuntimeException`).
- Do not `catch (Exception e)` or `catch (Throwable t)` in application code, and never swallow an exception.
- Services do not know about HTTP. Map exceptions to status codes in a `@RestControllerAdvice`.
- All error responses use `ProblemDetail` (RFC 9457). Never expose stack traces, SQL or internal class names.

```java
public class AccountNotFoundException extends RuntimeException {
    public AccountNotFoundException(UUID id) {
        super("Account %s was not found".formatted(id));
    }
}
```

```java
@RestControllerAdvice
public class AccountExceptionHandler {
    private static final String NOT_FOUND_TITLE = "Account not found";

    @ExceptionHandler(AccountNotFoundException.class)
    public ProblemDetail handleNotFound(AccountNotFoundException exception) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, exception.getMessage());
        problem.setTitle(NOT_FOUND_TITLE);
        return problem;
    }
}
```

| Situation | Status |
| --- | --- |
| Malformed request or failed input validation | 400 |
| Not authenticated / not allowed | 401 / 403 |
| Resource does not exist | 404 |
| Conflict with current state, optimistic lock failure | 409 |
| Valid request that violates a business rule | 422 |
| External dependency unavailable | 503 |

---

## 6. Spring Data JPA

### N+1 queries

Do not access a lazy association inside a loop. Fetch what the use case needs with `@EntityGraph`, `join fetch` or a projection.

```java
List<Transaction> findByAccountId(UUID accountId);
```

If the caller reads `transaction.getCategory().getName()`, the above runs one extra query per category. Instead:

```java
@EntityGraph(attributePaths = "category")
List<Transaction> findByAccountId(UUID accountId);
```

### Pagination

Never return an unbounded collection from a table that grows. Use `Pageable` with a stable sort, and `Slice` when the total count is not needed. Do not combine pagination with `join fetch` on a collection: Hibernate paginates in memory.

```java
Slice<Transaction> findByAccountId(UUID accountId, Pageable pageable);
```

### Projections

For read-only views, select only the required columns instead of loading entities.

```java
public record TransactionSummary(UUID id, String description, BigDecimal amount) {}
```

```java
@Query("""
    select new com.ericpinto.financeapp.transaction.persistence.TransactionSummary(t.id, t.description, t.amount)
    from Transaction t
    where t.accountId = :accountId
    """)
Page<TransactionSummary> findSummaries(UUID accountId, Pageable pageable);
```

### Indexes and performance

- Index the columns used in frequent filters, joins and sorts. PostgreSQL does not index foreign keys automatically.
- Order the columns of a composite index to match the query, e.g. `(account_id, occurred_on)`.
- Validate slow or critical queries with `EXPLAIN ANALYZE`.
- Aggregate in the database (`sum`, `group by`), not by loading rows into memory.
- Set `spring.jpa.open-in-view: false`.
- Use `BigDecimal` with explicit precision and scale for money. Never `double` or `float`.
- Do not return entities from controllers. Map them to response records.

---

## 7. MongoDB

The project uses PostgreSQL. **Do not introduce MongoDB unless explicitly requested.** If it is adopted:

- Model documents around access patterns. Embed bounded data that is read together; reference data that grows without limit.
- Create indexes explicitly and check queries with `explain()`.
- Avoid N+1: load referenced documents in one `$in` query, and be careful with `@DBRef`.
- Paginate by an indexed key (range queries) on large collections, since large `skip` values are slow.
- Use field projections to avoid loading whole documents.
- Multi-document transactions require a replica set and a `MongoTransactionManager`.
- Store money as `Decimal128`.

```java
@Query(value = "{ 'accountId': ?0 }", fields = "{ 'description': 1, 'amount': 1 }")
Slice<StatementLine> findLines(UUID accountId, Pageable pageable);
```

---

## 8. API documentation: OpenAPI with Swagger UI

Every REST API is documented with OpenAPI and exposed through Swagger UI. Use springdoc-openapi (`springdoc-openapi-starter-webmvc-ui`), which generates the specification from the controllers. Check `build.gradle` first and pick the springdoc version that supports Spring Boot 4; add the dependency when the task needs it, and say so.

- Every controller and endpoint is documented: `@Tag` on the controller, `@Operation(summary = ...)` on each endpoint, and `@ApiResponse` for each status it can return, including the `ProblemDetail` error responses from section 5.
- Document request and response records with `@Schema` (description and example). The specification must describe the response records, never entities.
- Keep annotation texts in constants (see [code-standarts.md](code-standarts.md)).
- Declare general information (title, version, description) once, in an `OpenAPI` bean in a `config` package.
- Do not hand-write or commit a specification file: the code is the source of truth.
- A new or changed endpoint is not done until its documentation is updated.
- Do not expose Swagger UI or `/v3/api-docs` in production unless explicitly required. Disable them in `application-prod.yaml`.

```java
@RestController
@RequestMapping("/api/accounts")
@Tag(name = AccountController.TAG, description = "Account management")
public class AccountController {
    static final String TAG = "Accounts";
    private static final String FIND_SUMMARY = "Find an account by id";

    @Operation(summary = FIND_SUMMARY)
    @ApiResponse(responseCode = "200", description = "Account found")
    @ApiResponse(responseCode = "404", description = "Account not found",
            content = @Content(schema = @Schema(implementation = ProblemDetail.class)))
    @GetMapping("/{id}")
    public AccountResponse findById(@PathVariable UUID id) {
        return service.findById(id);
    }
}
```

```java
public record AccountResponse(
        @Schema(description = "Account identifier") UUID id,
        @Schema(description = "Account name", example = "Checking") String name) {}
```

```yaml
springdoc:
  swagger-ui:
    path: /swagger-ui.html
```

```yaml
springdoc:
  api-docs:
    enabled: false
  swagger-ui:
    enabled: false
```
