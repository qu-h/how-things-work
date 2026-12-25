import { createHud, restart } from "./hud";
import { createLessonView } from "./lesson-view";
import { createSidebar } from "./sidebar";
import { shell } from "./template";
import type { Lesson, Links, Locale, StepCourse } from "./types";

export interface PlayerOptions {
  locale: Locale; links: Links;
  href(lessonId: string, step: number, locale?: Locale): string;
  /** The reader asked for another place; the owner updates the URL and calls `show`. */
  navigate(lessonId: string, step: number): void;
  done(): Set<string>;
  recent(): { lessonId: string; step: number }[];
  setDark(dark: boolean): void;
}

const design = { width: 1672, height: 920 };

export async function createPlayer(root: HTMLElement, course: StepCourse, options: PlayerOptions, signal: AbortSignal) {
  const { engine } = course;
  const { Stage, courseLessons, createSearch, icon, setLanguage, translate: t, translateLesson, uiText } = engine;
  const { locale } = options;
  setLanguage(locale, locale === "vi" ? (await course.ui()).default : {});
  if (signal.aborted) return null;
  const listen = { signal };
  const html = document.documentElement;
  root.innerHTML = shell(locale, options.links, course);
  const find = (selector: string) => root.querySelector<HTMLElement>(selector)!;
  const appWindow = find(".window");
  const stageCard = find(".stage");

  const loaded = new Map<string, Lesson>();
  async function load(id: string) {
    if (loaded.has(id)) return loaded.get(id)!;
    const [lesson, dictionary] = await Promise.all([
      course.lessonLoaders[id]!().then(module => module.default),
      locale === "vi" ? course.viLoaders[id]!().then(module => module.default) : null,
    ]);
    const text = (value: string) => dictionary?.[value] || uiText(value) || value;
    const number = engine.localizeNumber ?? (value => value);
    const ready = dictionary ? {
      ...translateLesson(lesson, text, undefined, number),
      t: (value: string) => /\p{L}/u.test(value) ? text(value) : number(value),
    } : lesson;
    loaded.set(id, ready);
    return ready;
  }

  const state = { lessonId: "", step: 0 };
  const stage = new Stage(find("#canvas"));
  const view = createLessonView(root, engine, options.navigate);
  const hud = createHud(root, engine);
  const sidebar = createSidebar(root, engine, options);
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const search = createSearch({
    host: appWindow, signal, href: options.href,
    getState: () => ({ ...state, done: options.done(), recent: options.recent() }),
    lessons: () => courseLessons.map(meta => ({ meta, lesson: loaded.get(meta.id) })),
    prepare: () => Promise.all(courseLessons.map(meta => load(meta.id))),
    onPick: options.navigate,
  });
  const current = () => loaded.get(state.lessonId);

  let request = 0;
  async function show(lessonId: string, step: number) {
    const ticket = ++request;
    const lesson = await load(lessonId);
    if (signal.aborted || ticket !== request) return;
    const index = Math.max(0, Math.min(lesson.steps.length - 1, step));
    const target = lesson.steps[index]!;
    const changed = state.lessonId !== lessonId;
    const direction = changed ? 0 : Math.sign(index - state.step);
    if (!changed && !direction) return;
    Object.assign(state, { lessonId, step: index });
    root.dataset.currentLesson = lessonId;
    if (changed) {
      view.build(lesson);
      hud.build(lesson);
      stage.clear();
      stage.frame(lesson.steps.map(item => item.scene));
      if (root.dataset.layout === "stack") window.scrollTo(0, 0);
    }
    stage.goTo(target.scene, { instant: reducedMotion });
    stage.svg.setAttribute("aria-label", target.title);
    sidebar.select(lessonId);
    if (changed) sidebar.reveal(lessonId);
    view.show(lesson, index, direction);
    hud.update(lesson, index, !changed && !reducedMotion);
    markScrollers();
    setTimeout(markScrollers, 950);
    if (course.stepBar && direction) showGuide();
    document.title = `${lesson.title} | How Things Work`;
    for (const link of root.querySelectorAll<HTMLAnchorElement>("[data-lang]")) {
      link.href = options.href(lessonId, index, link.dataset.lang as Locale);
    }
    const next = courseLessons[courseLessons.findIndex(item => item.id === lessonId) + 1];
    if (next) void load(next.id).catch(() => {});
  }

  // Sections the source has announced but not opened
  let toastTimer = 0;
  root.addEventListener("click", event => {
    const item = (event.target as Element).closest<HTMLElement>("[data-soon]");
    if (!item) return;
    const toast = find("#toast");
    toast.innerHTML = `<span class="toast__icon">${icon(item.dataset.icon!, { size: 16, stroke: 2 })}</span><b class="toast__text">${t(item.dataset.soon!)}</b>`;
    restart(toast, "is-on");
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-on"), 2800);
  }, listen);

  // Diagram tools
  const pause = find("#pause");
  function renderPause() {
    pause.innerHTML = `${icon(stage.paused ? "play" : "pause", { size: 15, stroke: 2 })}<span>${t(stage.paused ? "Play" : "Pause")}</span>`;
    pause.title = t(stage.paused ? "Play traffic (Space)" : "Pause traffic (Space)");
    pause.setAttribute("aria-label", pause.title);
    pause.classList.toggle("is-on", stage.paused);
  }
  function togglePause() { stage.paused = !stage.paused; renderPause(); }
  function replay() {
    const lesson = current();
    if (!lesson) return;
    const before = lesson.steps[state.step - 1];
    if (before) stage.goTo(before.scene, { instant: true }); else stage.clear();
    stage.goTo(lesson.steps[state.step]!.scene);
  }
  const expand = find("#expand");
  function setFull(full: boolean) {
    stageCard.classList.toggle("is-full", full);
    root.classList.toggle("has-full", full);
    stageCard.classList.remove("is-turn-hint");
    if (full && innerHeight > innerWidth) restart(stageCard, "is-turn-hint");
    expand.innerHTML = icon(full ? "collapse" : "expand", { size: 15, stroke: 2 });
    expand.title = t(full ? "Exit full screen" : "Full screen");
    expand.setAttribute("aria-label", t(full ? "Exit full screen" : "Show the diagram full screen"));
    stage.refit();
  }
  function move(by: number) {
    const lesson = current();
    const step = state.step + by;
    if (lesson && step >= 0 && step < lesson.steps.length) options.navigate(state.lessonId, step);
  }
  const fit = find("#fit");
  stage.onView = zoomed => { fit.hidden = !zoomed; };
  stage.onCards = shown => root.classList.toggle("cards-inline", !shown);
  stage.onSwipe = move;
  stage.paused = reducedMotion;
  fit.addEventListener("click", () => stage.fit());
  pause.addEventListener("click", togglePause);
  find("#replay").addEventListener("click", replay);
  let fullByTurning = false;
  expand.addEventListener("click", () => { fullByTurning = false; setFull(!stageCard.classList.contains("is-full")); });
  if (course.stepBar) {
    find("#fs-back").addEventListener("click", () => find("#back").click());
    find("#fs-next").addEventListener("click", () => find("#next").click());
    // Phones show the diagram full screen while they are held sideways.
    screen.orientation?.addEventListener("change", () => setTimeout(() => {
      if (signal.aborted || Math.min(screen.width, screen.height) >= 520 || (root.dataset.layout !== "stack" && !fullByTurning)) return;
      const sideways = screen.orientation.type.startsWith("landscape");
      const full = stageCard.classList.contains("is-full");
      if (sideways && !full && !root.classList.contains("is-drawer") && !search.isOpen()) { fullByTurning = true; setFull(true); }
      else if (!sideways && full && fullByTurning) { fullByTurning = false; setFull(false); }
    }, 120), listen);
  }
  /** Fades the edge of a chip row that can be scrolled further. */
  const scrollers = [find("#hud"), find("#legend")];
  function markScrollers() {
    for (const row of scrollers) row.classList.toggle("is-more", row.scrollLeft + row.clientWidth < row.scrollWidth - 2);
  }
  for (const row of scrollers) row.addEventListener("scroll", markScrollers, { passive: true });
  /** On a phone the text sits below the diagram: bring its start back into view after a step. */
  function showGuide() {
    if (root.dataset.layout !== "stack" || stageCard.classList.contains("is-full")) return;
    const above = getComputedStyle(stageCard).position === "sticky" ? stageCard : find(".topbar");
    const gap = find("#guide").getBoundingClientRect().top - above.getBoundingClientRect().bottom;
    if (gap < -1) window.scrollBy({ top: gap - 10, behavior: reducedMotion ? "auto" : "smooth" });
  }
  find("#search-open").addEventListener("click", () => search.open());

  // Theme follows the class that the rest of the site uses.
  const themeButton = find("#theme-btn");
  function renderTheme() {
    const dark = html.classList.contains("dark");
    themeButton.innerHTML = icon(dark ? "sun" : "moon", { size: 16, stroke: 2 });
    themeButton.setAttribute("aria-label", t(dark ? "Switch to light theme" : "Switch to dark theme"));
    themeButton.title = t(dark ? "Light theme" : "Dark theme");
    const step = current()?.steps[state.step];
    if (step) { stage.retheme(); view.retheme(step); }
  }
  let dark = html.classList.contains("dark");
  const themeObserver = new MutationObserver(() => {
    if (dark === html.classList.contains("dark")) return;
    dark = !dark;
    renderTheme();
  });
  themeObserver.observe(html, { attributes: true, attributeFilter: ["class"] });
  themeButton.addEventListener("click", () => {
    const apply = () => options.setDark(!html.classList.contains("dark"));
    if (!document.startViewTransition || reducedMotion) { apply(); return; }
    const box = themeButton.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(apply).ready.then(() => html.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 560, easing: "cubic-bezier(0.4, 0, 0.2, 1)", pseudoElement: "::view-transition-new(root)" },
    ), () => {});
  });

  // Language menu and mobile drawer
  const languageButton = find("#lang-btn");
  const languageMenu = find("#lang-menu");
  function setMenu(open: boolean) {
    languageMenu.hidden = !open;
    void languageMenu.offsetWidth;
    languageMenu.classList.toggle("is-open", open);
    languageButton.classList.toggle("is-open", open);
    languageButton.setAttribute("aria-expanded", String(open));
    if (open) languageMenu.querySelector<HTMLElement>(".is-on")?.focus({ preventScroll: true });
  }
  languageButton.addEventListener("click", () => setMenu(languageMenu.hidden));
  document.addEventListener("mousedown", event => {
    if (!(event.target as Element).closest(".lang, #lang-btn-2")) setMenu(false);
  }, listen);
  const menuButton = find("#menu-btn");
  function setDrawer(open: boolean) {
    if (open === root.classList.contains("is-drawer")) return;
    root.classList.toggle("is-drawer", open);
    menuButton.setAttribute("aria-expanded", String(open));
    if (open) { sidebar.reveal(state.lessonId); setTimeout(() => find("#drawer-close").focus({ preventScroll: true }), 50); }
    else if (find("#sidebar").contains(document.activeElement)) menuButton.focus({ preventScroll: true });
  }
  menuButton.addEventListener("click", () => setDrawer(true));
  find("#drawer-close").addEventListener("click", () => setDrawer(false));
  find("#drawer-backdrop").addEventListener("click", () => setDrawer(false));
  find("#lang-btn-2").addEventListener("click", () => { setDrawer(false); setMenu(true); });
  find("#course").addEventListener("click", event => {
    const row = (event.target as Element).closest<HTMLElement>(".lesson");
    if (!row || event.ctrlKey || event.metaKey || event.shiftKey || event.button) return;
    event.preventDefault();
    setDrawer(false);
    options.navigate(row.dataset.lesson!, 0);
  });

  window.addEventListener("keydown", event => {
    const target = event.target as Element;
    if (event.key === "Escape") {
      if (!languageMenu.hidden) { setMenu(false); languageButton.focus(); }
      else if (stageCard.classList.contains("is-full")) setFull(false);
      else setDrawer(false);
      return;
    }
    if (search.isOpen() || !languageMenu.hidden || event.ctrlKey || event.metaKey || event.altKey || target.closest("input, textarea")) return;
    if (event.key === "ArrowRight") move(1);
    else if (event.key === "ArrowLeft") move(-1);
    else if (event.key === "r" || event.key === "R") replay();
    else if (event.key === "0") stage.fit();
    else if (event.key === " " && !target.closest("button, a")) { event.preventDefault(); togglePause(); }
  }, listen);

  function layout() {
    const { innerWidth: width, innerHeight: height } = window;
    const kind = width >= 1200 && height >= 560 ? "desktop" : width >= 960 && height >= 600 ? "tablet" : "stack";
    root.dataset.layout = kind;
    if (kind === "desktop") {
      const zoom = Math.min(1, width / design.width, height / design.height);
      Object.assign(appWindow.style, { zoom: String(zoom), width: `${width / zoom}px`, height: `${height / zoom}px` });
      setDrawer(false);
      setFull(false);
    } else {
      if (kind !== "stack") setFull(false);
      Object.assign(appWindow.style, { zoom: "", width: "", height: "" });
    }
    view.fit();
    stage.refit();
    markScrollers();
  }
  window.addEventListener("resize", layout, listen);

  setFull(false);
  renderPause();
  renderTheme();
  layout();
  signal.addEventListener("abort", () => {
    themeObserver.disconnect();
    sidebar.destroy();
    stage.destroy();
    root.replaceChildren();
  });
  return { show, refreshProgress: sidebar.update };
}
