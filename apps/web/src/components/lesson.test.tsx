// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/react";
import { loadProgress } from "@htw/learning-engine";
import { afterEach, expect, it, vi } from "vitest";
import LessonPage from "../app/[locale]/lessons/[lessonId]/page";
import Home from "../app/[locale]/page";
import { SimulationSlot } from "./simulation-slot";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

it("connects the piston view, theory, quiz, progress and home search", async () => {
  vi.stubEnv("HTW_PREVIEW_DRAFTS", "true");
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  const page = render(await LessonPage({ params: Promise.resolve({ locale: "vi", lessonId: "piston" }) }));
  page.getByText("Bản nháp");
  // The lazy view is compiled on first import.
  await page.findByText("0° · x = 130,00 mm", {}, { timeout: 20_000 });
  function tab(name: string) {
    fireEvent.mouseDown(page.getByRole("tab", { name }), { button: 0 });
  }
  tab("Lý thuyết");
  page.getByText("Pít-tông đổi chiều ở đâu?");
  tab("Điều khiển");
  fireEvent.keyDown(page.getByRole("slider", { name: "Bán kính tay quay" }), { key: "ArrowRight" });
  await page.findByText("0° · x = 135,00 mm");
  fireEvent.click(page.getByText("Bước sau"));
  fireEvent.click(page.getByText(/☆ Lưu bài/));
  tab("Câu hỏi");
  fireEvent.click(page.getByLabelText("60 mm"));
  page.getByText("Chính xác!");
  page.getByText(/tức 60 mm/);
  expect(localStorage.getItem("htw.progress.quiz.v1.piston.1")).toBe("1");
  fireEvent.click(page.getByText("Đánh dấu hoàn thành"));
  expect(loadProgress().lessons["piston"]).toEqual({ stepId: "quarter", completed: true });
  expect(loadProgress().bookmarks).toContain("piston");
  page.unmount();
  const resumed = render(await LessonPage({ params: Promise.resolve({ locale: "en", lessonId: "piston" }) }));
  resumed.getByText("Draft");
  fireEvent.mouseDown(resumed.getByRole("tab", { name: "Controls" }), { button: 0 });
  resumed.getByText("Step 2/4");
  fireEvent.mouseDown(resumed.getByRole("tab", { name: "Quiz" }), { button: 0 });
  resumed.getByText("Saved score · 1/3");
  resumed.unmount();
  const home = render(await Home({ params: Promise.resolve({ locale: "vi" }) }));
  fireEvent.change(home.getByRole("searchbox"), { target: { value: "tay quay va con truot" } });
  expect(home.getAllByRole("link", { name: /Tay quay và con trượt/ })).toHaveLength(2);
}, 60_000);

it("shows an accessible fallback for an absent view", () => {
  const page = render(<SimulationSlot id="missing" locale="en" stepId="intro" parameters={{}} onParametersChange={() => {}} />);
  expect(page.getByRole("alert").textContent).toContain("Simulation unavailable");
});
