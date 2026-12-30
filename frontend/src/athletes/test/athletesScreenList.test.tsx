import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { athletesService } from "@/athletes/services/athletesService";
import { numberedPage } from "@/athletes/test/athleteFixtures";
import { renderAthletesView } from "@/athletes/test/renderAthletesView";
import type { Athlete } from "@/athletes/types/athlete";

vi.mock("@/athletes/services/athletesService");
const list = vi.mocked(athletesService.list);

const CARLOS: Athlete = {
  id: "0e7a1d52-8c3b-4f6a-a1e4-6d2b9c0f7a33",
  name: "Carlos Souza",
  position: "MIDFIELDER",
  rating: null,
  registeredOn: "2026-03-15",
};

beforeEach(() => {
  list.mockReset();
});

function athleteRows() {
  return screen.getAllByRole("row").slice(1);
}

function button(name: string) {
  return screen.getByRole("button", { name });
}

describe("athletes screen list", () => {
  it("given an athlete, then shows a row with avatar, name, position and date", async () => {
    list.mockResolvedValue({ ...numberedPage(0, 1), content: [CARLOS] });
    renderAthletesView();
    const row = await screen.findByRole("row", { name: /Carlos Souza/ });
    expect(within(row).getByText("Meia")).toBeVisible();
    expect(within(row).getByText("15/03/2026")).toBeVisible();
    expect(row.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(within(row).queryByRole("img")).not.toBeInTheDocument();
  });

  it("given 23 athletes, when navigating to the last page, then shows the remaining 3", async () => {
    list.mockImplementation(async (page) => numberedPage(page, 23));
    const user = userEvent.setup();
    renderAthletesView();
    expect(await screen.findByText("Página 1 de 3")).toBeVisible();
    expect(athleteRows()).toHaveLength(10);
    await user.click(button("Próxima"));
    expect(await screen.findByText("Página 2 de 3")).toBeVisible();
    await user.click(button("Próxima"));
    expect(await screen.findByText("Página 3 de 3")).toBeVisible();
    expect(athleteRows()).toHaveLength(3);
    expect(button("Próxima")).toBeDisabled();
  });
});
