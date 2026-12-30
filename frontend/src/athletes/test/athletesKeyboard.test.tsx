import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { athletesService } from "@/athletes/services/athletesService";
import { ANA, athletePage } from "@/athletes/test/athleteFixtures";
import {
  button,
  nameField,
  positionField,
  ratingField,
} from "@/athletes/test/athleteFormDriver";
import { activate } from "@/athletes/test/keyboardDriver";
import { renderAthletesView } from "@/athletes/test/renderAthletesView";

vi.mock("@/athletes/services/athletesService");
const list = vi.mocked(athletesService.list);
const service = vi.mocked(athletesService);

beforeEach(() => {
  list.mockReset();
  list.mockResolvedValue(athletePage(0, 1));
  service.create.mockReset().mockResolvedValue(ANA);
  service.update.mockReset().mockResolvedValue(ANA);
  service.remove.mockReset().mockResolvedValue();
});

function openScreen() {
  renderAthletesView();
  return userEvent.setup();
}

describe("keyboard-only journey", () => {
  it("given the list, when registering by keyboard, then saves and returns to the action", async () => {
    const user = openScreen();
    await screen.findByRole("table");
    await activate(user, "Novo atleta");
    expect(nameField()).toHaveFocus();
    await user.keyboard("Bia Reis");
    await user.tab();
    expect(positionField()).toHaveFocus();
    await user.selectOptions(positionField(), "Ala");
    await activate(user, "Salvar");
    expect(service.create).toHaveBeenCalledWith({
      name: "Bia Reis",
      position: "WINGER",
      rating: null,
    });
    expect(button("Novo atleta")).toHaveFocus();
  });

  it("given the position field, when Tab is pressed, then reaches the rating", async () => {
    const user = openScreen();
    await screen.findByRole("table");
    await activate(user, "Novo atleta");
    await user.tab();
    expect(positionField()).toHaveFocus();
    await user.tab();
    expect(ratingField()).toHaveFocus();
  });

  it("given a row, when editing by keyboard, then saves and returns to the action", async () => {
    const user = openScreen();
    await activate(user, "Editar Ana Lima");
    await user.keyboard(" Souza");
    await activate(user, "Salvar");
    expect(service.update).toHaveBeenCalledWith(ANA.id, {
      name: "Ana Lima Souza",
      position: "GOALKEEPER",
      rating: null,
    });
    expect(button("Editar Ana Lima")).toHaveFocus();
  });

  it("given a row, when deleting by keyboard, then confirms and focuses the heading", async () => {
    const user = openScreen();
    await activate(user, "Excluir Ana Lima");
    expect(button("Cancelar")).toHaveFocus();
    await activate(user, "Excluir atleta");
    expect(service.remove).toHaveBeenCalledWith(ANA.id);
    expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();
  });

  it.each(["Novo atleta", "Editar Ana Lima", "Excluir Ana Lima"])(
    "given the dialog of %s, when Esc is pressed, then closes and returns the focus",
    async (action) => {
      const user = openScreen();
      await screen.findByRole("table");
      await activate(user, action);
      expect(screen.getByRole("dialog")).toBeInTheDocument();
      await user.keyboard("{Escape}");
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(button(action)).toHaveFocus();
    },
  );
});
