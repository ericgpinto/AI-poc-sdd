# 2. Do not pass props with the spread operator

```tsx
// Bad
<TransactionRow {...transaction} />
<Button {...props} />

// Good
<TransactionRow description={transaction.description} amount={transaction.amount} />
<Button label={label} disabled={disabled} onClick={onClick} />
```
