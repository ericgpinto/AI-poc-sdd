import { act, fireEvent, render, screen } from "@testing-library/react";
import { StatusMessage } from "@/athletes/components/StatusMessage";
import {
  STATUS_MESSAGE_DURATION_MS,
  useStatusMessage,
} from "@/athletes/hooks/useStatusMessage";

function Harness() {
  const { message, announceSuccess, announceError } = useStatusMessage();
  return (
    <>
      <button type="button" onClick={() => announceSuccess("Salvo.")}>
        sucesso
      </button>
      <button type="button" onClick={() => announceError("Falhou.")}>
        erro
      </button>
      <StatusMessage message={message} />
    </>
  );
}

function announce(kind: "sucesso" | "erro") {
  render(<Harness />);
  fireEvent.click(screen.getByRole("button", { name: kind }));
}

function elapse(milliseconds: number) {
  act(() => vi.advanceTimersByTime(milliseconds));
}

describe("StatusMessage", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("given a success, then announces it as status only", () => {
    announce("sucesso");
    expect(screen.getByRole("status")).toHaveTextContent("Salvo.");
    expect(screen.getByRole("alert")).toBeEmptyDOMElement();
  });

  it("given an error, then announces it as alert only", () => {
    announce("erro");
    expect(screen.getByRole("alert")).toHaveTextContent("Falhou.");
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("given a message, when its time is over, then removes it", () => {
    announce("sucesso");
    elapse(STATUS_MESSAGE_DURATION_MS - 1);
    expect(screen.getByRole("status")).toHaveTextContent("Salvo.");
    elapse(1);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("given the same message again, then adds it anew so it is announced", () => {
    announce("sucesso");
    const region = screen.getByRole("status");
    const first = region.firstChild;
    fireEvent.click(screen.getByRole("button", { name: "sucesso" }));
    expect(region).toHaveTextContent("Salvo.");
    expect(region.firstChild).not.toBe(first);
  });
});
