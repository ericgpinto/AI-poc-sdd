import { ATHLETE_MESSAGES } from "@/athletes/lib/athleteMessages";

const HEADER_CLASSES = "px-4 py-3 font-medium whitespace-nowrap";
const COLUMNS = [
  { label: ATHLETE_MESSAGES.nameColumn, classes: HEADER_CLASSES },
  { label: ATHLETE_MESSAGES.positionColumn, classes: HEADER_CLASSES },
  { label: ATHLETE_MESSAGES.ratingColumn, classes: HEADER_CLASSES },
  { label: ATHLETE_MESSAGES.registeredOnColumn, classes: HEADER_CLASSES },
  {
    label: ATHLETE_MESSAGES.actionsColumn,
    classes: `${HEADER_CLASSES} text-right`,
  },
];

export function AthletesTableHead() {
  return (
    <thead
      role="rowgroup"
      className="bg-surface-muted text-ink-soft max-md:sr-only"
    >
      <tr role="row">
        {COLUMNS.map((column) => (
          <th
            key={column.label}
            role="columnheader"
            scope="col"
            className={column.classes}
          >
            {column.label}
          </th>
        ))}
      </tr>
    </thead>
  );
}
