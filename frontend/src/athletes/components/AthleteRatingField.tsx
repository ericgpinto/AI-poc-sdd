import { useId } from "react";
import { FieldError } from "@/athletes/components/FieldError";
import { OptionalFieldLabel } from "@/athletes/components/OptionalFieldLabel";
import { ATHLETE_MESSAGES } from "@/athletes/lib/athleteMessages";
import { FIELD_CLASSES } from "@/athletes/lib/fieldClasses";

interface AthleteRatingFieldProps {
  value: string;
  error?: string;
  onChange: (rating: string) => void;
}

export function AthleteRatingField(props: AthleteRatingFieldProps) {
  const { value, error, onChange } = props;
  const [inputId, hintId, errorId] = [useId(), useId(), useId()];
  return (
    <div>
      <OptionalFieldLabel
        htmlFor={inputId}
        text={ATHLETE_MESSAGES.ratingLabel}
      />
      <p id={hintId} className={FIELD_CLASSES.hint}>
        {ATHLETE_MESSAGES.ratingHint}
      </p>
      <input
        id={inputId}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        className={FIELD_CLASSES.control}
        value={value}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${hintId} ${errorId}` : hintId}
        onChange={(event) => onChange(event.target.value)}
      />
      <FieldError id={errorId} message={error} />
    </div>
  );
}
