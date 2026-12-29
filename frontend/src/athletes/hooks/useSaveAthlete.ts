import { useCallback } from "react";
import { AthleteApiError } from "@/athletes/services/athleteApiError";
import { athletesService } from "@/athletes/services/athletesService";
import type { AthleteInput, SaveResult } from "@/athletes/types/athlete";

function toFailure(error: unknown): SaveResult {
  if (!(error instanceof AthleteApiError)) return { outcome: "unavailable" };
  const { kind, fieldErrors } = error;
  if (kind === "invalid") return { outcome: "invalid", fieldErrors };
  return { outcome: kind };
}

export function useSaveAthlete() {
  const save = useCallback(
    async (input: AthleteInput, athleteId?: string): Promise<SaveResult> => {
      try {
        const athlete = athleteId
          ? await athletesService.update(athleteId, input)
          : await athletesService.create(input);
        return { outcome: "saved", athlete };
      } catch (error) {
        return toFailure(error);
      }
    },
    [],
  );
  return { save };
}
