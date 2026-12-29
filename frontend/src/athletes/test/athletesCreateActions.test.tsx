import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AthletesEmptyState } from "@/athletes/components/AthletesEmptyState";
import { AthletesHeader } from "@/athletes/components/AthletesHeader";

describe("create athlete actions", () => {
  it("given the header action, when used, then reports its trigger", async () => {
    const onCreate = vi.fn();
    render(<AthletesHeader onCreate={onCreate} />);
    const trigger = screen.getByRole("button", { name: "Novo atleta" });
    await userEvent.click(trigger);
    expect(onCreate).toHaveBeenCalledWith(trigger);
  });

  it("given the empty state action, when used, then reports its trigger", async () => {
    const onCreate = vi.fn();
    render(<AthletesEmptyState onCreate={onCreate} />);
    const trigger = screen.getByRole("button", {
      name: "Cadastrar primeiro atleta",
    });
    await userEvent.click(trigger);
    expect(onCreate).toHaveBeenCalledWith(trigger);
  });
});
