import type { KeyboardEvent, SyntheticEvent } from "react";

interface UseDialogDismissalOptions {
  isBusy: boolean;
  onClose: () => void;
}

export function useDialogDismissal(options: UseDialogDismissalOptions) {
  const { isBusy, onClose } = options;
  const handleCancel = (event: SyntheticEvent) => {
    event.preventDefault();
    if (!isBusy) onClose();
  };
  const handleKeyDown = (event: KeyboardEvent) => {
    if (isBusy && event.key === "Escape") event.preventDefault();
  };
  return { handleCancel, handleKeyDown };
}
