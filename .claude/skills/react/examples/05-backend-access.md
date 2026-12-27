# 5. Keep backend access out of components

```tsx
// Bad
export function AccountList() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  useEffect(() => {
    fetch("/api/accounts")
      .then((response) => response.json())
      .then(setAccounts);
  }, []);
  return <AccountItems accounts={accounts} />;
}
```

```tsx
// Good: services/accountsService.ts
const ACCOUNTS_PATH = "/accounts";
export const accountsService = {
  list: () => http.get<Account[]>(ACCOUNTS_PATH),
};

// Good: features/accounts/hooks/useAccounts.ts
export function useAccounts() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  useEffect(() => {
    let ignore = false;
    accountsService.list().then((data) => {
      if (!ignore) setAccounts(data);
    });
    return () => {
      ignore = true;
    };
  }, []);
  return { accounts };
}

// Good: features/accounts/components/AccountList.tsx
export function AccountList() {
  const { accounts } = useAccounts();
  return <AccountItems accounts={accounts} />;
}
```
