import { RED, SLATE } from "./colors";
import { breakScreen, holdScreen } from "./mockApi";
import type { PaletteScreen } from "./paletteTypes";
import { ATHLETES_URL } from "./screen";

export const ROUTE_SCREENS: PaletteScreen[] = [
  {
    state: "the loading screen",
    open: async (page) => {
      await holdScreen(page);
      await page.goto(ATHLETES_URL, { waitUntil: "commit" });
    },
    swatches: [
      {
        name: "loading screen",
        target: (page) => page.getByText("Carregando tela…"),
        light: { color: SLATE[900] },
        dark: { color: SLATE[100] },
      },
    ],
  },
  {
    state: "the screen failure",
    open: async (page) => {
      await breakScreen(page);
      await page.goto(ATHLETES_URL);
    },
    swatches: [
      {
        name: "screen failure",
        target: (page) => page.getByText(/Não foi possível exibir esta tela/),
        light: { color: RED[800] },
        dark: { color: RED[300] },
      },
    ],
  },
];
