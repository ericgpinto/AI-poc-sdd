import { ATHLETE_MESSAGES } from "@/athletes/lib/athleteMessages";
import { POSITION_OPTIONS } from "@/athletes/lib/positions";

export function PositionOptions() {
  return (
    <>
      <option value="">{ATHLETE_MESSAGES.positionPlaceholder}</option>
      {POSITION_OPTIONS.map(({ value, label }) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </>
  );
}
