# 11. Type props explicitly and never use `any`

```tsx
// Bad
export function Amount({ value, tone }: any) {
  return <span>{value}</span>;
}

// Good
type AmountTone = "income" | "expense";

interface AmountProps {
  value: string;
  tone: AmountTone;
}

export function Amount({ value, tone }: AmountProps) {
  return <span className={TONE_CLASSES[tone]}>{value}</span>;
}
```

```tsx
// Good: a discriminated union makes invalid combinations impossible
type TransactionsState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; transactions: Transaction[] };
```

```tsx
// Bad: type assertion hides a possible null
const accountId = params.accountId as string;

// Good: narrow the type
if (!params.accountId) return null;
const accountId = params.accountId;
```
