# 7. Prefer functional components

```tsx
// Bad
export class Balance extends React.Component<BalanceProps> {
  render() {
    return <output>{this.props.value}</output>;
  }
}

// Good
export function Balance({ value }: BalanceProps) {
  return <output>{value}</output>;
}
```
