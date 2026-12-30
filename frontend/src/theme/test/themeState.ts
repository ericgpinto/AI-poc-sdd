export const STORAGE_KEY = "sdd-finance:theme";

export function resetThemeState() {
  sessionStorage.clear();
  document.documentElement.removeAttribute("data-theme");
}

export function currentTheme() {
  return document.documentElement.getAttribute("data-theme");
}

export function blockStorage() {
  vi.spyOn(window, "sessionStorage", "get").mockImplementation(() => {
    throw new DOMException("Storage is blocked", "SecurityError");
  });
}
