import { expect, test } from "@playwright/test";

const APP_ROOT_ID = "root";

test("given the app is running, when the home page opens, then the app is rendered", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator(`#${APP_ROOT_ID}`)).not.toBeEmpty();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});
