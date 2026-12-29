import { AthleteFormActions } from "@/athletes/components/AthleteFormActions";
import { AthleteNameField } from "@/athletes/components/AthleteNameField";
import { AthletePositionField } from "@/athletes/components/AthletePositionField";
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
      {form.submitError && (
        <p role="alert" className="text-sm text-red-800">
          {form.submitError}
        </p>
      )}
      <AthleteFormActions
        isSubmitting={form.isSubmitting}
        onCancel={onCancel}
      />
    </form>
  );
}
