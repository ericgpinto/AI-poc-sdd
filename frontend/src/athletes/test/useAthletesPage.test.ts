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

function renderScreenPage(address?: string) {
  const { result } = renderWithRouter(useScreenPage, address);
  const state = () => result.current.current.state;
  return { result, state };
}

function success(page: number, isRefreshing = false) {
  return { status: "success", page: athletePage(page), isRefreshing };
}

beforeEach(() => {
  list.mockReset();
  list.mockImplementation(async (page) => athletePage(page));
});

describe("useAthletesPage loading", () => {
  it("given a pending request, then goes from loading to success", async () => {
    const { state } = renderScreenPage();
    expect(state()).toEqual({ status: "loading" });
    await waitFor(() => expect(state()).toEqual(success(0)));
  });

  it("given a failure, when reloading, then goes from error to success", async () => {
    list.mockRejectedValueOnce(new Error("offline"));
    const { result, state } = renderScreenPage();
    await waitFor(() => expect(state()).toEqual({ status: "error" }));
    act(() => result.current.current.reload());
    expect(state()).toEqual({ status: "loading" });
    await waitFor(() => expect(state()).toEqual(success(0)));
  });

  it("given a loaded page, when changing page, then keeps it while refreshing", async () => {
    const { result, state } = renderScreenPage();
    await waitFor(() => expect(state()).toEqual(success(0)));
    act(() => result.current.current.setPageNumber(2));
    expect(state()).toEqual(success(0, true));
    await waitFor(() => expect(state()).toEqual(success(1)));
  });
});
