import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { button } from "@/athletes/test/athleteFormDriver";
import { renderAthletesView } from "@/athletes/test/renderAthletesView";

export const DELETE_ACTION = "Excluir Ana Lima";
export const CONFIRM = "Excluir atleta";

export async function openDeletion() {
  const user = userEvent.setup();
  renderAthletesView();
  await user.click(await screen.findByRole("button", { name: DELETE_ACTION }));
  return user;
}

export async function confirmDeletion() {
  const user = await openDeletion();
  await user.click(button(CONFIRM));
  return user;
}

export function heading() {
  return screen.getByRole("heading", { level: 1 });
}
