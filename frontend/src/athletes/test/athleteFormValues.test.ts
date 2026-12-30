import { toFormValues } from "@/athletes/lib/athleteFormValues";
import { ANA } from "@/athletes/test/athleteFixtures";

describe("toFormValues", () => {
  it.each([
    [6, "6,0"],
    [0, "0,0"],
    [null, ""],
  ])("given the rating %s, then fills the field with %j", (rating, typed) => {
    expect(toFormValues({ ...ANA, rating })).toEqual({
      name: "Ana Lima",
      position: "GOALKEEPER",
      rating: typed,
    });
  });

  it("given no athlete, then every field starts empty", () => {
    expect(toFormValues()).toEqual({ name: "", position: "", rating: "" });
  });
});
