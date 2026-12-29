import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { athletesService } from "@/athletes/services/athletesService";
import { ANA, athletePage } from "@/athletes/test/athleteFixtures";
import { renderAthletesView } from "@/athletes/test/renderAthletesView";

vi.mock("@/athletes/services/athletesService");
const list = vi.mocked(athletesService.list);
const LOAD_ERROR = /Não foi possível carregar os atletas\./;
const emptyPage = { ...athletePage(0, 0), content: [] };

beforeEach(() => {
  list.mockReset();
});

function pagination() {
  return screen.queryByRole("navigation", { name: "Paginação de atletas" });
}

describe("athletes screen states", () => {
  it("given a pending request, then announces the loading", () => {
    list.mockReturnValue(new Promise(() => {}));
    renderAthletesView();
    expect(screen.getByText("Carregando atletas…")).toHaveRole("status");
    expect(screen.getByRole("button", { name: "Novo atleta" })).toBeVisible();
  });

  it("given no athletes, then offers the first registration without pagination", async () => {
    list.mockResolvedValue(emptyPage);
    renderAthletesView();
    expect(
      await screen.findByText("Nenhum atleta cadastrado ainda."),
    ).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Cadastrar primeiro atleta" }),
    ).toBeVisible();
    expect(pagination()).not.toBeInTheDocument();
  });

  it("given a load failure, when retrying, then shows the list", async () => {
    list.mockRejectedValueOnce(new Error("offline"));
    list.mockResolvedValue(athletePage(0));
    renderAthletesView();
    const failure = await screen.findByText(LOAD_ERROR);
    expect(failure).toHaveRole("alert");
    await userEvent.click(
      screen.getByRole("button", { name: "Tentar novamente" }),
    );
    expect(await screen.findByText(ANA.name)).toBeVisible();
    expect(screen.queryByText(LOAD_ERROR)).not.toBeInTheDocument();
  });
});
