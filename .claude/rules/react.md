# React Rules

Rules for all React code in `frontend/`. Examples are illustrative. React code also follows [code-standarts.md](code-standarts.md) and [tests.md](tests.md).

---

## 1. Short and reusable components: at most 30 lines

A component cannot have more than 30 lines. If it grows, extract sub-components or move logic to a hook. Build components around props so they can be reused in different screens.

```tsx
// Bad: header, filters, list and totals all rendered by one 120-line component
export function TransactionsPage() {
  return <main>{/* everything */}</main>;
}

// Good: composed of small, reusable components
export function TransactionsPage() {
  return (
    <main aria-labelledby={TITLE_ID}>
      <PageTitle id={TITLE_ID} text={TITLE} />
      <TransactionFilters />
      <TransactionList />
    </main>
  );
}
```

---

## 2. Do not pass props with the spread operator

Pass each prop explicitly, so it is clear what a component receives and unexpected attributes do not leak into it.

```tsx
// Bad
<TransactionRow {...transaction} />
<Button {...props} />

// Good
<TransactionRow description={transaction.description} amount={transaction.amount} />
<Button label={label} disabled={disabled} onClick={onClick} />
```

---

## 3. Avoid unnecessary `useEffect`

Use `useEffect` only to synchronize with something outside React (subscriptions, timers, browser APIs, network). Derive values during render and handle user actions in event handlers.

```tsx
// Bad: derived state synchronized with an effect
const [balance, setBalance] = useState(0);
useEffect(() => {
  setBalance(income - expense);
}, [income, expense]);

// Good: computed during render
const balance = income - expense;
```

```tsx
// Bad: reacting to a user action through an effect
useEffect(() => {
  if (submitted) save(form);
}, [submitted, form]);

// Good: handled in the event handler
const handleSubmit = () => save(form);
```

---

## 4. Use `useMemo` for expensive calculations

Wrap heavy computations (sorting, grouping or aggregating large collections) in `useMemo` so they do not run again on every re-render. Do not memoize trivial expressions.

```tsx
// Bad: regroups thousands of transactions on every re-render
const totals = groupByCategory(transactions);

// Good: recomputed only when the transactions change
const totals = useMemo(() => groupByCategory(transactions), [transactions]);

// Unnecessary: cheap expression
const balance = useMemo(() => income - expense, [income, expense]);
```

---

## 5. Keep backend access out of components

Components never call `fetch`, `http` or build API paths. Requests live in `services/` (on top of `services/http.ts`), a hook consumes the service, and the component consumes the hook.

```
component  →  hook  →  service  →  http.ts  →  /api
```

```tsx
// Bad
export function AccountList() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  useEffect(() => {
    fetch("/api/accounts")
      .then((response) => response.json())
      .then(setAccounts);
  }, []);
  return <AccountItems accounts={accounts} />;
}
```

```tsx
// Good: services/accountsService.ts
const ACCOUNTS_PATH = "/accounts";
export const accountsService = {
  list: () => http.get<Account[]>(ACCOUNTS_PATH),
};

// Good: features/accounts/hooks/useAccounts.ts
export function useAccounts() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  useEffect(() => {
    let ignore = false;
    accountsService.list().then((data) => {
      if (!ignore) setAccounts(data);
    });
    return () => {
      ignore = true;
    };
  }, []);
  return { accounts };
}

// Good: features/accounts/components/AccountList.tsx
export function AccountList() {
  const { accounts } = useAccounts();
  return <AccountItems accounts={accounts} />;
}
```

---

## 6. Extract logic into hooks with the `use` prefix

State, handlers and other logic that can be separated from the markup belong in a custom hook named `useSomething`. Shared hooks go in `hooks/`; domain hooks go in their `features/<domain>/hooks/`. A function that uses no hooks is a plain utility and must not have the `use` prefix.

```tsx
// Bad: logic mixed with markup, inside the component
export function AmountField() {
  const [value, setValue] = useState("");
  const error = value && !isValidAmount(value) ? INVALID_AMOUNT : null;
  return <Input value={value} error={error} onChange={setValue} />;
}

// Good
export function useAmountField() {
  const [value, setValue] = useState("");
  const error = value && !isValidAmount(value) ? INVALID_AMOUNT : null;
  return { value, error, setValue };
}

export function AmountField() {
  const { value, error, setValue } = useAmountField();
  return <Input value={value} error={error} onChange={setValue} />;
}
```

---

## 7. Prefer functional components

Write components as functions. Do not create class components, except where React has no functional equivalent (error boundaries).

```tsx
// Bad
export class Balance extends React.Component<BalanceProps> {
  render() {
    return <output>{this.props.value}</output>;
  }
}

// Good
export function Balance({ value }: BalanceProps) {
  return <output>{value}</output>;
}
```

---

## 8. Always use accessibility properties (`aria-*`)

Use semantic HTML first, and add the `aria-*` attributes that describe the element's name, state and relationships: `aria-label`, `aria-labelledby`, `aria-describedby`, `aria-invalid`, `aria-expanded`, `aria-live`, `aria-hidden`, etc.

```tsx
// Bad: clickable div, icon without a name, error not linked to the field
<div onClick={onDelete}><TrashIcon /></div>
<input value={value} onChange={onChange} />
<span>{error}</span>

// Good
<button type="button" aria-label={DELETE_LABEL} onClick={onDelete}>
  <TrashIcon aria-hidden="true" />
</button>
<input
  aria-label={AMOUNT_LABEL}
  aria-invalid={Boolean(error)}
  aria-describedby={error ? ERROR_ID : undefined}
  value={value}
  onChange={onChange}
/>
<span id={ERROR_ID} role="alert" aria-live="polite">{error}</span>
```

---

## 9. Style components with Tailwind

Style with Tailwind utility classes. Do not use inline `style`, CSS modules, styled-components or per-component CSS files. For variants, map a union type to complete class names (Tailwind cannot detect classes built by string interpolation).

```tsx
// Bad
<span style={{ color: "green" }}>{amount}</span>
<span className={`text-${color}-600`}>{amount}</span>

// Good
type AmountTone = "income" | "expense";

const TONE_CLASSES: Record<AmountTone, string> = {
  income: "text-green-600",
  expense: "text-red-600",
};

export function Amount({ value, tone }: AmountProps) {
  return <span className={TONE_CLASSES[tone]}>{value}</span>;
}
```
