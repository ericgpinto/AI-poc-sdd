import { validateAthleteInput } from "@/athletes/lib/athleteValidation";

function validateName(name: string) {
  return validateAthleteInput({ name, position: "MIDFIELDER", rating: "" });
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
        input: { name, position: "MIDFIELDER", rating: null },
      });
    },
  );

  it("given no position, then requires one", () => {
    const result = validateAthleteInput({
      name: "Ana Lima",
      position: "",
      rating: "",
    });
    expect(result).toEqual({
      isValid: false,
      errors: { position: "Escolha a posição do atleta." },
    });
  });

  it("given an empty name and a rating of 11, then reports both fields", () => {
    const result = validateAthleteInput({
      name: "",
      position: "MIDFIELDER",
      rating: "11",
    });
    expect(result).toEqual({
      isValid: false,
      errors: {
        name: "Informe o nome do atleta.",
        rating: "Informe uma nota de 0,0 a 10,0.",
      },
    });
  });
});
