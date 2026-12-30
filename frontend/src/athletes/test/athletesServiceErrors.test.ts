import { athletesService } from "@/athletes/services/athletesService";
import { ANA, athletePage } from "@/athletes/test/athleteFixtures";
import { fetchMock, respondWith, stubFetch } from "@/shared/test/fetchStub";

const INPUT = {
  name: "Ana Lima",
  position: "GOALKEEPER",
  rating: null,
} as const;

beforeEach(() => {
  stubFetch();
});

describe("athletesService failures", () => {
  it("given a 404, when removing, then fails as not-found", async () => {
    respondWith('{"title":"Atleta não encontrado"}', 404);
    await expect(athletesService.remove(ANA.id)).rejects.toMatchObject({
      name: "AthleteApiError",
      kind: "not-found",
    });
  });

  it("given a 400 with errors, when creating, then fails as invalid with field messages", async () => {
    const message = "Escolha uma das posições da lista.";
    const errors = [{ field: "position", message }];
    respondWith(JSON.stringify({ errors }), 400);
    await expect(athletesService.create(INPUT)).rejects.toMatchObject({
      kind: "invalid",
      fieldErrors: { position: message },
    });
  });

  it.each([400, 500, 503])(
    "given a %i without field errors, then fails as unavailable",
    async (status) => {
      respondWith('{"title":"Serviço indisponível"}', status);
      await expect(athletesService.list(0)).rejects.toMatchObject({
        kind: "unavailable",
      });
    },
  );

  it("given a network failure, then fails as unavailable", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    await expect(athletesService.create(INPUT)).rejects.toMatchObject({
      kind: "unavailable",
    });
  });

  it.each([
    { ...athletePage(0), totalPages: "3" },
    { ...athletePage(0), content: [{ ...ANA, position: "LATERAL" }] },
    null,
  ])("given an unexpected body %#, then fails as unavailable", async (body) => {
    respondWith(JSON.stringify(body));
    await expect(athletesService.list(0)).rejects.toMatchObject({
      kind: "unavailable",
    });
  });

  it("given a cancelled request, then propagates the abort untranslated", async () => {
    const caller = new AbortController();
    caller.abort();
    fetchMock.mockRejectedValue(caller.signal.reason);
    await expect(athletesService.list(0, caller.signal)).rejects.toMatchObject({
      name: "AbortError",
    });
  });
});
