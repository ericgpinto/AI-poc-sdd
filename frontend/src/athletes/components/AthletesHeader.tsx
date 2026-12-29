import type { Ref } from "react";
import { ATHLETE_MESSAGES } from "@/athletes/lib/athleteMessages";
import { BUTTON_CLASSES } from "@/athletes/lib/buttonClasses";

interface AthletesHeaderProps {
  onCreate: (trigger: HTMLElement) => void;
  createButtonRef?: Ref<HTMLButtonElement>;
  headingRef?: Ref<HTMLHeadingElement>;
}

export function AthletesHeader({
  onCreate,
  createButtonRef,
  headingRef,
}: AthletesHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="rounded-sm text-2xl font-semibold tracking-tight outline-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-4"
      >
        {ATHLETE_MESSAGES.title}
      </h1>
      <button
        ref={createButtonRef}
        type="button"
        className={BUTTON_CLASSES.primary}
        onClick={(event) => onCreate(event.currentTarget)}
      >
        {ATHLETE_MESSAGES.newAthlete}
      </button>
    </div>
  );
}
