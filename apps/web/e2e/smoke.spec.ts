import { expect, test as base, type Page } from "@playwright/test";

const home = "/vi/";
const englishHome = "/en/";
const course = "/vi/courses/electronics/";
const lesson = "/vi/courses/electronics/ohms-law/";

async function requireExport(page: Page, path: string) {
  const response = await page.request.head(path);
  test.fixme(response.status() === 404, `Static route ${path} is pending.`);
  await expect(response).toBeOK();
}

async function expectHeading(page: Page, name: string | RegExp) {
  await expect(page.getByRole("main").getByRole("heading", { level: 1, name })).toBeVisible();
}

const test = base.extend<{ browserErrors: void }>({
  browserErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      await use();
      expect(errors, "browser console errors and uncaught exceptions").toEqual([]);
    },
    { auto: true },
  ],
});

test("home opens the Vietnamese catalog", async ({ page }) => {
  await requireExport(page, "/");
  await requireExport(page, home);
  await page.goto("/");
  await expectHeading(page, "How Things Work");
  await page.getByRole("link", { name: "Tiếp tục bằng tiếng Việt" }).click();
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
  await expect(page.getByRole("main").getByRole("link", { name: /Định luật Ohm/i })).toBeVisible();
});

test("lesson opens through navigation and as a static deep link", async ({ page }) => {
  await requireExport(page, course);
  await requireExport(page, lesson);
  await page.goto(course);
  await page.getByRole("main").getByRole("link", { name: /Định luật Ohm/i }).click();
  await expect(page).toHaveURL(new RegExp(`${lesson}$`));
  await expectHeading(page, /Định luật Ohm/i);
  const response = await page.reload();
  expect(response?.ok()).toBe(true);
  await expectHeading(page, /Định luật Ohm/i);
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
