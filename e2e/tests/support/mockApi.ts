import type { Page, Route } from "@playwright/test";

const ATHLETES_REQUESTS = /\/api\/athletes(\/|\?|$)/;
const SCREEN_MODULE = "**/athletes/views/AthletesView.tsx*";
const CREATED_STATUS = 201;
const NOT_FOUND_STATUS = 404;
const UNAVAILABLE_STATUS = 503;
const TOTAL_ATHLETES = 11;

export const SAMPLE = {
  id: "5b0c6f7e-2a4d-4d0e-9f38-1c2a7d9e4b11",
  name: "Ana Lima",
  position: "GOALKEEPER",
  rating: null,
  registeredOn: "2026-03-15",
};

const LIST = {
  content: [SAMPLE],
  page: 0,
  size: 10,
  totalElements: TOTAL_ATHLETES,
  totalPages: 2,
};
const EMPTY = { ...LIST, content: [], totalElements: 0, totalPages: 0 };
const UNRATED = { ...SAMPLE, id: "0c9d3b52-77a1-4b7e-8a55-6f2f1e0b9d34" };
const RATED = { ...LIST, content: [{ ...SAMPLE, rating: 8.5 }, UNRATED] };

type Handler = (route: Route) => Promise<void> | void;

function serve(page: Page, onRead: Handler, onWrite: Handler) {
  return page.route(ATHLETES_REQUESTS, (route) => {
    const isRead = route.request().method() === "GET";
    return isRead ? onRead(route) : onWrite(route);
  });
}

const fail: Handler = (route) => route.fulfill({ status: UNAVAILABLE_STATUS });
const listed: Handler = (route) => route.fulfill({ json: LIST });

export const API = {
  list: (page: Page) => serve(page, listed, fail),
  rated: (page: Page) =>
    serve(page, (route) => route.fulfill({ json: RATED }), fail),
  empty: (page: Page) =>
    serve(page, (route) => route.fulfill({ json: EMPTY }), fail),
  pending: (page: Page) => serve(page, () => {}, fail),
  unavailable: (page: Page) => serve(page, fail, fail),
  saving: (page: Page) =>
    serve(page, listed, (route) =>
      route.fulfill({ status: CREATED_STATUS, json: SAMPLE }),
    ),
  missing: (page: Page) =>
    serve(page, listed, (route) => route.fulfill({ status: NOT_FOUND_STATUS })),
};

export function holdScreen(page: Page) {
  return page.route(SCREEN_MODULE, () => {});
}

export function breakScreen(page: Page) {
  return page.route(SCREEN_MODULE, (route) => route.abort());
}
