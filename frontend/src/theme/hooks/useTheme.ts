import {
  useEffect,
  useLayoutEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { applyTheme } from "@/theme/lib/applyTheme";
import {
  readSystemTheme,
  subscribeToSystemTheme,
} from "@/theme/lib/systemTheme";
import {
  readThemeChoice,
  saveThemeChoice,
  subscribeToRestoredChoice,
} from "@/theme/lib/themeChoice";
import type { Theme } from "@/theme/types/theme";

const OPPOSITE_THEME: Record<Theme, Theme> = { light: "dark", dark: "light" };

export function useTheme() {
  const [choice, setChoice] = useState(readThemeChoice);
  const systemTheme = useSyncExternalStore(
    subscribeToSystemTheme,
    readSystemTheme,
  );
  const theme = choice ?? systemTheme;
  useEffect(() => subscribeToRestoredChoice(setChoice), []);
  useLayoutEffect(() => applyTheme(theme), [theme]);
  const toggleTheme = () => {
    const next = OPPOSITE_THEME[theme];
    saveThemeChoice(next);
    setChoice(next);
  };
  return { theme, toggleTheme };
}
