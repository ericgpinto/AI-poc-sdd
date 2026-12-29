import { useId } from "react";
import { PositionOptions } from "@/athletes/components/PositionOptions";
import { ATHLETE_MESSAGES } from "@/athletes/lib/athleteMessages";
import { FIELD_CLASSES } from "@/athletes/lib/fieldClasses";
import { isPosition } from "@/athletes/lib/positions";
import type { Position } from "@/athletes/types/athlete";

interface AthletePositionFieldProps {
  value: Position | "";
  error?: string;
  onChange: (position: Position | "") => void;
}

export function AthletePositionField(props: AthletePositionFieldProps) {
  const { value, error, onChange } = props;
  const selectId = useId();
  const errorId = useId();
  return (
    <div>
      <label htmlFor={selectId} className={FIELD_CLASSES.label}>
        {ATHLETE_MESSAGES.positionLabel}
      </label>
      <select
        id={selectId}
        className={FIELD_CLASSES.control}
        value={value}
        aria-required="true"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        onChange={({ target: { value: next } }) =>
          onChange(isPosition(next) ? next : "")
        }
      >
        <PositionOptions />
      </select>
      {error && (
        <p id={errorId} className={FIELD_CLASSES.error}>
          {error}
        </p>
      )}
    </div>
  );
}
