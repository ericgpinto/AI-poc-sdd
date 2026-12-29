import { ATHLETE_MESSAGES } from "@/athletes/lib/athleteMessages";
import { BUTTON_CLASSES } from "@/athletes/lib/buttonClasses";

interface AthletesEmptyStateProps {
  onCreate: (trigger: HTMLElement) => void;
}

export function AthletesEmptyState({ onCreate }: AthletesEmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-xl bg-white px-4 py-12 text-center shadow-sm">
      <p className="text-slate-600">{ATHLETE_MESSAGES.emptyState}</p>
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
