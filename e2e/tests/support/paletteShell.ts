import type { Page } from "@playwright/test";
import { EMERALD, SLATE, TRANSPARENT, WHITE } from "./colors";
import type { Swatch } from "./paletteTypes";

const menuLink = (page: Page) => page.getByRole("link", { name: "Atletas" });
const otherMenuLink = (page: Page) =>
  page.locator("header nav a:not([aria-current])");

export async function leaveCurrentPage(page: Page) {
  await menuLink(page).evaluate((link) => link.removeAttribute("aria-current"));
}

export const SHELL_SWATCHES: Swatch[] = [
  {
    name: "area beyond the page",
    target: (page) => page.locator("html"),
    light: { backgroundColor: TRANSPARENT },
    dark: { backgroundColor: SLATE[950], colorScheme: "dark" },
  },
  {
    name: "page background",
    target: (page) => page.locator("#root > div"),
    light: { color: SLATE[900], backgroundColor: SLATE[50] },
    dark: { color: SLATE[100], backgroundColor: SLATE[950] },
  },
  {
    name: "header",
    target: (page) => page.getByRole("banner"),
    light: { backgroundColor: WHITE, borderBottomColor: SLATE[200] },
    dark: { backgroundColor: SLATE[900], borderBottomColor: SLATE[800] },
  },
  {
    name: "application name",
    target: (page) => page.getByRole("banner").getByText("SDD Finance"),
    light: { color: SLATE[900] },
    dark: { color: SLATE[100] },
  },
  {
    name: "current menu item",
    target: menuLink,
    light: { color: WHITE, backgroundColor: EMERALD[800] },
    dark: { color: WHITE, backgroundColor: EMERALD[700] },
  },
  {
    name: "focused menu item",
    target: menuLink,
    light: { outlineColor: EMERALD[700], outlineStyle: "solid" },
    dark: { outlineColor: EMERALD[400], outlineStyle: "solid" },
    interaction: "focus",
  },
  {
    name: "other menu item",
    target: otherMenuLink,
    light: { color: SLATE[700] },
    dark: { color: SLATE[200] },
    interaction: "leave",
  },
  {
    name: "hovered menu item",
    target: otherMenuLink,
    light: { backgroundColor: SLATE[100] },
    dark: { backgroundColor: SLATE[800] },
    interaction: "hover",
  },
];
