import { FIELD_CLASSES } from "@/athletes/lib/fieldClasses";

interface FieldErrorProps {
  id: string;
  message?: string;
}

export function FieldError({ id, message }: FieldErrorProps) {
  if (!message) return null;
  return (
    <p id={id} className={FIELD_CLASSES.error}>
      {message}
    </p>
  );
}
