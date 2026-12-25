import type { Page } from "@playwright/test";
import { expect, test } from "./browser-test";

const home = "/vi/";
const englishHome = "/en/";
const course = "/vi/courses/electronics/";
const lesson = "/vi/lessons/ohms-law/";

async function requireExport(page: Page, path: string) {
  const response = await page.request.head(path);
  await expect(response).toBeOK();
}

async function expectHeading(page: Page, name: string | RegExp) {
  await expect(page.getByRole("main").getByRole("heading", { level: 1, name })).toBeVisible();
}

test("home opens the Vietnamese catalog", async ({ page }) => {
  await requireExport(page, "/");
  await requireExport(page, home);
  await page.goto("/", { waitUntil: "commit" });
  await expect(page).toHaveURL(/\/vi\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "vi");
  await expect(page.getByRole("main").getByRole("link", { name: /Điện tử/ })).toBeVisible();
});

test("course is reachable from the catalog", async ({ page }) => {
  await requireExport(page, home);
  await requireExport(page, course);
  await page.goto(home);
  await page.getByRole("main").getByRole("link", { name: /Điện tử/ }).click();
  await expect(page).toHaveURL(new RegExp(`${course}$`));
  await expectHeading(page, /Điện tử/);
  await expect(page.getByRole("main").getByRole("link", { name: /Vôn, ampe & ôm/ })).toBeVisible();
});

test("lesson opens through navigation and as a static deep link", async ({ page }) => {
  await requireExport(page, course);
  await requireExport(page, lesson);
  await page.goto(course);
  await page.getByRole("main").getByRole("link", { name: /Vôn, ampe & ôm/ }).click();
  await expect(page).toHaveURL(new RegExp(`${lesson}$`));
  await expect(page).toHaveTitle(/Vôn, ampe & ôm/);
  await expect(page.locator(".lab #app")).toBeAttached();
  const response = await page.reload();
  expect(response?.ok()).toBe(true);
  await expect(page).toHaveTitle(/Vôn, ampe & ôm/);
  await expect(page.locator(".lab #app")).toBeAttached();
});

test("locale switch translates the catalog and marks the active language", async ({ page }) => {
  await requireExport(page, home);
  await requireExport(page, englishHome);
  await page.goto(home);
  await page.getByRole("link", { name: "English", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("link", { name: "English", exact: true })).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("main").getByRole("link", { name: /Electronics/ })).toBeVisible();
  await page.getByRole("link", { name: "Tiếng Việt", exact: true }).click();
  await expect(page).toHaveURL(/\/vi\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "vi");
});

test("theme changes with the keyboard and persists after reload", async ({ page }) => {
  await requireExport(page, englishHome);
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto(englishHome);
  const toggle = page.getByRole("button", { name: "Dark mode" });
  const html = page.locator("html");
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect(html).not.toHaveClass(/\bdark\b/);
  await toggle.press("Enter");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(html).toHaveClass(/\bdark\b/);
  await page.reload();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(html).toHaveClass(/\bdark\b/);
});
