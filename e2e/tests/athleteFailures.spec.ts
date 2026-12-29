import { expect, type Page } from "@playwright/test";
import { test, uniqueName } from "./support/athletes";
import * as screen from "./support/screen";

const REGISTRATION_URL = "**/api/athletes";
const UNAVAILABLE_STATUS = 503;
const ESCAPE_PRESSES = 4;

async function holdRegistration(page: Page) {
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route(REGISTRATION_URL, async (route) => {
    await held;
    await route.fulfill({ status: UNAVAILABLE_STATUS });
  });
  return { fail: () => release() };
}

async function submitRegistration(page: Page) {
  await screen.openAthletes(page);
  await screen.screenControls(page).newAthlete.click();
  const form = screen.formControls(page, "Novo atleta");
  await form.name.fill(uniqueName("falha"));
  await form.position.selectOption({ label: "Goleiro" });
  await form.save.click();
  return form;
}

function nextFrame(page: Page) {
  return page.evaluate(() => new Promise(requestAnimationFrame));
}

test("given a save in progress, when Esc is pressed repeatedly, then the form stays open", async ({
  page,
}) => {
  const server = await holdRegistration(page);
  const form = await submitRegistration(page);
  await expect(form.save).toBeDisabled();
  for (let press = 0; press < ESCAPE_PRESSES; press += 1) {
    await page.keyboard.press("Escape");
    await nextFrame(page);
  }
  await expect(form.dialog).toBeVisible();
  server.fail();
  await expect(form.dialog.getByRole("alert")).toBeVisible();
});

test("given a save from the button, when it fails, then the focus stays in the form", async ({
  page,
}) => {
  const server = await holdRegistration(page);
  const form = await submitRegistration(page);
  await expect(form.save).toBeDisabled();
  await nextFrame(page);
  server.fail();
  await expect(form.dialog.getByRole("alert")).toBeVisible();
  await expect(form.save).toBeFocused();
});
