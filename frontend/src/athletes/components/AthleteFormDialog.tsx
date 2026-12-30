import { AthleteForm } from "@/athletes/components/AthleteForm";
import { ModalDialog } from "@/athletes/components/ModalDialog";
import { useAthleteForm } from "@/athletes/hooks/useAthleteForm";
import { toFormValues } from "@/athletes/lib/athleteFormValues";
import { ATHLETE_MESSAGES } from "@/athletes/lib/athleteMessages";
import type {
  Athlete,
  AthleteInput,
  SaveResult,
} from "@/athletes/types/athlete";

interface AthleteFormDialogProps {
  athlete?: Athlete;
  onSubmit: (input: AthleteInput) => Promise<SaveResult>;
  onClose: () => void;
}

export function AthleteFormDialog(props: AthleteFormDialogProps) {
  const { athlete, onSubmit, onClose } = props;
  const initial = toFormValues(athlete);
  const form = useAthleteForm({ initial, onSubmit });
  const title = athlete
    ? ATHLETE_MESSAGES.editTitle
    : ATHLETE_MESSAGES.newAthlete;
  return (
    <ModalDialog title={title} isBusy={form.isSubmitting} onClose={onClose}>
      <AthleteForm form={form} onCancel={onClose} />
    </ModalDialog>
  );
}
