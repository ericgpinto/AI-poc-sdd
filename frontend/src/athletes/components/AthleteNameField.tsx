import { useId } from "react";
import { ATHLETE_MESSAGES } from "@/athletes/lib/athleteMessages";
import { FIELD_CLASSES } from "@/athletes/lib/fieldClasses";

interface AthleteNameFieldProps {
  value: string;
  error?: string;
  onChange: (name: string) => void;
}

export function AthleteNameField(props: AthleteNameFieldProps) {
  const { value, error, onChange } = props;
  const inputId = useId();
  const errorId = useId();
  return (
    <div>
      <label htmlFor={inputId} className={FIELD_CLASSES.label}>
        {ATHLETE_MESSAGES.nameLabel}
      </label>
      <input
        id={inputId}
        type="text"
        autoComplete="off"
        className={FIELD_CLASSES.control}
        value={value}
        aria-required="true"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      {error && (
        <p id={errorId} className={FIELD_CLASSES.error}>
          {error}
        </p>
      )}
    </div>
  );
}
