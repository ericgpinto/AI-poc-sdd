# 4. Use `useMemo` for expensive calculations

```tsx
// Bad: regroups thousands of transactions on every re-render
const totals = groupByCategory(transactions);

// Good: recomputed only when the transactions change
const totals = useMemo(() => groupByCategory(transactions), [transactions]);

// Unnecessary: cheap expression
const balance = useMemo(() => income - expense, [income, expense]);
```
