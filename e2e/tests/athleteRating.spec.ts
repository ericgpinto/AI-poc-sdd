import { expect } from "@playwright/test";
import { test, uniqueName } from "./support/athletes";
import { expectNoBlockingViolations } from "./support/checks";
import * as journey from "./support/ratingJourney";
import { expectReadableList } from "./support/ratingLayout";
import * as screen from "./support/screen";
import { setSystemTheme, THEMES } from "./support/theme";

const WIDTHS = [360, 640, 768, 1280];
const NARROW_VIEWPORT = { width: 360, height: 740 };
const VIEWPORT_HEIGHT = 800;
const MAX_NAME_LENGTH = 100;
const TOO_PRECISE = "Informe a nota com no máximo uma casa decimal";

test("given an athlete, when the rating is set, changed and removed, then the list follows", async ({
  page,
}) => {
  const name = uniqueName("nota");
  await screen.openAthletes(page);
  await journey.registerWithRating(page, name, "8,5");
  await expect(journey.ratingCell(page, name, "8,5")).toBeVisible();
  await journey.changeRating(page, name, "7,5");
  await expect(journey.ratingCell(page, name, "7,5")).toBeVisible();
  await journey.changeRating(page, name, "");
  await expect(journey.ratingCell(page, name, "Sem avaliação")).toBeVisible();
  await page.reload();
  await expect(journey.ratingCell(page, name, "Sem avaliação")).toBeVisible();
});

test("given only the keyboard, when registering with a rating, then the focus stays visible", async ({
  page,
}) => {
  const name = uniqueName("nota teclado");
  await screen.openAthletes(page);
  await journey.registerWithRatingByKeyboard(page, name, "8,5");
  await expect(journey.ratingCell(page, name, "8,5")).toBeVisible();
});

for (const theme of THEMES) {
  test(`given the ${theme} theme, when ratings are scanned, then there are no serious violations`, async ({
    page,
    athletes,
  }) => {
    await athletes.register(uniqueName("axe com nota"), 8.5);
    await athletes.register(uniqueName("axe sem nota"));
    await setSystemTheme(page, theme);
    await screen.openAthletes(page);
    await expectNoBlockingViolations(page);
    await screen.screenControls(page).newAthlete.click();
    const form = screen.formControls(page, "Novo atleta");
    await expectNoBlockingViolations(page);
    await form.rating.fill("4,85");
    await form.save.click();
    await expect(form.dialog).toContainText(TOO_PRECISE);
    await expectNoBlockingViolations(page);
  });

  test(`given the ${theme} theme, when the list is resized, then every value stays readable`, async ({
    page,
    athletes,
  }) => {
    const rated = uniqueName("larguras").padEnd(MAX_NAME_LENGTH, "x");
    const unrated = uniqueName("sem nota");
    await athletes.register(rated, 10);
    await athletes.register(unrated);
    await setSystemTheme(page, theme);
    await screen.openAthletes(page);
    await page.getByRole("row", { name: rated }).waitFor();
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: VIEWPORT_HEIGHT });
      await expectReadableList(page, rated, unrated);
    }
  });
}

test("given a 360px screen, when the list is shown, then the rating keeps its column", async ({
  page,
  athletes,
}) => {
  const name = uniqueName("coluna");
  await athletes.register(name, 8.5);
  await page.setViewportSize(NARROW_VIEWPORT);
  await screen.openAthletes(page);
  const header = page.getByRole("columnheader", { name: "Nota", exact: true });
  await expect(header).toBeAttached();
  await expect(journey.ratingCell(page, name, "8,5")).toHaveText("Nota 8,5");
  await expect(
    journey.ratingCell(page, name, "8,5").getByText("Nota"),
  ).toBeVisible();
});
