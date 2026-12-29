import { render, screen } from "@testing-library/react";
import { AthleteFormDialog } from "@/athletes/components/AthleteFormDialog";
import { ANA } from "@/athletes/test/athleteFixtures";
import { nameField, positionField } from "@/athletes/test/athleteFormDriver";

function renderEditDialog() {
  return render(
    <AthleteFormDialog athlete={ANA} onSubmit={vi.fn()} onClose={vi.fn()} />,
  );
}

describe("AthleteFormDialog", () => {
  it("given an athlete, then is titled and filled for editing", () => {
    renderEditDialog();
    expect(screen.getByRole("dialog")).toHaveAccessibleName("Editar atleta");
    expect(nameField()).toHaveValue("Ana Lima");
    expect(positionField()).toHaveDisplayValue("Goleiro");
  });

  it("given an athlete, then offers no way to change the registration date", () => {
    const { container } = renderEditDialog();
    expect(container.querySelectorAll("input, select")).toHaveLength(2);
    expect(container.querySelector('input[type="date"]')).toBeNull();
    expect(screen.queryByLabelText(/data/i)).not.toBeInTheDocument();
  });

  it("given the name field, then does not truncate long names", () => {
    renderEditDialog();
    expect(nameField()).not.toHaveAttribute("maxlength");
  });
});
