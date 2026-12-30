import { ATHLETE_MESSAGES } from "@/athletes/lib/athleteMessages";
import { BUTTON_CLASSES } from "@/shared/lib/buttonClasses";

interface AthletesLoadErrorProps {
  onRetry: () => void;
}

export function AthletesLoadError({ onRetry }: AthletesLoadErrorProps) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-xl bg-surface px-4 py-12 text-center shadow-sm ring-1 ring-surface-edge">
      <p role="alert" className="max-w-prose text-error">
        {ATHLETE_MESSAGES.loadError}
      </p>
      <button
        type="button"
        className={BUTTON_CLASSES.primary}
        onClick={onRetry}
      >
        {ATHLETE_MESSAGES.retry}
      </button>
    </div>
  );
}
