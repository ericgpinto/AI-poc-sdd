import { RED, SLATE } from "./colors";
import { API, SAMPLE } from "./mockApi";
import { button } from "./paletteButtons";
import { DARK_FIELD, FIELD, INVALID_FORM_SWATCHES } from "./paletteForm";
import type { PaletteScreen } from "./paletteTypes";
import {
  deletionControls,
  formControls,
  openAthletes,
  screenControls,
} from "./screen";

export const DIALOG_SCREENS: PaletteScreen[] = [
  {
    state: "a registration with validation errors",
    open: async (page) => {
      await API.list(page);
      await openAthletes(page);
      await screenControls(page).newAthlete.click();
      await formControls(page, "Novo atleta").save.click();
    },
    swatches: [
      ...INVALID_FORM_SWATCHES,
      ...button("secondary", "cancel", (p) =>
        p.getByRole("button", { name: "Cancelar" }),
      ),
      ...button("primary", "save", (p) => formControls(p, "Novo atleta").save),
    ],
  },
  {
    state: "a failed update",
    open: async (page) => {
      await API.list(page);
      await openAthletes(page);
      await screenControls(page).edit(SAMPLE.name).click();
      await formControls(page, "Editar atleta").save.click();
    },
    swatches: [
      {
        name: "valid name",
        target: (page) => formControls(page, "Editar atleta").name,
        light: { ...FIELD, borderColor: SLATE[500] },
        dark: { ...DARK_FIELD, borderColor: SLATE[400] },
      },
      {
        name: "dialog error",
        target: (page) => page.getByRole("dialog").getByRole("alert"),
        light: { color: RED[800] },
        dark: { color: RED[300] },
      },
    ],
  },
  {
    state: "a deletion",
    open: async (page) => {
      await API.list(page);
      await openAthletes(page);
      await screenControls(page).delete(SAMPLE.name).click();
    },
    swatches: [
      {
        name: "deletion description",
        target: (page) => page.getByText(/Tem certeza/),
        light: { color: SLATE[600] },
        dark: { color: SLATE[300] },
      },
      ...button("destructive", "confirm", (p) => deletionControls(p).confirm),
    ],
  },
];
