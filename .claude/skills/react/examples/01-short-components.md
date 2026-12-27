# 1. Short and reusable components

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
