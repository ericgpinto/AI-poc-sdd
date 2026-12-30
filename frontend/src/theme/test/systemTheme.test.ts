import {
  readSystemTheme,
  subscribeToSystemTheme,
} from "@/theme/lib/systemTheme";
import { stubSystemTheme } from "@/theme/test/systemThemeStub";

describe("system theme", () => {
  it.each([
    ["dark", "dark"],
    ["light", "light"],
    ["no-preference", "light"],
  ] as const)(
    "given the %s preference, when read, then returns %s",
    (preference, theme) => {
      stubSystemTheme(preference);
      expect(readSystemTheme()).toBe(theme);
    },
  );

  it("given a subscription, when the system changes, then notifies until cancelled", () => {
    const system = stubSystemTheme("light");
    const onChange = vi.fn();
    const unsubscribe = subscribeToSystemTheme(onChange);
    system.change("dark");
    unsubscribe();
    system.change("light");
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
