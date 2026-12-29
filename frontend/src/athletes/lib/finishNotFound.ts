import { ATHLETE_MESSAGES } from "@/athletes/lib/athleteMessages";
import type { DialogFeedback } from "@/athletes/types/athlete";

export function finishNotFound(
  feedback: DialogFeedback,
  focusTarget: HTMLElement | null,
) {
  feedback.closeDialog(focusTarget);
  feedback.announceError(ATHLETE_MESSAGES.notFound);
  feedback.reload();
}
