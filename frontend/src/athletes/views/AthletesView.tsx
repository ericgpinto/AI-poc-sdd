import { AthleteDialogs } from "@/athletes/components/AthleteDialogs";
import { AthletesContent } from "@/athletes/components/AthletesContent";
import { AthletesHeader } from "@/athletes/components/AthletesHeader";
import { StatusMessage } from "@/athletes/components/StatusMessage";
import { useAthletesScreen } from "@/athletes/hooks/useAthletesScreen";
import { ATHLETE_MESSAGES } from "@/athletes/lib/athleteMessages";

const DOCUMENT_TITLE = `${ATHLETE_MESSAGES.title} · SDD Finance`;

export default function AthletesView() {
  const screen = useAthletesScreen();
  const { dialogs, handlers, pagination } = screen;
  const actions = { onEdit: dialogs.openEdit, onDelete: dialogs.openDelete };
  return (
    <div className="space-y-6">
      <title>{DOCUMENT_TITLE}</title>
      <AthletesHeader
        onCreate={dialogs.openCreate}
        createButtonRef={screen.createButtonRef}
      />
      <AthletesContent
        state={screen.pageState}
        actions={actions}
        onCreate={dialogs.openCreate}
        onRetry={handlers.reload}
        onPageChange={pagination.setPageNumber}
      />
      <AthleteDialogs
        dialog={dialogs.dialog}
        onSave={handlers.saveAthlete}
        onClose={handlers.cancel}
      />
      <StatusMessage message={screen.status.message} />
    </div>
  );
}
