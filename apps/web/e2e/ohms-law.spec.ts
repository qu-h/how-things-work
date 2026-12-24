import type { Page } from "@playwright/test";
import { expect, test } from "./browser-test";

async function readings(page: Page, current: string, power: string) {
  await expect(page.getByText(`I = ${current} mA`, { exact: true })).toBeVisible();
  await expect(page.getByText(`P = ${power} W`, { exact: true })).toBeVisible();
}

async function openLesson(page: Page, locale: "vi" | "en") {
  await page.goto(`/${locale}/lessons/ohms-law/`);
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
  await expect(page.getByRole("heading", {
    level: 1, name: locale === "vi" ? "Định luật Ohm" : "Ohm's Law",
  })).toBeVisible();
  await readings(page, "50", locale === "vi" ? "0,25" : "0.25");
}

test("keyboard changes both readings, opens the circuit and resets defaults", async ({ page }) => {
  await openLesson(page, "en");
  await page.getByRole("tab", { name: "Controls" }).press("Enter");
  const voltage = page.getByRole("slider", { name: "Source voltage" });
  const resistance = page.getByRole("slider", { name: "Resistance" });
  const circuit = page.getByRole("switch", { name: "Close switch" });
  await voltage.press("ArrowRight");
  await readings(page, "60", "0.36");
  await resistance.press("Home");
  await expect(resistance).toHaveAttribute("aria-valuenow", "10");
  await readings(page, "600", "3.6");
  await circuit.press("Space");
  await readings(page, "0", "0");
  await page.getByRole("button", { name: "Reset", exact: true }).press("Enter");
  await expect(voltage).toHaveAttribute("aria-valuenow", "5");
  await expect(resistance).toHaveAttribute("aria-valuenow", "100");
  await expect(circuit).toBeChecked();
  await readings(page, "50", "0.25");
});

test("Vietnamese quiz feedback, bookmark, completion and step survive reload", async ({ page }) => {
  await openLesson(page, "vi");
  const controls = page.getByRole("tab", { name: "Điều khiển" });
  const quiz = page.getByRole("tab", { name: "Câu hỏi" });
  await controls.click();
  await page.getByRole("button", { name: "Bước sau" }).click();
  await page.getByRole("button", { name: /Lưu bài/ }).click();
  await quiz.click();
  await page.getByRole("radio", { name: "50 mA và 0,25 W" }).check();
  await expect(page.getByText("Chính xác!")).toBeVisible();
  await expect(page.getByText(/I = 5\/100/)).toBeVisible();
  await page.getByRole("button", { name: "Đánh dấu hoàn thành" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: /Đã lưu/ })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: /Đã hoàn thành/ })).toHaveAttribute("aria-pressed", "true");
  await controls.click();
  await expect(page.getByText("Bước 2/4")).toBeVisible();
  await quiz.click();
  await expect(page.getByText("Điểm đã lưu · 1/3")).toBeVisible();
});

test("narrow layout stacks resources below the circuit and exposes all panels", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openLesson(page, "vi");
  const circuit = page.getByRole("region", { name: "Mô phỏng" });
  const bottom = await circuit.evaluate(el => el.getBoundingClientRect().bottom);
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

test("client navigation removes SVG motion and stops lesson frame callbacks", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    const native = window.requestAnimationFrame.bind(window);
    let inherited = false;
    let calls = 0;
    window.requestAnimationFrame = callback => {
      const lesson = inherited || location.pathname === "/en/lessons/ohms-law/";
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
  const motion = page.locator('svg animate[attributeName="stroke-dashoffset"]');
  await expect(motion.first()).toBeAttached();
  // Keep the original document handle so a full reload cannot silently reset the counter.
  const probe = await page.evaluateHandle(() =>
    (window as Window & typeof globalThis & { frameProbe: (n: number) => Promise<number> }).frameProbe);
  const before = await probe.evaluate(read => read(0));
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(resolve)));
  expect(await probe.evaluate(read => read(0))).toBeGreaterThan(before);
  await page.getByRole("banner").getByRole("link", { name: "How Things Work" }).click();
  await expect(page).toHaveURL(/\/en\/$/);
  await expect(motion).toHaveCount(0);
  const settled = await probe.evaluate(read => read(2));
  expect(await probe.evaluate(read => read(8))).toBe(settled);
});
