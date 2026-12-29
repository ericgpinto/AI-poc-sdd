import {
  AthleteApiError,
  toAthleteApiError,
} from "@/athletes/services/athleteApiError";
import { isAthlete, isAthletePage } from "@/athletes/services/athleteGuards";
import type { AthleteInput } from "@/athletes/types/athlete";
import { http } from "@/shared/services/http";

const ATHLETES_RESOURCE = "/athletes";

async function translated(pending: Promise<unknown>) {
  try {
    return await pending;
  } catch (error) {
    throw toAthleteApiError(error);
  }
}

function expectBody<T>(
  body: unknown,
  isExpected: (value: unknown) => value is T,
): T {
  if (isExpected(body)) return body;
  throw new AthleteApiError("unavailable");
}

function athletePath(id: string) {
  return `${ATHLETES_RESOURCE}/${id}`;
}

export const athletesService = {
  async list(page: number, signal?: AbortSignal) {
    const path = `${ATHLETES_RESOURCE}?page=${page}`;
    const body = await translated(http.get(path, signal));
    return expectBody(body, isAthletePage);
  },
  async create(input: AthleteInput) {
    const path = ATHLETES_RESOURCE;
    const pending = http.send({ method: "POST", path, body: input });
    return expectBody(await translated(pending), isAthlete);
  },
  async update(id: string, input: AthleteInput) {
    const path = athletePath(id);
    const pending = http.send({ method: "PUT", path, body: input });
    return expectBody(await translated(pending), isAthlete);
  },
  async remove(id: string) {
    const path = athletePath(id);
    await translated(http.send({ method: "DELETE", path }));
  },
};
