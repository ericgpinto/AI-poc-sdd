import { expect } from "@playwright/test";
import { test } from "./support/athletes";
import { formControls, openAthletes, screenControls } from "./support/screen";
import * as theme from "./support/theme";
import * as journey from "./support/themeJourney";
import { expectInstantDarkSwitch } from "./support/themeTiming";

test("given the light theme, when switched, then it survives navigation and reload", async ({
  page,
}) => {
  await openAthletes(page);
  await theme.switchThemeTo(page, "dark");
  await page.getByRole("link", { name: "Atletas" }).click();
  await theme.expectTheme(page, "dark");
  await page.reload();
  await theme.expectTheme(page, "dark");
  await theme.switchThemeTo(page, "light");
});

test("given no choice, when the system changes, then the theme follows and the scroll stays", async ({
  page,
  athletes,
}) => {
  await journey.registerFullPage(athletes);
  await journey.openScrolledDarkList(page);
  await journey.followSystemChange(page, "light");
  await journey.followSystemChange(page, "dark");
  await journey.expectStillScrolled(page);
});

test("given a choice in one tab, when other tabs are used, then they follow the system", async ({
  page,
  context,
}) => {
  await openAthletes(page);
  const other = await context.newPage();
  await openAthletes(other);
  await theme.switchThemeTo(page, "dark");
  await theme.expectTheme(other, "light");
  await page.close();
  const reopened = await context.newPage();
  await openAthletes(reopened);
  await theme.expectTheme(reopened, "light");
});

test("given a dark system, when the page is still empty, then it is already dark", async ({
  page,
}) => {
  await theme.setSystemTheme(page, "dark");
  await theme.holdAppScript(page);
  await page.goto("/", { waitUntil: "commit" });
  await journey.expectDarkEmptyPage(page);
});

test("given a dark choice on a light system, when the page reloads, then the empty page is dark", async ({
  page,
}) => {
  await openAthletes(page);
  await theme.switchThemeTo(page, "dark");
  await theme.holdAppScript(page);
  await page.reload({ waitUntil: "commit" });
  await journey.expectDarkEmptyPage(page);
});

test("given ten athletes, when the theme is switched, then everything changes within 100 ms", async ({
  page,
  athletes,
}) => {
  await journey.registerFullPage(athletes);
  await openAthletes(page);
  await expectInstantDarkSwitch(page);
});

test("given only the keyboard, when the button is used, then it toggles and keeps a visible focus", async ({
  page,
}) => {
  await openAthletes(page);
  await journey.reachToggleAfterMenu(page);
  await journey.expectFocusedToggle(page, "light");
  await page.keyboard.press("Enter");
  await journey.expectFocusedToggle(page, "dark");
  await page.keyboard.press("Space");
  await journey.expectFocusedToggle(page, "light");
});

test("given an open dialog, when the button position is used, then the theme does not change", async ({
  page,
}) => {
  await openAthletes(page);
  const clickToggle = await journey.clickWhereToggleWas(page);
  await screenControls(page).newAthlete.click();
  const { dialog } = formControls(page, "Novo atleta");
  await theme.themeToggle(page).focus();
  await expect(theme.themeToggle(page)).not.toBeFocused();
  await clickToggle();
  await expect(dialog).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});
