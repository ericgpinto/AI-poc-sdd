import { formatRating } from "@/athletes/lib/athleteRating";
import type { Athlete, AthleteFormValues } from "@/athletes/types/athlete";

const BLANK_VALUES: AthleteFormValues = { name: "", position: "", rating: "" };

export function toFormValues(athlete?: Athlete): AthleteFormValues {
  if (!athlete) return BLANK_VALUES;
  const { name, position, rating } = athlete;
  return {
    name,
    position,
    rating: rating === null ? "" : formatRating(rating),
  };
}
