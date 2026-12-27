---
name: react
description: "React rules for all code in frontend/: short components, no prop spreading, hooks, services for API access, aria-*, Tailwind, plus general React best practices (keys, typing, immutability, async states, context, error boundaries, lazy loading). Use whenever writing, changing, reviewing or refactoring React/TSX code, components, hooks or frontend views, even for small edits."
---

# React Rules

Rules for all React code in `frontend/`. Examples are illustrative and live in [examples/](examples/): open the example file linked in each rule when you need the Bad/Good code. React code also follows [code-standarts.md](../../rules/code-standarts.md) and [tests.md](../../rules/tests.md).

Rules 1 to 9 are the project rules. Rules 10 to 19 are additional best practices.

To maintain an example, edit its file in `examples/`; to add a rule, add a section here and a matching `examples/NN-name.md`.

---

## 1. Short and reusable components: at most 30 lines

A component cannot have more than 30 lines. If it grows, extract sub-components or move logic to a hook. Build components around props so they can be reused in different screens.

Examples: [examples/01-short-components.md](examples/01-short-components.md)

---

## 2. Do not pass props with the spread operator

Pass each prop explicitly, so it is clear what a component receives and unexpected attributes do not leak into it.

Examples: [examples/02-no-spread-props.md](examples/02-no-spread-props.md)

---

## 3. Avoid unnecessary `useEffect`

Use `useEffect` only to synchronize with something outside React (subscriptions, timers, browser APIs, network). Derive values during render and handle user actions in event handlers.

Examples: [examples/03-avoid-use-effect.md](examples/03-avoid-use-effect.md)

---

## 4. Use `useMemo` for expensive calculations

Wrap heavy computations (sorting, grouping or aggregating large collections) in `useMemo` so they do not run again on every re-render. Do not memoize trivial expressions.

Examples: [examples/04-use-memo.md](examples/04-use-memo.md)

---

## 5. Keep backend access out of components

Components never call `fetch`, `http` or build API paths. Requests live in `services/` (on top of `services/http.ts`), a hook consumes the service, and the component consumes the hook.

```
component  →  hook  →  service  →  http.ts  →  /api
```

Examples: [examples/05-backend-access.md](examples/05-backend-access.md)

---

## 6. Extract logic into hooks with the `use` prefix

State, handlers and other logic that can be separated from the markup belong in a custom hook named `useSomething`. Shared hooks go in `hooks/`; domain hooks go in their `features/<domain>/hooks/`. A function that uses no hooks is a plain utility and must not have the `use` prefix.

Examples: [examples/06-custom-hooks.md](examples/06-custom-hooks.md)

---

## 7. Prefer functional components

Write components as functions. Do not create class components, except where React has no functional equivalent (error boundaries).

Examples: [examples/07-functional-components.md](examples/07-functional-components.md)

---

## 8. Always use accessibility properties (`aria-*`)

Use semantic HTML first, and add the `aria-*` attributes that describe the element's name, state and relationships: `aria-label`, `aria-labelledby`, `aria-describedby`, `aria-invalid`, `aria-expanded`, `aria-live`, `aria-hidden`, etc.

Examples: [examples/08-accessibility.md](examples/08-accessibility.md)

---

## 9. Style components with Tailwind

Style with Tailwind utility classes. Do not use inline `style`, CSS modules, styled-components or per-component CSS files. For variants, map a union type to complete class names (Tailwind cannot detect classes built by string interpolation).

Examples: [examples/09-tailwind.md](examples/09-tailwind.md)

---

## 10. Use stable, unique `key`s in lists

Every element rendered from a collection needs a `key` that comes from the data (an id), never the array index or a random value generated during render. Unstable keys make React discard DOM and state, and reuse state in the wrong row after a reorder or filter. A `key` can also be used on purpose to reset a component's state when the entity changes.

Examples: [examples/10-stable-keys.md](examples/10-stable-keys.md)

---

## 11. Type props explicitly and never use `any`

Declare an `interface` or `type` for the props of every component and hook. Do not use `any` or unchecked `as` assertions; use `unknown` and narrow it. Model states with a closed set of values as a discriminated union, so invalid combinations cannot be represented (see [code-standarts.md](../../rules/code-standarts.md), section 9).

Examples: [examples/11-typed-props.md](examples/11-typed-props.md)

---

## 12. Never mutate state or props

Treat state and props as read-only. Create a new array or object for every update (spread, `map`, `filter`, `toSorted`, `toSpliced`) and use the functional form of the setter when the new value depends on the previous one. Mutating in place keeps the same reference, so React may skip the re-render.

Examples: [examples/12-immutable-state.md](examples/12-immutable-state.md)

---

## 13. Never declare a component inside another component

A component defined inside another is a new type on every render: React unmounts and remounts it, losing its state, focus and DOM. Declare components at module level and pass what they need through props.

Examples: [examples/13-no-nested-components.md](examples/13-no-nested-components.md)

---

## 14. Handle loading, error and empty states

Every screen that depends on asynchronous data renders all of its states: loading, error, empty and success. The hook exposes the state (`isLoading`, `error`), the component renders each case with guard clauses. A failed request must never look like an empty list. Announce errors to assistive technologies (see rule 8).

Examples: [examples/14-async-states.md](examples/14-async-states.md)

---

## 15. Keep state close to where it is used; prefer composition to prop drilling

Declare state in the lowest component that needs it, and lift it up only when siblings must share it. To avoid passing props through layers that do not use them, compose with `children` or slots before reaching for Context.

Examples: [examples/15-colocate-state.md](examples/15-colocate-state.md)

---

## 16. Use Context sparingly and split it by concern

Use Context only for data that is truly global and changes rarely (theme, authenticated user, locale). Do not put server data or fast-changing state in it. Create one small context per concern, expose it through a typed hook that fails clearly when the provider is missing (with a custom error), and memoize the provider value.

Examples: [examples/16-context.md](examples/16-context.md)

---

## 17. Protect screens with error boundaries

Wrap each screen or independent feature in an error boundary with a fallback, so a rendering error does not blank the whole app. Error boundaries are the only allowed class component (rule 7). They do not catch errors in event handlers or async code: handle those where they happen (rule 14).

Examples: [examples/17-error-boundaries.md](examples/17-error-boundaries.md)

---

## 18. Lazy-load screens

Load screens with `React.lazy` and `Suspense` so the initial bundle contains only what the first screen needs. Give `Suspense` an accessible fallback. Do not lazy-load small shared components.

Examples: [examples/18-lazy-loading.md](examples/18-lazy-loading.md)

---

## 19. Use `useId` for generated ids and transitions for heavy updates

Never hardcode `id` values used by `aria-*` or `htmlFor`: the same component can render more than once. Generate them with `useId`. When an update makes the UI sluggish, keep the input responsive with `useDeferredValue` or `useTransition` instead of debouncing with timers or effects.

Examples: [examples/19-use-id-and-transitions.md](examples/19-use-id-and-transitions.md)
