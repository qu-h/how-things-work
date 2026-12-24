// @vitest-environment jsdom
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { Studio } from "./studio";

afterEach(() => { cleanup(); localStorage.clear(); });

it("previews markup literally and restores the queue across languages", async () => {
  const page = render(<Studio locale="vi" />);
  await page.findByText("Tự lưu trong trình duyệt này.");
  fireEvent.click(page.getByText("+ Bài mới"));
  fireEvent.click(page.getByRole("button", { name: "vi.mdx" }));
  const text = "<img src=x onerror=alert(1) />{run()}";
  fireEvent.change(page.getByRole("textbox"), { target: { value: text } });
  expect(page.container.querySelector("pre")?.textContent).toBe(text);
  expect(page.container.querySelector("img")).toBeNull();
  page.unmount();
  const restored = render(<Studio locale="en" />);
  await waitFor(() => expect(restored.getAllByRole("listitem")).toHaveLength(2));
  fireEvent.click(restored.getByRole("button", { name: "vi.mdx" }));
  expect(restored.container.querySelector("textarea")?.value).toBe(text);
});
