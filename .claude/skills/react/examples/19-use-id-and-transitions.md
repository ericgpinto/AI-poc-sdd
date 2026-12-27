# 19. Use `useId` for generated ids and transitions for heavy updates

```tsx
// Bad: hardcoded ids collide when the component is rendered twice
<input id="amount" aria-describedby="amount-error" />

// Good: unique and stable, also on the server
export function AmountField({ error }: AmountFieldProps) {
  const errorId = useId();
  return (
    <input aria-label={AMOUNT_LABEL} aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined} />
  );
}
```

```tsx
// Bad: typing freezes while a large list is filtered
const [query, setQuery] = useState("");
const visible = filter(transactions, query);

// Good: the input stays responsive, the heavy part is deferred
const [query, setQuery] = useState("");
const deferredQuery = useDeferredValue(query);
const visible = useMemo(() => filter(transactions, deferredQuery), [transactions, deferredQuery]);
```

```tsx
// Good: mark a non-urgent state update as a transition
const [isPending, startTransition] = useTransition();
const handleChange = (tab: Tab) => startTransition(() => setTab(tab));
```
