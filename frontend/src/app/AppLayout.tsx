import { NavLink, Outlet } from "react-router";
import { ATHLETES_PATH } from "@/app/paths";
import { ThemeToggle } from "@/theme/components/ThemeToggle";

const APP_NAME = "SDD Finance";
const LINK_CLASSES =
  "inline-flex min-h-11 items-center rounded-lg px-4 text-sm font-medium text-ink-soft hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus aria-[current=page]:bg-accent aria-[current=page]:text-white";

export function AppLayout() {
  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <span className="text-lg font-semibold tracking-tight">
            {APP_NAME}
          </span>
          <div className="flex items-center gap-2">
            <nav aria-label="Principal">
              <NavLink to={ATHLETES_PATH} className={LINK_CLASSES}>
                Atletas
              </NavLink>
            </nav>
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
