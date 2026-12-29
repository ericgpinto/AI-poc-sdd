import {
  ATHLETE_MESSAGES,
  athleteCount,
  pageIndicator,
} from "@/athletes/lib/athleteMessages";
import { PageButton } from "@/athletes/components/PageButton";
import { usePaginationFocus } from "@/athletes/hooks/usePaginationFocus";
import { FIRST_PAGE_NUMBER } from "@/athletes/lib/pagination";
import type { AthletePage } from "@/athletes/types/athlete";

const NAV_CLASSES = "flex flex-wrap items-center justify-between gap-3 text-sm";

interface AthletesPaginationProps {
  page: AthletePage;
  onPageChange: (pageNumber: number) => void;
}

export function AthletesPagination(props: AthletesPaginationProps) {
  const { page, onPageChange } = props;
  const pageNumber = page.page + 1;
  const { previousRef, nextRef } = usePaginationFocus(pageNumber);
  return (
    <nav aria-label={ATHLETE_MESSAGES.paginationLabel} className={NAV_CLASSES}>
      <p className="text-slate-600">{athleteCount(page.totalElements)}</p>
      <div className="flex flex-wrap items-center gap-3">
        <PageButton
          ref={previousRef}
          label={ATHLETE_MESSAGES.previousPage}
          disabled={pageNumber <= FIRST_PAGE_NUMBER}
          onClick={() => onPageChange(pageNumber - 1)}
        />
        <span aria-current="page" aria-live="polite" className="tabular-nums">
          {pageIndicator(pageNumber, page.totalPages)}
        </span>
        <PageButton
          ref={nextRef}
          label={ATHLETE_MESSAGES.nextPage}
          disabled={pageNumber >= page.totalPages}
          onClick={() => onPageChange(pageNumber + 1)}
        />
      </div>
    </nav>
  );
}
