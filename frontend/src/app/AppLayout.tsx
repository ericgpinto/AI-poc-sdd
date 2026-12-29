import { NavLink, Outlet } from "react-router";
import { ATHLETES_PATH } from "@/app/paths";

const APP_NAME = "SDD Finance";
const LINK_CLASSES =
  "inline-flex min-h-11 items-center rounded-lg px-4 text-sm font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 aria-[current=page]:bg-emerald-800 aria-[current=page]:text-white";

export function AppLayout() {
  return (
    <div className="min-h-dvh bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <span className="text-lg font-semibold tracking-tight">
            {APP_NAME}
          </span>
          <nav aria-label="Principal">
            <NavLink to={ATHLETES_PATH} className={LINK_CLASSES}>
              Atletas
            </NavLink>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
