import type { Theme } from "@/theme/types/theme";

export type SystemPreference = Theme | "no-preference";

export function stubSystemTheme(initial: SystemPreference) {
  const listeners = new Set<() => void>();
  let preference = initial;
  vi.stubGlobal("matchMedia", (media: string) => ({
    media,
    get matches() {
      return media === `(prefers-color-scheme: ${preference})`;
    },
    addEventListener: (_: string, listener: () => void) =>
      listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) =>
      listeners.delete(listener),
  }));
  return {
    change(next: SystemPreference) {
      preference = next;
      listeners.forEach((listener) => listener());
    },
  };
}
