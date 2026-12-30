import type { Theme } from "@/theme/types/theme";

const THEME_ATTRIBUTE = "data-theme";
const SWITCHING_ATTRIBUTE = "data-theme-switching";

export function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  if (root.getAttribute(THEME_ATTRIBUTE) === theme) return;
  root.setAttribute(SWITCHING_ATTRIBUTE, "");
  root.setAttribute(THEME_ATTRIBUTE, theme);
  root.getBoundingClientRect();
  root.removeAttribute(SWITCHING_ATTRIBUTE);
}
