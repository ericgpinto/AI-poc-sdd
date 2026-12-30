import { renderHook } from "@testing-library/react";
import { useSaveAthlete } from "@/athletes/hooks/useSaveAthlete";
import { athletesService } from "@/athletes/services/athletesService";

vi.mock("@/athletes/services/athletesService");

describe("useSaveAthlete", () => {
  it("given an unexpected failure, then reports the server as unavailable", async () => {
    vi.mocked(athletesService.create).mockRejectedValue(new Error("boom"));
    const { result } = renderHook(() => useSaveAthlete());
    const input = {
      name: "Ana Lima",
      position: "GOALKEEPER",
      rating: null,
    } as const;
    await expect(result.current.save(input)).resolves.toEqual({
      outcome: "unavailable",
    });
  });
});
