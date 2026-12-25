import type { Page } from "@playwright/test";
import { arduinoLessons } from "@htw/renderer-3d/labs/learn-arduino/lessons";
import { electronicsLessons } from "@htw/renderer-3d/labs/electronics-101/lessons";
import { expect, test } from "./browser-test";

// Recording a 3D canvas on software WebGL overloads the machine and times out other tests.
test.use({ trace: "off" });

async function labReady(page: Page) {
  await expect(page.locator("#app:not([inert]) #board-canvas")).toBeVisible({ timeout: 50_000 });
}

test("a Well-Kept Secrets lesson keeps the source steps, language and progress", async ({ page }) => {
  await page.goto("/vi/lessons/tls-handshake/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator(".timeline__steps li")).toHaveCount(13);
  const first = await page.locator(".guide__content:not(.guide__ghost) h2").innerText();
  await page.locator("#next").click();
  await expect(page).toHaveURL(/\?step=/);
  await expect(page.locator(".guide__content:not(.guide__ghost) h2")).not.toHaveText(first);
  const step = new URL(page.url()).search;
  await page.evaluate(() => document.querySelector<HTMLAnchorElement>('[data-lang="en"]')!.click());
  await expect(page).toHaveURL(url => url.pathname === "/en/lessons/tls-handshake/" && url.search === step);
  await expect(page.locator(".timeline__steps li")).toHaveCount(13);
});

for (const lab of [
  { name: "Electronics 101", first: "ohms-law", next: "circuit-types" },
  { name: "Learn Arduino", first: "arduino-blink", next: "arduino-button" },
]) {
  test(`${lab.name} opens, moves between lessons and switches language`, async ({ page }) => {
    test.setTimeout(150_000);
    await page.goto(`/vi/lessons/${lab.first}/`);
    await labReady(page);
    const info = page.locator(".info-content");
    await expect(info).not.toBeEmpty();
    const text = await info.innerText();
    await page.keyboard.press("]");
    await expect(page).toHaveURL(new RegExp(`/vi/lessons/${lab.next}/$`));
    await expect(info).not.toHaveText(text);
    await page.goBack();
    await expect(page).toHaveURL(new RegExp(`/vi/lessons/${lab.first}/$`));
    await page.evaluate(() => document.querySelector<HTMLElement>("[data-nav=language]")!.click());
    await page.locator("#flyout [data-lang=en]").click();
    await expect(page).toHaveURL(new RegExp(`/en/lessons/${lab.first}/$`));
    await labReady(page);
  });
}

test("a finished Arduino lesson stays finished after reload", async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto("/vi/lessons/arduino-blink/");
  await labReady(page);
  const count = page.locator("#progress-count");
  const before = await count.innerText();
  await page.locator(".btn-run").click();
  await expect(count).not.toHaveText(before, { timeout: 30_000 });
  const after = await count.innerText();
  await page.reload();
  await labReady(page);
  await expect(count).toHaveText(after);
});

for (const { name, first, lessons } of [
  { name: "Electronics 101", first: "closed-loop", lessons: electronicsLessons },
  { name: "Learn Arduino", first: "arduino-board", lessons: arduinoLessons },
]) {
  for (const locale of ["vi", "en"]) {
    test(`${name} shows the text of all ${lessons.length} lessons (${locale})`, async ({ page, isMobile }) => {
      test.skip(isMobile, "The text is the same on every screen, and a 3D lab is slow to load on software WebGL.");
      test.setTimeout(240_000);
      await page.goto(`/${locale}/lessons/${first}/`);
      await labReady(page);
      const seen = new Set<string>();
      for (let i = 0; i < lessons.length; i++) {
        const { pathname, search } = new URL(page.url());
        seen.add(pathname.split("/")[3]! + search);
        for (const text of await page.evaluate(() =>
          [...document.querySelectorAll<HTMLElement>(".info-card [role=tab]")].map(tab => {
            tab.click();
            return document.querySelector<HTMLElement>(".info-content")!.innerText;
          }))) {
          expect(text.length, page.url()).toBeGreaterThan(20);
          expect(text).not.toMatch(/undefined|NaN|\[object/);
        }
        if (i === lessons.length - 1) break;
        await page.keyboard.press("]");
        await expect(page).not.toHaveURL(url => url.pathname + url.search === pathname + search);
      }
      expect([...seen].sort()).toEqual(lessons.map(item => item.lesson + (item.part ? `?part=${item.part}` : "")).sort());
    });
  }
}
