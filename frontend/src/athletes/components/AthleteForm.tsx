import { AthleteFormActions } from "@/athletes/components/AthleteFormActions";
import { AthleteNameField } from "@/athletes/components/AthleteNameField";
import { AthletePositionField } from "@/athletes/components/AthletePositionField";
import { AthleteRatingField } from "@/athletes/components/AthleteRatingField";
import { DialogError } from "@/athletes/components/DialogError";
import type { AthleteFormState } from "@/athletes/hooks/useAthleteForm";

interface AthleteFormProps {
  form: AthleteFormState;
  onCancel: () => void;
}

export function AthleteForm({ form, onCancel }: AthleteFormProps) {
  return (
    <form noValidate className="space-y-4" onSubmit={form.handleSubmit}>
      <AthleteNameField
        value={form.values.name}
        error={form.errors.name}
        onChange={form.setName}
      />
      <AthletePositionField
        value={form.values.position}
        error={form.errors.position}
        onChange={form.setPosition}
      />
      <AthleteRatingField
        value={form.values.rating}
        error={form.errors.rating}
        onChange={form.setRating}
      />
      <DialogError message={form.submitError} />
      <AthleteFormActions
        isSubmitting={form.isSubmitting}
        onCancel={onCancel}
      />
    </form>
  );
}
