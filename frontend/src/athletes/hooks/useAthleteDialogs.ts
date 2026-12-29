import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { Athlete, DialogState } from "@/athletes/types/athlete";

const CLOSED: DialogState = { kind: "closed" };

export function useAthleteDialogs() {
  const [dialog, setDialog] = useState<DialogState>(CLOSED);
  const triggerRef = useRef<HTMLElement | null>(null);
  const open = (next: DialogState, trigger: HTMLElement) => {
    triggerRef.current = trigger;
    setDialog(next);
  };
  const openCreate = (trigger: HTMLElement) =>
    open({ kind: "create" }, trigger);
  const openEdit = (athlete: Athlete, trigger: HTMLElement) =>
    open({ kind: "edit", athlete }, trigger);
  const openDelete = (athlete: Athlete, trigger: HTMLElement) =>
    open({ kind: "delete", athlete }, trigger);
  const close = (focusTarget?: HTMLElement | null) => {
    flushSync(() => setDialog(CLOSED));
    (focusTarget ?? triggerRef.current)?.focus();
  };
  return { dialog, openCreate, openEdit, openDelete, close };
}
