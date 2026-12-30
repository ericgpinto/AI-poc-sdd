import { toAthleteApiError } from "@/athletes/services/athleteApiError";
import { isAthlete } from "@/athletes/services/athleteGuards";
import { ANA } from "@/athletes/test/athleteFixtures";
import { HttpError } from "@/shared/services/httpErrors";

describe("isAthlete", () => {
  it.each([8.5, 0, null])("given the rating %s, then accepts it", (rating) => {
    expect(isAthlete({ ...ANA, rating })).toBe(true);
  });

  it.each(["8.5", undefined])(
    "given the rating %j, then refuses the athlete",
    (rating) => {
      expect(isAthlete({ ...ANA, rating })).toBe(false);
    },
  );
});

describe("toAthleteApiError", () => {
  it("given a refused rating, then reports it on the field", () => {
    const message = "Informe uma nota de 0,0 a 10,0.";
    const body = { errors: [{ field: "rating", message }] };
    expect(toAthleteApiError(new HttpError(400, body))).toMatchObject({
      kind: "invalid",
      fieldErrors: { rating: message },
    });
  });
});
