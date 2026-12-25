import { restart } from "./hud";
import { escapeHtml } from "./template";
import type { Engine, Lesson, Step } from "./types";

const isBlock = /^<(p|ul|ol|table|div|figure|pre|h\d)\b/i;

/** Everything around the diagram that depends on the lesson or the step. */
export function createLessonView(root: HTMLElement, engine: Engine, go: (lessonId: string, step: number) => void) {
  const { callouts, chapters, courseLessons, fitText, icon, legendHtml, levels, panelSvg, translate: t } = engine;
  const find = (selector: string) => root.querySelector<HTMLElement>(selector)!;
  const [head, legend, timeline, goals, guide] = ["#head", "#legend", "#timeline", "#goals", "#guide"].map(find) as
    [HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement];
  let chapter = "";
  let ghost = 0;

  function fit() {
    fitText(head.querySelector(".title"), 0.8);
    fitText(head.querySelector(".subtitle"), 0.88);
    const steps = timeline.querySelector(".timeline__steps");
    if (steps) {
      const width = steps.clientWidth / Math.max(1, steps.children.length);
      timeline.classList.toggle("is-tight", width > 0 && width < 70);
    }
  }

  function build(lesson: Lesson) {
    const meta = courseLessons.find(item => item.id === lesson.id)!;
    head.innerHTML = `
      <div class="crumb">${meta.module.num}. ${t(meta.module.title)} <span>/</span> ${t("Lesson {n} of {total}", { n: meta.index, total: meta.of })}</div>
      <div class="lesson-head__row">
        <h1 class="title">${lesson.title}</h1>
        <div class="tags">
          <span class="tag tag--sand">${icon("clock", { size: 13, stroke: 2 })}${t("{n} min", { n: lesson.minutes })}</span>
          <span class="tag tag--mint">${icon("signal", { size: 13, stroke: 2 })}${t(levels[lesson.level] ?? lesson.level)}</span>
          <span class="tag tag--violet">${icon("listOrdered", { size: 13, stroke: 2 })}${t("{n} steps", { n: lesson.steps.length })}</span>
        </div>
      </div>
      <p class="subtitle" title="${escapeHtml(lesson.summary)}">${lesson.summary}</p>`;
    legend.innerHTML = legendHtml(lesson.legend);
    timeline.innerHTML = `
      <div class="timeline__head"><span class="eyebrow">${t("In this lesson")}</span><span class="timeline__count" id="tl-count" role="status"></span></div>
      <div class="timeline__track" style="--n:${lesson.steps.length}">
        <div class="timeline__rail"><span id="tl-fill"></span></div>
        <ol class="timeline__steps">${lesson.steps.map((step, index) => `<li><button type="button" data-step="${index}" title="${escapeHtml(step.title)}">
          <span class="timeline__dot chapter-dot--${chapters[step.chapter]!.tone}">${index + 1}</span>
          <span class="timeline__label">${step.short}</span></button></li>`).join("")}</ol>
      </div>`;
    goals.innerHTML = `<div class="eyebrow">${t("You’ll learn")}</div>
      <ul>${lesson.goals.map(goal => `<li><span class="check">${icon("check", { size: 11, stroke: 3 })}</span>${goal.text}</li>`).join("")}</ul>`;
    for (const element of [head, legend, timeline, find("#hud"), goals]) restart(element, "is-fresh");
  }

  function change(text: string) {
    const kind = text.startsWith("+") ? "add" : /^[−-]/.test(text) ? "del" : "mod";
    return `<li class="chg chg--${kind}"><b>${{ add: "+", del: "−", mod: "~" }[kind]}</b><span>${text.slice(2)}</span></li>`;
  }

  function content(step: Step) {
    const card = panelSvg(step);
    const note = step.callout && callouts[step.callout.kind]!;
    return `
      <h2 class="guide__title">${step.title}</h2>
      <div class="guide__body">${step.body.map(text => isBlock.test(text) ? text : `<p>${text}</p>`).join("")}</div>
      ${card && `<figure class="guide__card">${card}</figure>`}
      ${note ? `<div class="callout callout--${step.callout!.kind}">
        <div class="callout__icon">${icon(note.icon, { size: 16, stroke: 2 })}</div>
        <div><div class="callout__title">${t(note.title)}</div><p>${step.callout!.text}</p></div></div>` : ""}
      ${step.changes?.length ? `<div class="changes"><div class="eyebrow">${t("What changed")}</div><ul>${step.changes.map(change).join("")}</ul></div>` : ""}`;
  }

  /** `direction` is the way the text slides: 1 forward, -1 back, 0 for no slide. */
  function show(lesson: Lesson, index: number, direction: number) {
    const step = lesson.steps[index]!;
    const total = lesson.steps.length;
    timeline.querySelectorAll("li").forEach((item, i) => {
      item.classList.toggle("is-current", i === index);
      item.classList.toggle("is-done", i < index);
      const button = item.querySelector("button")!;
      if (i === index) button.setAttribute("aria-current", "step"); else button.removeAttribute("aria-current");
    });
    find("#tl-fill").style.width = `${index / (total - 1) * 100}%`;
    find("#tl-count").textContent = t("Step {n} of {total}", { n: index + 1, total });
    fit();

    const old = direction ? guide.querySelector<HTMLElement>(".guide__content:not(.guide__ghost)") : null;
    const leaving = old?.cloneNode(true) as HTMLElement | undefined;
    const box = old && { top: old.offsetTop, left: old.offsetLeft, width: old.offsetWidth, height: old.offsetHeight, scroll: old.scrollTop };
    const focused = guide.contains(document.activeElement) ? document.activeElement!.id : "";

    const following = courseLessons[courseLessons.findIndex(item => item.id === lesson.id) + 1];
    const last = index === total - 1;
    const followingTitle = following ? t(following.title) : "";
    const label = !last ? t("Next: {title}", { title: lesson.steps[index + 1]!.short })
      : !following ? t("Finish lesson")
        : followingTitle.length <= 15 ? t("Next: {title}", { title: followingTitle }) : followingTitle;
    const tone = chapters[step.chapter]!;
    guide.innerHTML = `
      <div class="guide__meta"><span class="eyebrow">${t("Step {n} / {total}", { n: index + 1, total })}</span>
        <div class="guide__meta-end"><span class="chapter chapter--${tone.tone}">${t(tone.label)}</span></div></div>
      <div class="guide__content">${content(step)}</div>
      <div class="guide__nav">
        <button class="btn-ghost" id="back" type="button" ${index === 0 ? "disabled" : ""}>${icon("arrowLeft", { size: 15, stroke: 2.2 })}${t("Back")}</button>
        <button class="btn-pop btn-next${label.length > 21 ? " is-long" : ""}" id="next" type="button" title="${last && following ? escapeHtml(t("Next lesson: {title}", { title: followingTitle })) : ""}"><span class="btn-next__label">${label}</span>${icon(last && !following ? "check" : "arrowRight", { size: 15, stroke: 2.2 })}</button>
      </div>
      <div class="guide__hint">${icon("keyboard", { size: 14, stroke: 1.8 })}<span><kbd>←</kbd> <kbd>→</kbd> ${t("step")} · <kbd>R</kbd> ${t("replay")} · <kbd>Space</kbd> ${t("pause")}</span></div>`;
    find("#back").onclick = () => go(lesson.id, index - 1);
    find("#next").onclick = () => { if (!last) go(lesson.id, index + 1); else if (following) go(following.id, 0); };
    const bar = root.querySelector("#stage-step");
    if (bar) {
      bar.querySelector("#fs-count")!.textContent = t("Step {n} / {total}", { n: index + 1, total });
      bar.querySelector("#fs-title")!.textContent = step.title;
      bar.querySelector<HTMLButtonElement>("#fs-back")!.disabled = index === 0;
      bar.querySelector<HTMLButtonElement>("#fs-next")!.disabled = last && !following;
    }
    // The buttons were replaced: give keyboard users their place back.
    if (focused === "back" || focused === "next") find(focused === "back" && index === 0 ? "#next" : `#${focused}`).focus({ preventScroll: true });

    goals.querySelectorAll("li").forEach((item, i) => {
      const hit = index >= lesson.goals[i]!.step;
      item.classList.toggle("is-hit", hit);
      item.querySelector(".check")!.classList.toggle("is-on", hit);
    });

    const entering = guide.querySelector<HTMLElement>(".guide__content")!;
    entering.style.setProperty("--slide", `${direction * 36}px`);
    restart(entering, "is-in");
    if (direction && chapter !== step.chapter) {
      const badge = guide.querySelector<HTMLElement>(".chapter")!;
      badge.style.setProperty("--slide", `${direction * 14}px`);
      badge.classList.add("is-in");
    }
    chapter = step.chapter;
    if (leaving && box) {
      leaving.className = "guide__content guide__ghost";
      leaving.setAttribute("aria-hidden", "true");
      leaving.style.cssText = `top:${box.top}px;left:${box.left}px;width:${box.width}px;height:${box.height}px;--slide:${-direction * 36}px`;
      guide.appendChild(leaving);
      leaving.scrollTop = box.scroll;
      clearTimeout(ghost);
      ghost = window.setTimeout(() => leaving.remove(), 200);
    }
  }

  function retheme(step: Step) {
    const card = guide.querySelector(".guide__content:not(.guide__ghost) .guide__card");
    if (card) card.innerHTML = panelSvg(step);
  }

  timeline.addEventListener("click", event => {
    const button = (event.target as Element).closest<HTMLElement>("[data-step]");
    const lessonId = root.dataset.currentLesson;
    if (button && lessonId) go(lessonId, Number(button.dataset.step));
  });
  return { build, show, fit, retheme };
}
