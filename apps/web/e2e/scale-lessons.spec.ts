import { expect, test } from "./browser-test";

const lesson = "/vi/lessons/sql-nosql/";

test("a Designed to Scale lesson keeps the source text, steps and diagram", async ({ page }) => {
  await page.goto(lesson);
  await expect(page.getByRole("heading", { level: 1, name: "SQL hay NoSQL" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Dữ liệu trong bảng" })).toBeVisible();
  await expect(page.locator(".timeline__steps li")).toHaveCount(10);
  await expect(page.locator(".stage-svg .ent:not(.ent--panel)")).toHaveCount(3);
  await page.locator("#next").click();
  await expect(page).toHaveURL(/\?step=transfer$/);
  await expect(page.getByRole("heading", { level: 2, name: "Tất cả hoặc không gì cả: giao dịch" })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole("heading", { level: 2, name: "Dữ liệu trong bảng" })).toBeVisible();
});

test("the player opens deep links, other lessons and the other language", async ({ page }) => {
  await page.goto(`${lesson}?step=cost`);
  await expect(page.getByRole("heading", { level: 2, name: "NoSQL đánh đổi những gì" })).toBeVisible();
  await expect(page.locator(".guide__content:not(.guide__ghost) table.compare tbody tr")).toHaveCount(4);
  await page.keyboard.press("Control+k");
  await page.locator(".sx__input").fill("sharding");
  await page.locator(".sx__item").first().click();
  await expect(page).toHaveURL(/\/vi\/lessons\/sharding\//);
  await expect(page.getByRole("heading", { level: 1, name: "Sharding" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "Sharding" })).toBeVisible();
  await page.evaluate(() => document.querySelector<HTMLAnchorElement>('[data-lang="en"]')!.click());
  await expect(page).toHaveURL(/\/en\/lessons\/sharding\//);
  await expect(page.locator(".crumb")).toContainText("Data & Storage");
});

test("finishing a lesson is saved and leads to the next one", async ({ page }) => {
  await page.goto(`${lesson}?step=recap`);
  await expect(page.locator('.lesson[data-lesson="sql-nosql"] .lesson__mark--done')).toHaveCount(1);
  await page.locator("#next").click();
  await expect(page).toHaveURL(/\/vi\/lessons\/indexes\/$/);
  await page.reload();
  await expect(page.locator('.lesson[data-lesson="sql-nosql"] .lesson__mark--done')).toHaveCount(1);
});
