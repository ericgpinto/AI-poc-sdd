import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AthleteApiError } from "@/athletes/services/athleteApiError";
import { athletesService } from "@/athletes/services/athletesService";
import { ANA, athletePage } from "@/athletes/test/athleteFixtures";
import { button, fillAthleteForm } from "@/athletes/test/athleteFormDriver";
import { renderAthletesView } from "@/athletes/test/renderAthletesView";

vi.mock("@/athletes/services/athletesService");
const list = vi.mocked(athletesService.list);
const create = vi.mocked(athletesService.create);
const emptyPage = { ...athletePage(0, 0), content: [] };
const FIRST_ACTION = "Cadastrar primeiro atleta";

beforeEach(() => {
  list.mockReset();
  list.mockResolvedValueOnce(emptyPage);
  list.mockResolvedValue(athletePage(0, 1));
  create.mockReset();
  create.mockResolvedValue(ANA);
});

async function openFirstRegistration() {
  const user = userEvent.setup();
  renderAthletesView();
  await user.click(await screen.findByRole("button", { name: FIRST_ACTION }));
  return user;
}

describe("first athlete registration", () => {
  it("given the empty state, when saved, then shows the list and focuses the header action", async () => {
    const user = await openFirstRegistration();
    await fillAthleteForm(user, "Ana Lima", "Goleiro");
    await user.click(button("Salvar"));
    expect(await screen.findByRole("table")).toBeVisible();
    expect(button("Novo atleta")).toHaveFocus();
  });

  it("given the empty state, when cancelled, then returns the focus to its action", async () => {
    const user = await openFirstRegistration();
    await user.click(button("Cancelar"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(button(FIRST_ACTION)).toHaveFocus();
    expect(create).not.toHaveBeenCalled();
  });

  it("given the focus lost while saving, when it fails, then returns it to Save", async () => {
    let fail = () => {};
    create.mockReturnValue(
      new Promise((_, reject) => {
        fail = () => reject(new AthleteApiError("unavailable"));
      }),
    );
    const user = await openFirstRegistration();
    await fillAthleteForm(user, "Ana Lima", "Goleiro");
    await user.click(button("Salvar"));
    act(() => button("Salvar").blur());
    await act(async () => fail());
    expect(button("Salvar")).toHaveFocus();
  });
});
