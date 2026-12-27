# 18. Lazy-load screens

```tsx
// Bad: every screen is in the initial bundle
import { ReportsView } from "@/reports/views/ReportsView";

// Good: loaded when the route is opened
const ReportsView = lazy(() => import("@/reports/views/ReportsView"));

export function AppRoutes() {
  return (
    <Suspense fallback={<Spinner label={LOADING_LABEL} />}>
      <ReportsView />
    </Suspense>
  );
}
```

```tsx
// Good: a lazy component needs a default export
export default function ReportsView() {
  return <main>{/* ... */}</main>;
}
```
