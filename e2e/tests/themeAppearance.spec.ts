import { test } from "@playwright/test";
import { expectSwatch, PALETTE } from "./support/palette";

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
    await page.emulateMedia({ colorScheme: "dark" });
    await open(page);
    for (const swatch of swatches) {
      await expectSwatch(page, swatch, swatch.dark);
    }
  });
}
