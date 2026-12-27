# 16. Use Context sparingly and split it by concern

```tsx
// Bad: one context with everything; any change re-renders every consumer
const AppContext = createContext({ user, theme, accounts, filters });

// Good: small contexts, each with a single purpose and a typed hook
const ThemeContext = createContext<Theme | null>(null);

export function useTheme() {
  const theme = useContext(ThemeContext);
  if (!theme) throw new MissingProviderError(THEME_PROVIDER_NAME);
  return theme;
}
```

```tsx
// Good: memoize the provider value so consumers do not re-render needlessly
export function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(DEFAULT_THEME);
  const value = useMemo(() => ({ theme, setTheme }), [theme]);
  return <ThemeContext value={value}>{children}</ThemeContext>;
}
```
