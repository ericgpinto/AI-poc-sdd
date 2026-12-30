const BASE_CLASSES =
  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border px-4 text-sm font-medium outline-focus transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50";

export type ButtonVariant = "primary" | "secondary" | "danger" | "destructive";

export const BUTTON_CLASSES: Record<ButtonVariant, string> = {
  primary: `${BASE_CLASSES} border-accent bg-accent text-white enabled:hover:bg-accent-hover`,
  secondary: `${BASE_CLASSES} border-line-control bg-surface text-ink-soft enabled:hover:bg-surface-muted`,
  danger: `${BASE_CLASSES} border-danger-line bg-surface text-danger enabled:hover:bg-danger-surface`,
  destructive: `${BASE_CLASSES} border-destructive bg-destructive text-white enabled:hover:bg-destructive-hover`,
};
