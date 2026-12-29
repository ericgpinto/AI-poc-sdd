import type { Athlete, AthletePage } from "@/athletes/types/athlete";

export const ANA: Athlete = {
  id: "5b0c6f7e-2a4d-4d0e-9f38-1c2a7d9e4b11",
  name: "Ana Lima",
  position: "GOALKEEPER",
  registeredOn: "2026-03-15",
};

export function athletePage(page: number, totalPages = 3): AthletePage {
  return {
    content: [ANA],
    page,
    size: 10,
    totalElements: totalPages * 10,
    totalPages,
  };
}
