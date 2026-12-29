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
      className="w-full overflow-hidden rounded-xl bg-white text-left text-sm shadow-sm max-sm:block"
    >
      <AthletesTableHead />
      <tbody role="rowgroup" className="max-sm:block">
        {athletes.map((athlete) => (
          <AthleteRow key={athlete.id} athlete={athlete} actions={actions} />
        ))}
      </tbody>
    </table>
  );
}
