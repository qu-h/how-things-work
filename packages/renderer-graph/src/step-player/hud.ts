import type { Engine, Lesson, MetricValue } from "./types";

/** Metric chips above the diagram; values count and chips resize between steps. */
export function createHud(root: HTMLElement, { icon, metrics, translate: t }: Engine) {
  const hud = root.querySelector<HTMLElement>("#hud")!;
  let previous: Record<string, MetricValue> = {};
  const running = new Map<HTMLElement, object>();

  function build(lesson: Lesson) {
    previous = {};
    running.clear();
    hud.innerHTML = lesson.metrics.map(key => `<div class="chip" data-k="${key}">
      <span class="chip__label">${icon(metrics[key]!.icon, { size: 12, stroke: 2 })}${t(metrics[key]!.label)}</span>
      <span class="chip__value">–</span></div>`).join("");
  }

  function update(lesson: Lesson, index: number, animate: boolean) {
    const values: Record<string, MetricValue> = Object.assign({}, ...lesson.steps.slice(0, index + 1).map(step => step.metrics));
    for (const key of lesson.metrics) {
      const metric = metrics[key]!;
      const format = (value: MetricValue) => typeof value === "string" && lesson.t ? lesson.t(value) : metric.fmt(value);
      const chip = hud.querySelector<HTMLElement>(`.chip[data-k="${key}"]`)!;
      const label = chip.querySelector<HTMLElement>(".chip__value")!;
      const value = values[key];
      const before = previous[key];
      previous[key] = value;
      chip.dataset.level = metric.level ? metric.level(value) : "none";
      const changed = before !== undefined && before !== value;
      if (changed && animate) restart(chip, "is-changed");
      const fromWidth = chip.offsetWidth;
      chip.style.width = "";
      label.textContent = String(format(value));
      const toWidth = chip.offsetWidth;
      const counting = animate && typeof before === "number" && typeof value === "number" && before !== value;
      if (!animate || (!counting && fromWidth === toWidth)) { running.delete(chip); continue; }
      if (counting) label.textContent = String(format(before));
      else if (changed) restart(label, "is-swap");
      chip.style.width = `${fromWidth}px`;
      const token = {};
      running.set(chip, token);
      const start = performance.now();
      const duration = counting ? 900 : 480;
      requestAnimationFrame(function tick(now) {
        if (running.get(chip) !== token || !chip.isConnected) return;
        const x = Math.min(1, (now - start) / duration);
        const eased = 1 - (1 - x) ** 3;
        if (counting) label.textContent = String(metric.fmt(before + (value - before) * eased));
        chip.style.width = `${fromWidth + (toWidth - fromWidth) * eased}px`;
        if (x < 1) requestAnimationFrame(tick);
        else { chip.style.width = ""; label.textContent = String(format(value)); }
      });
    }
  }
  return { build, update };
}

/** Restarts a CSS animation bound to a class. */
export function restart(element: HTMLElement, name: string) {
  element.classList.remove(name);
  void element.offsetWidth;
  element.classList.add(name);
}
