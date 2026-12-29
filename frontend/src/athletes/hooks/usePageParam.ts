import { useCallback } from "react";
import { useSearchParams } from "react-router";
import { FIRST_PAGE_NUMBER } from "@/athletes/lib/pagination";

const PAGE_PARAM = "pagina";
const MAX_PAGE_NUMBER = 2_147_483_647;

interface SetPageOptions {
  replace?: boolean;
}

function toPageNumber(value: string | null) {
  const pageNumber = Number(value);
  if (!Number.isInteger(pageNumber)) return FIRST_PAGE_NUMBER;
  if (pageNumber > MAX_PAGE_NUMBER) return FIRST_PAGE_NUMBER;
  return Math.max(pageNumber, FIRST_PAGE_NUMBER);
}

export function usePageParam() {
  const [searchParams, setSearchParams] = useSearchParams();
  const pageNumber = toPageNumber(searchParams.get(PAGE_PARAM));
  const setPageNumber = useCallback(
    (next: number, options?: SetPageOptions) => {
      setSearchParams((current) => {
        const params = new URLSearchParams(current);
        params.set(PAGE_PARAM, String(next));
        return params;
      }, options);
    },
    [setSearchParams],
  );
  return { pageNumber, setPageNumber };
}
