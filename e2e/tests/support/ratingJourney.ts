import { expect, type Page } from "@playwright/test";
import { activate, expectFocused, tabTo } from "./keyboard";
import {
  athleteRow,
  formControls,
  MESSAGES,
  screenControls,
  statusMessage,
} from "./screen";

export function ratingCell(page: Page, name: string, rating: string) {
  return athleteRow(page, name).getByRole("cell", {
    name: rating,
    exact: true,
  });
}

export async function registerWithRating(
  page: Page,
  name: string,
  rating: string,
) {
  await screenControls(page).newAthlete.click();
  const form = formControls(page, "Novo atleta");
  await form.name.fill(name);
  await form.position.selectOption({ label: "Meia" });
  await form.rating.fill(rating);
  await form.save.click();
  await expect(statusMessage(page, MESSAGES.created)).toBeVisible();
}

export async function changeRating(page: Page, name: string, rating: string) {
  await screenControls(page).edit(name).click();
  const form = formControls(page, "Editar atleta");
  await form.rating.fill(rating);
  await form.save.click();
  await expect(form.dialog).toBeHidden();
  await expect(statusMessage(page, MESSAGES.updated)).toBeVisible();
}

export async function registerWithRatingByKeyboard(
  page: Page,
  name: string,
  rating: string,
) {
  const { newAthlete } = screenControls(page);
  const form = formControls(page, "Novo atleta");
  await activate(newAthlete);
  await expectFocused(form.name);
  await page.keyboard.type(name);
  await tabTo(form.position);
  await page.keyboard.press("g");
  await page.keyboard.press("Tab");
  await expectFocused(form.rating);
  await page.keyboard.type(rating);
  await activate(form.save);
  await expect(statusMessage(page, MESSAGES.created)).toBeVisible();
  await expectFocused(newAthlete);
}
