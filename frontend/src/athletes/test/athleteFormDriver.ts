import { screen } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";

export function button(name: string) {
  return screen.getByRole("button", { name });
}

export function nameField() {
  return screen.getByRole("textbox", { name: "Nome" });
}

export function positionField() {
  return screen.getByRole("combobox", { name: "Posição" });
}

export function ratingField() {
  return screen.getByRole("textbox", { name: "Nota (opcional)" });
}

export async function fillAthleteForm(
  user: UserEvent,
  name: string,
  position: string,
) {
  await user.clear(nameField());
  if (name) await user.type(nameField(), name);
  await user.selectOptions(positionField(), position);
}
