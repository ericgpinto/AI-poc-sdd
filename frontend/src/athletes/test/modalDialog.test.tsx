import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ModalDialog } from "@/athletes/components/ModalDialog";
import { useAthleteDialogs } from "@/athletes/hooks/useAthleteDialogs";
import { button } from "@/athletes/test/athleteFormDriver";

interface HarnessProps {
  isBusy?: boolean;
  onClose: () => void;
}

function Harness({ isBusy, onClose }: HarnessProps) {
  const dialogs = useAthleteDialogs();
  const close = () => {
    onClose();
    dialogs.close();
  };
  return (
    <>
      <button
        type="button"
        onClick={(event) => dialogs.openCreate(event.currentTarget)}
      >
        Abrir
      </button>
      {dialogs.dialog.kind === "create" && (
        <ModalDialog title="Novo atleta" isBusy={isBusy} onClose={close}>
          <input aria-label="Nome" />
        </ModalDialog>
      )}
    </>
  );
}

async function openAndPressEscape(isBusy: boolean) {
  const onClose = vi.fn();
  const user = userEvent.setup();
  render(<Harness isBusy={isBusy} onClose={onClose} />);
  await user.click(button("Abrir"));
  await user.keyboard("{Escape}");
  return onClose;
}

async function openAndCloseNatively(isBusy: boolean) {
  const onClose = vi.fn();
  const user = userEvent.setup();
  render(<Harness isBusy={isBusy} onClose={onClose} />);
  await user.click(button("Abrir"));
  act(() => screen.getByRole<HTMLDialogElement>("dialog").close());
  return onClose;
}

describe("ModalDialog", () => {
  it("given an open dialog, when Esc is pressed, then closes and focuses the trigger", async () => {
    const onClose = await openAndPressEscape(false);
    expect(onClose).toHaveBeenCalledOnce();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(button("Abrir")).toHaveFocus();
  });

  it("given a busy dialog, when Esc is pressed, then stays open", async () => {
    const onClose = await openAndPressEscape(true);
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toHaveAccessibleName("Novo atleta");
  });

  it("given a busy dialog, when the browser closes it anyway, then reopens it", async () => {
    const onClose = await openAndCloseNatively(true);
    expect(await screen.findByRole("dialog")).toHaveAttribute("open");
    expect(onClose).not.toHaveBeenCalled();
  });

  it("given an idle dialog, when the browser closes it, then reports the closing", async () => {
    const onClose = await openAndCloseNatively(false);
    await vi.waitFor(() => expect(onClose).toHaveBeenCalledOnce());
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
