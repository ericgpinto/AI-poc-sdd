import { ATHLETE_MESSAGES } from "@/athletes/lib/athleteMessages";

const MIN_RATING = 0;
const MAX_RATING = 10;
const DECIMAL_PLACES = 1;
const TYPED_SEPARATOR = ",";
const NUMBER_SEPARATOR = ".";
// Matches digits with an optional minus sign and an optional fraction after a comma or a dot, captured apart
const TYPED_RATING = /^-?\d+(?:[.,](\d+))?$/;

export type RatingParse =
  { isValid: true; rating: number | null } | { isValid: false; error: string };

function refused(error: string): RatingParse {
  return { isValid: false, error };
}

export function parseRating(text: string): RatingParse {
  const typed = text.trim();
  if (!typed) return { isValid: true, rating: null };
  const match = TYPED_RATING.exec(typed);
  if (!match) return refused(ATHLETE_MESSAGES.ratingNotNumeric);
  const rating = Number(typed.replace(TYPED_SEPARATOR, NUMBER_SEPARATOR));
  if (rating < MIN_RATING || rating > MAX_RATING) {
    return refused(ATHLETE_MESSAGES.ratingOutOfRange);
  }
  const [, fraction = ""] = match;
  if (fraction.length > DECIMAL_PLACES) {
    return refused(ATHLETE_MESSAGES.ratingTooPrecise);
  }
  return { isValid: true, rating };
}

export function formatRating(rating: number) {
  return rating
    .toFixed(DECIMAL_PLACES)
    .replace(NUMBER_SEPARATOR, TYPED_SEPARATOR);
}
