import { expect, type Page } from "@playwright/test";

export const ATHLETES_URL = "/atletas";
export const EMPTY_STATE = "Nenhum atleta cadastrado ainda.";
export const MESSAGES = {
  created: "Atleta cadastrado com sucesso.",
  updated: "Atleta atualizado com sucesso.",
  deleted: "Atleta excluído com sucesso.",
  nameRequired: "Informe o nome do atleta.",
};

export async function waitForList(page: Page) {
  const table = page.getByRole("table", { name: "Atletas" });
  await expect(table.or(page.getByText(EMPTY_STATE))).toBeVisible();
}

export async function openAthletes(page: Page) {
  await page.goto(ATHLETES_URL);
  await waitForList(page);
}

export function athleteRow(page: Page, name: string) {
  return page.getByRole("row", { name });
}

export function statusMessage(page: Page, text: string) {
  return page.getByRole("status").filter({ hasText: text });
}

export function screenControls(page: Page) {
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  return {
    newAthlete: button("Novo atleta"),
    previousPage: button("Anterior"),
    nextPage: button("Próxima"),
    edit: (name: string) => button(`Editar ${name}`),
    delete: (name: string) => button(`Excluir ${name}`),
  };
}

export function formControls(page: Page, title: string) {
  const dialog = page.getByRole("dialog", { name: title });
  return {
    dialog,
    name: dialog.getByRole("textbox", { name: "Nome" }),
    position: dialog.getByRole("combobox", { name: "Posição" }),
    rating: dialog.getByRole("textbox", { name: "Nota (opcional)" }),
    save: dialog.getByRole("button", { name: "Salvar" }),
  };
}

export function deletionControls(page: Page) {
  const dialog = page.getByRole("dialog", { name: "Excluir atleta?" });
  return {
    dialog,
    cancel: dialog.getByRole("button", { name: "Cancelar" }),
    confirm: dialog.getByRole("button", { name: "Excluir atleta" }),
  };
}
