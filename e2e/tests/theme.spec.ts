import { expect, test, type Page } from "@playwright/test";
import { ATHLETES_URL, openAthletes } from "./support/screen";
import {
  canvasColor,
  DARK_BROWSER_CANVAS,
  holdAppScript,
  themeToggle,
} from "./support/theme";

async function expectDarkEmptyPage(page: Page) {
  await page.locator("body").waitFor({ state: "attached" });
  await expect(page.locator("#root")).toBeEmpty();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  expect(await canvasColor(page)).toBe(DARK_BROWSER_CANVAS);
}

test("given a dark system, when the page is still empty, then it is already dark", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await holdAppScript(page);
  await page.goto(ATHLETES_URL, { waitUntil: "commit" });
  await expectDarkEmptyPage(page);
});

test("given a dark choice on a light system, when the page reloads, then the empty page is dark", async ({
  page,
}) => {
  await openAthletes(page);
  await themeToggle(page).click();
  await holdAppScript(page);
  await page.reload({ waitUntil: "commit" });
  await expectDarkEmptyPage(page);
});
