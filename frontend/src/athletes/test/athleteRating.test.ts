import { formatRating, parseRating } from "@/athletes/lib/athleteRating";

const NOT_NUMERIC = "Informe a nota em números, por exemplo 7,5.";
const OUT_OF_RANGE = "Informe uma nota de 0,0 a 10,0.";
const TOO_PRECISE =
  "Informe a nota com no máximo uma casa decimal, por exemplo 7,5.";

const TOTAL_RATINGS = 101;
const TENTHS_PER_POINT = 10;

describe("parseRating", () => {
  it.each([
    ["4,8", 4.8],
    ["4.8", 4.8],
    ["7", 7],
    ["0", 0],
    ["0,0", 0],
    ["0,1", 0.1],
    ["9,9", 9.9],
    ["10,0", 10],
    [" 7,5 ", 7.5],
  ])("given %j, then accepts it as %d", (typed, rating) => {
    expect(parseRating(typed)).toEqual({ isValid: true, rating });
  });

  it.each(["", "   "])("given %j, then there is no rating", (typed) => {
    expect(parseRating(typed)).toEqual({ isValid: true, rating: null });
  });

  it.each(["abc", "8,", ",5", "1.000,5", "1e1"])(
    "given %j, then asks for a number",
    (typed) => {
      expect(parseRating(typed)).toEqual({
        isValid: false,
        error: NOT_NUMERIC,
      });
    },
  );

  it.each(["-1", "10,1", "11"])(
    "given %j, then asks for the range",
    (typed) => {
      expect(parseRating(typed)).toEqual({
        isValid: false,
        error: OUT_OF_RANGE,
      });
    },
  );

  it.each(["4,85", "7,50"])(
    "given %j, then asks for a single decimal place",
    (typed) => {
      expect(parseRating(typed)).toEqual({
        isValid: false,
        error: TOO_PRECISE,
      });
    },
  );

  it.each(["10,05", "-0,05"])(
    "given %j, then reports the range before the decimal places",
    (typed) => {
      expect(parseRating(typed)).toEqual({
        isValid: false,
        error: OUT_OF_RANGE,
      });
    },
  );
});

describe("formatRating", () => {
  it.each([
    [0, "0,0"],
    [4.8, "4,8"],
    [7, "7,0"],
    [10, "10,0"],
  ])("given %d, then shows %j", (rating, text) => {
    expect(formatRating(rating)).toBe(text);
  });

  it("given every rating from 0,0 to 10,0, then reads back the same number", () => {
    const ratings = Array.from(
      { length: TOTAL_RATINGS },
      (_, tenths) => tenths / TENTHS_PER_POINT,
    );
    const readBack = ratings.map((rating) => parseRating(formatRating(rating)));
    expect(readBack).toEqual(
      ratings.map((rating) => ({ isValid: true, rating })),
    );
  });
});
