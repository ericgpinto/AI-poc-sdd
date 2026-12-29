import { useLayoutEffect, useRef } from "react";

export function usePaginationFocus(pageNumber: number) {
  const previousRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    const previous = previousRef.current;
    const next = nextRef.current;
    const focused = document.activeElement;
    if (focused === next && next?.disabled) previous?.focus();
    if (focused === previous && previous?.disabled) next?.focus();
  }, [pageNumber]);
  return { previousRef, nextRef };
}
