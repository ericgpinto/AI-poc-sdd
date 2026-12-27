# 13. Never declare a component inside another component

```tsx
// Bad: Row is a new component type on every render, so its state and DOM are discarded
export function TransactionList({ transactions }: TransactionListProps) {
  function Row({ transaction }: RowProps) {
    return <li>{transaction.description}</li>;
  }
  return <ul>{transactions.map((item) => <Row key={item.id} transaction={item} />)}</ul>;
}

// Good: declared at module level
function Row({ transaction }: RowProps) {
  return <li>{transaction.description}</li>;
}

export function TransactionList({ transactions }: TransactionListProps) {
  return <ul>{transactions.map((item) => <Row key={item.id} transaction={item} />)}</ul>;
}
```
