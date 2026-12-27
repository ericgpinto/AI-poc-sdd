# 9. Style components with Tailwind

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
