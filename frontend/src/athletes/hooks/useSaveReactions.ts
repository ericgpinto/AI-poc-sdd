import { useRef } from "react";
import { ATHLETE_MESSAGES } from "@/athletes/lib/athleteMessages";
import type { SaveResult } from "@/athletes/types/athlete";

interface UseSaveReactionsOptions {
  closeDialog: (focusTarget?: HTMLElement | null) => void;
  announceSuccess: (text: string) => void;
  announceError: (text: string) => void;
  reload: () => void;
  showNewest: () => void;
}

export function useSaveReactions(options: UseSaveReactionsOptions) {
  const { closeDialog, announceSuccess, announceError } = options;
  const createButtonRef = useRef<HTMLButtonElement>(null);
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
  const finishNotFound = () => {
    closeDialog(createButtonRef.current);
    announceError(ATHLETE_MESSAGES.notFound);
    options.reload();
  };
  const react = (result: SaveResult, isEdit: boolean) => {
    if (result.outcome === "not-found") return finishNotFound();
    if (result.outcome !== "saved") return;
    if (isEdit) return finishUpdate();
    finishCreate();
  };
  return { react, createButtonRef };
}
