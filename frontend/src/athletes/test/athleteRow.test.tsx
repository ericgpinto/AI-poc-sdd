import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AthleteRow } from "@/athletes/components/AthleteRow";
import { ANA } from "@/athletes/test/athleteFixtures";

function renderRow() {
  const actions = { onEdit: vi.fn(), onDelete: vi.fn() };
  const { container } = render(
    <table>
      <tbody>
        <AthleteRow athlete={ANA} actions={actions} />
      </tbody>
    </table>,
  );
  return { actions, container };
}

function button(name: string) {
  return screen.getByRole("button", { name });
}

describe("AthleteRow", () => {
  it("given an athlete, then shows name, position and date", () => {
    renderRow();
    expect(screen.getByText("Ana Lima")).toBeVisible();
    expect(screen.getByText("Goleiro")).toBeVisible();
    expect(screen.getByText("15/03/2026")).toBeVisible();
  });

  it("given the avatar, then it is hidden from assistive technologies", () => {
    const { container } = renderRow();
    const avatar = container.querySelector("img");
    expect(avatar).toHaveAttribute("alt", "");
    expect(avatar).toHaveAttribute("aria-hidden", "true");
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("given the edit action, when used, then reports the athlete and trigger", async () => {
    const { actions } = renderRow();
    await userEvent.click(button("Editar Ana Lima"));
    expect(actions.onEdit).toHaveBeenCalledWith(ANA, button("Editar Ana Lima"));
    expect(actions.onDelete).not.toHaveBeenCalled();
  });

  it("given the delete action, when used, then reports the athlete and trigger", async () => {
    const { actions } = renderRow();
    const trigger = button("Excluir Ana Lima");
    await userEvent.click(trigger);
    expect(actions.onDelete).toHaveBeenCalledWith(ANA, trigger);
    expect(actions.onEdit).not.toHaveBeenCalled();
  });
});
