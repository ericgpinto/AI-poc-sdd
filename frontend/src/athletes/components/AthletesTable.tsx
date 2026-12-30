import { AthleteRow } from "@/athletes/components/AthleteRow";
import { AthletesTableHead } from "@/athletes/components/AthletesTableHead";
import { ATHLETE_MESSAGES } from "@/athletes/lib/athleteMessages";
import type { Athlete, AthleteActions } from "@/athletes/types/athlete";

interface AthletesTableProps {
  athletes: Athlete[];
  actions: AthleteActions;
}

export function AthletesTable({ athletes, actions }: AthletesTableProps) {
  return (
    <table
      role="table"
      aria-label={ATHLETE_MESSAGES.title}
      className="w-full overflow-hidden rounded-xl bg-surface text-left text-sm shadow-sm ring-1 ring-surface-edge max-md:block"
    >
      <AthletesTableHead />
      <tbody role="rowgroup" className="max-md:block">
        {athletes.map((athlete) => (
          <AthleteRow key={athlete.id} athlete={athlete} actions={actions} />
        ))}
      </tbody>
    </table>
  );
}
