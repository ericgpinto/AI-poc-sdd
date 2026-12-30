import { randomUUID } from "node:crypto";
import {
  expect,
  test as base,
  type APIRequestContext,
  type Response,
} from "@playwright/test";

const ATHLETES_API = "/api/athletes";
const CREATED_STATUS = 201;
const REMOVAL_STATUSES = [204, 404];
const SHORT_ID_LENGTH = 8;
const DEFAULT_POSITION = "MIDFIELDER";
const REGISTRATION_ZONE = "America/Sao_Paulo";

export interface AthleteSeeder {
  register: (name: string, rating?: number) => Promise<void>;
}

export function uniqueName(title: string) {
  return `E2E ${title} ${randomUUID().slice(0, SHORT_ID_LENGTH)}`;
}

export function todayInSaoPaulo() {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: REGISTRATION_ZONE,
    dateStyle: "short",
  }).format(new Date());
}

function isRegistration(response: Response) {
  const { pathname } = new URL(response.url());
  const isPost = response.request().method() === "POST";
  const isCreated = response.status() === CREATED_STATUS;
  return pathname === ATHLETES_API && isPost && isCreated;
}

async function readId(response: { json: () => Promise<unknown> }) {
  const { id } = (await response.json()) as { id: string };
  return id;
}

async function remove(request: APIRequestContext, id: string) {
  const response = await request.delete(`${ATHLETES_API}/${id}`);
  expect(REMOVAL_STATUSES).toContain(response.status());
}

export const test = base.extend<{ athletes: AthleteSeeder }>({
  athletes: [
    async ({ page, request }, use) => {
      const created: Promise<string>[] = [];
      page.on("response", (response) => {
        if (isRegistration(response)) created.push(readId(response));
      });
      await use({
        register: async (name, rating) => {
          const data = { name, position: DEFAULT_POSITION, rating };
          const response = await request.post(ATHLETES_API, { data });
          expect(response.status()).toBe(CREATED_STATUS);
          created.push(readId(response));
        },
      });
      const ids = await Promise.all(created);
      await Promise.all(ids.map((id) => remove(request, id)));
    },
    { auto: true },
  ],
});
