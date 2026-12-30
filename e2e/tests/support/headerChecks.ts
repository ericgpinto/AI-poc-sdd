import { expect, type Page } from "@playwright/test";
import { expectNoHorizontalScroll } from "./checks";
import { themeToggle } from "./theme";

const MIN_TOUCH_SIZE = 44;

export async function expectWholeHeader(page: Page) {
  const banner = page.getByRole("banner");
  const parts = [
    banner.getByText("SDD Finance"),
    banner.getByRole("link", { name: "Atletas" }),
    themeToggle(page),
  ];
  for (const part of parts) {
    await expect(part).toBeInViewport({ ratio: 1 });
  }
  await expectNoHorizontalScroll(page);
}

export async function expectTouchTarget(page: Page) {
  const box = await themeToggle(page).boundingBox();
  expect(box?.width).toBeGreaterThanOrEqual(MIN_TOUCH_SIZE);
  expect(box?.height).toBeGreaterThanOrEqual(MIN_TOUCH_SIZE);
}

export async function expectDistinctToggle(page: Page) {
  const styles = await themeToggle(page).evaluate((button) => {
    const { backgroundColor, borderTopColor, borderTopStyle } =
      getComputedStyle(button);
    const icon = button.querySelector("svg");
    const stroke = icon ? getComputedStyle(icon).stroke : backgroundColor;
    return { backgroundColor, borderTopColor, borderTopStyle, stroke };
  });
  expect(styles.borderTopStyle).toBe("solid");
  expect(styles.borderTopColor).not.toBe(styles.backgroundColor);
  expect(styles.stroke).not.toBe(styles.backgroundColor);
}
