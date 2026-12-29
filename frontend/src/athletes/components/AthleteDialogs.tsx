import { AthleteFormDialog } from "@/athletes/components/AthleteFormDialog";
import { DeleteAthleteDialog } from "@/athletes/components/DeleteAthleteDialog";
import type {
  AthleteInput,
  DeleteResult,
  DialogState,
  SaveResult,
} from "@/athletes/types/athlete";

interface AthleteDialogsProps {
  dialog: DialogState;
  onSave: (input: AthleteInput) => Promise<SaveResult>;
  onDeletionFinish: (result: DeleteResult) => void;
  onClose: () => void;
}

export function AthleteDialogs(props: AthleteDialogsProps) {
  const { dialog, onSave, onDeletionFinish, onClose } = props;
  if (dialog.kind === "closed") return null;
  if (dialog.kind === "create") {
    return <AthleteFormDialog onSubmit={onSave} onClose={onClose} />;
  }
  if (dialog.kind === "delete") {
    return (
      <DeleteAthleteDialog
        key={dialog.athlete.id}
        athlete={dialog.athlete}
        onFinish={onDeletionFinish}
        onClose={onClose}
      />
    );
  }
  return (
    <AthleteFormDialog
      key={dialog.athlete.id}
      athlete={dialog.athlete}
      onSubmit={onSave}
      onClose={onClose}
    />
  );
}
