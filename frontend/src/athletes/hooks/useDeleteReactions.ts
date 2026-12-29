import { useRef } from "react";
import { ATHLETE_MESSAGES } from "@/athletes/lib/athleteMessages";
import { finishNotFound } from "@/athletes/lib/finishNotFound";
import type { DeleteResult, DialogFeedback } from "@/athletes/types/athlete";

export function useDeleteReactions(feedback: DialogFeedback) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const finishDeletion = (result: DeleteResult) => {
    if (result.outcome === "unavailable") return;
    if (result.outcome === "not-found") {
      return finishNotFound(feedback, headingRef.current);
    }
    feedback.closeDialog(headingRef.current);
    feedback.announceSuccess(ATHLETE_MESSAGES.deleted);
    feedback.reload();
  };
  return { finishDeletion, headingRef };
}
