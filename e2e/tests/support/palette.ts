import { expect, type Page } from "@playwright/test";
import { DIALOG_SCREENS } from "./paletteDialogs";
import { LIST_SCREEN } from "./paletteList";
import { MESSAGE_SCREENS } from "./paletteMessages";
import { RATING_SCREENS } from "./paletteRating";
import { ROUTE_SCREENS } from "./paletteRoute";
import { leaveCurrentPage } from "./paletteShell";
import { STATE_SCREENS } from "./paletteStates";
import type { Styles, Swatch } from "./paletteTypes";

const SETTLE_TIMEOUT_MS = 3_000;

export const PALETTE = [
  LIST_SCREEN,
  ...DIALOG_SCREENS,
  ...STATE_SCREENS,
  ...ROUTE_SCREENS,
  ...MESSAGE_SCREENS,
  ...RATING_SCREENS,
];

async function interact(page: Page, swatch: Swatch) {
  const target = swatch.target(page);
  if (swatch.interaction === "hover") return target.hover({ force: true });
  await page.mouse.move(0, 0);
  if (swatch.interaction === "focus") return target.focus();
  if (swatch.interaction === "leave") await leaveCurrentPage(page);
}

function readStyles(page: Page, swatch: Swatch, properties: string[]) {
  return swatch.target(page).evaluate(
    (element, { names, pseudo }) => {
      const styles = getComputedStyle(element, pseudo);
      return Object.fromEntries(
        names.map((name) => [name, styles[name as keyof typeof styles]]),
      );
    },
    { names: properties, pseudo: swatch.pseudo ?? null },
  );
}

export async function expectSwatch(
  page: Page,
  swatch: Swatch,
  expected: Styles,
) {
  await interact(page, swatch);
  const properties = Object.keys(expected);
  await expect
    .soft(async () => {
      const actual = await readStyles(page, swatch, properties);
      expect(actual, swatch.name).toEqual(expected);
    })
    .toPass({ timeout: SETTLE_TIMEOUT_MS });
}
