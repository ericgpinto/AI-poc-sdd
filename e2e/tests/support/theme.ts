import type { Page } from "@playwright/test";

const APP_SCRIPT = "**/src/main.tsx";
const TOGGLE_NAME = /^Ativar tema (claro|escuro)$/;

export const DARK_BROWSER_CANVAS = "rgb(18, 18, 18)";

export function themeToggle(page: Page) {
  return page.getByRole("button", { name: TOGGLE_NAME });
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
