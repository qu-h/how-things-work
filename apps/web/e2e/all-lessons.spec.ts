import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";

type Lesson = { id: string; title: { vi: string; en: string } };

const content = fileURLToPath(new URL("../../../content/", import.meta.url));
const lessons = readdirSync(content, { recursive: true, encoding: "utf8" })
  .filter((file) => /[\\/]lesson\.json$/.test(file))
  .map((file) => JSON.parse(readFileSync(join(content, file), "utf8")) as Lesson);

// One broad smoke per lesson: both locales render, the simulation mounts, nothing overflows or logs errors.
for (const lesson of lessons) {
  test(`${lesson.id} renders its simulation in both languages`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    for (const locale of ["vi", "en"] as const) {
      await page.goto(`/${locale}/lessons/${lesson.id}/`);
      await expect(page.getByRole("heading", { level: 1, name: lesson.title[locale] })).toBeVisible();
      const simulation = page.getByRole("region", { name: locale === "vi" ? "Mô phỏng" : "Simulation", exact: true });
      await expect(simulation.locator("svg, canvas, table, pre, .react-flow").first()).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, "horizontal overflow").toBeLessThanOrEqual(1);
    }
    expect(errors).toEqual([]);
  });
}
