# 15. Keep state close to where it is used; prefer composition to prop drilling

```tsx
// Bad: the page re-renders and passes the value through components that do not use it
export function TransactionsPage() {
  const [search, setSearch] = useState("");
  return <Layout search={search} onSearch={setSearch} />;
}

// Good: only the component that needs the state owns it
export function TransactionSearch() {
  const [search, setSearch] = useState("");
  return <SearchInput value={search} onChange={setSearch} />;
}
```

```tsx
// Good: composition with children instead of drilling props through layers
export function Card({ title, children }: CardProps) {
  return (
    <section aria-labelledby={TITLE_ID}>
      <h2 id={TITLE_ID}>{title}</h2>
      {children}
    </section>
  );
}

<Card title={BALANCE_TITLE}>
  <Balance value={balance} />
</Card>
```
