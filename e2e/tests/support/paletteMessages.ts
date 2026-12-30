import { EMERALD, RED } from "./colors";
import { API, SAMPLE } from "./mockApi";
import type { PaletteScreen } from "./paletteTypes";
import {
  deletionControls,
  formControls,
  MESSAGES,
  openAthletes,
  screenControls,
  statusMessage,
} from "./screen";

const SUCCESS_STYLES = {
  color: EMERALD[900],
  backgroundColor: EMERALD[50],
  borderColor: EMERALD[300],
};
const FAILURE_STYLES = {
  color: RED[900],
  backgroundColor: RED[50],
  borderColor: RED[300],
};

const DARK_SUCCESS_STYLES = {
  color: EMERALD[100],
  backgroundColor: EMERALD[950],
  borderColor: EMERALD[700],
};
const DARK_FAILURE_STYLES = {
  color: RED[100],
  backgroundColor: RED[950],
  borderColor: RED[800],
};

export const MESSAGE_SCREENS: PaletteScreen[] = [
  {
    state: "a success message",
    open: async (page) => {
      await API.saving(page);
      await openAthletes(page);
      await screenControls(page).newAthlete.click();
      const form = formControls(page, "Novo atleta");
      await form.name.fill(SAMPLE.name);
      await form.position.selectOption({ label: "Goleiro" });
      await form.save.click();
    },
    swatches: [
      {
        name: "success message",
        target: (page) => statusMessage(page, MESSAGES.created),
        light: SUCCESS_STYLES,
        dark: DARK_SUCCESS_STYLES,
      },
    ],
  },
  {
    state: "an error message",
    open: async (page) => {
      await API.missing(page);
      await openAthletes(page);
      await screenControls(page).delete(SAMPLE.name).click();
      await deletionControls(page).confirm.click();
    },
    swatches: [
      {
        name: "error message",
        target: (page) =>
          page.getByRole("alert").filter({ hasText: "Atleta não encontrado" }),
        light: FAILURE_STYLES,
        dark: DARK_FAILURE_STYLES,
      },
    ],
  },
];
