import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { athletesService } from "@/athletes/services/athletesService";
import { numberedPage } from "@/athletes/test/athleteFixtures";
import { button } from "@/athletes/test/athleteFormDriver";
import { activate } from "@/athletes/test/keyboardDriver";
import { renderAthletesView } from "@/athletes/test/renderAthletesView";

vi.mock("@/athletes/services/athletesService");
const list = vi.mocked(athletesService.list);

beforeEach(() => {
  list.mockReset();
  list.mockImplementation(async (page) => numberedPage(page, 11));
});

describe("keyboard pagination", () => {
  it("given page 1, when next reaches the last page, then focuses previous", async () => {
    const user = userEvent.setup();
    renderAthletesView();
    await activate(user, "Próxima");
    expect(await screen.findByText("Página 2 de 2")).toBeVisible();
    expect(button("Anterior")).toHaveFocus();
  });

  it("given page 2, when previous reaches the first page, then focuses next", async () => {
    const user = userEvent.setup();
    renderAthletesView("/atletas?pagina=2");
    await activate(user, "Anterior");
    expect(await screen.findByText("Página 1 de 2")).toBeVisible();
    expect(button("Próxima")).toHaveFocus();
  });
});
