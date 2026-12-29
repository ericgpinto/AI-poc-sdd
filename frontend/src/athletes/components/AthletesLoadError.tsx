import { ATHLETE_MESSAGES } from "@/athletes/lib/athleteMessages";
import { BUTTON_CLASSES } from "@/athletes/lib/buttonClasses";

interface AthletesLoadErrorProps {
  onRetry: () => void;
}

export function AthletesLoadError({ onRetry }: AthletesLoadErrorProps) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-xl bg-white px-4 py-12 text-center shadow-sm">
      <p role="alert" className="max-w-prose text-red-800">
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
