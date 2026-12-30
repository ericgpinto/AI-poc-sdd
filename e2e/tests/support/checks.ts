import AxeBuilder from "@axe-core/playwright";
import { expect, type Locator, type Page } from "@playwright/test";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];
const BLOCKING_IMPACTS = ["critical", "serious"];

export async function expectNoBlockingViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(WCAG_TAGS)
    .analyze();
  const blocking = violations
    .filter(({ impact }) => BLOCKING_IMPACTS.includes(impact ?? ""))
    .map(({ id, nodes }) => ({
      id,
      targets: nodes.map((node) => node.target),
    }));
  expect(blocking).toEqual([]);
}

async function expectNoInnerOverflow(target: Locator) {
  const overflow = await target.evaluate(
    (element) => element.scrollWidth - element.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

export async function expectNoHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(() => {
    const { scrollWidth, clientWidth } = document.documentElement;
    return scrollWidth - clientWidth;
  });
  expect(overflow).toBeLessThanOrEqual(0);
}

export async function expectListToFit(page: Page) {
  await expectNoInnerOverflow(page.getByRole("table", { name: "Atletas" }));
  await expectNoHorizontalScroll(page);
}

export async function expectDialogToFit(dialog: Locator) {
  await expect(dialog).toBeVisible();
  await expect(dialog).toBeInViewport({ ratio: 1 });
  await expectNoInnerOverflow(dialog);
  await expectNoHorizontalScroll(dialog.page());
}
