import { validateAthleteInput } from "@/athletes/lib/athleteValidation";

function validateName(name: string) {
  return validateAthleteInput({ name, position: "MIDFIELDER" });
}

describe("validateAthleteInput", () => {
  it.each([
    ["empty", "", "Informe o nome do atleta."],
    ["only spaces", "   ", "Informe o nome do atleta."],
    ["1 character", " A ", "Informe um nome com pelo menos 2 caracteres."],
    [
      "101 characters",
      "a".repeat(101),
      "Informe um nome com no máximo 100 caracteres.",
    ],
  ])("given a name that is %s, then rejects it", (_case, name, message) => {
    expect(validateName(name)).toEqual({
      isValid: false,
      errors: { name: message },
    });
  });

  it.each([2, 100])(
    "given %i characters after trimming, then accepts the trimmed name",
    (length) => {
      const name = "a".repeat(length);
      expect(validateName(`  ${name}  `)).toEqual({
        isValid: true,
        input: { name, position: "MIDFIELDER" },
      });
    },
  );

  it("given no position, then requires one", () => {
    const result = validateAthleteInput({ name: "Ana Lima", position: "" });
    expect(result).toEqual({
      isValid: false,
      errors: { position: "Escolha a posição do atleta." },
    });
  });
});
