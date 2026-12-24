// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/react";
import { loadProgress } from "@htw/learning-engine";
import { afterEach, expect, it, vi } from "vitest";
import LessonPage from "../app/[locale]/lessons/[lessonId]/page";
import Home from "../app/[locale]/page";
import { SimulationSlot } from "./simulation-slot";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

it("connects the Ohm view, theory, quiz, progress and home search", async () => {
  vi.stubEnv("HTW_PREVIEW_DRAFTS", "true");
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  const page = render(await LessonPage({ params: Promise.resolve({ locale: "vi", lessonId: "ohms-law" }) }));
  page.getByText("Bản nháp");
  await page.findByText("I = 50 mA");
  function tab(name: string) {
    fireEvent.mouseDown(page.getByRole("tab", { name }), { button: 0 });
  }
  tab("Lý thuyết");
  page.getByText("Từng bước thực hành");
  tab("Điều khiển");
  fireEvent.keyDown(page.getByRole("slider", { name: "Điện áp nguồn" }), { key: "ArrowRight" });
  await page.findByText("I = 60 mA");
  fireEvent.click(page.getByRole("switch", { name: "Đóng công tắc" }));
  await page.findByText("I = 0 mA");
  fireEvent.click(page.getByText("Bước sau"));
  fireEvent.click(page.getByText(/☆ Lưu bài/));
  tab("Câu hỏi");
  fireEvent.click(page.getByLabelText("50 mA và 0,25 W"));
  page.getByText("Chính xác!");
  page.getByText(/I = 5\/100/);
  expect(localStorage.getItem("htw.progress.quiz.v1.ohms-law.1")).toBe("1");
  fireEvent.click(page.getByText("Đánh dấu hoàn thành"));
  expect(loadProgress().lessons["ohms-law"]).toEqual({ stepId: "voltage", completed: true });
  expect(loadProgress().bookmarks).toContain("ohms-law");
  page.unmount();
  const resumed = render(await LessonPage({ params: Promise.resolve({ locale: "en", lessonId: "ohms-law" }) }));
  resumed.getByText("Draft");
  fireEvent.mouseDown(resumed.getByRole("tab", { name: "Controls" }), { button: 0 });
  resumed.getByText("Step 2/4");
  fireEvent.mouseDown(resumed.getByRole("tab", { name: "Quiz" }), { button: 0 });
  resumed.getByText("Saved score · 1/3");
  resumed.unmount();
  const home = render(await Home({ params: Promise.resolve({ locale: "vi" }) }));
  fireEvent.change(home.getByRole("searchbox"), { target: { value: "dinh luat ohm" } });
  expect(home.getAllByRole("link", { name: /Định luật Ohm/ })).toHaveLength(2);
});

it("shows an accessible fallback for an absent view", () => {
  const page = render(<SimulationSlot id="missing" locale="en" stepId="intro" parameters={{}} onParametersChange={() => {}} />);
  expect(page.getByRole("alert").textContent).toContain("Simulation unavailable");
});
