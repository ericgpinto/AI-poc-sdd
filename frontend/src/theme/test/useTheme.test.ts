import { act, renderHook } from "@testing-library/react";
import { useTheme } from "@/theme/hooks/useTheme";
import { stubSystemTheme } from "@/theme/test/systemThemeStub";
import {
  blockStorage,
  currentTheme,
  resetThemeState,
} from "@/theme/test/themeState";

function renderTheme() {
  const { result } = renderHook(() => useTheme());
  const toggle = () => act(() => result.current.toggleTheme());
  return { result, toggle };
}

beforeEach(resetThemeState);

describe("useTheme", () => {
  it("given no choice, when the system changes, then follows the system", () => {
    const system = stubSystemTheme("dark");
    const { result } = renderTheme();
    expect(result.current.theme).toBe("dark");
    act(() => system.change("light"));
    expect(result.current.theme).toBe("light");
    expect(currentTheme()).toBe("light");
  });

  it("given a choice, when the system changes, then keeps the choice", () => {
    const system = stubSystemTheme("dark");
    const { result, toggle } = renderTheme();
    toggle();
    act(() => system.change("light"));
    act(() => system.change("dark"));
    expect(result.current.theme).toBe("light");
    expect(currentTheme()).toBe("light");
  });

  it("given the light theme, when toggled twice, then goes to dark and back", () => {
    stubSystemTheme("light");
    const { result, toggle } = renderTheme();
    toggle();
    expect(result.current.theme).toBe("dark");
    expect(currentTheme()).toBe("dark");
    toggle();
    expect(result.current.theme).toBe("light");
    expect(currentTheme()).toBe("light");
  });

  it("given a blocked storage, when toggled, then still switches the theme", () => {
    stubSystemTheme("light");
    blockStorage();
    const { result, toggle } = renderTheme();
    toggle();
    expect(result.current.theme).toBe("dark");
    toggle();
    expect(result.current.theme).toBe("light");
  });
});
