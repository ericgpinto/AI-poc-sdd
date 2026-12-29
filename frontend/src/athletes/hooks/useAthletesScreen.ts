import { useAthleteDialogs } from "@/athletes/hooks/useAthleteDialogs";
import { useAthletesPage } from "@/athletes/hooks/useAthletesPage";
import { usePageParam } from "@/athletes/hooks/usePageParam";
import { useSaveAthlete } from "@/athletes/hooks/useSaveAthlete";
import { useSaveReactions } from "@/athletes/hooks/useSaveReactions";
import { useStatusMessage } from "@/athletes/hooks/useStatusMessage";
import type { AthleteInput } from "@/athletes/types/athlete";

const FIRST_PAGE_NUMBER = 1;

export function useAthletesScreen() {
  const { pageNumber, setPageNumber } = usePageParam();
  const { state: pageState, reload } = useAthletesPage(pageNumber - 1);
  const dialogs = useAthleteDialogs();
  const status = useStatusMessage();
  const { save } = useSaveAthlete();
  const { react, createButtonRef } = useSaveReactions({
    closeDialog: dialogs.close,
    announceSuccess: status.announceSuccess,
    announceError: status.announceError,
    reload,
    showNewest: () =>
      pageNumber === FIRST_PAGE_NUMBER
        ? reload()
        : setPageNumber(FIRST_PAGE_NUMBER),
  });
  const saveAthlete = async (input: AthleteInput) => {
    const { dialog } = dialogs;
    const athleteId = dialog.kind === "edit" ? dialog.athlete.id : undefined;
    const result = await save(input, athleteId);
    react(result, Boolean(athleteId));
    return result;
  };
  const pagination = { setPageNumber };
  const handlers = { reload, saveAthlete, cancel: () => dialogs.close() };
  return { pageState, pagination, dialogs, status, handlers, createButtonRef };
}
