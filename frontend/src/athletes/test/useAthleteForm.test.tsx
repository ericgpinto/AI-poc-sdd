import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AthleteForm } from "@/athletes/components/AthleteForm";
import { useAthleteForm } from "@/athletes/hooks/useAthleteForm";
import { ANA } from "@/athletes/test/athleteFixtures";
import {
  button,
  fillAthleteForm,
  nameField,
  positionField,
} from "@/athletes/test/athleteFormDriver";
import type { AthleteInput, SaveResult } from "@/athletes/types/athlete";

type Submit = (input: AthleteInput) => Promise<SaveResult>;

function Harness({ onSubmit }: { onSubmit: Submit }) {
  const form = useAthleteForm({
    initial: { name: "", position: "", rating: "" },
    onSubmit,
  });
  return <AthleteForm form={form} onCancel={() => {}} />;
}

async function submitAna(onSubmit: Submit) {
  const user = userEvent.setup();
  render(<Harness onSubmit={onSubmit} />);
  await fillAthleteForm(user, "  Ana Lima ", "Goleiro");
  await user.click(button("Salvar"));
}

describe("useAthleteForm", () => {
  it("given invalid data, when submitting, then does not send and focuses the first invalid field", async () => {
    const onSubmit = vi.fn<Submit>();
    render(<Harness onSubmit={onSubmit} />);
    await userEvent.click(button("Salvar"));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(nameField()).toHaveFocus();
    expect(nameField()).toHaveAccessibleDescription(
      "Informe o nome do atleta.",
    );
    expect(positionField()).toHaveAccessibleDescription(
      "Escolha a posição do atleta.",
    );
  });

  it("given a pending submission, then disables the actions", async () => {
    const onSubmit = vi.fn<Submit>(() => new Promise(() => {}));
    await submitAna(onSubmit);
    expect(onSubmit).toHaveBeenCalledWith({
      name: "Ana Lima",
      position: "GOALKEEPER",
      rating: null,
    });
    expect(button("Salvar")).toBeDisabled();
    expect(button("Cancelar")).toBeDisabled();
  });

  it("given an unavailable server, then keeps the values and reports the failure", async () => {
    await submitAna(async () => ({ outcome: "unavailable" }));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Não foi possível salvar o atleta. Tente novamente.",
    );
    expect(nameField()).toHaveValue("  Ana Lima ");
    expect(positionField()).toHaveValue(ANA.position);
    expect(button("Salvar")).toBeEnabled();
  });

  it("given fields refused by the server, then shows them next to the field", async () => {
    const fieldErrors = { name: "Informe um nome com 2 a 100 caracteres." };
    await submitAna(async () => ({ outcome: "invalid", fieldErrors }));
    expect(nameField()).toBeInvalid();
    expect(nameField()).toHaveAccessibleDescription(fieldErrors.name);
    expect(nameField()).toHaveFocus();
  });
});
