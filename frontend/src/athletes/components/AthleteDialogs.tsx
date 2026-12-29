import { AthleteFormDialog } from "@/athletes/components/AthleteFormDialog";
import type {
  AthleteInput,
  DialogState,
  SaveResult,
} from "@/athletes/types/athlete";

interface AthleteDialogsProps {
  dialog: DialogState;
  onSave: (input: AthleteInput) => Promise<SaveResult>;
  onClose: () => void;
}

export function AthleteDialogs({
  dialog,
  onSave,
  onClose,
}: AthleteDialogsProps) {
  if (dialog.kind === "create") {
    return <AthleteFormDialog onSubmit={onSave} onClose={onClose} />;
  }
  if (dialog.kind !== "edit") return null;
  return (
    <AthleteFormDialog
      key={dialog.athlete.id}
      athlete={dialog.athlete}
      onSubmit={onSave}
      onClose={onClose}
    />
  );
}
