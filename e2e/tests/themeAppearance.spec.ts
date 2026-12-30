import { ACCESSIBILITY_STATES } from "./support/accessibilityStates";
import { test } from "./support/athletes";
import { expectNoBlockingViolations } from "./support/checks";
import * as header from "./support/headerChecks";
import { expectSwatch, PALETTE } from "./support/palette";
import { openAthletes } from "./support/screen";
import { expectTheme, setSystemTheme, THEMES } from "./support/theme";

const NARROW_VIEWPORT = { width: 360, height: 740 };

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
    await setSystemTheme(page, "dark");
    await open(page);
    for (const swatch of swatches) {
      await expectSwatch(page, swatch, swatch.dark);
    }
  });
}

for (const theme of THEMES) {
  for (const { state, open } of ACCESSIBILITY_STATES) {
    test(`given the ${theme} theme, when ${state} is scanned, then there are no serious violations`, async ({
      page,
      athletes,
    }) => {
      await setSystemTheme(page, theme);
      await open({ page, athletes });
      await expectNoBlockingViolations(page);
    });
  }

  test(`given a 360px ${theme} screen, when the app opens, then the whole header fits`, async ({
    page,
  }) => {
    await setSystemTheme(page, theme);
    await page.setViewportSize(NARROW_VIEWPORT);
    await openAthletes(page);
    await header.expectWholeHeader(page);
    await header.expectTouchTarget(page);
  });

  test(`given forced colors on the ${theme} theme, when the app opens, then the button stands out`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: theme, forcedColors: "active" });
    await openAthletes(page);
    await expectTheme(page, theme);
    await header.expectDistinctToggle(page);
  });
}
