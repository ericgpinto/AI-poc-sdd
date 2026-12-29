import { screen } from "@testing-library/react";
import { athletesService } from "@/athletes/services/athletesService";
import { ANA, athletePage } from "@/athletes/test/athleteFixtures";
import { button } from "@/athletes/test/athleteFormDriver";
import {
  confirmDeletion,
  DELETE_ACTION,
  heading,
  openDeletion,
} from "@/athletes/test/deletionDriver";

vi.mock("@/athletes/services/athletesService");
const list = vi.mocked(athletesService.list);
const remove = vi.mocked(athletesService.remove);
beforeEach(() => {
  list.mockReset();
  list.mockResolvedValue(athletePage(0, 1));
  remove.mockReset();
});

describe("athlete deletion", () => {
  it("given the delete action, then asks to confirm naming the athlete", async () => {
    await openDeletion();
    const dialog = screen.getByRole("dialog", { name: "Excluir atleta?" });
    expect(dialog).toHaveAccessibleDescription(
      "Tem certeza de que deseja excluir Ana Lima? Esta ação não pode ser desfeita.",
    );
    expect(button("Cancelar")).toHaveFocus();
  });

  it("given the confirmation, when cancelled, then removes nothing", async () => {
    const user = await openDeletion();
    await user.click(button("Cancelar"));
    expect(remove).not.toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(button(DELETE_ACTION)).toHaveFocus();
  });

  it("given the confirmation, when accepted, then removes, announces and reloads", async () => {
    remove.mockResolvedValue();
    await confirmDeletion();
    expect(remove).toHaveBeenCalledExactlyOnceWith(ANA.id);
    expect(await screen.findByText("Atleta excluído com sucesso.")).toHaveRole(
      "status",
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(list).toHaveBeenCalledTimes(2);
    expect(heading()).toHaveFocus();
  });
});
