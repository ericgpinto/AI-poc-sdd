import { screen } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";

const MAX_TAB_STOPS = 40;

export async function tabTo(user: UserEvent, name: string) {
  const target = await screen.findByRole("button", { name });
  for (let stop = 0; stop < MAX_TAB_STOPS; stop += 1) {
    await user.tab();
    if (document.activeElement === target) return;
  }
  expect(target).toHaveFocus();
}

export async function activate(user: UserEvent, name: string) {
  await tabTo(user, name);
  await user.keyboard("{Enter}");
}
