const BASE_CLASSES =
  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border px-4 text-sm font-medium outline-emerald-700 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50";

export type ButtonVariant = "primary" | "secondary" | "danger" | "destructive";

export const BUTTON_CLASSES: Record<ButtonVariant, string> = {
  primary: `${BASE_CLASSES} border-emerald-800 bg-emerald-800 text-white enabled:hover:bg-emerald-900`,
  secondary: `${BASE_CLASSES} border-slate-300 bg-white text-slate-700 enabled:hover:bg-slate-100`,
  danger: `${BASE_CLASSES} border-red-300 bg-white text-red-700 enabled:hover:bg-red-50`,
  destructive: `${BASE_CLASSES} border-red-700 bg-red-700 text-white enabled:hover:bg-red-800`,
};
