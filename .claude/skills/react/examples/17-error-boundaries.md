# 17. Protect screens with error boundaries

```tsx
// Good: the only class component allowed (see rule 7)
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}
```

```tsx
// Good: one boundary per screen or feature, so a failure does not blank the whole app
<ErrorBoundary fallback={<ErrorMessage message={SCREEN_ERROR} />}>
  <DashboardView />
</ErrorBoundary>
```
