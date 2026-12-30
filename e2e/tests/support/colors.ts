import { expect } from "@playwright/test";

export const WHITE = "rgb(255, 255, 255)";
export const TRANSPARENT = "rgba(0, 0, 0, 0)";
export const BLACK_HALF = "oklab(0 0 0 / 0.5)";

export const SLATE = {
  50: "oklch(0.984 0.003 247.858)",
  100: "oklch(0.968 0.007 247.896)",
  200: "oklch(0.929 0.013 255.508)",
  300: "oklch(0.869 0.022 252.894)",
  400: "oklch(0.704 0.04 256.788)",
  500: "oklch(0.554 0.046 257.417)",
  600: "oklch(0.446 0.043 257.281)",
  700: "oklch(0.372 0.044 257.287)",
  800: "oklch(0.279 0.041 260.031)",
  900: "oklch(0.208 0.042 265.755)",
  950: "oklch(0.129 0.042 264.695)",
};

export const RED = {
  50: "oklch(0.971 0.013 17.38)",
  100: "oklch(0.936 0.032 17.717)",
  300: "oklch(0.808 0.114 19.571)",
  400: "oklch(0.704 0.191 22.216)",
  600: "oklch(0.577 0.245 27.325)",
  700: "oklch(0.505 0.213 27.518)",
  800: "oklch(0.444 0.177 26.899)",
  900: "oklch(0.396 0.141 25.723)",
  950: "oklch(0.258 0.092 26.042)",
};

export const EMERALD = {
  50: "oklch(0.979 0.021 166.113)",
  100: "oklch(0.95 0.052 163.051)",
  300: "oklch(0.845 0.143 164.978)",
  400: "oklch(0.765 0.177 163.223)",
  700: "oklch(0.508 0.118 165.612)",
  800: "oklch(0.432 0.095 166.913)",
  900: "oklch(0.378 0.077 168.94)",
  950: "oklch(0.262 0.051 172.552)",
};

export function edge(color: string): unknown {
  return expect.stringContaining(`${color} 0px 0px 0px 1px`);
}
