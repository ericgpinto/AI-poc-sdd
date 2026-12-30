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

export function subscribeToRestoredChoice(
  onRestore: (choice: Theme) => void,
): () => void {
  const handlePageShow = (event: PageTransitionEvent) => {
    if (!event.persisted) return;
    const choice = readThemeChoice();
    if (choice) onRestore(choice);
  };
  window.addEventListener("pageshow", handlePageShow);
  return () => window.removeEventListener("pageshow", handlePageShow);
}
