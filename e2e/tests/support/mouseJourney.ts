import { expect, type Page } from "@playwright/test";
import { todayInSaoPaulo } from "./athletes";
import {
  athleteRow,
  deletionControls,
  formControls,
  MESSAGES,
  screenControls,
  statusMessage,
  waitForList,
} from "./screen";

export async function registerThroughForm(page: Page, name: string) {
  await screenControls(page).newAthlete.click();
  const form = formControls(page, "Novo atleta");
  await form.name.fill(`  ${name}  `);
  await form.position.selectOption({ label: "Goleiro" });
  await form.save.click();
  await expect(statusMessage(page, MESSAGES.created)).toBeVisible();
  const registeredOn = todayInSaoPaulo();
  const row = athleteRow(page, name);
  await expect(row.getByText(name, { exact: true })).toHaveText(name);
  await expect(row.getByRole("cell", { name: "Goleiro" })).toBeVisible();
  await expect(row).toContainText(registeredOn);
  return registeredOn;
}

export async function editThroughForm(
  page: Page,
  name: string,
  newName: string,
) {
  await screenControls(page).edit(name).click();
  const form = formControls(page, "Editar atleta");
  await expect(form.name).toHaveValue(name);
  await form.name.fill(newName);
  await form.position.selectOption({ label: "Atacante" });
  await form.save.click();
  await expect(statusMessage(page, MESSAGES.updated)).toBeVisible();
}

export async function cancelDeletion(page: Page, name: string) {
  await screenControls(page).delete(name).click();
  const deletion = deletionControls(page);
  await expect(deletion.dialog).toContainText(name);
  await deletion.cancel.click();
  await expect(deletion.dialog).toBeHidden();
  await expect(athleteRow(page, name)).toBeVisible();
}

export async function confirmDeletion(page: Page, name: string) {
  await screenControls(page).delete(name).click();
  await deletionControls(page).confirm.click();
  await expect(statusMessage(page, MESSAGES.deleted)).toBeVisible();
  await expect(athleteRow(page, name)).toHaveCount(0);
  await page.reload();
  await waitForList(page);
  await expect(athleteRow(page, name)).toHaveCount(0);
}
