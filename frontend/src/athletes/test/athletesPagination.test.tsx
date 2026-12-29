import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AthletesPagination } from "@/athletes/components/AthletesPagination";
import type { AthletePage } from "@/athletes/types/athlete";

function renderPagination(page: number, totalElements = 23, totalPages = 3) {
  const onPageChange = vi.fn();
  const athletePage: AthletePage = {
    content: [],
    page,
    size: 10,
    totalElements,
    totalPages,
  };
  render(<AthletesPagination page={athletePage} onPageChange={onPageChange} />);
  return onPageChange;
}

function button(name: string) {
  return screen.getByRole("button", { name });
}

describe("AthletesPagination", () => {
  it("given the first page, then shows position and total and disables previous", () => {
    renderPagination(0);
    expect(screen.getByText("Página 1 de 3")).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByText("23 atletas")).toBeVisible();
    expect(button("Anterior")).toBeDisabled();
    expect(button("Próxima")).toBeEnabled();
  });

  it("given the last page, then disables next", () => {
    renderPagination(2);
    expect(screen.getByText("Página 3 de 3")).toBeVisible();
    expect(button("Próxima")).toBeDisabled();
    expect(button("Anterior")).toBeEnabled();
  });

  it("given a middle page, when navigating, then asks for the neighbor pages", async () => {
    const onPageChange = renderPagination(1);
    await userEvent.click(button("Anterior"));
    await userEvent.click(button("Próxima"));
    expect(onPageChange.mock.calls).toEqual([[1], [3]]);
  });

  it("given a single athlete, then uses the singular", () => {
    renderPagination(0, 1, 1);
    expect(screen.getByText("1 atleta")).toBeVisible();
  });
});
