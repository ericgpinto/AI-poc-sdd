# 10. Use stable, unique `key`s in lists

```tsx
// Bad: the index changes when the list is reordered, filtered or prepended
{transactions.map((transaction, index) => (
  <TransactionRow key={index} description={transaction.description} amount={transaction.amount} />
))}

// Good: the id belongs to the data
{transactions.map((transaction) => (
  <TransactionRow key={transaction.id} description={transaction.description} amount={transaction.amount} />
))}
```

```tsx
// Good: a key also resets the state of a component when the entity changes
<TransactionForm key={transaction.id} transaction={transaction} />
```
