import { ATHLETE_MESSAGES } from "@/athletes/lib/athleteMessages";
import { FIELD_CLASSES } from "@/athletes/lib/fieldClasses";

interface OptionalFieldLabelProps {
  htmlFor: string;
  text: string;
}

export function OptionalFieldLabel({ htmlFor, text }: OptionalFieldLabelProps) {
  return (
    <label htmlFor={htmlFor} className={FIELD_CLASSES.label}>
      {text}{" "}
      <span className={FIELD_CLASSES.optional}>
        {ATHLETE_MESSAGES.optionalMark}
      </span>
    </label>
  );
}
