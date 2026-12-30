import { BLACK_HALF, edge, EMERALD, RED, SLATE, WHITE } from "./colors";
import type { Swatch } from "./paletteTypes";
import { formControls } from "./screen";

const BACKDROP = "oklab(0.208 -0.00310889 -0.0418848 / 0.5)";
export const FIELD = {
  color: SLATE[900],
  backgroundColor: WHITE,
  outlineColor: EMERALD[700],
};
const INVALID_FIELD = { ...FIELD, borderColor: RED[700] };
export const DARK_FIELD = {
  color: SLATE[100],
  backgroundColor: SLATE[900],
  outlineColor: EMERALD[400],
};
const DARK_INVALID_FIELD = { ...DARK_FIELD, borderColor: RED[400] };

export const INVALID_FORM_SWATCHES: Swatch[] = [
  {
    name: "dialog",
    target: (page) => page.getByRole("dialog"),
    light: { color: SLATE[900], backgroundColor: WHITE },
    dark: {
      color: SLATE[100],
      backgroundColor: SLATE[900],
      boxShadow: edge(SLATE[700]),
    },
  },
  {
    name: "backdrop",
    target: (page) => page.getByRole("dialog"),
    pseudo: "::backdrop",
    light: { backgroundColor: BACKDROP },
    dark: { backgroundColor: BLACK_HALF },
  },
  {
    name: "field label",
    target: (page) => page.getByRole("dialog").locator("label").first(),
    light: { color: SLATE[700] },
    dark: { color: SLATE[200] },
  },
  {
    name: "invalid name",
    target: (page) => formControls(page, "Novo atleta").name,
    light: INVALID_FIELD,
    dark: DARK_INVALID_FIELD,
  },
  {
    name: "invalid position",
    target: (page) => formControls(page, "Novo atleta").position,
    light: INVALID_FIELD,
    dark: { ...DARK_INVALID_FIELD, colorScheme: "dark" },
  },
  {
    name: "validation message",
    target: (page) => page.getByText("Informe o nome do atleta."),
    light: { color: RED[800] },
    dark: { color: RED[300] },
  },
];
