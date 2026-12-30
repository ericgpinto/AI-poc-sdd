import { expect, type Locator, type Page } from "@playwright/test";
import { expectListToFit } from "./checks";
import { athleteRow, screenControls } from "./screen";

const MIN_NAME_WIDTH = 90;

async function expectSingleLine(target: Locator) {
  const lines = await target.evaluate((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    return range.getClientRects().length;
  });
  expect(lines).toBe(1);
}

async function expectReadableName(page: Page, name: string) {
  const box = await athleteRow(page, name).getByText(name).boundingBox();
  expect(box?.width).toBeGreaterThanOrEqual(MIN_NAME_WIDTH);
}

export async function expectReadableList(
  page: Page,
  rated: string,
  unrated: string,
) {
  await expectListToFit(page);
  await expectReadableName(page, rated);
  const row = athleteRow(page, rated);
  await expect(row.getByRole("cell", { name: "Meia" })).toBeVisible();
  await expect(row.getByRole("cell", { name: "10,0" })).toBeVisible();
  await expect(row).toContainText(/\d{2}\/\d{2}\/\d{4}/);
  await expect(screenControls(page).edit(rated)).toBeInViewport();
  await expect(screenControls(page).delete(rated)).toBeInViewport();
  const missing = athleteRow(page, unrated).getByText("Sem avaliação");
  await expect(missing).toBeVisible();
  await expectSingleLine(missing);
}
