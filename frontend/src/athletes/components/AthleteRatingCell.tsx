import { ATHLETE_MESSAGES } from "@/athletes/lib/athleteMessages";
import { formatRating } from "@/athletes/lib/athleteRating";
import { CELL_CLASSES } from "@/athletes/lib/cellClasses";

interface AthleteRatingCellProps {
  rating: number | null;
}

export function AthleteRatingCell({ rating }: AthleteRatingCellProps) {
  if (rating === null) {
    return (
      <td role="cell" className={CELL_CLASSES.notRated}>
        {ATHLETE_MESSAGES.notRated}
      </td>
    );
  }
  return (
    <td role="cell" className={`${CELL_CLASSES.text} tabular-nums`}>
      <span aria-hidden="true" className="md:hidden">
        {`${ATHLETE_MESSAGES.ratingColumn} `}
      </span>
      {formatRating(rating)}
    </td>
  );
}
