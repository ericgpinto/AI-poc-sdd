import { Fragment } from "react";
import type { StatusMessageState } from "@/athletes/types/athlete";

const REGION_CLASSES =
  "w-full max-w-md rounded-lg border px-4 py-3 text-sm font-medium shadow-lg empty:sr-only";

interface StatusMessageProps {
  message: StatusMessageState | null;
}

export function StatusMessage({ message }: StatusMessageProps) {
  const announcement = message && (
    <Fragment key={message.id}>{message.text}</Fragment>
  );
  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-4 flex flex-col items-center">
      <p
        role="status"
        className={`${REGION_CLASSES} border-success-line bg-success-surface text-success`}
      >
        {message?.kind === "success" ? announcement : null}
      </p>
      <p
        role="alert"
        className={`${REGION_CLASSES} border-danger-line bg-danger-surface text-error-strong`}
      >
        {message?.kind === "error" ? announcement : null}
      </p>
    </div>
  );
}
