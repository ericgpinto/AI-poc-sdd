import "@testing-library/jest-dom/vitest";

const FOCUSABLE_SELECTOR = "input, select, textarea, button";

function showModal(this: HTMLDialogElement) {
  this.open = true;
  this.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)?.focus();
}

function close(this: HTMLDialogElement) {
  if (!this.open) return;
  this.open = false;
  this.dispatchEvent(new Event("close"));
}

function cancelOnEscape(event: KeyboardEvent) {
  if (event.key !== "Escape" || event.defaultPrevented) return;
  if (!(event.target instanceof Element)) return;
  const dialog = event.target.closest<HTMLDialogElement>("dialog[open]");
  if (dialog?.dispatchEvent(new Event("cancel", { cancelable: true }))) {
    dialog.close();
  }
}

HTMLDialogElement.prototype.showModal ??= showModal;
HTMLDialogElement.prototype.close ??= close;
window.addEventListener("keydown", cancelOnEscape);
