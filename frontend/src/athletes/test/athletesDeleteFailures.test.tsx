import { screen, within } from "@testing-library/react";
import { AthleteApiError } from "@/athletes/services/athleteApiError";
import { athletesService } from "@/athletes/services/athletesService";
import { athletePage } from "@/athletes/test/athleteFixtures";
import { button } from "@/athletes/test/athleteFormDriver";
import {
  CONFIRM,
  confirmDeletion,
  heading,
} from "@/athletes/test/deletionDriver";

vi.mock("@/athletes/services/athletesService");
const list = vi.mocked(athletesService.list);
const remove = vi.mocked(athletesService.remove);

beforeEach(() => {
  list.mockReset();
  list.mockResolvedValue(athletePage(0, 1));
  remove.mockReset();
});

describe("athlete deletion failures", () => {
  it("given a deletion in progress, then disables the confirmation", async () => {
    remove.mockReturnValue(new Promise(() => {}));
    const user = await confirmDeletion();
    await user.click(button(CONFIRM));
    await user.keyboard("{Escape}");
    expect(button(CONFIRM)).toBeDisabled();
    expect(button("Cancelar")).toBeDisabled();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(remove).toHaveBeenCalledOnce();
  });

  it("given an unavailable server, when confirmed, then keeps the dialog to retry", async () => {
    remove.mockRejectedValue(new AthleteApiError("unavailable"));
    await confirmDeletion();
    const dialog = screen.getByRole("dialog");
    expect(await within(dialog).findByRole("alert")).toHaveTextContent(
      "Não foi possível excluir o atleta. Tente novamente.",
    );
    expect(button(CONFIRM)).toBeEnabled();
    expect(button(CONFIRM)).toHaveFocus();
    expect(list).toHaveBeenCalledOnce();
  });

  it("given an athlete removed elsewhere, when confirmed, then warns and reloads", async () => {
    remove.mockRejectedValue(new AthleteApiError("not-found"));
    await confirmDeletion();
    expect(await screen.findByText(/Atleta não encontrado\./)).toHaveRole(
      "alert",
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(list).toHaveBeenCalledTimes(2);
    expect(heading()).toHaveFocus();
  });
});
