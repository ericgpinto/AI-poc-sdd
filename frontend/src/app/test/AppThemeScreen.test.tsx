import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { AppRoutes } from "@/app/AppRoutes";
import { stubSystemTheme } from "@/theme/test/systemThemeStub";
import { currentTheme, resetThemeState } from "@/theme/test/themeState";

const screenStub = vi.hoisted(() => ({ render: (): null => null }));

vi.mock("@/athletes/views/AthletesView", () => ({
  default: () => screenStub.render(),
}));

const NEVER_LOADED = new Promise<never>(() => {});

function renderApp() {
  render(
    <MemoryRouter initialEntries={["/atletas"]}>
      <AppRoutes />
    </MemoryRouter>,
  );
  return userEvent.setup();
}

async function toggleToDark(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: "Ativar tema escuro" }));
  expect(currentTheme()).toBe("dark");
}

beforeEach(() => {
  resetThemeState();
  stubSystemTheme("light");
});

describe("theme button around a screen", () => {
  it("given a screen still loading, then the button works", async () => {
    screenStub.render = () => {
      throw NEVER_LOADED;
    };
    const user = renderApp();
    expect(await screen.findByText("Carregando tela…")).toBeVisible();
    await toggleToDark(user);
  });

  it("given a screen that fails to render, then the button works", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    screenStub.render = () => {
      throw new Error("render failure");
    };
    const user = renderApp();
    expect(await screen.findByRole("alert")).toBeVisible();
    await toggleToDark(user);
  });
});
