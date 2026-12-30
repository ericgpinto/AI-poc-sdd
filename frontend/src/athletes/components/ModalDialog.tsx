import { useEffect, useId, useRef, type ReactNode } from "react";
import { useDialogDismissal } from "@/athletes/hooks/useDialogDismissal";

const DIALOG_CLASSES =
  "m-auto w-[min(28rem,calc(100%-2rem))] rounded-xl bg-surface p-6 text-ink shadow-xl ring-1 ring-surface-edge backdrop:bg-scrim/50";

interface ModalDialogProps {
  title: string;
  descriptionId?: string;
  isBusy?: boolean;
  onClose: () => void;
  children: ReactNode;
}

export function ModalDialog(props: ModalDialogProps) {
  const { title, isBusy = false, onClose, children } = props;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  const dismissal = useDialogDismissal({ isBusy, onClose });
  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={props.descriptionId}
      className={DIALOG_CLASSES}
      onCancel={dismissal.handleCancel}
      onKeyDown={dismissal.handleKeyDown}
      onClose={dismissal.handleClose}
    >
      <h2 id={titleId} className="mb-4 text-lg font-semibold">
        {title}
      </h2>
      {children}
    </dialog>
  );
}
