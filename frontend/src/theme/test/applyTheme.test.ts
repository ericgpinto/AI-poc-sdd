import { applyTheme } from "@/theme/lib/applyTheme";
import { currentTheme, resetThemeState } from "@/theme/test/themeState";

const SWITCHING_ATTRIBUTE = "data-theme-switching";

function watchStyleFlush() {
  const root = document.documentElement;
  const seen: { theme: string | null; isSwitching: boolean }[] = [];
  vi.spyOn(root, "getBoundingClientRect").mockImplementation(() => {
    const isSwitching = root.hasAttribute(SWITCHING_ATTRIBUTE);
    seen.push({ theme: currentTheme(), isSwitching });
    return new DOMRect();
  });
  return seen;
}

beforeEach(resetThemeState);

describe("applyTheme", () => {
  it("given a new theme, when applied, then styles are computed with transitions off", () => {
    const flushes = watchStyleFlush();
    applyTheme("dark");
    expect(flushes).toEqual([{ theme: "dark", isSwitching: true }]);
    expect(currentTheme()).toBe("dark");
    expect(document.documentElement).not.toHaveAttribute(SWITCHING_ATTRIBUTE);
  });

  it("given the current theme, when applied again, then nothing is recomputed", () => {
    applyTheme("dark");
    const flushes = watchStyleFlush();
    applyTheme("dark");
    expect(flushes).toEqual([]);
  });
});
