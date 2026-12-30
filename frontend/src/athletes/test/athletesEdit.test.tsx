import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AthleteApiError } from "@/athletes/services/athleteApiError";
import { athletesService } from "@/athletes/services/athletesService";
import { numberedPage } from "@/athletes/test/athleteFixtures";
import {
  button,
  fillAthleteForm,
  nameField,
} from "@/athletes/test/athleteFormDriver";
import { renderAthletesView } from "@/athletes/test/renderAthletesView";

vi.mock("@/athletes/services/athletesService");
const list = vi.mocked(athletesService.list);
const update = vi.mocked(athletesService.update);
const EDIT_ACTION = "Editar Atleta 11";

beforeEach(() => {
  list.mockReset();
  list.mockImplementation(async (page) => numberedPage(page, 23));
  update.mockReset();
});

async function editOnSecondPage() {
  const user = userEvent.setup();
  renderAthletesView("/atletas?pagina=2");
  await user.click(await screen.findByRole("button", { name: EDIT_ACTION }));
  return user;
}

async function saveChanges() {
  const user = await editOnSecondPage();
  await fillAthleteForm(user, "Carlos A. Souza", "Atacante");
  await user.click(button("Salvar"));
}

describe("athlete edition", () => {
  it("given an edit on page 2, when saved, then stays on page 2", async () => {
    update.mockResolvedValue(numberedPage(1, 23).content[0]);
    await saveChanges();
    expect(update).toHaveBeenCalledWith("athlete-10", {
      name: "Carlos A. Souza",
      position: "FORWARD",
      rating: null,
    });
    expect(
      await screen.findByText("Atleta atualizado com sucesso."),
    ).toHaveRole("status");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(list).toHaveBeenCalledTimes(2);
    expect(list).toHaveBeenLastCalledWith(1, expect.any(AbortSignal));
    expect(button(EDIT_ACTION)).toHaveFocus();
  });

  it("given unsaved changes, when cancelled, then changes nothing", async () => {
    const user = await editOnSecondPage();
    expect(nameField()).toHaveValue("Atleta 11");
    await fillAthleteForm(user, "Outro Nome", "Ala");
    await user.click(button("Cancelar"));
    expect(update).not.toHaveBeenCalled();
    expect(screen.getByText("Atleta 11")).toBeVisible();
    expect(screen.queryByText("Outro Nome")).not.toBeInTheDocument();
    expect(button(EDIT_ACTION)).toHaveFocus();
  });

  it("given an athlete removed elsewhere, when saved, then warns and reloads the page", async () => {
    update.mockRejectedValue(new AthleteApiError("not-found"));
    await saveChanges();
    expect(await screen.findByText(/Atleta não encontrado\./)).toHaveRole(
      "alert",
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(list).toHaveBeenCalledTimes(2);
    expect(list).toHaveBeenLastCalledWith(1, expect.any(AbortSignal));
    expect(button("Novo atleta")).toHaveFocus();
  });
});
