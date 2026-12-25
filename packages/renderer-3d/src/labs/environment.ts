export type Locale = "vi" | "en";

export interface LabOptions {
  locale: Locale;
  /** Source id of the lesson to open first. */
  lessonId: string;
  dictionary: Record<string, string>;
  done(): string[];
  onDone(lessonIds: string[]): void;
  /** The lab moved to another lesson. */
  onLesson(lessonId: string): void;
  setLanguage(locale: Locale): void;
}

/** What a recovered lab may touch instead of the real page globals. */
export interface LabEnvironment {
  locale: Locale;
  dictionary: unknown;
  setLanguage(locale: Locale): void;
  globals: Record<string, unknown>;
}

interface LabHandle { selectExperiment?: (id: string) => void; selectLesson?: (id: string) => void }

/** Gives a lab its own page: `host` stands in for <html> and <body>, and `destroy` stops whatever was started. */
export function createLab(host: HTMLElement, options: LabOptions, wrapDictionary: boolean) {
  const stop = new AbortController();
  const frames = new Set<number>();
  const timers = new Set<number>();
  const observers = new Set<ResizeObserver>();
  let handle: LabHandle = {};
  const live = <T extends unknown[]>(run: (...args: T) => void) => (...args: T) => { if (!stop.signal.aborted) run(...args); };

  /** Reads from the real object, except for the given members. */
  function stand<T extends object>(target: T, members: Record<string, unknown>, write: (key: string, value: unknown) => boolean): T {
    return new Proxy(target, {
      get(_, key) {
        if (typeof key === "string" && Object.hasOwn(members, key)) return members[key];
        const value: unknown = Reflect.get(target, key, target);
        // Methods need their real owner; constructors must stay as they are.
        return typeof value === "function" && !/^[A-Z]/.test(String(key)) ? value.bind(target) : value;
      },
      set: (_, key, value) => write(String(key), value),
    });
  }
  const listen = (target: EventTarget) => (type: string, run: EventListener, settings?: boolean | AddEventListenerOptions) =>
    target.addEventListener(type, run, { ...(typeof settings === "object" ? settings : { capture: !!settings }), signal: stop.signal });

  const pageDocument = stand(document, {
    documentElement: host, body: host, addEventListener: listen(document),
    querySelector: (selector: string) => host.querySelector(selector),
    querySelectorAll: (selector: string) => host.querySelectorAll(selector),
    getElementById: (id: string) => host.querySelector(`#${CSS.escape(id)}`),
  }, (key, value) => {
    // The lab writes its first title before it has translated itself.
    if (key === "title") document.title = String(value).split(" | ").map(part => options.dictionary[part] ?? part).join(" | ");
    return true;
  });
  const pageWindow = stand(window, { addEventListener: listen(window) }, (key, value) => {
    if (key === "__app") handle = value as LabHandle;
    return true;
  });

  const storage = {
    getItem(key: string) {
      if (key.endsWith(":done")) return JSON.stringify(options.done());
      return key.endsWith(":lang") ? null : localStorage.getItem(`htw.${key}`);
    },
    setItem(key: string, value: string) {
      if (key.endsWith(":done")) options.onDone(JSON.parse(value));
      else if (!key.endsWith(":lang")) localStorage.setItem(`htw.${key}`, value);
    },
    removeItem(key: string) { if (key.endsWith(":done")) options.onDone([]); else localStorage.removeItem(`htw.${key}`); },
  };

  const environment: LabEnvironment = {
    locale: options.locale,
    dictionary: wrapDictionary ? () => Promise.resolve({ default: options.dictionary }) : options.dictionary,
    setLanguage: options.setLanguage,
    globals: {
      document: pageDocument, window: pageWindow, localStorage: storage,
      location: { pathname: `/${options.lessonId}`, hash: `#${options.lessonId}`, search: `?lang=${options.locale}`, href: window.location.href },
      history: {
        replaceState(_: unknown, __: string, url: string) { options.onLesson(url.replace(/^[/#]/, "").split("?")[0]!); },
      },
      requestAnimationFrame(run: FrameRequestCallback) {
        const id = requestAnimationFrame(time => { frames.delete(id); if (!stop.signal.aborted) run(time); });
        frames.add(id);
        return id;
      },
      cancelAnimationFrame(id: number) { frames.delete(id); cancelAnimationFrame(id); },
      setTimeout(run: () => void, delay?: number) {
        const id = window.setTimeout(() => { timers.delete(id); live(run)(); }, delay);
        timers.add(id);
        return id;
      },
      setInterval(run: () => void, delay?: number) {
        const id = window.setInterval(live(run), delay);
        timers.add(id);
        return id;
      },
      ResizeObserver: class extends ResizeObserver {
        constructor(run: ResizeObserverCallback) { super(run); observers.add(this); }
      },
    },
  };

  return {
    environment,
    select(lessonId: string) { (handle.selectExperiment ?? handle.selectLesson)?.(lessonId); },
    destroy() {
      stop.abort();
      frames.forEach(id => cancelAnimationFrame(id));
      timers.forEach(id => { clearTimeout(id); clearInterval(id); });
      observers.forEach(observer => observer.disconnect());
      for (const canvas of host.querySelectorAll("canvas")) {
        // Browsers allow only a few WebGL contexts, so give this one back at once.
        if (canvas.id === "board-canvas") canvas.getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext();
      }
      host.replaceChildren();
      host.className = host.dataset.lab ?? "";
    },
  };
}
