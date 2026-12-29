import { AthletesContent } from "@/athletes/components/AthletesContent";
import { AthletesHeader } from "@/athletes/components/AthletesHeader";
import { useAthletesPage } from "@/athletes/hooks/useAthletesPage";
import { usePageParam } from "@/athletes/hooks/usePageParam";
import { ATHLETE_MESSAGES } from "@/athletes/lib/athleteMessages";
import type { AthleteActions } from "@/athletes/types/athlete";

const DOCUMENT_TITLE = `${ATHLETE_MESSAGES.title} · SDD Finance`;

function ignoreUntilDialogsExist() {}

const PENDING_ACTIONS: AthleteActions = {
  onEdit: ignoreUntilDialogsExist,
  onDelete: ignoreUntilDialogsExist,
};

export default function AthletesView() {
  const { pageNumber, setPageNumber } = usePageParam();
  const { state, reload } = useAthletesPage(pageNumber - 1);
  return (
    <div className="space-y-6">
      <title>{DOCUMENT_TITLE}</title>
      <AthletesHeader onCreate={ignoreUntilDialogsExist} />
      <AthletesContent
        state={state}
        actions={PENDING_ACTIONS}
        onCreate={ignoreUntilDialogsExist}
        onRetry={reload}
        onPageChange={setPageNumber}
      />
    </div>
  );
}
