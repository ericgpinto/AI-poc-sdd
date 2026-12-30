import { athletesService } from "@/athletes/services/athletesService";
import { ANA, athletePage } from "@/athletes/test/athleteFixtures";
import { fetchMock, respondWith, stubFetch } from "@/shared/test/fetchStub";

const INPUT = {
  name: "Ana Lima",
  position: "GOALKEEPER",
  rating: null,
} as const;

function lastRequest() {
  const [url, init] = fetchMock.mock.lastCall ?? [];
  return { url, method: init?.method, body: init?.body };
}

beforeEach(() => {
  stubFetch();
});

describe("athletesService requests", () => {
  it("given a page index, when listing, then requests it and returns the page", async () => {
    respondWith(JSON.stringify(athletePage(2)));
    await expect(athletesService.list(2)).resolves.toEqual(athletePage(2));
    expect(lastRequest().url).toBe("/api/athletes?page=2");
    expect(lastRequest().method).toBe("GET");
  });

  it("given an input, when creating, then posts it", async () => {
    respondWith(JSON.stringify(ANA), 201);
    await expect(athletesService.create(INPUT)).resolves.toEqual(ANA);
    expect(lastRequest()).toEqual({
      url: "/api/athletes",
      method: "POST",
      body: JSON.stringify(INPUT),
    });
  });

  it("given an athlete id, when updating, then puts the input", async () => {
    respondWith(JSON.stringify(ANA));
    await expect(athletesService.update(ANA.id, INPUT)).resolves.toEqual(ANA);
    expect(lastRequest()).toEqual({
      url: `/api/athletes/${ANA.id}`,
      method: "PUT",
      body: JSON.stringify(INPUT),
    });
  });

  it("given an athlete id, when removing, then deletes it", async () => {
    respondWith(null, 204);
    await expect(athletesService.remove(ANA.id)).resolves.toBeUndefined();
    expect(lastRequest().url).toBe(`/api/athletes/${ANA.id}`);
    expect(lastRequest().method).toBe("DELETE");
  });
});
