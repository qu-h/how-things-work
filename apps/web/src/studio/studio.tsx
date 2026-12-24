"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@htw/content-schema";
import {
  exportFiles, importFiles, inspect, names, restore, setReview, storageKey, template,
  type Files, type Queue,
} from "./files";

const button = "rounded-lg border border-line bg-surface px-3 py-2 hover:bg-tint disabled:opacity-50";
const panel = "min-w-0 rounded-xl border border-line bg-surface p-4";

function download(files: Files, name: keyof Files) {
  const data = new Map(exportFiles(files)).get(name)!;
  const link = document.createElement("a");
  link.download = name;
  link.href = URL.createObjectURL(new Blob([data], { type: "text/plain;charset=utf-8" }));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}

export function Studio({ locale }: { locale: Locale }) {
  const vi = locale === "vi";
  const [queue, setQueue] = useState<Queue>({ drafts: [template()], active: 0 });
  const [storage, setStorage] = useState<"loading" | "ready" | "failed" | "unreadable">("loading");
  const [pending, setPending] = useState(false);
  const [failedImport, setFailedImport] = useState(false);
  const [tab, select] = useState<keyof Files>("lesson.json");
  useEffect(() => {
    let mounted = true;
    queueMicrotask(() => {
      if (!mounted) return;
      try {
        const raw = localStorage.getItem(storageKey);
        if (raw !== null) setQueue(restore(raw));
        setStorage("ready");
      } catch { setStorage("unreadable"); }
    });
    return () => { mounted = false; };
  }, []);

  function save(next: Queue) {
    setQueue(next);
    if (storage === "unreadable") return;
    try {
      localStorage.setItem(storageKey, JSON.stringify({ version: 1, ...next }));
      setStorage("ready");
    } catch { setStorage("failed"); }
  }

  const { drafts, active } = queue;
  const files = drafts[active]!;
  const { errors, editable, status, invalidStatus } = inspect(files, locale);
  function edit(value: Files) {
    save({ active, drafts: drafts.map((d, i) => i === active ? value : d) });
  }
  function append(value: Files) {
    save({ active: drafts.length, drafts: [...drafts, value] });
    select("lesson.json");
  }
  async function read(input: File[]) {
    setPending(true);
    setFailedImport(false);
    try {
      append(importFiles(await Promise.all(input.map(async (f): Promise<[string, string]> => [f.name, await f.text()]))));
    } catch { setFailedImport(true); }
    finally { setPending(false); }
  }

  return <>
    <h1 className="text-3xl font-bold">{vi ? "Biên soạn bài học" : "Content Studio"}</h1>
    <p role="status" className="my-3 text-muted">
      {storage === "loading" ? "…" : storage === "ready"
        ? (vi ? "Tự lưu trong trình duyệt này." : "Autosaves in this browser.")
        : (vi ? "Không thể tự lưu. Hãy tải tệp trước khi rời trang." : "Autosave unavailable. Download before leaving.")}
    </p>
    <fieldset disabled={pending || storage === "loading"} className="grid min-w-0 gap-5 lg:grid-cols-[17rem_1fr]">
      <aside className={panel + " space-y-4 self-start"}>
        <h2 className="font-bold">{vi ? "Hàng đợi duyệt" : "Review queue"}</h2>
        <button className={button} onClick={() => append(template())}>{vi ? "+ Bài mới" : "+ New lesson"}</button>
        <label className="block text-sm">{vi ? "Nhập cùng lúc 4 tệp" : "Import all four files together"}
          <span className="block text-muted">{names.join(", ")}</span>
          <input type="file" multiple accept=".json,.mdx" className="mt-2 w-full file:rounded file:bg-tint file:p-2"
            onChange={event => {
              const input = Array.from(event.target.files ?? []);
              event.target.value = "";
              if (input.length) void read(input);
            }} />
        </label>
        {failedImport && <p role="alert">{vi ? "Không đọc được tệp. Kiểm tra tên và số lượng." : "Cannot import. Check file names and count."}</p>}
        <ol className="space-y-2">
          {drafts.map((d, i) => {
            const info = inspect(d, locale);
            return <li key={i}><button aria-current={i === active ? "true" : undefined}
              className="w-full rounded-lg p-2 text-left wrap-anywhere hover:bg-page aria-current:bg-tint"
              onClick={() => save({ drafts, active: i })}>
              {i + 1}. {info.title}
              <span className="block text-sm text-muted">{info.status} {info.errors.length ? " · ⚠ " + info.errors.length : ""}</span>
            </button></li>;
          })}
        </ol>
      </aside>
      <section className={panel + " space-y-4"}>
        <div className="flex flex-wrap gap-2">
          {names.map(name => <button key={name} aria-pressed={tab === name}
            className={button + " aria-pressed:bg-accent aria-pressed:text-on-accent"}
            onClick={() => select(name)}>{name}</button>)}
        </div>
        <label className="block font-semibold">
          {tab === "lesson.json" ? (vi ? "Thông tin bài học và tham số (parameters)" : "Metadata and parameters") : tab}
          <textarea className="mt-2 block w-full rounded-lg border border-line bg-page p-3 font-mono text-sm font-normal"
            rows={17} key={tab + active} spellCheck={false} value={files[tab]}
            onChange={event => edit({ ...files, [tab]: event.target.value })} />
        </label>
        {tab.endsWith(".mdx") && <div>
          <h2 className="font-bold">{vi ? "Xem trước dạng văn bản" : "Plain text preview"}</h2>
          <pre className="mt-2 whitespace-pre-wrap wrap-anywhere rounded-lg bg-tint p-3">{files[tab]}</pre>
        </div>}
        <label>{vi ? "Trạng thái duyệt " : "Review status "}
          <select disabled={!editable} className={button} value={invalidStatus ? "" : status}
            onChange={e => edit(setReview(files, e.target.value === "draft" ? "draft" : "auto-reviewed"))}>
            {invalidStatus && <option disabled value="">—</option>}
            <option>draft</option><option>auto-reviewed</option>
          </select>
        </label>
        <p className="text-sm text-muted">{vi ? "Chỉ người duyệt mới được phê duyệt trong Git. Bài đã duyệt nhập vào sẽ trở thành bản nháp."
          : "Approval requires human review in Git. Approved imports become drafts."}</p>
        <div role="status" className="rounded-lg bg-tint p-3 wrap-anywhere">
          {errors.length ? <><strong>{vi ? "Cần sửa" : "Fix before export"} ({errors.length})</strong>
            <ul className="list-inside list-disc">{errors.map((message, i) => <li key={i}>{message}</li>)}</ul></>
            : (vi ? "Nội dung hợp lệ theo schema." : "Schema checks passed.")}
        </div>
        <h2 className="font-bold">{vi ? "Tải từng tệp" : "Download individual files"}</h2>
        <div className="flex flex-wrap gap-2">
          {names.map(name => <button key={name} className={button} disabled={!!errors.length}
            onClick={() => download(files, name)}>↓ {name}</button>)}
        </div>
      </section>
    </fieldset>
  </>;
}
