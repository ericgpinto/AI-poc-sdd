# 6. Extract logic into hooks with the `use` prefix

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
