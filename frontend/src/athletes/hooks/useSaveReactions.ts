import { useRef } from "react";
import { useSaveAthlete } from "@/athletes/hooks/useSaveAthlete";
import { ATHLETE_MESSAGES } from "@/athletes/lib/athleteMessages";
import { finishNotFound } from "@/athletes/lib/finishNotFound";
import type {
  AthleteInput,
  DialogFeedback,
  DialogState,
  SaveResult,
} from "@/athletes/types/athlete";

interface UseSaveReactionsOptions extends DialogFeedback {
  dialog: DialogState;
  showNewest: () => void;
}

export function useSaveReactions(options: UseSaveReactionsOptions) {
  const { dialog, closeDialog, announceSuccess } = options;
  const createButtonRef = useRef<HTMLButtonElement>(null);
  const { save } = useSaveAthlete();
  const finishCreate = () => {
    closeDialog(createButtonRef.current);
    announceSuccess(ATHLETE_MESSAGES.created);
    options.showNewest();
  };
  const finishUpdate = () => {
    closeDialog();
    announceSuccess(ATHLETE_MESSAGES.updated);
    options.reload();
  };
  const react = (result: SaveResult, isEdit: boolean) => {
    if (result.outcome === "not-found")
      return finishNotFound(options, createButtonRef.current);
    if (result.outcome !== "saved") return;
    if (isEdit) return finishUpdate();
    finishCreate();
  };
  const saveAthlete = async (input: AthleteInput) => {
    const athleteId = dialog.kind === "edit" ? dialog.athlete.id : undefined;
    const result = await save(input, athleteId);
    react(result, Boolean(athleteId));
    return result;
  };
  return { saveAthlete, createButtonRef };
}
