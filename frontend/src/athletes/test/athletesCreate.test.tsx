import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AthleteApiError } from "@/athletes/services/athleteApiError";
import { athletesService } from "@/athletes/services/athletesService";
import { ANA, numberedPage } from "@/athletes/test/athleteFixtures";
import {
  button,
  fillAthleteForm,
  nameField,
} from "@/athletes/test/athleteFormDriver";
import { renderAthletesView } from "@/athletes/test/renderAthletesView";

vi.mock("@/athletes/services/athletesService");
const list = vi.mocked(athletesService.list);
const create = vi.mocked(athletesService.create);

beforeEach(() => {
  list.mockReset();
  list.mockImplementation(async (page) => numberedPage(page, 23));
  create.mockReset();
});

async function openForm(address: string) {
  const user = userEvent.setup();
  renderAthletesView(address);
  await screen.findByRole("table");
  await user.click(button("Novo atleta"));
  return user;
}

describe("athlete registration", () => {
  it("given valid data, when saved, then announces it and returns to page 1", async () => {
    create.mockResolvedValue(ANA);
    const user = await openForm("/atletas?pagina=2");
    await fillAthleteForm(user, "Ana Lima", "Goleiro");
    await user.click(button("Salvar"));
    expect(create).toHaveBeenCalledWith({
      name: "Ana Lima",
      position: "GOALKEEPER",
      rating: null,
    });
    expect(await screen.findByText("Página 1 de 3")).toBeVisible();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByText("Atleta cadastrado com sucesso.")).toBeVisible();
    expect(button("Novo atleta")).toHaveFocus();
  });

  it("given page 1, when saved, then reloads it", async () => {
    create.mockResolvedValue(ANA);
    const user = await openForm("/atletas");
    await fillAthleteForm(user, "Ana Lima", "Goleiro");
    await user.click(button("Salvar"));
    await screen.findByText("Atleta cadastrado com sucesso.");
    expect(list).toHaveBeenCalledTimes(2);
    expect(list).toHaveBeenLastCalledWith(0, expect.any(AbortSignal));
  });

  it("given an invalid name, when saved, then does not call the service", async () => {
    const user = await openForm("/atletas");
    await fillAthleteForm(user, "A", "Goleiro");
    await user.click(button("Salvar"));
    expect(create).not.toHaveBeenCalled();
    expect(nameField()).toHaveValue("A");
    expect(nameField()).toHaveAttribute("aria-invalid", "true");
    expect(nameField()).toHaveAccessibleDescription(
      "Informe um nome com pelo menos 2 caracteres.",
    );
  });

  it("given an unavailable server, when saved, then keeps the filled form open", async () => {
    create.mockRejectedValue(new AthleteApiError("unavailable"));
    const user = await openForm("/atletas");
    await fillAthleteForm(user, "Ana Lima", "Goleiro");
    await user.click(button("Salvar"));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByRole("alert")).toHaveTextContent(
      "Não foi possível salvar o atleta. Tente novamente.",
    );
    expect(nameField()).toHaveValue("Ana Lima");
    expect(button("Salvar")).toBeEnabled();
  });
});
