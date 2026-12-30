import { ATHLETE_MESSAGES } from "@/athletes/lib/athleteMessages";

export function AthletesLoading() {
  return (
    <p
      role="status"
      className="rounded-xl bg-surface px-4 py-12 text-center text-ink-muted shadow-sm ring-1 ring-surface-edge"
    >
      {ATHLETE_MESSAGES.loading}
    </p>
  );
}
