import { useState } from "react";
import { flushSync } from "react-dom";
import { ATHLETE_MESSAGES } from "@/athletes/lib/athleteMessages";
import type {
  AthleteFieldErrors,
  AthleteInput,
  SaveResult,
} from "@/athletes/types/athlete";

const INVALID_FIELD_SELECTOR = '[aria-invalid="true"]';

export type SubmitAthlete = (input: AthleteInput) => Promise<SaveResult>;

function restoreLostFocus(form: HTMLFormElement, previous: Element | null) {
  if (form.contains(document.activeElement)) return;
  if (previous instanceof HTMLElement) previous.focus();
}

export function useFormSubmission(onSubmit: SubmitAthlete) {
  const [errors, setErrors] = useState<AthleteFieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const showErrors = (form: HTMLFormElement, next: AthleteFieldErrors) => {
    flushSync(() => setErrors(next));
    form.querySelector<HTMLElement>(INVALID_FIELD_SELECTOR)?.focus();
  };
  const submit = async (form: HTMLFormElement, input: AthleteInput) => {
    const focused = document.activeElement;
    setErrors({});
    setSubmitError(null);
    setIsSubmitting(true);
    const result = await onSubmit(input);
    flushSync(() => setIsSubmitting(false));
    if (result.outcome === "invalid") showErrors(form, result.fieldErrors);
    if (result.outcome !== "unavailable") return;
    setSubmitError(ATHLETE_MESSAGES.saveFailed);
    restoreLostFocus(form, focused);
  };
  return { errors, submitError, isSubmitting, showErrors, submit };
}
