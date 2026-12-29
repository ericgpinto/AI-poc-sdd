import { renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter, useLocation, useNavigationType } from "react-router";

export function renderWithRouter<T>(hook: () => T, address = "/atletas") {
  function Wrapper({ children }: { children: ReactNode }) {
    return <MemoryRouter initialEntries={[address]}>{children}</MemoryRouter>;
  }
  return renderHook(
    () => ({
      current: hook(),
      search: useLocation().search,
      navigationType: useNavigationType(),
    }),
    { wrapper: Wrapper },
  );
}
