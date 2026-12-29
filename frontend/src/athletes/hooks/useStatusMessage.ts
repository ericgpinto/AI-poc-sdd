import { useCallback, useEffect, useState } from "react";
import type { StatusMessageState } from "@/athletes/types/athlete";

export const STATUS_MESSAGE_DURATION_MS = 5_000;

type Kind = StatusMessageState["kind"];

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
  const announce = useCallback((kind: Kind, text: string) => {
    setMessage((current) => ({ id: (current?.id ?? 0) + 1, kind, text }));
  }, []);
  const announceSuccess = useCallback(
    (text: string) => announce("success", text),
    [announce],
  );
  const announceError = useCallback(
    (text: string) => announce("error", text),
    [announce],
  );
  return { message, announceSuccess, announceError };
}
