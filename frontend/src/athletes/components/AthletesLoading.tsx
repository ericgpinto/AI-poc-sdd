import { ATHLETE_MESSAGES } from "@/athletes/lib/athleteMessages";

export function AthletesLoading() {
  return (
    <p
      role="status"
      className="rounded-xl bg-white px-4 py-12 text-center text-slate-600 shadow-sm"
    >
      {ATHLETE_MESSAGES.loading}
    </p>
  );
}
