const BASE_CLASSES =
  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border text-sm font-medium outline-focus transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50";

const TEXT_CLASSES = `${BASE_CLASSES} px-4`;

export type ButtonVariant =
  "primary" | "secondary" | "danger" | "destructive" | "icon";

export const BUTTON_CLASSES: Record<ButtonVariant, string> = {
  primary: `${TEXT_CLASSES} border-accent bg-accent text-white enabled:hover:bg-accent-hover`,
  secondary: `${TEXT_CLASSES} border-line-control bg-surface text-ink-soft enabled:hover:bg-surface-muted`,
  danger: `${TEXT_CLASSES} border-danger-line bg-surface text-danger enabled:hover:bg-danger-surface`,
  destructive: `${TEXT_CLASSES} border-destructive bg-destructive text-white enabled:hover:bg-destructive-hover`,
  icon: `${BASE_CLASSES} size-11 border-line-control bg-surface text-ink-soft enabled:hover:bg-surface-muted`,
};
