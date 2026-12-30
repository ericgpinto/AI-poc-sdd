import { expect, type Page } from "@playwright/test";
import { EMERALD, SLATE } from "./colors";
import { themeToggle } from "./theme";

const MAX_SWITCH_MS = 100;
const DARK_BACKGROUNDS: Record<string, string> = {
  "#root > div": SLATE[950],
  header: SLATE[900],
  "header nav a": EMERALD[700],
  table: SLATE[900],
  "tbody button": SLATE[900],
};

function switchAndMeasure(page: Page, selectors: string[]) {
  return themeToggle(page).evaluate(async (button: HTMLElement, targets) => {
    const nextFrame = () => new Promise(requestAnimationFrame);
    const start = performance.now();
    button.click();
    await nextFrame();
    await nextFrame();
    const elapsed = performance.now() - start;
    const backgrounds = targets.flatMap((selector) =>
      [...document.querySelectorAll(selector)].map(
        (element): [string, string] => [
          selector,
          getComputedStyle(element).backgroundColor,
        ],
      ),
    );
    const animations = document.getAnimations().length;
    return { elapsed, animations, backgrounds };
  }, selectors);
}

export async function expectInstantDarkSwitch(page: Page) {
  const selectors = Object.keys(DARK_BACKGROUNDS);
  const result = await switchAndMeasure(page, selectors);
  expect(result.elapsed).toBeLessThanOrEqual(MAX_SWITCH_MS);
  expect(result.animations).toBe(0);
  const measured = new Set(result.backgrounds.map(([selector]) => selector));
  expect([...measured]).toEqual(selectors);
  for (const [selector, color] of result.backgrounds) {
    expect(color, selector).toBe(DARK_BACKGROUNDS[selector]);
  }
}
