import { render, screen } from "@testing-library/react";
import { ScreenErrorBoundary } from "@/app/ScreenErrorBoundary";

function BrokenScreen(): never {
  throw new Error("render failure");
}

describe("ScreenErrorBoundary", () => {
  it("given a screen that fails to render, when it mounts, then announces the failure", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <ScreenErrorBoundary>
        <BrokenScreen />
      </ScreenErrorBoundary>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Não foi possível exibir esta tela.",
    );
  });
});
