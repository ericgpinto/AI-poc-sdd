import { AthleteAvatar } from "@/athletes/components/AthleteAvatar";
import { AthleteRowActions } from "@/athletes/components/AthleteRowActions";
import { ATHLETE_MESSAGES } from "@/athletes/lib/athleteMessages";
import { formatRegistrationDate } from "@/athletes/lib/formatRegistrationDate";
import { POSITION_LABELS } from "@/athletes/lib/positions";
import type { Athlete, AthleteActions } from "@/athletes/types/athlete";

const ROW_CLASSES =
  "border-t border-slate-200 max-sm:flex max-sm:flex-wrap max-sm:items-center max-sm:gap-x-4 max-sm:gap-y-3 max-sm:p-4";
const CELL_CLASSES = "text-slate-600 sm:px-4 sm:py-3";

interface AthleteRowProps {
  athlete: Athlete;
  actions: AthleteActions;
}

export function AthleteRow({ athlete, actions }: AthleteRowProps) {
  return (
    <tr role="row" className={ROW_CLASSES}>
      <td role="cell" className="max-sm:w-full sm:px-4 sm:py-3">
        <div className="flex items-center gap-3">
          <AthleteAvatar />
          <span className="min-w-0 font-medium wrap-anywhere text-slate-900">
            {athlete.name}
          </span>
        </div>
      </td>
      <td role="cell" className={CELL_CLASSES}>
        {POSITION_LABELS[athlete.position]}
      </td>
      <td role="cell" className={`${CELL_CLASSES} tabular-nums`}>
        <span aria-hidden="true" className="sm:hidden">
          {`${ATHLETE_MESSAGES.registeredOnPrefix} `}
        </span>
        {formatRegistrationDate(athlete.registeredOn)}
      </td>
      <td role="cell" className="max-sm:w-full sm:px-4 sm:py-3">
        <AthleteRowActions athlete={athlete} actions={actions} />
      </td>
    </tr>
  );
}
