import { expect, type Page } from "@playwright/test";
import { uniqueName, type AthleteSeeder } from "./athletes";
import { API } from "./mockApi";
import * as screen from "./screen";

interface Context {
  page: Page;
  athletes: AthleteSeeder;
}

interface AccessibilityState {
  state: string;
  open: (context: Context) => Promise<void>;
}

async function openWithAthlete({ page, athletes }: Context) {
  const name = uniqueName("tema axe");
  await athletes.register(name);
  await screen.openAthletes(page);
  return name;
}

async function registerThroughDialog(page: Page) {
  await screen.screenControls(page).newAthlete.click();
  const form = screen.formControls(page, "Novo atleta");
  await form.name.fill(uniqueName("tema sucesso"));
  await form.position.selectOption({ label: "Goleiro" });
  await form.save.click();
}

export const ACCESSIBILITY_STATES: AccessibilityState[] = [
  {
    state: "the list",
    open: async (context) => {
      await openWithAthlete(context);
    },
  },
  {
    state: "the empty list",
    open: async ({ page }) => {
      await API.empty(page);
      await page.goto(screen.ATHLETES_URL);
      await expect(page.getByText(screen.EMPTY_STATE)).toBeVisible();
    },
  },
  {
    state: "the load error",
    open: async ({ page }) => {
      await API.unavailable(page);
      await page.goto(screen.ATHLETES_URL);
      await expect(page.getByText(/carregar os atletas/)).toBeVisible();
    },
  },
  {
    state: "a registration with errors",
    open: async (context) => {
      await openWithAthlete(context);
      await screen.screenControls(context.page).newAthlete.click();
      const form = screen.formControls(context.page, "Novo atleta");
      await form.save.click();
      await expect(form.dialog).toContainText(screen.MESSAGES.nameRequired);
    },
  },
  {
    state: "an update",
    open: async (context) => {
      const name = await openWithAthlete(context);
      await screen.screenControls(context.page).edit(name).click();
      const form = screen.formControls(context.page, "Editar atleta");
      await expect(form.dialog).toBeVisible();
    },
  },
  {
    state: "a deletion",
    open: async (context) => {
      const name = await openWithAthlete(context);
      await screen.screenControls(context.page).delete(name).click();
      const { dialog } = screen.deletionControls(context.page);
      await expect(dialog).toBeVisible();
    },
  },
  {
    state: "a success message",
    open: async ({ page }) => {
      await screen.openAthletes(page);
      await registerThroughDialog(page);
      const { created } = screen.MESSAGES;
      await expect(screen.statusMessage(page, created)).toBeVisible();
    },
  },
];
