import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router";
import { athletesService } from "@/athletes/services/athletesService";
import { numberedPage } from "@/athletes/test/athleteFixtures";
import { button } from "@/athletes/test/athleteFormDriver";
import AthletesView from "@/athletes/views/AthletesView";

vi.mock("@/athletes/services/athletesService");
const list = vi.mocked(athletesService.list);
const remove = vi.mocked(athletesService.remove);

function CurrentAddress() {
  return <output aria-label="Endereço">{useLocation().search}</output>;
}

function serveAthletes(initialTotal: number) {
  let total = initialTotal;
  list.mockReset();
  list.mockImplementation(async (page) => {
    const lastPage = Math.ceil(total / 10) - 1;
    return numberedPage(Math.min(page, lastPage), total);
  });
  remove.mockReset();
  remove.mockImplementation(async () => {
    total -= 1;
  });
}

describe("deletion of the last athlete of a page", () => {
  it("given 11 athletes on page 2, when the only one is deleted, then shows page 1", async () => {
    serveAthletes(11);
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/atletas?pagina=2"]}>
        <AthletesView />
        <CurrentAddress />
      </MemoryRouter>,
    );
    await user.click(
      await screen.findByRole("button", { name: "Excluir Atleta 11" }),
    );
    await user.click(button("Excluir atleta"));
    expect(await screen.findByText("Página 1 de 1")).toBeVisible();
    const address = screen.getByLabelText("Endereço");
    await waitFor(() => expect(address).toHaveTextContent("?pagina=1"));
    expect(screen.getAllByRole("button", { name: /^Editar / })).toHaveLength(
      10,
    );
  });
});
