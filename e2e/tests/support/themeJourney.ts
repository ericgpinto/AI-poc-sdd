import { expect, type Page } from "@playwright/test";
import { uniqueName, type AthleteSeeder } from "./athletes";
import { EMERALD } from "./colors";
import { expectFocused, tabTo } from "./keyboard";
import { openAthletes } from "./screen";
import * as theme from "./theme";

const FULL_PAGE = 10;
const SCROLL_OFFSET = 150;
const SHORT_VIEWPORT = { width: 1280, height: 400 };

const FOCUS_COLORS: Record<theme.Theme, string> = {
  light: EMERALD[700],
  dark: EMERALD[400],
};

export async function registerFullPage(athletes: AthleteSeeder) {
  for (let count = 0; count < FULL_PAGE; count += 1) {
    await athletes.register(uniqueName("tema"));
  }
}

export async function followSystemChange(page: Page, next: theme.Theme) {
  await theme.setSystemTheme(page, next);
  await theme.expectTheme(page, next);
}

export async function expectDarkEmptyPage(page: Page) {
  await page.locator("body").waitFor({ state: "attached" });
  await expect(page.locator("#root")).toBeEmpty();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  expect(await theme.canvasColor(page)).toBe(theme.DARK_BROWSER_CANVAS);
}

export async function expectFocusedToggle(page: Page, current: theme.Theme) {
  const toggle = theme.themeToggle(page);
  await theme.expectTheme(page, current);
  await expectFocused(toggle);
  await expect(toggle).toHaveCSS("outline-color", FOCUS_COLORS[current]);
}

export async function reachToggleAfterMenu(page: Page) {
  await tabTo(page.getByRole("link", { name: "Atletas" }));
  await page.keyboard.press("Tab");
}

export function expectStillScrolled(page: Page) {
  return expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBe(SCROLL_OFFSET);
}

export async function openScrolledDarkList(page: Page) {
  await page.setViewportSize(SHORT_VIEWPORT);
  await theme.setSystemTheme(page, "dark");
  await openAthletes(page);
  await theme.expectTheme(page, "dark");
  await page.evaluate((top) => window.scrollTo(0, top), SCROLL_OFFSET);
  await expectStillScrolled(page);
}

export async function clickWhereToggleWas(page: Page) {
  const box = await theme.themeToggle(page).boundingBox();
  expect(box).not.toBeNull();
  return async () => {
    const { x, y, width, height } = box!;
    await page.mouse.click(x + width / 2, y + height / 2);
  };
}
