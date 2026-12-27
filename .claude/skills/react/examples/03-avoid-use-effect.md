# 3. Avoid unnecessary `useEffect`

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
