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
  const handleClose = (event: SyntheticEvent<HTMLDialogElement>) => {
    const dialog = event.currentTarget;
    if (dialog.open || !dialog.isConnected) return;
    if (isBusy) return dialog.showModal();
    onClose();
  };
  return { handleCancel, handleKeyDown, handleClose };
}
