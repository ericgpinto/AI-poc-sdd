import { useAthleteDialogs } from "@/athletes/hooks/useAthleteDialogs";
import { useAthletesPage } from "@/athletes/hooks/useAthletesPage";
import { useDeleteReactions } from "@/athletes/hooks/useDeleteReactions";
import { usePageParam } from "@/athletes/hooks/usePageParam";
import { useSaveReactions } from "@/athletes/hooks/useSaveReactions";
import { useStatusMessage } from "@/athletes/hooks/useStatusMessage";
import { FIRST_PAGE_NUMBER } from "@/athletes/lib/pagination";

export function useAthletesScreen() {
  const { pageNumber, setPageNumber } = usePageParam();
  const { state: pageState, reload } = useAthletesPage(pageNumber - 1);
  const dialogs = useAthleteDialogs();
  const status = useStatusMessage();
  const feedback = {
    closeDialog: dialogs.close,
    announceSuccess: status.announceSuccess,
    announceError: status.announceError,
    reload,
  };
  const showNewest = () =>
    pageNumber === FIRST_PAGE_NUMBER
      ? reload()
      : setPageNumber(FIRST_PAGE_NUMBER);
  const saving = useSaveReactions({
    ...feedback,
    dialog: dialogs.dialog,
    showNewest,
  });
  const deletion = useDeleteReactions(feedback);
  const pagination = { setPageNumber };
  const cancel = () => dialogs.close();
  const actions = { saving, deletion, cancel, reload };
  return { pageState, pagination, dialogs, status, ...actions };
}
