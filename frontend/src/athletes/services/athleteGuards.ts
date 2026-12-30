import { isPosition } from "@/athletes/lib/positions";
import type { Athlete, AthletePage } from "@/athletes/types/athlete";

const INVALID_FIELD_NAMES = ["name", "position", "rating"] as const;

export interface InvalidField {
  field: (typeof INVALID_FIELD_NAMES)[number];
  message: string;
}

export interface InvalidFieldsBody {
  errors: InvalidField[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isRating(value: unknown) {
  return value === null || typeof value === "number";
}

export function isAthlete(value: unknown): value is Athlete {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.registeredOn === "string" &&
    isRating(value.rating) &&
    isPosition(value.position)
  );
}

export function isAthletePage(value: unknown): value is AthletePage {
  if (!isRecord(value) || !Array.isArray(value.content)) return false;
  return (
    value.content.every(isAthlete) &&
    typeof value.page === "number" &&
    typeof value.size === "number" &&
    typeof value.totalElements === "number" &&
    typeof value.totalPages === "number"
  );
}

function isInvalidField(value: unknown): value is InvalidField {
  if (!isRecord(value) || typeof value.message !== "string") return false;
  return INVALID_FIELD_NAMES.some((field) => field === value.field);
}

export function isInvalidFieldsBody(
  value: unknown,
): value is InvalidFieldsBody {
  if (!isRecord(value) || !Array.isArray(value.errors)) return false;
  return value.errors.every(isInvalidField);
}
