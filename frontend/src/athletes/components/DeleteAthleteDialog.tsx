import { useId } from "react";
import { DeleteAthleteActions } from "@/athletes/components/DeleteAthleteActions";
import { DialogError } from "@/athletes/components/DialogError";
import { ModalDialog } from "@/athletes/components/ModalDialog";
import { useDeleteAthlete } from "@/athletes/hooks/useDeleteAthlete";
import {
  ATHLETE_MESSAGES,
  deleteConfirmationMessage,
} from "@/athletes/lib/athleteMessages";
import type { Athlete, DeleteResult } from "@/athletes/types/athlete";

interface DeleteAthleteDialogProps {
  athlete: Athlete;
  onFinish: (result: DeleteResult) => void;
  onClose: () => void;
}

export function DeleteAthleteDialog(props: DeleteAthleteDialogProps) {
  const { athlete, onFinish, onClose } = props;
  const { remove, isDeleting, error } = useDeleteAthlete();
  const messageId = useId();
  const confirm = async (trigger: HTMLElement) => {
    const result = await remove(athlete);
    if (result.outcome === "unavailable") return trigger.focus();
    onFinish(result);
  };
  return (
    <ModalDialog
      title={ATHLETE_MESSAGES.deleteTitle}
      descriptionId={messageId}
      isBusy={isDeleting}
      onClose={onClose}
    >
      <div className="space-y-4">
        <p id={messageId} className="wrap-anywhere text-ink-muted">
          {deleteConfirmationMessage(athlete.name)}
        </p>
        <DialogError message={error} />
        <DeleteAthleteActions
          isDeleting={isDeleting}
          onCancel={onClose}
          onConfirm={confirm}
        />
      </div>
    </ModalDialog>
  );
}
