import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { AppRoutes } from "@/app/AppRoutes";
import { athletesService } from "@/athletes/services/athletesService";
import { numberedPage } from "@/athletes/test/athleteFixtures";
import { stubSystemTheme } from "@/theme/test/systemThemeStub";
import { currentTheme, resetThemeState } from "@/theme/test/themeState";

vi.mock("@/athletes/services/athletesService");

const TOTAL_ATHLETES = 25;

function renderApp() {
  render(
    <MemoryRouter initialEntries={["/atletas"]}>
      <AppRoutes />
    </MemoryRouter>,
  );
  return userEvent.setup();
}

function button(name: string) {
  return screen.getByRole("button", { name });
}

function rowNames() {
  return screen.getAllByRole("row").map((row) => row.textContent);
}

beforeEach(() => {
  resetThemeState();
  vi.mocked(athletesService.list).mockImplementation(async (page) =>
    numberedPage(page, TOTAL_ATHLETES),
  );
});

describe("theme inside the application", () => {
  it("given a failed list, when the button is used, then the theme changes", async () => {
    stubSystemTheme("light");
    vi.mocked(athletesService.list).mockRejectedValue(new Error("down"));
    const user = renderApp();
    expect(await screen.findByRole("alert")).toBeVisible();
    await user.click(button("Ativar tema escuro"));
    expect(currentTheme()).toBe("dark");
    expect(button("Ativar tema claro")).toBeVisible();
  });

  it("given the second page, when the theme changes, then keeps page, athletes and focus", async () => {
    stubSystemTheme("light");
    const user = renderApp();
    await user.click(await screen.findByRole("button", { name: "Próxima" }));
    await screen.findByText("Atleta 11");
    const rows = rowNames();
    const calls = vi.mocked(athletesService.list).mock.calls.length;
    await user.click(button("Ativar tema escuro"));
    expect(screen.getByText("Página 2 de 3")).toBeVisible();
    expect(rowNames()).toEqual(rows);
    expect(button("Ativar tema claro")).toHaveFocus();
    expect(athletesService.list).toHaveBeenCalledTimes(calls);
  });

  it("given a filled form, when the system changes, then keeps the form", async () => {
    const system = stubSystemTheme("light");
    const user = renderApp();
    await user.click(
      await screen.findByRole("button", { name: "Novo atleta" }),
    );
    const name = screen.getByRole("textbox", { name: "Nome" });
    await user.type(name, "Ana Lima");
    act(() => system.change("dark"));
    expect(screen.getByRole("dialog", { name: "Novo atleta" })).toBeVisible();
    expect(name).toHaveValue("Ana Lima");
    expect(currentTheme()).toBe("dark");
  });
});
