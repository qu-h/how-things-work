import type { Page } from "@playwright/test";
import { expect, test } from "./browser-test";

// Lessons without a recovered player use the shared lesson frame; the piston lesson stands for them.
async function reading(page: Page, degrees: number, x: string) {
  await expect(page.getByText(`${degrees}° · x = ${x} mm`, { exact: true })).toBeVisible();
}

async function openLesson(page: Page, locale: "vi" | "en") {
  await page.goto(`/${locale}/lessons/piston/`);
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
  await expect(page.getByRole("heading", {
    level: 1, name: locale === "vi" ? "Tay quay và con trượt" : "Slider-crank mechanism",
  })).toBeVisible();
  await reading(page, 0, locale === "vi" ? "130,00" : "130.00");
}

test("keyboard changes the reading and resets defaults", async ({ page }) => {
  await openLesson(page, "en");
  await page.getByRole("tab", { name: "Controls" }).press("Enter");
  const radius = page.getByRole("slider", { name: "Crank radius" });
  const rod = page.getByRole("slider", { name: "Rod length" });
  await radius.press("ArrowRight");
  await reading(page, 0, "135.00");
  await rod.press("Home");
  await expect(rod).toHaveAttribute("aria-valuenow", "80");
  await reading(page, 0, "115.00");
  await page.getByRole("tabpanel").getByRole("button", { name: "Reset", exact: true }).press("Enter");
  await expect(radius).toHaveAttribute("aria-valuenow", "30");
  await expect(rod).toHaveAttribute("aria-valuenow", "100");
  await reading(page, 0, "130.00");
});

test("Vietnamese quiz feedback, bookmark, completion and step survive reload", async ({ page }) => {
  await openLesson(page, "vi");
  const controls = page.getByRole("tab", { name: "Điều khiển" });
  const quiz = page.getByRole("tab", { name: "Câu hỏi" });
  await controls.click();
  await page.getByRole("button", { name: "Bước sau" }).click();
  await page.getByRole("button", { name: /Lưu bài/ }).click();
  await quiz.click();
  await page.getByRole("radio", { name: "60 mm", exact: true }).check();
  await expect(page.getByText("Chính xác!")).toBeVisible();
  await expect(page.getByText(/tức 60 mm/)).toBeVisible();
  await page.getByRole("button", { name: "Đánh dấu hoàn thành" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: /Đã lưu/ })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: /Đã hoàn thành/ })).toHaveAttribute("aria-pressed", "true");
  await controls.click();
  await expect(page.getByText("Bước 2/4")).toBeVisible();
  await quiz.click();
  await expect(page.getByText("Điểm đã lưu · 1/3")).toBeVisible();
});

test("narrow layout stacks resources below the simulation and exposes all panels", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openLesson(page, "vi");
  const simulation = page.getByRole("region", { name: "Mô phỏng" });
  const bottom = await simulation.evaluate(el => el.getBoundingClientRect().bottom);
  expect(await page.getByRole("tablist").evaluate(el => el.getBoundingClientRect().top))
    .toBeGreaterThanOrEqual(bottom);
  for (const name of ["Tổng quan", "Lý thuyết", "Điều khiển", "Câu hỏi"]) {
    const tab = page.getByRole("tab", { name });
    await tab.click();
    await expect(tab).toBeInViewport();
    await expect(tab).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("tabpanel", { name })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test("client navigation stops lesson frame callbacks", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    const native = window.requestAnimationFrame.bind(window);
    let inherited = false;
    let calls = 0;
    window.requestAnimationFrame = callback => {
      const lesson = inherited || location.pathname === "/en/lessons/piston/";
      return native(time => {
        inherited = lesson;
        if (lesson) calls++;
        try { callback(time); } finally { inherited = false; }
      });
    };
    Object.assign(window, {
      frameProbe: async (frames: number) => {
        for (let i = 0; i < frames; i++) await new Promise(resolve => native(resolve));
        return calls;
      },
    });
  });
  await openLesson(page, "en");
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await expect(page.getByRole("button", { name: "Pause", exact: true })).toBeVisible();
  // Keep the original document handle so a full reload cannot silently reset the counter.
  const probe = await page.evaluateHandle(() =>
    (window as Window & typeof globalThis & { frameProbe: (n: number) => Promise<number> }).frameProbe);
  const before = await probe.evaluate(read => read(0));
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(resolve)));
  expect(await probe.evaluate(read => read(0))).toBeGreaterThan(before);
  await page.getByRole("banner").getByRole("link", { name: "How Things Work" }).click();
  await expect(page).toHaveURL(/\/en\/$/);
  const settled = await probe.evaluate(read => read(2));
  expect(await probe.evaluate(read => read(8))).toBe(settled);
});
