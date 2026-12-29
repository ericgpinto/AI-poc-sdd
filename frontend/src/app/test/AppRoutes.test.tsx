import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { App } from "@/app/App";
import { AppRoutes } from "@/app/AppRoutes";
import { athletesService } from "@/athletes/services/athletesService";

vi.mock("@/athletes/services/athletesService");

beforeEach(() => {
  vi.mocked(athletesService.list).mockReturnValue(new Promise(() => {}));
});

function findScreenTitle() {
  return screen.findByRole("heading", { level: 1, name: "Atletas" });
}

function menuLink() {
  return screen.getByRole("link", { name: "Atletas" });
}

describe("application shell", () => {
  it("given the root address, when the app opens, then redirects to the athletes screen", async () => {
    window.history.replaceState(null, "", "/");
    render(<App />);
    expect(await findScreenTitle()).toBeVisible();
    expect(window.location.pathname).toBe("/atletas");
    expect(menuLink()).toHaveAttribute("aria-current", "page");
  });

  it("given the athletes address, when the menu link is used, then shows the athletes screen", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/atletas"]}>
        <AppRoutes />
      </MemoryRouter>,
    );
    await user.click(menuLink());
    expect(await findScreenTitle()).toBeVisible();
    expect(screen.getByRole("navigation", { name: "Principal" })).toBeVisible();
    expect(menuLink()).toHaveAttribute("aria-current", "page");
  });
});
