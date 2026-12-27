# Java Rules

Rules for all Java code in `backend/`. Examples are illustrative. Java code also follows [code-standarts.md](code-standarts.md), [spring.md](spring.md), [tests.md](tests.md) and [folder-structure.md](folder-structure.md).

---

## 1. Use `Optional` to handle absent values

Methods that may not have a result return `Optional<T>` instead of `null`. Transform it with `map`, `flatMap`, `filter`, `orElseThrow` and `orElse`, and avoid `isPresent()` followed by `get()`.

Use `Optional` as a return type only. Do not use it as a field, a method parameter or a collection element.

```java
// Bad
public Account findByEmail(String email) {
    return accounts.get(email);
}

// Good
public Optional<Account> findByEmail(String email) {
    return Optional.ofNullable(accounts.get(email));
}
```

```java
// Bad
Optional<Account> account = repository.findById(id);
if (account.isPresent()) {
    return account.get();
}
throw new AccountNotFoundException(id);

// Good
return repository.findById(id).orElseThrow(() -> new AccountNotFoundException(id));
```

```java
// Good
String ownerName = repository.findById(id)
        .map(Account::getOwner)
        .map(Owner::getName)
        .orElse(UNKNOWN_OWNER);
```

---

## 2. Null checks with `Objects`, never `== null`

Never compare with `null` using `==` or `!=`. Use `Objects.isNull` and `Objects.nonNull`.

```java
// Bad
if (account == null) return;
if (account != null && account.isActive()) { }

// Good
if (Objects.isNull(account)) return;
if (Objects.nonNull(account) && account.isActive()) { }
```

```java
// Good: as a method reference
List<Transaction> categorized = transactions.stream()
        .map(Transaction::getCategory)
        .filter(Objects::nonNull)
        .toList();
```

---

## 3. Prefer records; use a class only when necessary

Use `record` for DTOs, requests, responses, commands, events, value objects and projections. Use a `class` only when a record cannot do the job, e.g. a JPA entity (needs a no-args constructor, mutable state and proxies), an exception, or a Spring bean.

```java
// Bad: a class that only carries data
public class TransactionResponse {
    private final UUID id;
    private final String description;
    private final BigDecimal amount;
    // constructor, getters, equals, hashCode, toString...
}

// Good
public record TransactionResponse(UUID id, String description, BigDecimal amount) {}
```

```java
// Good: validation in the compact constructor
public record Money(BigDecimal amount, CurrencyCode currency) {
    public Money {
        Objects.requireNonNull(amount);
        Objects.requireNonNull(currency);
    }
}
```

```java
// Good: a class is needed, because this maps a table
@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class TransactionEntity {
    @Id
    private UUID id;
    private String description;
    private BigDecimal amount;
}
```

---

## 4. Use Lombok to avoid boilerplate

When a class is necessary, use Lombok instead of writing constructors, getters, builders and loggers by hand. Records do not need Lombok.

| Annotation | Use |
| --- | --- |
| `@RequiredArgsConstructor` | Constructor injection into `final` fields (see [spring.md](spring.md)) |
| `@Getter` | Getters of entities and other classes |
| `@NoArgsConstructor(access = AccessLevel.PROTECTED)` | Constructor required by JPA |
| `@Builder` | Objects with many optional fields |
| `@Slf4j` | Logger |

Do not use `@Data` or `@EqualsAndHashCode` on JPA entities (see the traps in [spring.md](spring.md)). Do not use `@Setter` on a whole class; expose behavior through methods that protect the invariants.

```java
// Bad
@Service
public class CategoryService {
    private final CategoryRepository repository;

    public CategoryService(CategoryRepository repository) {
        this.repository = repository;
    }
}

// Good
@Service
@RequiredArgsConstructor
@Slf4j
public class CategoryService {
    private final CategoryRepository repository;
}
```

---

## 5. Constants instead of magic values

Do not use literal numbers or strings with a business meaning. Declare a `private static final` constant with a name that explains the value. Constants shared by more than one class go in the class that owns the concept.

```java
// Bad
if (installments > 12) throw new TooManyInstallmentsException(installments);
return amount.multiply(new BigDecimal("0.0199"));

// Good
private static final int MAX_INSTALLMENTS = 12;
private static final BigDecimal CARD_FEE_RATE = new BigDecimal("0.0199");

if (installments > MAX_INSTALLMENTS) throw new TooManyInstallmentsException(installments);
return amount.multiply(CARD_FEE_RATE);
```

When the values form a closed set, use an enum instead (see [code-standarts.md](code-standarts.md)).

---

## 6. Use `final` for variables that do not change

Declare local variables, parameters and fields `final` when they are assigned only once. Fields injected or initialized in the constructor are always `final`.

```java
// Bad
BigDecimal total = calculator.total(items);
String message = "Total: " + total;

// Good
final BigDecimal total = calculator.total(items);
final String message = "Total: %s".formatted(total);
```

```java
// Good
public BigDecimal applyDiscount(final BigDecimal price, final BigDecimal rate) {
    final BigDecimal discount = price.multiply(rate);
    return price.subtract(discount);
}
```

Do not mark a variable `final` if it is reassigned. Reassigning a variable that could be `final` is a sign that the code should be split into smaller methods.

---

## 7. Always create a custom exception

Every error the application can raise has its own exception class that names the problem. Do not throw or catch generic types such as `RuntimeException`, `Exception`, `IllegalArgumentException` or `IllegalStateException` for business or integration errors.

Custom exceptions extend `RuntimeException` (so they roll back transactions, see [spring.md](spring.md)), live in the module that owns the error, and receive what is needed to build a clear message. Services throw them; a `@RestControllerAdvice` maps them to `ProblemDetail`.

```java
// Bad
throw new RuntimeException("Account not found");
throw new IllegalArgumentException("Insufficient balance");

// Good
throw new AccountNotFoundException(id);
throw new InsufficientBalanceException(account.getId(), amount);
```

```java
public class InsufficientBalanceException extends RuntimeException {
    private static final String MESSAGE = "Account %s has insufficient balance to withdraw %s";

    public InsufficientBalanceException(UUID accountId, BigDecimal amount) {
        super(MESSAGE.formatted(accountId, amount));
    }
}
```

When catching a failure from a library or an external client, catch the specific exception and translate it into a custom one, keeping the original as the cause.

```java
try {
    return anthropicClient.categorize(description);
} catch (RestClientException exception) {
    throw new CategorizationUnavailableException(exception);
}
```

```java
public class CategorizationUnavailableException extends RuntimeException {
    private static final String MESSAGE = "Transaction categorization is unavailable";

    public CategorizationUnavailableException(Throwable cause) {
        super(MESSAGE, cause);
    }
}
```

---

## 8. Prefer Streams to iterate over collections

When iterating over a collection to filter, transform, group, aggregate or search, use the Stream API instead of a `for` loop with mutable accumulators. Streams state what is computed, not how, and avoid reassigned variables (see section 6).

Use a plain loop only when a stream would be less clear: when the body has side effects that must happen in order, when it needs an index, or when it must stop early with checked exceptions. Do not use `parallelStream()` unless measured. Keep a pipeline short and readable: extract long lambdas into methods and use method references.

```java
// Bad
BigDecimal total = BigDecimal.ZERO;
for (Transaction transaction : transactions) {
    if (transaction.getType() == TransactionType.EXPENSE) {
        total = total.add(transaction.getAmount());
    }
}

// Good
final BigDecimal total = transactions.stream()
        .filter(transaction -> transaction.getType() == TransactionType.EXPENSE)
        .map(Transaction::getAmount)
        .reduce(BigDecimal.ZERO, BigDecimal::add);
```

```java
// Bad
Map<Category, List<Transaction>> byCategory = new HashMap<>();
for (Transaction transaction : transactions) {
    byCategory.computeIfAbsent(transaction.getCategory(), key -> new ArrayList<>()).add(transaction);
}

// Good
final Map<Category, List<Transaction>> byCategory = transactions.stream()
        .collect(Collectors.groupingBy(Transaction::getCategory));
```

```java
// Good: use toList() (Java 16+) for an immutable result
final List<TransactionResponse> responses = transactions.stream()
        .map(mapper::toResponse)
        .toList();
```
