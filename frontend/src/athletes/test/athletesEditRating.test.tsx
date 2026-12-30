import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { athletesService } from "@/athletes/services/athletesService";
import { ANA, athletePage } from "@/athletes/test/athleteFixtures";
import {
  button,
  nameField,
  positionField,
} from "@/athletes/test/athleteFormDriver";
import { renderAthletesView } from "@/athletes/test/renderAthletesView";

vi.mock("@/athletes/services/athletesService");
const list = vi.mocked(athletesService.list);
const update = vi.mocked(athletesService.update);
const RATED = { ...ANA, rating: 6 };

beforeEach(() => {
  list.mockReset();
  list.mockResolvedValue({ ...athletePage(0), content: [RATED] });
  update.mockReset();
  update.mockResolvedValue(RATED);
});

async function editRatedAthlete() {
  const user = userEvent.setup();
  renderAthletesView();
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
});
