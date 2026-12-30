import { AthleteAvatar } from "@/athletes/components/AthleteAvatar";
import { AthleteRatingCell } from "@/athletes/components/AthleteRatingCell";
import { AthleteRowActions } from "@/athletes/components/AthleteRowActions";
import { ATHLETE_MESSAGES } from "@/athletes/lib/athleteMessages";
import { CELL_CLASSES } from "@/athletes/lib/cellClasses";
import { formatRegistrationDate } from "@/athletes/lib/formatRegistrationDate";
import { POSITION_LABELS } from "@/athletes/lib/positions";
import type { Athlete, AthleteActions } from "@/athletes/types/athlete";

const ROW_CLASSES =
  "border-t border-line max-md:flex max-md:flex-wrap max-md:items-center max-md:gap-x-4 max-md:gap-y-3 max-md:p-4";

interface AthleteRowProps {
  athlete: Athlete;
  actions: AthleteActions;
}

export function AthleteRow({ athlete, actions }: AthleteRowProps) {
  return (
    <tr role="row" className={ROW_CLASSES}>
      <td role="cell" className="max-md:w-full md:px-4 md:py-3">
        <div className="flex items-center gap-3">
          <AthleteAvatar />
          <span className="min-w-0 font-medium wrap-anywhere text-ink">
            {athlete.name}
          </span>
        </div>
      </td>
      <td role="cell" className={CELL_CLASSES.text}>
        {POSITION_LABELS[athlete.position]}
      </td>
      <AthleteRatingCell rating={athlete.rating} />
      <td role="cell" className={`${CELL_CLASSES.text} tabular-nums`}>
        <span aria-hidden="true" className="md:hidden">
          {`${ATHLETE_MESSAGES.registeredOnPrefix} `}
        </span>
        {formatRegistrationDate(athlete.registeredOn)}
      </td>
      <td role="cell" className="max-md:w-full md:px-4 md:py-3">
        <AthleteRowActions athlete={athlete} actions={actions} />
      </td>
    </tr>
  );
}
