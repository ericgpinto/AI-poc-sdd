import type { Page } from "@playwright/test";
import { edge, RED, SLATE, WHITE } from "./colors";
import { API } from "./mockApi";
import { button } from "./paletteButtons";
import type { PaletteScreen, Swatch } from "./paletteTypes";
import { ATHLETES_URL, EMPTY_STATE } from "./screen";

const LOAD_ERROR = /Não foi possível carregar os atletas/;
const CARD = { backgroundColor: WHITE };
const DARK_CARD = {
  backgroundColor: SLATE[900],
  boxShadow: edge(SLATE[700]),
};

function card(text: string | RegExp): Swatch {
  const target = (page: Page) => page.getByText(text).locator("..");
  return { name: "card", target, light: CARD, dark: DARK_CARD };
}

export const STATE_SCREENS: PaletteScreen[] = [
  {
    state: "the loading list",
    open: async (page) => {
      await API.pending(page);
      await page.goto(ATHLETES_URL);
    },
    swatches: [
      {
        name: "loading list",
        target: (page) => page.getByText("Carregando atletas…"),
        light: { color: SLATE[600], backgroundColor: WHITE },
        dark: { ...DARK_CARD, color: SLATE[300] },
      },
    ],
  },
  {
    state: "the empty list",
    open: async (page) => {
      await API.empty(page);
      await page.goto(ATHLETES_URL);
    },
    swatches: [
      card(EMPTY_STATE),
      {
        name: "empty message",
        target: (page) => page.getByText(EMPTY_STATE),
        light: { color: SLATE[600] },
        dark: { color: SLATE[300] },
      },
      ...button("secondary", "register first", (p) =>
        p.getByRole("button", { name: "Cadastrar primeiro atleta" }),
      ),
    ],
  },
  {
    state: "the load error",
    open: async (page) => {
      await API.unavailable(page);
      await page.goto(ATHLETES_URL);
    },
    swatches: [
      card(LOAD_ERROR),
      {
        name: "load error",
        target: (page) => page.getByText(LOAD_ERROR),
        light: { color: RED[800] },
        dark: { color: RED[300] },
      },
      ...button("primary", "retry", (p) =>
        p.getByRole("button", { name: "Tentar novamente" }),
      ),
    ],
  },
];
