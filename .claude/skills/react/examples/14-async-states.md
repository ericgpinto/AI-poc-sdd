# 14. Handle loading, error and empty states

```tsx
// Bad: renders nothing while loading, and a failure looks like an empty list
export function AccountList() {
  const { accounts } = useAccounts();
  return <AccountItems accounts={accounts} />;
}

// Good: the hook exposes the state, the component renders every case
export function AccountList() {
  const { accounts, isLoading, error } = useAccounts();
  if (isLoading) return <Spinner label={LOADING_LABEL} />;
  if (error) return <ErrorMessage message={LOAD_ERROR} />;
  if (accounts.length === 0) return <EmptyState message={NO_ACCOUNTS} />;
  return <AccountItems accounts={accounts} />;
}
```

```tsx
// Good: the error message is announced to assistive technologies
<p role="alert" aria-live="polite">{message}</p>
<div role="status" aria-busy="true" aria-label={LOADING_LABEL} />
```
