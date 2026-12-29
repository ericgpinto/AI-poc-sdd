import { AthleteDialogs } from "@/athletes/components/AthleteDialogs";
import { AthletesContent } from "@/athletes/components/AthletesContent";
import { AthletesHeader } from "@/athletes/components/AthletesHeader";
import { StatusMessage } from "@/athletes/components/StatusMessage";
import { useAthletesScreen } from "@/athletes/hooks/useAthletesScreen";
import { ATHLETE_MESSAGES } from "@/athletes/lib/athleteMessages";

const DOCUMENT_TITLE = `${ATHLETE_MESSAGES.title} · SDD Finance`;

export default function AthletesView() {
  const screen = useAthletesScreen();
  const { dialogs, saving, deletion, pagination } = screen;
  const actions = { onEdit: dialogs.openEdit, onDelete: dialogs.openDelete };
  return (
    <div className="space-y-6">
      <title>{DOCUMENT_TITLE}</title>
      <AthletesHeader
        onCreate={dialogs.openCreate}
        createButtonRef={saving.createButtonRef}
        headingRef={deletion.headingRef}
      />
      <AthletesContent
        state={screen.pageState}
        actions={actions}
        onCreate={dialogs.openCreate}
        onRetry={screen.reload}
        onPageChange={pagination.setPageNumber}
      />
      <AthleteDialogs
        dialog={dialogs.dialog}
        onSave={saving.saveAthlete}
        onDeletionFinish={deletion.finishDeletion}
        onClose={screen.cancel}
      />
      <StatusMessage message={screen.status.message} />
    </div>
  );
}
