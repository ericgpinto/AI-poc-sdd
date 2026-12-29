import { AthletesEmptyState } from "@/athletes/components/AthletesEmptyState";
import { AthletesLoadError } from "@/athletes/components/AthletesLoadError";
import { AthletesLoading } from "@/athletes/components/AthletesLoading";
import { AthletesPagination } from "@/athletes/components/AthletesPagination";
import { AthletesTable } from "@/athletes/components/AthletesTable";
import type {
  AthleteActions,
  AthletesPageState,
} from "@/athletes/types/athlete";

interface AthletesContentProps {
  state: AthletesPageState;
  actions: AthleteActions;
  onCreate: (trigger: HTMLElement) => void;
  onRetry: () => void;
  onPageChange: (pageNumber: number) => void;
}

export function AthletesContent(props: AthletesContentProps) {
  const { state, actions, onCreate, onRetry, onPageChange } = props;
  if (state.status === "loading") return <AthletesLoading />;
  if (state.status === "error") return <AthletesLoadError onRetry={onRetry} />;
  const { page, isRefreshing } = state;
  if (page.totalElements === 0) {
    return <AthletesEmptyState onCreate={onCreate} />;
  }
  return (
    <div aria-busy={isRefreshing} className="space-y-4 aria-busy:opacity-60">
      <AthletesTable athletes={page.content} actions={actions} />
      <AthletesPagination page={page} onPageChange={onPageChange} />
    </div>
  );
}
