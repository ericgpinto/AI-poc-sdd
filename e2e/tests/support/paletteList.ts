import type { Page } from "@playwright/test";
import { edge, EMERALD, SLATE, WHITE } from "./colors";
import { API, SAMPLE } from "./mockApi";
import { button } from "./paletteButtons";
import { SHELL_SWATCHES } from "./paletteShell";
import type { PaletteScreen, Swatch } from "./paletteTypes";
import { openAthletes, screenControls } from "./screen";

const table = (page: Page) => page.getByRole("table", { name: "Atletas" });
const pagination = (page: Page) =>
  page.getByRole("navigation", { name: "Paginação de atletas" });

const TABLE_SWATCHES: Swatch[] = [
  {
    name: "table",
    target: table,
    light: { backgroundColor: WHITE },
    dark: { backgroundColor: SLATE[900], boxShadow: edge(SLATE[700]) },
  },
  {
    name: "table head",
    target: (page) => table(page).locator("thead"),
    light: { color: SLATE[700], backgroundColor: SLATE[100] },
    dark: { color: SLATE[200], backgroundColor: SLATE[800] },
  },
  {
    name: "row divider",
    target: (page) => table(page).locator("tbody tr").first(),
    light: { borderTopColor: SLATE[200] },
    dark: { borderTopColor: SLATE[800] },
  },
  {
    name: "avatar background",
    target: (page) => table(page).locator("tbody circle").first(),
    light: { fill: "rgb(226, 232, 240)" },
    dark: { fill: SLATE[700] },
  },
  {
    name: "avatar figure",
    target: (page) => table(page).locator("tbody path").first(),
    light: { fill: "rgb(100, 116, 139)" },
    dark: { fill: SLATE[400] },
  },
  {
    name: "athlete name",
    target: (page) => page.getByText(SAMPLE.name, { exact: true }),
    light: { color: SLATE[900] },
    dark: { color: SLATE[100] },
  },
  {
    name: "cell",
    target: (page) => page.getByRole("cell", { name: "Goleiro" }),
    light: { color: SLATE[600] },
    dark: { color: SLATE[300] },
  },
  {
    name: "athlete count",
    target: (page) => pagination(page).getByText("11 atletas"),
    light: { color: SLATE[600] },
    dark: { color: SLATE[300] },
  },
  {
    name: "page indicator",
    target: (page) => pagination(page).getByText("Página 1 de 2"),
    light: { color: SLATE[900] },
    dark: { color: SLATE[100] },
  },
  {
    name: "disabled page button",
    target: (page) => screenControls(page).previousPage,
    light: { opacity: "0.5", color: SLATE[700], borderColor: SLATE[300] },
    dark: { opacity: "0.5", color: SLATE[200], borderColor: SLATE[600] },
  },
];

export const LIST_SCREEN: PaletteScreen = {
  state: "the athletes list",
  open: async (page) => {
    await API.list(page);
    await openAthletes(page);
  },
  swatches: [
    {
      name: "screen title",
      target: (page) => page.getByRole("heading", { level: 1 }),
      light: { color: SLATE[900], outlineColor: EMERALD[700] },
      dark: { color: SLATE[100], outlineColor: EMERALD[400] },
    },
    ...TABLE_SWATCHES,
    ...button("primary", "new athlete", (p) => screenControls(p).newAthlete),
    ...button("secondary", "edit", (p) => screenControls(p).edit(SAMPLE.name)),
    ...button("danger", "delete", (p) => screenControls(p).delete(SAMPLE.name)),
    ...SHELL_SWATCHES,
  ],
};
