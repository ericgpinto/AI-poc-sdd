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
import { renderAthletesView } from "@/athletes/test/renderAthletesView";

vi.mock("@/athletes/services/athletesService");
const list = vi.mocked(athletesService.list);
const update = vi.mocked(athletesService.update);
const RATED = { ...ANA, rating: 6 };

beforeEach(() => {
  list.mockReset();
  list.mockResolvedValue({ ...athletePage(1), content: [RATED] });
  update.mockReset();
  update.mockResolvedValue(RATED);
});

async function editRatedAthlete() {
  const user = userEvent.setup();
  renderAthletesView("/atletas?pagina=2");
  await user.click(
    await screen.findByRole("button", { name: "Editar Ana Lima" }),
  );
  return user;
}

describe("athlete rating edition", () => {
  it("given a rated athlete, when only the position changes, then keeps the rating", async () => {
    const user = await editRatedAthlete();
    expect(nameField()).toHaveValue("Ana Lima");
    await user.selectOptions(positionField(), "Ala");
    await user.click(button("Salvar"));
    expect(update).toHaveBeenCalledWith(ANA.id, {
      name: "Ana Lima",
      position: "WINGER",
      rating: 6,
    });
  });

  it("given a rating of 6, when changed to 7,5, then saves and stays on page 2", async () => {
    const user = await editRatedAthlete();
    expect(ratingField()).toHaveValue("6,0");
    await user.clear(ratingField());
    await user.type(ratingField(), "7,5");
    await user.click(button("Salvar"));
    expect(update).toHaveBeenCalledWith(ANA.id, {
      name: "Ana Lima",
      position: "GOALKEEPER",
      rating: 7.5,
    });
    await screen.findByText("Atleta atualizado com sucesso.");
    expect(list).toHaveBeenCalledTimes(2);
    expect(list).toHaveBeenLastCalledWith(1, expect.any(AbortSignal));
  });

  it("given a rated athlete, when the field is cleared, then removes the rating", async () => {
    const user = await editRatedAthlete();
    await user.clear(ratingField());
    await user.click(button("Salvar"));
    expect(update).toHaveBeenCalledWith(ANA.id, {
      name: "Ana Lima",
      position: "GOALKEEPER",
      rating: null,
    });
  });
});
