import type { Links, Locale, StepCourse } from "./types";

export const escapeHtml = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

const names = { vi: "Tiếng Việt", en: "English" } as const;

// The original author stays credited wherever the source shows the credit.
const credit = (t: StepCourse["engine"]["translate"]) => `
  <a class="credit" href="https://x.com/DilumSanjaya" target="_blank" rel="noopener" title="${t("Dilum Sanjaya on X")}">
    <span class="credit__x" aria-hidden="true"><svg width="13" height="13" viewBox="0 0 24 24"><path fill="currentColor" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg></span>
    <span class="credit__text"><small>${t("designed by")}</small><b><span>@DilumSanjaya</span></b></span>
  </a>`;

export function shell(locale: Locale, links: Links, course: StepCourse) {
  const { courseLessons, icon, translate: t } = course.engine;
  const nav = (size: number) => course.nav.map(item => {
    const inner = `${icon(item.icon, { size })}<span>${t(item.label)}</span>`;
    if (item.link) return `<a class="nav__item" href="${links[item.link]}">${inner}</a>`;
    if (item.soon) return `<button class="nav__item" type="button" data-soon="${item.soon}" data-icon="${item.icon}">${inner}</button>`;
    return `<a class="nav__item btn-pop is-active" aria-current="true" href="#lesson">${inner}</a>`;
  }).join("");
  const language = t("Language: {name}", { name: names[locale] });
  const shortcut = /Mac|iPhone|iPad/.test(navigator.userAgent) ? "⌘K" : "Ctrl K";
  return `
  <div class="window">
    <header class="topbar">
      <button class="menu-btn" id="menu-btn" type="button" aria-label="${t("Open the course menu")}" aria-expanded="false" aria-controls="sidebar">${icon("menu", { size: 19, stroke: 2.2 })}</button>
      <a class="brand" href="${links.home}" aria-label="How Things Work">
        <svg class="logo" width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
          <rect x="3" y="3" width="26" height="26" rx="7" fill="#fcd4ad" stroke="#1d1b18" stroke-width="1.8"/>
          <path d="M11 9v14M21 9v14M11 16h10" fill="none" stroke="#1d1b18" stroke-width="2.6" stroke-linecap="round"/>
        </svg>
        <span class="brand__name">How Things <span>Work</span></span>
      </a>
      <nav class="nav">${nav(17)}</nav>
      <button class="search" id="search-open" type="button" aria-label="${t("Search the course")}">
        ${icon("search", { size: 16, stroke: 2 })}
        <span class="search__hint">${t("Search lessons & concepts…")}</span><kbd>${shortcut}</kbd>
      </button>
      <div class="lang">
        <button class="lang__btn" id="lang-btn" type="button" aria-haspopup="menu" aria-expanded="false" aria-label="${language}">
          ${icon("globe", { size: 16, stroke: 2 })}<span class="lang__code">${locale.toUpperCase()}</span>${icon("chevronDown", { size: 14, stroke: 2.2, cls: "lang__chev" })}
        </button>
        <div class="lang__menu" id="lang-menu" role="menu" aria-label="${t("Language")}" hidden>
          <div class="lang__head">${t("Language")}</div>
          <div class="lang__grid">${(["vi", "en"] as const).map(code => `
            <a class="lang__item ${code === locale ? "is-on" : ""}" role="menuitemradio" aria-checked="${code === locale}" data-lang="${code}" href="#">
              <span class="lang__tile">${code === locale ? icon("check", { size: 14, stroke: 3 }) : code.toUpperCase()}</span>
              <span class="lang__names"><b lang="${code}">${names[code]}</b><span>${t(code === "vi" ? "Vietnamese" : "English")}</span></span>
            </a>`).join("")}
          </div>
        </div>
      </div>
      <button class="theme-btn" id="theme-btn" type="button"></button>
      ${credit(t)}
    </header>
    <div class="body">
      <aside class="sidebar" id="sidebar" aria-label="${t("Course")}">
        <nav class="drawer-nav">${nav(16)}</nav>
        <div class="tree-root">
          <svg width="22" height="18" viewBox="0 0 20 16" aria-hidden="true"><path d="M1 3a2 2 0 0 1 2-2h4.3l2 2.2H17a2 2 0 0 1 2 2V13a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2Z" fill="currentColor"/></svg>
          <span>${t("Course")}</span>
          <span class="tree-root__meta">${t("{n} lessons", { n: courseLessons.length })}</span>
          <button class="drawer-close" id="drawer-close" type="button" aria-label="${t("Close the course menu")}">${icon("close", { size: 18, stroke: 2.2 })}</button>
        </div>
        <nav class="course" id="course"></nav>
        <section class="card progress" id="progress"></section>
        <div class="drawer-foot">
          <button class="lang__btn" id="lang-btn-2" type="button" aria-haspopup="menu" aria-label="${language}">${icon("globe", { size: 16, stroke: 2 })}<span class="lang__code">${names[locale]}</span></button>
          ${credit(t)}
        </div>
      </aside>
      <div class="drawer-backdrop" id="drawer-backdrop"></div>
      <main class="sheet" id="lesson">
        <div class="lesson-head" id="head"></div>
        <section class="card stage" aria-label="${locale === "vi" ? "Mô phỏng" : "Simulation"}">
          <div class="stage__hud" id="hud"></div>
          <div class="stage__tools">
            <button class="tool tool--fit" id="fit" type="button" title="${t("Back to the whole diagram (0)")}" hidden>${icon("zoomOut", { size: 15, stroke: 2 })}<span>${t("Fit")}</span></button>
            <button class="tool" id="replay" type="button" title="${t("Replay this step (R)")}">${icon("replay", { size: 15, stroke: 2 })}<span>${t("Replay")}</span></button>
            <button class="tool" id="pause" type="button"></button>
            <button class="tool tool--expand" id="expand" type="button"></button>
          </div>
          <div class="stage__canvas" id="canvas"></div>
          <div class="stage__legend" id="legend"></div>
          ${course.stepBar ? `<div class="stage__step" id="stage-step">
            <button class="btn-ghost" id="fs-back" type="button" aria-label="${t("Back")}">${icon("arrowLeft", { size: 15, stroke: 2.2 })}</button>
            <div class="stage__step-text"><small id="fs-count"></small><b id="fs-title"></b></div>
            <button class="btn-pop btn-next" id="fs-next" type="button"><span class="btn-next__label">${t("Next")}</span>${icon("arrowRight", { size: 15, stroke: 2.2 })}</button>
          </div>
          <div class="stage__turn" aria-hidden="true">${icon("smartphone", { size: 15, stroke: 2 })}<span>${t("Turn sideways for a bigger view")}</span></div>` : ""}
        </section>
        <section class="card timeline" id="timeline"></section>
      </main>
      <aside class="rail" aria-label="${locale === "vi" ? "Nội dung bước" : "Step guide"}">
        <section class="card guide" id="guide"></section>
        <section class="card goals" id="goals"></section>
      </aside>
    </div>
    <div class="toast" id="toast" role="status" aria-live="polite"></div>
  </div>`;
}
