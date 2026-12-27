# 8. Always use accessibility properties (`aria-*`)

```tsx
// Bad: clickable div, icon without a name, error not linked to the field
<div onClick={onDelete}><TrashIcon /></div>
<input value={value} onChange={onChange} />
<span>{error}</span>

// Good
<button type="button" aria-label={DELETE_LABEL} onClick={onDelete}>
  <TrashIcon aria-hidden="true" />
</button>
<input
  aria-label={AMOUNT_LABEL}
  aria-invalid={Boolean(error)}
  aria-describedby={error ? ERROR_ID : undefined}
  value={value}
  onChange={onChange}
/>
<span id={ERROR_ID} role="alert" aria-live="polite">{error}</span>
```
