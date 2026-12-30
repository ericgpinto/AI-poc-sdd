import { useState, type SubmitEvent } from "react";
import {
  useFormSubmission,
  type SubmitAthlete,
} from "@/athletes/hooks/useFormSubmission";
import { validateAthleteInput } from "@/athletes/lib/athleteValidation";
import type { AthleteFormValues, Position } from "@/athletes/types/athlete";

interface UseAthleteFormOptions {
  initial: AthleteFormValues;
  onSubmit: SubmitAthlete;
}

function useFormValues(initial: AthleteFormValues) {
  const [values, setValues] = useState(initial);
  const setName = (name: string) =>
    setValues((current) => ({ ...current, name }));
  const setPosition = (position: Position | "") =>
    setValues((current) => ({ ...current, position }));
  const setRating = (rating: string) =>
    setValues((current) => ({ ...current, rating }));
  return { values, setName, setPosition, setRating };
}

export function useAthleteForm({ initial, onSubmit }: UseAthleteFormOptions) {
  const { values, setName, setPosition, setRating } = useFormValues(initial);
  const { errors, submitError, isSubmitting, showErrors, submit } =
    useFormSubmission(onSubmit);
  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const validation = validateAthleteInput(values);
    if (!validation.isValid) return showErrors(form, validation.errors);
    void submit(form, validation.input);
  };
  return {
    values,
    errors,
    submitError,
    isSubmitting,
    setName,
    setPosition,
    setRating,
    handleSubmit,
  };
}

export type AthleteFormState = ReturnType<typeof useAthleteForm>;
