export type Locale = "vi" | "en";
export type MetricValue = string | number | null | undefined;
export interface Scene { entities: Record<string, { type: string }>; links?: Record<string, unknown>; flows?: unknown[] }
export interface Step {
  short: string; chapter: string; title: string; body: string[];
  callout?: { kind: string; text: string }; changes?: string[];
  /** Only the values that change; earlier values carry over. */
  metrics?: Record<string, MetricValue>; scene: Scene;
}
export interface Lesson {
  id: string; title: string; summary: string; minutes: number; level: string;
  metrics: string[]; legend: (string | [string, string])[];
  goals: { text: string; step: number }[]; steps: Step[];
  /** Translates metric words such as "yes" or "per doc". */
  t?: (text: string) => string;
}
export interface Module { id: string; num: string; title: string; color: string; lessons: { id: string; title: string }[] }
export interface CourseLesson { id: string; title: string; module: Module; index: number; of: number }
export interface Metric { label: string; icon: string; fmt(value: MetricValue): string; level?(value: MetricValue): string }
export type Dictionary = Record<string, string>;
export interface SearchOptions {
  host: HTMLElement; signal: AbortSignal; href(lessonId: string, step: number): string;
  getState(): { lessonId: string; step: number; done: Set<string>; recent: { lessonId: string; step: number }[] };
  lessons(): { meta: CourseLesson; lesson: Lesson | undefined }[];
  prepare(): Promise<unknown>; onPick(lessonId: string, step: number): void;
}
export interface Search { open(): void; close(): void; isOpen(): boolean; reset(): void }

export interface StageView {
  paused: boolean;
  onCards: ((shown: boolean) => void) | null;
  onView: ((zoomed: boolean) => void) | null;
  onSwipe: ((direction: 1 | -1) => void) | null;
  svg: SVGSVGElement;
  frame(scenes: Scene[]): void;
  goTo(scene: Scene, options?: { instant?: boolean }): void;
  clear(): void; refit(): void; fit(): void; retheme(): void; destroy(): void;
}
/** What a recovered course engine offers to the player. */
export interface Engine {
  Stage: new (host: HTMLElement) => StageView;
  icon(name: string, options?: { size?: number; stroke?: number; cls?: string }): string;
  folder(color: string): string;
  modules: Module[];
  chapters: Record<string, { label: string; tone: string }>;
  courseLessons: CourseLesson[];
  setLanguage(locale: Locale, dictionary: Dictionary): void;
  translate(text: string, values?: Record<string, string | number>): string;
  translateLesson(lesson: Lesson, translate: (text: string) => string, onMetric?: (text: string) => void, onNumber?: (text: string) => string): Lesson;
  /** Writes numbers the way the current language does. */
  localizeNumber?: (text: string) => string;
  uiText(text: string): string | undefined;
  metrics: Record<string, Metric>;
  callouts: Record<string, { icon: string; title: string }>;
  levels: Record<string, string>;
  legendHtml(legend: Lesson["legend"]): string;
  panelSvg(step: Step): string;
  fitText(element: Element | null, minimum: number): void;
  createSearch(options: SearchOptions): Search;
}
export interface Links { home: string; [name: string]: string }
export interface NavItem { label: string; icon: string; /** Key in `Links`. */ link?: string; /** Message for a section the source has not opened. */ soon?: string }
/** One recovered course: its engine, its lessons and what differs in the frame. */
export interface StepCourse {
  rootClass: string;
  engine: Engine;
  lessonLoaders: Record<string, () => Promise<{ default: Lesson }>>;
  viLoaders: Record<string, () => Promise<{ default: Dictionary }>>;
  ui: () => Promise<{ default: Dictionary }>;
  nav: NavItem[];
  /** The stylesheet has a step bar for the full-screen diagram. */
  stepBar?: boolean;
}
