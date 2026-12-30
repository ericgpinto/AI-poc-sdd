import { readThemeChoice, saveThemeChoice } from "@/theme/lib/themeChoice";
import {
  blockStorage,
  resetThemeState,
  STORAGE_KEY,
} from "@/theme/test/themeState";

beforeEach(resetThemeState);

describe("theme choice", () => {
  it("given a saved choice, when read, then returns it for this tab only", () => {
    saveThemeChoice("dark");
    expect(readThemeChoice()).toBe("dark");
    expect(localStorage).toHaveLength(0);
  });

  it("given an unknown stored value, when read, then there is no choice", () => {
    sessionStorage.setItem(STORAGE_KEY, "purple");
    expect(readThemeChoice()).toBeNull();
  });

  it("given a blocked storage, when read and saved, then no error is raised", () => {
    blockStorage();
    expect(readThemeChoice()).toBeNull();
    expect(() => saveThemeChoice("dark")).not.toThrow();
  });
});
