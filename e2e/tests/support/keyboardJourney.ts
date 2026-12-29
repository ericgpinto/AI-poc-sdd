import { expect, type Page } from "@playwright/test";
import { activate, dismissWithEscape, expectFocused, tabTo } from "./keyboard";
import {
  athleteRow,
  deletionControls,
  formControls,
  MESSAGES,
  screenControls,
  statusMessage,
} from "./screen";

export async function registerByKeyboard(page: Page, name: string) {
  const { newAthlete } = screenControls(page);
  const form = formControls(page, "Novo atleta");
  await activate(newAthlete);
  await expectFocused(form.name);
  await dismissWithEscape(form.dialog, newAthlete);
  await page.keyboard.press("Enter");
  await expectFocused(form.name);
  await page.keyboard.type(name);
  await tabTo(form.position);
  await page.keyboard.press("g");
  await expect(form.position).toHaveValue("GOALKEEPER");
  await activate(form.save);
  await expect(statusMessage(page, MESSAGES.created)).toBeVisible();
  await expectFocused(newAthlete);
}

export async function editByKeyboard(
  page: Page,
  name: string,
  newName: string,
) {
  const { edit } = screenControls(page);
  const form = formControls(page, "Editar atleta");
  await activate(edit(name));
  await expectFocused(form.name);
  await dismissWithEscape(form.dialog, edit(name));
  await page.keyboard.press("Enter");
  await expectFocused(form.name);
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type(newName);
  await activate(form.save);
  await expect(statusMessage(page, MESSAGES.updated)).toBeVisible();
  await expectFocused(edit(newName));
}

export async function deleteByKeyboard(page: Page, name: string) {
  const trigger = screenControls(page).delete(name);
  const deletion = deletionControls(page);
  await activate(trigger);
  await expectFocused(deletion.cancel);
  await dismissWithEscape(deletion.dialog, trigger);
  await page.keyboard.press("Enter");
  await activate(deletion.confirm);
  await expect(statusMessage(page, MESSAGES.deleted)).toBeVisible();
  await expect(athleteRow(page, name)).toHaveCount(0);
  await expectFocused(page.getByRole("heading", { level: 1 }));
}

export async function changePagesByKeyboard(page: Page) {
  const { nextPage, previousPage } = screenControls(page);
  await activate(nextPage);
  await expect(page).toHaveURL(/pagina=2/);
  await expect(page.getByText(/^Página 2 de \d+$/)).toBeVisible();
  await activate(previousPage);
  await expect(page).toHaveURL(/pagina=1/);
  await expect(page.getByText(/^Página 1 de \d+$/)).toBeVisible();
}
