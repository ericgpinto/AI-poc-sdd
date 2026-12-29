import { deleteConfirmationMessage } from "@/athletes/lib/athleteMessages";
import { formatRegistrationDate } from "@/athletes/lib/formatRegistrationDate";
import { POSITION_OPTIONS } from "@/athletes/lib/positions";

describe("athlete texts", () => {
  it("given an ISO date, when formatted, then shows dd/mm/aaaa", () => {
    expect(formatRegistrationDate("2026-03-15")).toBe("15/03/2026");
  });

  it("lists the six positions in the PRD order with PT-BR labels", () => {
    expect(POSITION_OPTIONS).toEqual([
      { value: "GOALKEEPER", label: "Goleiro" },
      { value: "DEFENDER", label: "Zagueiro" },
      { value: "WINGER", label: "Ala" },
      { value: "MIDFIELDER", label: "Meia" },
      { value: "FORWARD", label: "Atacante" },
      { value: "PIVOT", label: "Pivô" },
    ]);
  });

  it("names the athlete in the delete confirmation", () => {
    expect(deleteConfirmationMessage("Ana Lima")).toBe(
      "Tem certeza de que deseja excluir Ana Lima? Esta ação não pode ser desfeita.",
    );
  });
});
