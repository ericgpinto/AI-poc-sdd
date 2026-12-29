import { expect } from "@playwright/test";
import { test, uniqueName } from "./support/athletes";
import {
  expectDialogToFit,
  expectListToFit,
  expectNoBlockingViolations,
} from "./support/checks";
import {
  changePagesByKeyboard,
  deleteByKeyboard,
  editByKeyboard,
  registerByKeyboard,
} from "./support/keyboardJourney";
import {
  cancelDeletion,
  confirmDeletion,
  editThroughForm,
  registerThroughForm,
} from "./support/mouseJourney";
import * as screen from "./support/screen";

const ATHLETES_OVER_ONE_PAGE = 11;
const NARROW_VIEWPORT = { width: 360, height: 740 };
const LONG_WORD = "x".repeat(70);

test("given the athletes list, when an athlete is registered, edited and deleted, then each change is shown", async ({
  page,
}) => {
  const name = uniqueName("jornada");
  const newName = uniqueName("editado");
  await screen.openAthletes(page);
  const registeredOn = await registerThroughForm(page, name);
  await editThroughForm(page, name, newName);
  const row = screen.athleteRow(page, newName);
  await expect(row.getByRole("cell", { name: "Atacante" })).toBeVisible();
  await expect(row).toContainText(registeredOn);
  await cancelDeletion(page, newName);
  await confirmDeletion(page, newName);
});

test("given only the keyboard, when every action is performed, then the focus stays visible", async ({
  page,
  athletes,
}) => {
  for (let count = 0; count < ATHLETES_OVER_ONE_PAGE; count += 1) {
    await athletes.register(uniqueName("teclado base"));
  }
  const name = uniqueName("teclado");
  const newName = uniqueName("teclado novo");
  await screen.openAthletes(page);
  await registerByKeyboard(page, name);
  await editByKeyboard(page, name, newName);
  await deleteByKeyboard(page, newName);
  await changePagesByKeyboard(page);
});

test("given the list and its dialogs, when scanned, then there are no serious accessibility violations", async ({
  page,
  athletes,
}) => {
  const name = uniqueName("axe");
  await athletes.register(name);
  await screen.openAthletes(page);
  await expectNoBlockingViolations(page);
  await screen.screenControls(page).newAthlete.click();
  const form = screen.formControls(page, "Novo atleta");
  await form.save.click();
  await expect(form.dialog).toContainText(screen.MESSAGES.nameRequired);
  await expectNoBlockingViolations(page);
  await page.keyboard.press("Escape");
  await screen.screenControls(page).delete(name).click();
  await expect(screen.deletionControls(page).dialog).toBeVisible();
  await expectNoBlockingViolations(page);
});

test("given a 360px viewport, when the list and dialogs are shown, then nothing scrolls sideways", async ({
  page,
  athletes,
}) => {
  const name = `${uniqueName("360px")} ${LONG_WORD}`;
  await athletes.register(name);
  await page.setViewportSize(NARROW_VIEWPORT);
  await screen.openAthletes(page);
  await expectListToFit(page);
  await screen.screenControls(page).newAthlete.click();
  const form = screen.formControls(page, "Novo atleta");
  await form.save.click();
  await expectDialogToFit(form.dialog);
  await page.keyboard.press("Escape");
  await screen.screenControls(page).edit(name).click();
  await expectDialogToFit(screen.formControls(page, "Editar atleta").dialog);
  await page.keyboard.press("Escape");
  await screen.screenControls(page).delete(name).click();
  await expectDialogToFit(screen.deletionControls(page).dialog);
});
