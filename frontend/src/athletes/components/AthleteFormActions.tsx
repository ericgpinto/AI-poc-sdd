import { ATHLETE_MESSAGES } from "@/athletes/lib/athleteMessages";
import { BUTTON_CLASSES } from "@/athletes/lib/buttonClasses";

interface AthleteFormActionsProps {
  isSubmitting: boolean;
  onCancel: () => void;
}

export function AthleteFormActions(props: AthleteFormActionsProps) {
  const { isSubmitting, onCancel } = props;
  return (
    <div className="flex flex-wrap justify-end gap-2">
      <button
        type="button"
        className={BUTTON_CLASSES.secondary}
        disabled={isSubmitting}
        onClick={onCancel}
      >
        {ATHLETE_MESSAGES.cancel}
      </button>
      <button
        type="submit"
        className={BUTTON_CLASSES.primary}
        disabled={isSubmitting}
      >
        {ATHLETE_MESSAGES.save}
      </button>
    </div>
  );
}
