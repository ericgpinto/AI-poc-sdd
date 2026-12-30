import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AthleteApiError } from "@/athletes/services/athleteApiError";
import { athletesService } from "@/athletes/services/athletesService";
import { ANA, athletePage } from "@/athletes/test/athleteFixtures";
import {
  button,
  fillAthleteForm,
  nameField,
  positionField,
  ratingField,
} from "@/athletes/test/athleteFormDriver";
import { renderAthletesView } from "@/athletes/test/renderAthletesView";

vi.mock("@/athletes/services/athletesService");
const list = vi.mocked(athletesService.list);
const create = vi.mocked(athletesService.create);
const OUT_OF_RANGE = "Informe uma nota de 0,0 a 10,0.";

beforeEach(() => {
  list.mockReset();
  list.mockResolvedValue(athletePage(0, 1));
  create.mockReset();
  create.mockResolvedValue(ANA);
});

async function register(rating: string, name = "Ana Lima") {
  const user = userEvent.setup();
  renderAthletesView();
  await screen.findByRole("table");
  await user.click(button("Novo atleta"));
  await fillAthleteForm(user, name, "Meia");
  if (rating) await user.type(ratingField(), rating);
  await user.click(button("Salvar"));
  return user;
}

function sentWith(rating: number | null) {
  return { name: "Ana Lima", position: "MIDFIELDER", rating };
}

describe("athlete registration with rating", () => {
  it.each([
    ["8,5", 8.5],
    ["4.8", 4.8],
    ["", null],
    ["   ", null],
  ])(
    "given the rating %j, when saved, then sends %s",
    async (typed, rating) => {
      await register(typed);
      expect(create).toHaveBeenCalledWith(sentWith(rating));
    },
  );

  it.each([
    ["10,05", OUT_OF_RANGE],
    ["abc", "Informe a nota em números, por exemplo 7,5."],
    ["4,85", "Informe a nota com no máximo uma casa decimal, por exemplo 7,5."],
  ])(
    "given the rating %j, when saved, then keeps it and explains the refusal",
    async (typed, message) => {
      await register(typed);
      expect(create).not.toHaveBeenCalled();
      expect(ratingField()).toHaveValue(typed);
      expect(ratingField()).toHaveAccessibleDescription(
        `De 0,0 a 10,0, com uma casa decimal. ${message}`,
      );
      expect(ratingField()).toHaveFocus();
    },
  );

  it("given an empty name and a rating of 11, when corrected, then registers", async () => {
    const user = await register("11", "");
    expect(screen.getByText("Informe o nome do atleta.")).toBeVisible();
    expect(screen.getByText(OUT_OF_RANGE)).toBeVisible();
    expect(positionField()).toHaveDisplayValue("Meia");
    expect(ratingField()).toHaveValue("11");
    await user.type(nameField(), "Ana Lima");
    await user.clear(ratingField());
    await user.type(ratingField(), "10");
    await user.click(button("Salvar"));
    expect(create).toHaveBeenCalledWith(sentWith(10));
  });

  it("given a rating refused by the server, then shows its message on the field", async () => {
    const rating = "Nota recusada pelo servidor.";
    create.mockRejectedValue(new AthleteApiError("invalid", { rating }));
    await register("8");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(ratingField()).toBeInvalid();
    expect(ratingField()).toHaveAccessibleDescription(
      `De 0,0 a 10,0, com uma casa decimal. ${rating}`,
    );
    expect(ratingField()).toHaveFocus();
  });
});
