import { renderHook } from "@testing-library/react";
import indexHtml from "../../../index.html?raw";
import { useTheme } from "@/theme/hooks/useTheme";
import { stubSystemTheme } from "@/theme/test/systemThemeStub";
import {
  blockStorage,
  currentTheme,
  resetThemeState,
  STORAGE_KEY,
} from "@/theme/test/themeState";

const CHOICES = [null, "light", "dark", "purple"];
const SCENARIOS = (["light", "dark"] as const).flatMap((system) =>
  CHOICES.map((choice) => ({ system, choice })),
);

function runInitialScript() {
  const page = new DOMParser().parseFromString(indexHtml, "text/html");
  const meta = page.querySelector('meta[name="color-scheme"]');
  document.head.innerHTML = meta?.outerHTML ?? "";
  new Function(page.querySelector("script:not([src])")?.textContent ?? "")();
  return document.head.querySelector("meta")?.getAttribute("content");
}

beforeEach(resetThemeState);

describe("initial theme script", () => {
  it.each(SCENARIOS)(
    "given the $system system and the $choice choice, then agrees with useTheme",
    ({ system, choice }) => {
      stubSystemTheme(system);
      if (choice) sessionStorage.setItem(STORAGE_KEY, choice);
      const colorScheme = runInitialScript();
      const scripted = currentTheme();
      const { result } = renderHook(() => useTheme());
      expect(scripted).toBe(result.current.theme);
      expect(colorScheme).toBe(result.current.theme);
    },
  );

  it("given a blocked storage, when it runs, then uses the system theme", () => {
    stubSystemTheme("dark");
    blockStorage();
    expect(runInitialScript).not.toThrow();
    expect(currentTheme()).toBe("dark");
  });
});
