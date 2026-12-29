import {
  ATHLETE_MESSAGES,
  deleteAthleteLabel,
  editAthleteLabel,
} from "@/athletes/lib/athleteMessages";
import { BUTTON_CLASSES } from "@/athletes/lib/buttonClasses";
import type { Athlete, AthleteActions } from "@/athletes/types/athlete";

interface AthleteRowActionsProps {
  athlete: Athlete;
  actions: AthleteActions;
}

export function AthleteRowActions({
  athlete,
  actions,
}: AthleteRowActionsProps) {
  return (
    <div className="flex gap-2 sm:justify-end">
      <button
        type="button"
        className={BUTTON_CLASSES.secondary}
        aria-label={editAthleteLabel(athlete.name)}
        onClick={(event) => actions.onEdit(athlete, event.currentTarget)}
      >
        {ATHLETE_MESSAGES.edit}
      </button>
      <button
        type="button"
        className={BUTTON_CLASSES.danger}
        aria-label={deleteAthleteLabel(athlete.name)}
        onClick={(event) => actions.onDelete(athlete, event.currentTarget)}
      >
        {ATHLETE_MESSAGES.delete}
      </button>
    </div>
  );
}
