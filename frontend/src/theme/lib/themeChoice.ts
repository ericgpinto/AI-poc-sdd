import type { Theme } from "@/theme/types/theme";

const STORAGE_KEY = "sdd-finance:theme";

function isTheme(value: unknown): value is Theme {
  return value === "light" || value === "dark";
}

export function readThemeChoice(): Theme | null {
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    return isTheme(stored) ? stored : null;
  } catch {
    return null;
  }
}

export function saveThemeChoice(theme: Theme): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, theme);
  } catch {
    return;
  }
}
