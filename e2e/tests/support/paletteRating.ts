import type { Page } from "@playwright/test";
import { SLATE } from "./colors";
import { API } from "./mockApi";
import type { PaletteScreen, Styles } from "./paletteTypes";
import { formControls, openAthletes, screenControls } from "./screen";

const MUTED: Record<"light" | "dark", Styles> = {
  light: { color: SLATE[600] },
  dark: { color: SLATE[300] },
};
const SUBTLE: Record<"light" | "dark", Styles> = {
  light: { color: SLATE[500] },
  dark: { color: SLATE[400] },
};

async function openRatedList(page: Page) {
  await API.rated(page);
  await openAthletes(page);
}

async function openRatingField(page: Page) {
  await openRatedList(page);
  await screenControls(page).newAthlete.click();
  await formControls(page, "Novo atleta").rating.waitFor();
}

export const RATING_SCREENS: PaletteScreen[] = [
  {
    state: "the rated list",
    open: openRatedList,
    swatches: [
      {
        name: "rating",
        target: (page) => page.getByRole("cell", { name: "8,5" }),
        light: MUTED.light,
        dark: MUTED.dark,
      },
      {
        name: "missing rating",
        target: (page) => page.getByRole("cell", { name: "Sem avaliação" }),
        light: SUBTLE.light,
        dark: SUBTLE.dark,
      },
    ],
  },
  {
    state: "the rating field",
    open: openRatingField,
    swatches: [
      {
        name: "rating guidance",
        target: (page) =>
          page.getByText("De 0,0 a 10,0, com uma casa decimal."),
        light: MUTED.light,
        dark: MUTED.dark,
      },
      {
        name: "optional mark",
        target: (page) => page.getByText("(opcional)"),
        light: MUTED.light,
        dark: MUTED.dark,
      },
    ],
  },
];
