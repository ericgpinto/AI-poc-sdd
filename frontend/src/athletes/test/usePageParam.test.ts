import { act } from "@testing-library/react";
import { usePageParam } from "@/athletes/hooks/usePageParam";
import { renderWithRouter } from "@/athletes/test/routerWrapper";

function renderPageParam(search: string) {
  return renderWithRouter(usePageParam, `/atletas${search}`);
}

describe("usePageParam", () => {
  it("given ?pagina=3, then reads page 3", () => {
    const { result } = renderPageParam("?pagina=3");
    expect(result.current.current.pageNumber).toBe(3);
  });

  it.each(["", "?pagina=", "?pagina=0", "?pagina=-2", "?pagina=1.5"])(
    "given the address %j, then reads page 1",
    (search) => {
      const { result } = renderPageParam(search);
      expect(result.current.current.pageNumber).toBe(1);
    },
  );

  it.each(["?pagina=abc", "?pagina=99999999999"])(
    "given the address %j, then reads page 1",
    (search) => {
      const { result } = renderPageParam(search);
      expect(result.current.current.pageNumber).toBe(1);
    },
  );

  it("given a new page, when it is set, then writes it and keeps other params", () => {
    const { result } = renderPageParam("?pagina=2&origem=menu");
    act(() => result.current.current.setPageNumber(3));
    expect(result.current.search).toBe("?pagina=3&origem=menu");
    expect(result.current.current.pageNumber).toBe(3);
    expect(result.current.navigationType).toBe("PUSH");
  });
});
