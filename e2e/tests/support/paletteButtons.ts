import type { Locator, Page } from "@playwright/test";
import { EMERALD, RED, SLATE, WHITE } from "./colors";
import type { Styles, Swatch } from "./paletteTypes";

interface ButtonKind {
  light: Styles;
  dark: Styles;
  hover: { light: Styles; dark: Styles };
}

function darkButton(color: string, fill: string, border: string): Styles {
  return {
    color,
    backgroundColor: fill,
    borderColor: border,
    outlineColor: EMERALD[400],
  };
}

function hovered(light: string, dark: string) {
  return {
    light: { backgroundColor: light },
    dark: { backgroundColor: dark },
  };
}

const PRIMARY: ButtonKind = {
  light: {
    color: WHITE,
    backgroundColor: EMERALD[800],
    borderColor: EMERALD[800],
    outlineColor: EMERALD[700],
  },
  dark: darkButton(WHITE, EMERALD[700], EMERALD[700]),
  hover: hovered(EMERALD[900], EMERALD[800]),
};
const SECONDARY: ButtonKind = {
  light: {
    color: SLATE[700],
    backgroundColor: WHITE,
    borderColor: SLATE[300],
    outlineColor: EMERALD[700],
  },
  dark: darkButton(SLATE[200], SLATE[900], SLATE[600]),
  hover: hovered(SLATE[100], SLATE[800]),
};
const DANGER: ButtonKind = {
  light: {
    color: RED[700],
    backgroundColor: WHITE,
    borderColor: RED[300],
    outlineColor: EMERALD[700],
  },
  dark: darkButton(RED[400], SLATE[900], RED[800]),
  hover: hovered(RED[50], RED[950]),
};
const DESTRUCTIVE: ButtonKind = {
  light: {
    color: WHITE,
    backgroundColor: RED[700],
    borderColor: RED[700],
    outlineColor: EMERALD[700],
  },
  dark: darkButton(WHITE, RED[600], RED[600]),
  hover: hovered(RED[800], RED[700]),
};

export const BUTTONS = {
  primary: PRIMARY,
  secondary: SECONDARY,
  danger: DANGER,
  destructive: DESTRUCTIVE,
};

export function button(
  variant: keyof typeof BUTTONS,
  name: string,
  target: (page: Page) => Locator,
): Swatch[] {
  const { light, dark, hover } = BUTTONS[variant];
  return [
    { name, target, light, dark },
    {
      name: `${name} hovered`,
      target,
      light: hover.light,
      dark: hover.dark,
      interaction: "hover",
    },
  ];
}
