import { useCallback, useEffect, useEffectEvent, useState } from "react";
import { usePageParam } from "@/athletes/hooks/usePageParam";
import { athletesService } from "@/athletes/services/athletesService";
import type { AthletePage, AthletesPageState } from "@/athletes/types/athlete";

interface LoadResult {
  requestKey: string;
  page: AthletePage | null;
}

function toPageState(
  result: LoadResult | null,
  requestKey: string,
): AthletesPageState {
  if (!result) return { status: "loading" };
  const isCurrent = result.requestKey === requestKey;
  const { page } = result;
  if (page) return { status: "success", page, isRefreshing: !isCurrent };
  return { status: isCurrent ? "error" : "loading" };
}

export function useAthletesPage(pageIndex: number) {
  const { setPageNumber } = usePageParam();
  const [reloadCount, setReloadCount] = useState(0);
  const [result, setResult] = useState<LoadResult | null>(null);
  const requestKey = `${pageIndex}:${reloadCount}`;
  const showPage = useEffectEvent((page: AthletePage) => {
    setResult({ requestKey, page });
    if (page.page === pageIndex) return;
    setPageNumber(page.page + 1, { replace: true });
  });
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    athletesService.list(pageIndex, signal).then(
      (page) => {
        if (!signal.aborted) showPage(page);
      },
      () => {
        if (!signal.aborted) setResult({ requestKey, page: null });
      },
    );
    return () => controller.abort();
  }, [pageIndex, requestKey]);
  const reload = useCallback(() => setReloadCount((count) => count + 1), []);
  return { state: toPageState(result, requestKey), reload };
}
