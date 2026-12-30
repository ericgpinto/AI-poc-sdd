import { render, screen, within } from "@testing-library/react";
import { AthleteRatingCell } from "@/athletes/components/AthleteRatingCell";
import { AthletesTable } from "@/athletes/components/AthletesTable";
import { ANA } from "@/athletes/test/athleteFixtures";

function renderCell(rating: number | null) {
  render(
    <table>
      <tbody>
        <tr>
          <AthleteRatingCell rating={rating} />
        </tr>
      </tbody>
    </table>,
  );
}

describe("AthleteRatingCell", () => {
  it.each([
    [8.5, "8,5"],
    [0, "0,0"],
    [null, "Sem avaliação"],
  ])("given the rating %s, then the cell is named %j", (rating, name) => {
    renderCell(rating);
    expect(screen.getByRole("cell")).toHaveAccessibleName(name);
  });

  it("given a rating, then identifies it for narrow screens only visually", () => {
    renderCell(8.5);
    expect(screen.getByText("Nota")).toHaveAttribute("aria-hidden", "true");
  });

  it("given no rating, then needs no identification", () => {
    renderCell(null);
    expect(screen.queryByText("Nota")).not.toBeInTheDocument();
  });
});

describe("AthletesTable", () => {
  it("given athletes, then shows the rating between position and date", () => {
    const actions = { onEdit: vi.fn(), onDelete: vi.fn() };
    render(
      <AthletesTable athletes={[{ ...ANA, rating: 7 }]} actions={actions} />,
    );
    const headers = screen.getAllByRole("columnheader");
    expect(headers.map((header) => header.textContent)).toEqual([
      "Nome",
      "Posição",
      "Nota",
      "Data de cadastro",
      "Ações",
    ]);
    const [, row] = screen.getAllByRole("row");
    const cells = within(row).getAllByRole("cell");
    expect(cells[1]).toHaveTextContent("Goleiro");
    expect(cells[2]).toHaveTextContent("7,0");
    expect(cells[3]).toHaveTextContent("15/03/2026");
  });
});
