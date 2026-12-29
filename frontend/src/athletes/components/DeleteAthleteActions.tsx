import { ATHLETE_MESSAGES } from "@/athletes/lib/athleteMessages";
import { BUTTON_CLASSES } from "@/athletes/lib/buttonClasses";

interface DeleteAthleteActionsProps {
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: (trigger: HTMLElement) => void;
}

export function DeleteAthleteActions(props: DeleteAthleteActionsProps) {
  const { isDeleting, onCancel, onConfirm } = props;
  return (
    <div className="flex flex-wrap justify-end gap-2">
      <button
        type="button"
        className={BUTTON_CLASSES.secondary}
        disabled={isDeleting}
        onClick={onCancel}
      >
        {ATHLETE_MESSAGES.cancel}
      </button>
      <button
        type="button"
        className={BUTTON_CLASSES.destructive}
        disabled={isDeleting}
        onClick={(event) => onConfirm(event.currentTarget)}
      >
        {ATHLETE_MESSAGES.confirmDelete}
      </button>
    </div>
  );
}
