import { act, waitFor } from "@testing-library/react";
import { useAthletesPage } from "@/athletes/hooks/useAthletesPage";
import { usePageParam } from "@/athletes/hooks/usePageParam";
import { athletesService } from "@/athletes/services/athletesService";
import { athletePage } from "@/athletes/test/athleteFixtures";
import { renderWithRouter } from "@/athletes/test/routerWrapper";

vi.mock("@/athletes/services/athletesService");
const list = vi.mocked(athletesService.list);

function useScreenPage() {
  const { pageNumber, setPageNumber } = usePageParam();
  return { ...useAthletesPage(pageNumber - 1), setPageNumber };
}

beforeEach(() => {
  list.mockReset();
});

describe("useAthletesPage synchronization", () => {
  it("given a page beyond the last, then replaces ?pagina= with the served page", async () => {
    list.mockResolvedValue(athletePage(1, 2));
    const { result } = renderWithRouter(useScreenPage, "/atletas?pagina=6");
    await waitFor(() => expect(result.current.search).toBe("?pagina=2"));
    expect(result.current.navigationType).toBe("REPLACE");
    await waitFor(() =>
      expect(result.current.current.state).toMatchObject({
        page: { page: 1 },
        isRefreshing: false,
      }),
    );
  });

  it("given a pending request, when the page changes, then it is aborted", () => {
    list.mockReturnValue(new Promise(() => {}));
    const { result } = renderWithRouter(useScreenPage);
    const firstSignal = list.mock.calls[0]?.[1];
    act(() => result.current.current.setPageNumber(2));
    expect(firstSignal?.aborted).toBe(true);
    expect(list).toHaveBeenLastCalledWith(1, expect.any(AbortSignal));
  });

  it("given an aborted request, when it fails late, then no error is shown", async () => {
    let failLate = (_reason: Error) => {};
    const stale = new Promise<never>((_resolve, reject) => {
      failLate = reject;
    });
    list.mockReturnValueOnce(stale);
    list.mockResolvedValue(athletePage(1));
    const { result } = renderWithRouter(useScreenPage);
    act(() => result.current.current.setPageNumber(2));
    await act(async () => failLate(new Error("late failure")));
    expect(result.current.current.state).toMatchObject({ status: "success" });
  });
});
