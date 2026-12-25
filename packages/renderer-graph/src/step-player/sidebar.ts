import { escapeHtml } from "./template";
import type { Engine } from "./types";

/** Course tree and progress card. */
export function createSidebar(root: HTMLElement, engine: Engine, options: {
  href(lessonId: string, step: number): string; done(): Set<string>;
}) {
  const { courseLessons, folder, icon, modules, translate: t } = engine;
  const course = root.querySelector<HTMLElement>("#course")!;
  const progress = root.querySelector<HTMLElement>("#progress")!;
  let open = "";
  let progressOpen = false;
  let current = "";
  let frame = 0;

  const mark = (id: string) => options.done().has(id)
    ? icon("circleCheck", { size: 16, stroke: 2, cls: "lesson__mark lesson__mark--done" })
    : icon("file", { size: 15, stroke: 1.5, cls: "lesson__mark" });

  course.innerHTML = modules.map(module => `
    <section class="mod" data-mod="${module.id}">
      <button class="mod__head" type="button" data-mod="${module.id}" aria-expanded="false">
        ${icon("chevronRight", { size: 15, stroke: 2.2, cls: "mod__chev" })}${folder(module.color)}
        <span class="mod__title" title="${escapeHtml(t(module.title))}">${module.num}. ${t(module.title)}</span>
        <span class="mod__count"></span>
      </button>
      <div class="mod__body"><div class="mod__clip"><ul class="mod__lessons">
        ${module.lessons.map(lesson => `<li class="lesson" data-lesson="${lesson.id}">
          <a href="${options.href(lesson.id, 0)}"><span class="lesson__markbox"></span><span class="lesson__title" title="${escapeHtml(t(lesson.title))}">${t(lesson.title)}</span></a>
        </li>`).join("")}
      </ul></div></div>
    </section>`).join("");
  progress.innerHTML = `
    <button class="progress__head" type="button" aria-expanded="false" aria-controls="progress-body">
      <span class="eyebrow">${t("Progress")}</span><span class="progress__pct"></span>
      ${icon("chevronRight", { size: 14, stroke: 2.2, cls: "progress__chev" })}
    </button>
    <div class="progress__body" id="progress-body"><div class="progress__clip">
      <div class="bar"><span></span></div>
      <ul class="progress__list">${modules.map(module => `<li data-mod="${module.id}"><span class="check">${icon("check", { size: 11, stroke: 3 })}</span><span class="progress__label">${t(module.title)}</span><span class="progress__count"></span></li>`).join("")}</ul>
    </div></div>`;

  function update() {
    const done = options.done();
    let total = 0;
    for (const module of modules) {
      const section = course.querySelector<HTMLElement>(`.mod[data-mod="${module.id}"]`)!;
      const isOpen = open === module.id;
      section.classList.toggle("is-open", isOpen);
      section.querySelector(".mod__head")!.setAttribute("aria-expanded", String(isOpen));
      // Collapsed lessons are only clipped, so keep them out of the tab order.
      section.querySelector<HTMLElement>(".mod__clip")!.inert = !isOpen;
      const count = module.lessons.filter(lesson => done.has(lesson.id)).length;
      total += count;
      const label = `${count}/${module.lessons.length}`;
      section.querySelector(".mod__count")!.textContent = label;
      for (const lesson of module.lessons) {
        const row = section.querySelector<HTMLElement>(`[data-lesson="${lesson.id}"]`)!;
        const link = row.querySelector("a")!;
        const isCurrent = lesson.id === current;
        row.classList.toggle("is-current", isCurrent);
        link.classList.toggle("btn-pop", isCurrent);
        if (isCurrent) link.setAttribute("aria-current", "page"); else link.removeAttribute("aria-current");
        const state = String(done.has(lesson.id));
        if (row.dataset.done !== state) {
          row.dataset.done = state;
          row.querySelector(".lesson__markbox")!.innerHTML = mark(lesson.id);
        }
      }
      const item = progress.querySelector(`li[data-mod="${module.id}"]`)!;
      const complete = count === module.lessons.length;
      item.querySelector(".check")!.classList.toggle("is-on", complete);
      item.querySelector(".check")!.classList.toggle("is-part", !complete && count > 0);
      item.querySelector(".progress__count")!.textContent = label;
    }
    progress.classList.toggle("is-open", progressOpen);
    progress.querySelector(".progress__head")!.setAttribute("aria-expanded", String(progressOpen));
    progress.querySelector<HTMLElement>(".progress__clip")!.inert = !progressOpen;
    progress.querySelector(".progress__pct")!.textContent = `${total} / ${courseLessons.length}`;
    progress.querySelector<HTMLElement>(".bar span")!.style.width = `${Math.max(Math.round(total / courseLessons.length * 100), 2)}%`;
  }

  /** Opens the module of a lesson and scrolls its row into view. */
  function reveal(lessonId: string, toTop = false) {
    const meta = courseLessons.find(lesson => lesson.id === lessonId);
    const row = course.querySelector<HTMLElement>(`[data-lesson="${lessonId}"]`);
    if (!meta || !row) return;
    open = meta.module.id;
    update();
    cancelAnimationFrame(frame);
    const from = course.scrollTop;
    const start = performance.now();
    function target() {
      let top = 0;
      for (let node: HTMLElement | null = row; node && node !== course; node = node.offsetParent as HTMLElement | null) top += node.offsetTop;
      const clamp = (value: number) => Math.max(0, Math.min(course.scrollHeight - course.clientHeight, value));
      if (toTop) return clamp(top - 6);
      if (top >= from + 4 && top + row!.offsetHeight <= from + course.clientHeight - 4) return from;
      return clamp(top < from ? top - 6 : top + row!.offsetHeight - course.clientHeight + 10);
    }
    frame = requestAnimationFrame(function move(now) {
      const x = Math.min(1, (now - start) / 640);
      const eased = x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
      course.scrollTop = from + (target() - from) * eased;
      if (x < 1) frame = requestAnimationFrame(move);
    });
  }

  course.addEventListener("click", event => {
    const head = (event.target as Element).closest<HTMLElement>(".mod__head");
    if (!head) return;
    open = open === head.dataset.mod ? "" : head.dataset.mod!;
    update();
  });
  course.addEventListener("wheel", () => cancelAnimationFrame(frame), { passive: true });
  progress.addEventListener("click", event => {
    if (!(event.target as Element).closest(".progress__head")) return;
    progressOpen = !progressOpen;
    update();
  });

  return {
    update, reveal,
    select(lessonId: string) { current = lessonId; update(); },
    destroy() { cancelAnimationFrame(frame); },
  };
}
