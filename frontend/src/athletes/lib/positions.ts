import type { Position } from "@/athletes/types/athlete";

export const POSITION_LABELS: Record<Position, string> = {
  GOALKEEPER: "Goleiro",
  DEFENDER: "Zagueiro",
  WINGER: "Ala",
  MIDFIELDER: "Meia",
  FORWARD: "Atacante",
  PIVOT: "Pivô",
};

export function isPosition(value: unknown): value is Position {
  return typeof value === "string" && Object.hasOwn(POSITION_LABELS, value);
}

export const POSITION_OPTIONS = Object.keys(POSITION_LABELS)
  .filter(isPosition)
  .map((value) => ({ value, label: POSITION_LABELS[value] }));
