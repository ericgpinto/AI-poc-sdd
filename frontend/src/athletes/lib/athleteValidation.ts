import { ATHLETE_MESSAGES } from "@/athletes/lib/athleteMessages";
import { parseRating } from "@/athletes/lib/athleteRating";
import type {
  AthleteFieldErrors,
  AthleteFormValues,
  AthleteInput,
} from "@/athletes/types/athlete";

const MIN_NAME_LENGTH = 2;
const MAX_NAME_LENGTH = 100;

export type AthleteValidation =
  | { isValid: true; input: AthleteInput }
  | { isValid: false; errors: AthleteFieldErrors };

function nameError(name: string) {
  if (!name) return ATHLETE_MESSAGES.nameRequired;
  if (name.length < MIN_NAME_LENGTH) return ATHLETE_MESSAGES.nameTooShort;
  if (name.length > MAX_NAME_LENGTH) return ATHLETE_MESSAGES.nameTooLong;
  return undefined;
}

export function validateAthleteInput(
  values: AthleteFormValues,
): AthleteValidation {
  const name = values.name.trim();
  const { position } = values;
  const parsed = parseRating(values.rating);
  const errors: AthleteFieldErrors = {
    name: nameError(name),
    position: position ? undefined : ATHLETE_MESSAGES.positionRequired,
    rating: parsed.isValid ? undefined : parsed.error,
  };
  if (errors.name || !position || !parsed.isValid) {
    return { isValid: false, errors };
  }
  return { isValid: true, input: { name, position, rating: parsed.rating } };
}
