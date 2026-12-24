import { describe, expect, it } from "vitest";
import { course, lesson, question } from "../../content-schema/test/fixtures";
import {
  buildSearchIndex, courseOutline, emptyProgress, initialLessonState, isCorrectAnswer,
  lessonNeighbors, loadProgress, localize, migrateProgress, prerequisiteStatus,
  recordProgress, saveProgress, searchLessons, toggleBookmark, transitionLesson,
} from "../src";

describe("lesson shell", () => {
  it("uses module order across boundaries and reports missing prerequisites", () => {
    const other = { ...lesson, id: "second", prerequisites: [lesson.id] };
    const sequence = { ...course, modules: [...course.modules, { id: "b", title: course.title, lessonIds: ["second"] }] };
    expect(courseOutline(sequence, [other, lesson]).map(m => m.lessons[0]?.id)).toEqual([lesson.id, "second"]);
    expect(lessonNeighbors(sequence, lesson.id)).toEqual({ previous: undefined, next: "second" });
    expect(lessonNeighbors(sequence, "second").previous).toBe(lesson.id);
    expect(lessonNeighbors(sequence, "missing").next).toBeUndefined();
    expect(prerequisiteStatus(other, [])).toEqual({ ready: false, missing: [lesson.id] });
    expect(prerequisiteStatus(other, [lesson.id]).ready).toBe(true);
  });

  it("uses locale fallback and indexes title, objectives and glossary", () => {
    expect(localize({ en: " ", vi: "Đúng" }, "en")).toBe("Đúng");
    expect(localize({ en: "True" }, "vi")).toBe("True");
    const index = buildSearchIndex([{ ...lesson, title: { vi: "Điện áp", en: "Voltage" },
      glossary: [{ vi: "Cường độ", en: "Intensity" }] }], "vi");
    expect(searchLessons(index, "DIEN AP mach cuong do")).toHaveLength(1);
    expect(searchLessons(index, "Voltage")).toHaveLength(0);
  });

  it("moves within bounds, resumes, patches valid parameters and resets", () => {
    const start = initialLessonState(lesson, "removed");
    expect(transitionLesson(lesson, start, { type: "previous" })).toBe(start);
    const next = transitionLesson(lesson, start, { type: "next" });
    expect(next).toEqual(initialLessonState(lesson, "experiment"));
    expect(transitionLesson(lesson, next, { type: "next" })).toBe(next);
    expect(transitionLesson(lesson, next, { type: "go", stepId: "intro" })).toEqual(start);
    const updated = transitionLesson(lesson, next, { type: "parameters",
      patch: { voltage: 1.2, closed: false, mode: "ac", unknown: 7 } });
    expect(updated.parameters).toEqual({ voltage: 1.2, closed: false, mode: "ac" });
    for (const voltage of [1.23, 25, NaN, "1"]) {
      expect(transitionLesson(lesson, updated, { type: "parameters",
        patch: { voltage, closed: 1, mode: "missing" } })).toEqual(updated);
    }
    expect(transitionLesson(lesson, updated, { type: "reset" })).toEqual(start);
  });

  it("requires the exact answer set", () => {
    const multi = { ...question, type: "multiple-choice" as const, correctAnswers: ["a", "b"] };
    expect(isCorrectAnswer(multi, ["b", "a"])).toBe(true);
    expect(isCorrectAnswer(multi, ["a", "a"])).toBe(false);
    expect(isCorrectAnswer(question, [])).toBe(false);
  });
});

describe("progress v1", () => {
  it("round trips without mutating the original and preserves future data", () => {
    let raw = "{";
    const store = { getItem: () => raw, setItem: (_key: string, value: string) => { raw = value; } };
    const original = loadProgress(store);
    const progress = toggleBookmark(recordProgress(original, lesson.id, { stepId: "intro", completed: true }), lesson.id);
    expect(original).toEqual(emptyProgress());
    expect(saveProgress(progress, store)).toBe(true);
    expect(loadProgress(store)).toEqual(progress);
    expect(toggleBookmark(progress, lesson.id).bookmarks).toEqual([]);
    raw = '{"schemaVersion":2}';
    expect(loadProgress(store)).toEqual(original);
    expect(saveProgress(progress, store)).toBe(false);
    expect(raw).toBe('{"schemaVersion":2}');
    expect(migrateProgress({ ...progress, lessons: { broken: {} } })).toBeUndefined();
  });

  it("handles unavailable storage and quota errors", () => {
    expect(loadProgress()).toEqual(emptyProgress());
    expect(saveProgress(emptyProgress(), { getItem: () => null, setItem() { throw Error(); } })).toBe(false);
  });
});
