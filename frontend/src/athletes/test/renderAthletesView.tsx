import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import AthletesView from "@/athletes/views/AthletesView";

export function renderAthletesView(address = "/atletas") {
  return render(
    <MemoryRouter initialEntries={[address]}>
      <AthletesView />
    </MemoryRouter>,
  );
}
