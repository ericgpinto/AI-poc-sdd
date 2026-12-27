# Spring Infrastructure Rules

Rules for external integrations, configuration, observability and tests in `backend/`. Examples are illustrative. Read together with [spring.md](spring.md), including its rule to analyze the project before applying any recommendation. This code also follows [code-standarts.md](code-standarts.md), [tests.md](tests.md) and [folder-structure.md](folder-structure.md).

---

## 1. External integrations

Every call that leaves the process (Anthropic, HTTP APIs) needs:

- **Timeouts**: explicit connect and read timeouts. Check that the client in use honors them, since not every SDK reads Spring's HTTP client properties.
- **Retries**: limited, with backoff and jitter, only for transient failures and idempotent operations. Never retry a 400 or 401. Check what the client already retries so attempts do not multiply.
- **Circuit breaker**: for dependencies that can stay down or slow (e.g. Resilience4j). Spring Framework 7 has `@Retryable` built in, but no circuit breaker.
- **Error handling**: translate client exceptions into specific application exceptions at the boundary, and decide what the user gets when the call fails.

```yaml
spring:
  http:
    clients:
      connect-timeout: 2s
      read-timeout: 10s
```

```java
@Component
@RequiredArgsConstructor
public class ExchangeRateClient {
    private static final String RATE_PATH = "/rates/{currency}";
    private final RestClient restClient;

    @Retryable(includes = ResourceAccessException.class, maxRetries = 2, delay = 300, multiplier = 2, jitter = 100)
    public ExchangeRate fetch(CurrencyCode currency) {
        return restClient.get()
                .uri(RATE_PATH, currency)
                .retrieve()
                .onStatus(HttpStatusCode::is5xxServerError, (request, response) -> {
                    throw new ExchangeRateUnavailableException(currency);
                })
                .body(ExchangeRate.class);
    }
}
```

---

## 2. Configuration and secrets

- Use YAML. This project's files are named `application.yaml`; keep that extension and do not create a parallel `application.yml`.
- Put environment differences in profiles (`application-dev.yaml`, `application-prod.yaml`).
- Group custom properties in a validated `@ConfigurationProperties` record. Do not scatter `@Value`. (`@Validated` needs `spring-boot-starter-validation`.)
- Never expose credentials or secrets: not in code, committed files, default values, logs, error responses or Actuator endpoints. Read them from environment variables.

```java
@Validated
@ConfigurationProperties(prefix = "app.exchange-rate")
public record ExchangeRateProperties(@NotNull URI baseUrl, @NotBlank String apiKey) {
    @Override
    public String toString() {
        return "ExchangeRateProperties[baseUrl=%s]".formatted(baseUrl);
    }
}
```

```yaml
app:
  exchange-rate:
    base-url: ${EXCHANGE_RATE_BASE_URL}
    api-key: ${EXCHANGE_RATE_API_KEY}
```

---

## 3. Observability

- **Structured logging**: SLF4J (`@Slf4j`) with key-value fields, and JSON output in production (`logging.structured.format.console: ecs`). Never `System.out`.
- **Metrics**: Actuator + Micrometer. Keep tag cardinality low: never tag with user, account or transaction IDs. Expose only the endpoints that are needed.
- **Distributed tracing**: Micrometer Tracing with OpenTelemetry. Build HTTP clients from the auto-configured builders so the trace context propagates.
- **Correlation IDs**: every log line of a request carries the same ID, via the trace ID or a filter that puts it in the MDC and clears it in a `finally`. Propagate it to async work and outgoing calls.
- Never log secrets, tokens, personal data or financial details such as balances and card numbers.

```java
log.atInfo()
        .addKeyValue("transactionId", transaction.getId())
        .addKeyValue("type", transaction.getType())
        .log("Transaction registered");
```

---

## 4. Tests

Prioritize unit and integration tests, following [tests.md](tests.md).

| What | How |
| --- | --- |
| Services, mappers, validators | JUnit + Mockito, no Spring context |
| Controllers, exception handlers | `@WebMvcTest` + `@MockitoBean` |
| Repositories, queries, locking | `@DataJpaTest` + Testcontainers with PostgreSQL |
| Module boundaries | Spring Modulith `ApplicationModules.of(...).verify()` |
| External clients | Stubbed HTTP server, including timeout and failure paths |

The current test configuration uses H2 in PostgreSQL mode, which does not reproduce PostgreSQL's locking, isolation or native SQL. Use Testcontainers when the behavior under test depends on the real database.

```java
@ExtendWith(MockitoExtension.class)
class AccountServiceTest {
    @Mock
    private AccountRepository repository;
    @InjectMocks
    private AccountService service;

    @Test
    void givenUnknownId_whenFindById_thenThrowsAccountNotFound() {
        UUID id = UUID.fromString("00000000-0000-0000-0000-000000000001");
        when(repository.findById(id)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> service.findById(id)).isInstanceOf(AccountNotFoundException.class);
    }
}
```

```java
@DataJpaTest
@Testcontainers
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
class TransactionRepositoryTest {
    @Container
    @ServiceConnection
    static PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:17-alpine");
}
```
