import {
  isInvalidFieldsBody,
  type InvalidField,
} from "@/athletes/services/athleteGuards";
import type { AthleteFieldErrors } from "@/athletes/types/athlete";
import { HttpError, NetworkError } from "@/shared/services/httpErrors";

const BAD_REQUEST_STATUS = 400;
const NOT_FOUND_STATUS = 404;

export type AthleteApiErrorKind = "not-found" | "invalid" | "unavailable";

export class AthleteApiError extends Error {
  override readonly name = "AthleteApiError";
  readonly kind: AthleteApiErrorKind;
  readonly fieldErrors: AthleteFieldErrors;

  constructor(
    kind: AthleteApiErrorKind,
    fieldErrors: AthleteFieldErrors = {},
    cause?: unknown,
  ) {
    super(`Athlete request failed: ${kind}`, { cause });
    this.kind = kind;
    this.fieldErrors = fieldErrors;
  }
}

function toFieldErrors(fields: InvalidField[]): AthleteFieldErrors {
  return Object.fromEntries(
    fields.map(({ field, message }) => [field, message]),
  );
}

export function toAthleteApiError(error: unknown): unknown {
  if (error instanceof NetworkError) {
    return new AthleteApiError("unavailable", {}, error);
  }
  if (!(error instanceof HttpError)) return error;
  if (error.status === NOT_FOUND_STATUS) {
    return new AthleteApiError("not-found", {}, error);
  }
  const { status, body } = error;
  if (status !== BAD_REQUEST_STATUS || !isInvalidFieldsBody(body)) {
    return new AthleteApiError("unavailable", {}, error);
  }
  return new AthleteApiError("invalid", toFieldErrors(body.errors), error);
}
