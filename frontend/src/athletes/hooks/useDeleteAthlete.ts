import { useCallback, useState } from "react";
import { flushSync } from "react-dom";
import { ATHLETE_MESSAGES } from "@/athletes/lib/athleteMessages";
import { AthleteApiError } from "@/athletes/services/athleteApiError";
import { athletesService } from "@/athletes/services/athletesService";
import type { Athlete, DeleteResult } from "@/athletes/types/athlete";

async function requestRemoval(athleteId: string): Promise<DeleteResult> {
  try {
    await athletesService.remove(athleteId);
    return { outcome: "deleted" };
  } catch (error) {
    const isGone =
      error instanceof AthleteApiError && error.kind === "not-found";
    return { outcome: isGone ? "not-found" : "unavailable" };
  }
}

export function useDeleteAthlete() {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const remove = useCallback(async (athlete: Athlete) => {
    setError(null);
    setIsDeleting(true);
    const result = await requestRemoval(athlete.id);
    const hasFailed = result.outcome === "unavailable";
    flushSync(() => {
      setIsDeleting(false);
      setError(hasFailed ? ATHLETE_MESSAGES.deleteFailed : null);
    });
    return result;
  }, []);
  return { remove, isDeleting, error };
}
