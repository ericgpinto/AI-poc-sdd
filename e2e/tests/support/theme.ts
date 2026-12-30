import { expect, type Page } from "@playwright/test";

const APP_SCRIPT = "**/src/main.tsx";
const TOGGLE_NAME = /^Ativar tema (claro|escuro)$/;

export type Theme = "light" | "dark";

export const THEMES: Theme[] = ["light", "dark"];
export const DARK_BROWSER_CANVAS = "rgb(18, 18, 18)";
export const TOGGLE_LABELS: Record<Theme, string> = {
  light: "Ativar tema escuro",
  dark: "Ativar tema claro",
};

export function themeToggle(page: Page) {
  return page.getByRole("button", { name: TOGGLE_NAME });
}

export async function expectTheme(page: Page, theme: Theme) {
  await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
  await expect(themeToggle(page)).toHaveAccessibleName(TOGGLE_LABELS[theme]);
}

export async function switchThemeTo(page: Page, theme: Theme) {
  await themeToggle(page).click();
  await expectTheme(page, theme);
}

export function setSystemTheme(page: Page, theme: Theme) {
  return page.emulateMedia({ colorScheme: theme });
}

export function holdAppScript(page: Page) {
  return page.route(APP_SCRIPT, () => {});
}

export function canvasColor(page: Page) {
  return page.evaluate(() => {
    const probe = document.body.appendChild(document.createElement("div"));
    probe.style.color = "Canvas";
    const { color } = getComputedStyle(probe);
    probe.remove();
    return color;
  });
}
