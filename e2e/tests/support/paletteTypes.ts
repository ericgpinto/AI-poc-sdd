import type { Locator, Page } from "@playwright/test";

export type Styles = Record<string, unknown>;

export interface Swatch {
  name: string;
  target: (page: Page) => Locator;
  light: Styles;
  dark: Styles;
  pseudo?: "::backdrop";
  interaction?: "hover" | "focus" | "leave";
}

export interface PaletteScreen {
  state: string;
  open: (page: Page) => Promise<void>;
  swatches: Swatch[];
}
