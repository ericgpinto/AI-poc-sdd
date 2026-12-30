import { render } from "@testing-library/react";
import { AthleteRatingField } from "@/athletes/components/AthleteRatingField";
import { ratingField } from "@/athletes/test/athleteFormDriver";

const HINT = "De 0,0 a 10,0, com uma casa decimal.";
const ERROR = "Informe uma nota de 0,0 a 10,0.";

function renderField(error?: string) {
  render(<AthleteRatingField value="11" error={error} onChange={vi.fn()} />);
}

describe("AthleteRatingField", () => {
  it("given no error, then is announced as optional with the guidance", () => {
    renderField();
    expect(ratingField()).toHaveAccessibleDescription(HINT);
    expect(ratingField()).toBeValid();
    expect(ratingField()).not.toBeRequired();
    expect(ratingField()).toHaveAttribute("inputmode", "decimal");
    expect(ratingField()).toHaveAttribute("type", "text");
  });

  it("given an error, then is invalid and described by the guidance and the error", () => {
    renderField(ERROR);
    expect(ratingField()).toBeInvalid();
    expect(ratingField()).toHaveAccessibleDescription(`${HINT} ${ERROR}`);
  });
});
