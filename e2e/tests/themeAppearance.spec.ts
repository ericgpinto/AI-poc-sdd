import { test, type Page } from "@playwright/test";
import { expectSwatch, PALETTE } from "./support/palette";

async function forceDarkTheme(page: Page) {
  await page.evaluate(() => {
    document.documentElement.dataset.theme = "dark";
  });
}

for (const { state, open, swatches } of PALETTE) {
  test(`given the light theme, when ${state} is shown, then keeps the current colors`, async ({
    page,
  }) => {
    await open(page);
    for (const swatch of swatches) {
      await expectSwatch(page, swatch, swatch.light);
    }
  });

  test(`given the dark theme, when ${state} is shown, then every element uses the dark colors`, async ({
    page,
  }) => {
    await open(page);
    await swatches[0]!.target(page).waitFor({ state: "attached" });
    await forceDarkTheme(page);
    for (const swatch of swatches) {
      await expectSwatch(page, swatch, swatch.dark);
    }
  });
}
