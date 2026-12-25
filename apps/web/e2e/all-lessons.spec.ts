import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";
import { arduinoLessons } from "@htw/renderer-3d/labs/learn-arduino/lessons";
import { electronicsLessons } from "@htw/renderer-3d/labs/electronics-101/lessons";

type Lesson = { id: string; title: { vi: string; en: string }; practiceType?: string };

const content = fileURLToPath(new URL("../../../content/", import.meta.url));
const lessons = readdirSync(content, { recursive: true, encoding: "utf8" })
  .filter((file) => /[\\/]lesson\.json$/.test(file))
  .map((file) => JSON.parse(readFileSync(join(content, file), "utf8")) as Lesson);
const labs = new Set([...electronicsLessons, ...arduinoLessons].map(item => item.lesson));

// One broad smoke per lesson: both locales render, the simulation mounts, nothing overflows or logs errors.
for (const lesson of lessons.filter(({ id }) => !labs.has(id))) {
  test(`${lesson.id} renders in both languages`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    for (const locale of ["vi", "en"] as const) {
      await page.goto(`/${locale}/lessons/${lesson.id}/`);
      await expect(page.getByRole("heading", { level: 1, name: lesson.title[locale] })).toBeVisible();
      if (lesson.practiceType === "quiz") {
        // Quick checks are questions only.
        await page.getByRole("tab", { name: locale === "vi" ? "Câu hỏi" : "Quiz" }).click();
        await expect(page.getByRole("tabpanel").getByRole("radio").first()).toBeVisible();
      } else {
        const simulation = page.getByRole("region", { name: locale === "vi" ? "Mô phỏng" : "Simulation", exact: true });
        // Some practice exercises and the resistor code reader are plain HTML controls.
        await expect(simulation.locator("svg, canvas, table, pre, .react-flow, button, input").first()).toBeVisible();
      }
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, "horizontal overflow").toBeLessThanOrEqual(1);
    }
    expect(errors).toEqual([]);
  });
}

// Loading a 3D lab takes many seconds: recovered-lessons.spec.ts loads each lab once and walks through its lessons.
test("every 3D lab lesson has a page in both languages", async ({ request }) => {
  const pages = lessons.filter(({ id }) => labs.has(id));
  expect(pages).toHaveLength(labs.size);
  for (const lesson of pages) {
    for (const locale of ["vi", "en"] as const) {
      const response = await request.get(`/${locale}/lessons/${lesson.id}/`);
      expect(response.ok(), lesson.id).toBe(true);
      expect((await response.text()).replaceAll("&amp;", "&").replaceAll("&#x27;", "'"))
        .toContain(`<title>${lesson.title[locale]} | How Things Work</title>`);
    }
  }
});
