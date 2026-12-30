import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { MoonIcon } from "@/theme/components/MoonIcon";
import { SunIcon } from "@/theme/components/SunIcon";
import { ThemeToggle } from "@/theme/components/ThemeToggle";
import { stubSystemTheme } from "@/theme/test/systemThemeStub";
import { currentTheme, resetThemeState } from "@/theme/test/themeState";

function renderToggle() {
  const { container } = render(<ThemeToggle />);
  const icon = () => container.querySelector("svg");
  return { user: userEvent.setup(), icon, button: screen.getByRole("button") };
}

function drawingOf(icon: ReactElement) {
  return render(icon).container.innerHTML;
}

beforeEach(() => {
  resetThemeState();
  stubSystemTheme("light");
});

describe("ThemeToggle", () => {
  it("given each theme, then the button name describes the other one", async () => {
    const { user, icon, button } = renderToggle();
    expect(button).toHaveAccessibleName("Ativar tema escuro");
    expect(icon()).toHaveAttribute("aria-hidden", "true");
    await user.click(button);
    expect(button).toHaveAccessibleName("Ativar tema claro");
    expect(icon()).toHaveAttribute("aria-hidden", "true");
  });

  it("given each theme, then the icon shows the theme to be activated", async () => {
    const moon = drawingOf(<MoonIcon />);
    const sun = drawingOf(<SunIcon />);
    const { user, button } = renderToggle();
    expect(button.innerHTML).toBe(moon);
    await user.click(button);
    expect(button.innerHTML).toBe(sun);
  });

  it("given the keyboard, when Enter and Space are used, then toggles and keeps the focus", async () => {
    const { user, button } = renderToggle();
    await user.tab();
    await user.keyboard("{Enter}");
    expect(currentTheme()).toBe("dark");
    expect(button).toHaveFocus();
    await user.keyboard(" ");
    expect(currentTheme()).toBe("light");
    expect(button).toHaveFocus();
  });
});
