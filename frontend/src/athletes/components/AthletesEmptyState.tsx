import { ATHLETE_MESSAGES } from "@/athletes/lib/athleteMessages";
import { BUTTON_CLASSES } from "@/shared/lib/buttonClasses";

interface AthletesEmptyStateProps {
  onCreate: (trigger: HTMLElement) => void;
}

export function AthletesEmptyState({ onCreate }: AthletesEmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-xl bg-surface px-4 py-12 text-center shadow-sm ring-1 ring-surface-edge">
      <p className="text-ink-muted">{ATHLETE_MESSAGES.emptyState}</p>
      <button
        type="button"
        className={BUTTON_CLASSES.secondary}
        onClick={(event) => onCreate(event.currentTarget)}
      >
        {ATHLETE_MESSAGES.registerFirst}
      </button>
    </div>
  );
}
