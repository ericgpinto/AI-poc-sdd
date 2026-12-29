import { expect, type Locator, type Page } from "@playwright/test";

const MAX_TAB_STEPS = 60;

async function expectVisibleOutline(page: Page) {
  const isVisible = await page.evaluate(() => {
    const focused = document.activeElement;
    if (!focused || focused === document.body) return true;
    const { outlineStyle, outlineWidth } = getComputedStyle(focused);
    return outlineStyle !== "none" && Number.parseFloat(outlineWidth) > 0;
  });
  expect(isVisible, "the focused element has a visible outline").toBe(true);
}

export async function expectFocused(target: Locator) {
  await expect(target).toBeFocused();
  await expectVisibleOutline(target.page());
}

export async function tabTo(target: Locator) {
  const page = target.page();
  for (let step = 0; step < MAX_TAB_STEPS; step += 1) {
    await page.keyboard.press("Tab");
    await expectVisibleOutline(page);
    const isReached = await target.evaluate(
      (element) => element === document.activeElement,
    );
    if (isReached) return;
  }
  await expect(target).toBeFocused();
}

export async function activate(target: Locator) {
  await tabTo(target);
  await target.page().keyboard.press("Enter");
}

export async function dismissWithEscape(dialog: Locator, trigger: Locator) {
  await dialog.page().keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expectFocused(trigger);
}
