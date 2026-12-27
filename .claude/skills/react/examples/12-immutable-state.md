# 12. Never mutate state or props

```tsx
// Bad: same reference, React does not see the change
transactions.push(newTransaction);
setTransactions(transactions);
transaction.amount = amount;

// Good: a new value for every update
setTransactions((current) => [...current, newTransaction]);
setTransactions((current) =>
  current.map((item) => (item.id === id ? { ...item, amount } : item)),
);
setTransactions((current) => current.filter((item) => item.id !== id));
```

```tsx
// Bad: sorting mutates the array in place
const sorted = transactions.sort(byDate);

// Good
const sorted = transactions.toSorted(byDate);
```
