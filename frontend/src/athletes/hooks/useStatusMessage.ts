import { useCallback, useEffect, useState } from "react";
import type { StatusMessageState } from "@/athletes/types/athlete";

export const STATUS_MESSAGE_DURATION_MS = 5_000;

export function useStatusMessage() {
  const [message, setMessage] = useState<StatusMessageState | null>(null);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(
      () => setMessage(null),
      STATUS_MESSAGE_DURATION_MS,
    );
    return () => clearTimeout(timer);
  }, [message]);
  const announceSuccess = useCallback(
    (text: string) => setMessage({ kind: "success", text }),
    [],
  );
  const announceError = useCallback(
    (text: string) => setMessage({ kind: "error", text }),
    [],
  );
  return { message, announceSuccess, announceError };
}
