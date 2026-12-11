import { describe, expect, it } from "vitest";
import { validateContent, type ContentIssueCode, type ContentValidationInput, type LessonContent } from "../src";
import { course, coursePath, lesson, lessonPath, question, quiz, quizPath, slider, title } from "./fixtures";

function lessonContent(data: unknown = lesson, quizData: unknown = quiz): LessonContent {
  return { manifest: { filePath: lessonPath, data }, translations: title, quiz: { filePath: quizPath, data: quizData } };
}

function catalog(changes: Partial<ContentValidationInput> = {}): ContentValidationInput {
  return {
    courses: [{ filePath: coursePath, data: course }],
    lessons: [lessonContent()],
    simulationIds: ["ohms-law"],
    ...changes,
  };
}

function expectIssue(
  input: ContentValidationInput,
  code: ContentIssueCode,
  filePath: string,
  fieldPath: (number | string)[],
): void {
  expect(validateContent(input)).toContainEqual({
    code, filePath, fieldPath, message: expect.any(String), fixHint: expect.stringMatching(/\S/),
  });
}

describe("catalog cross-validation", () => {
  it("accepts a complete catalog and cross-course prerequisites", () => {
    expect(validateContent(catalog())).toEqual([]);
    const other = { ...lesson, id: "rc-circuit", slug: "rc", courseId: "circuits", simulationId: "rc-circuit" };
    const otherCourse = {
      ...course, id: "circuits", slug: "circuits",
      modules: [{ ...course.modules[0], lessonIds: [other.id] }],
    };
    const otherLesson = lessonContent(other, { ...quiz, lessonId: other.id });
    expect(validateContent(catalog({
      courses: [...catalog().courses, { filePath: "content/circuits/course.json", data: otherCourse }],
      lessons: [lessonContent({ ...lesson, prerequisites: [other.id] }), {
        ...otherLesson, manifest: { filePath: "content/circuits/rc-circuit/lesson.json", data: other },
      }],
      simulationIds: new Set(["ohms-law", "rc-circuit"]),
    }))).toEqual([]);
  });

  it("reports duplicate course and lesson IDs and slugs even if another field is invalid", () => {
    const anotherCourse = "content/duplicate/course.json";
    const anotherLesson = "content/duplicate/lesson.json";
    const duplicate = catalog({
      courses: [...catalog().courses, { filePath: anotherCourse, data: course }],
      lessons: [...catalog().lessons, {
        ...lessonContent(), manifest: { filePath: anotherLesson, data: { ...lesson, title: "wrong shape" } },
      }],
    });
    expectIssue(duplicate, "duplicate-id", anotherCourse, ["id"]);
    expectIssue(duplicate, "duplicate-slug", anotherCourse, ["slug"]);
    expectIssue(duplicate, "duplicate-id", anotherLesson, ["id"]);
    expectIssue(duplicate, "duplicate-slug", anotherLesson, ["slug"]);
  });

  it("reports missing prerequisites, self references and unknown simulations", () => {
    const input = catalog({
      lessons: [lessonContent({ ...lesson, prerequisites: ["missing", lesson.id], simulationId: "unknown" })],
    });
    expectIssue(input, "missing-reference", lessonPath, ["prerequisites", 0]);
    expectIssue(input, "invalid-reference", lessonPath, ["prerequisites", 1]);
    expectIssue(input, "unknown-simulation", lessonPath, ["simulationId"]);
  });

  it("reports missing lesson, course, and module links", () => {
    expectIssue(catalog({ lessons: [] }), "missing-reference", coursePath, ["modules", 0, "lessonIds", 0]);
    expectIssue(catalog({ courses: [] }), "missing-reference", lessonPath, ["courseId"]);
    expectIssue(catalog({
      lessons: [lessonContent({ ...lesson, moduleId: "missing" })],
    }), "missing-reference", lessonPath, ["moduleId"]);
    expectIssue(catalog({
      courses: [{ filePath: coursePath, data: { ...course, modules: [{ ...course.modules[0], lessonIds: ["other"] }] } }],
    }), "missing-reference", lessonPath, ["id"]);
  });

  it("reports duplicate modules, repeated lesson placements, and inconsistent placement or order", () => {
    const [module] = course.modules;
    const input = catalog({
      courses: [{ filePath: coursePath, data: { ...course, modules: [module, module] } }],
      lessons: [lessonContent({ ...lesson, order: 2 })],
    });
    expectIssue(input, "duplicate-id", coursePath, ["modules", 1, "id"]);
    expectIssue(input, "duplicate-id", coursePath, ["modules", 1, "lessonIds", 0]);
    expectIssue(input, "invalid-reference", lessonPath, ["order"]);
    expectIssue(catalog({
      lessons: [lessonContent({ ...lesson, moduleId: "other-module" })],
    }), "invalid-reference", coursePath, ["modules", 0, "lessonIds", 0]);
  });

  it("reports missing objective references and a quiz assigned to the wrong lesson", () => {
    const brokenQuiz = { ...quiz, lessonId: "other", questions: [{ ...question, objectiveIds: ["missing"] }] };
    const input = catalog({ lessons: [lessonContent(lesson, brokenQuiz)] });
    expectIssue(input, "invalid-reference", quizPath, ["lessonId"]);
    expectIssue(input, "missing-reference", quizPath, ["questions", 0, "objectiveIds", 0]);
  });
});

describe("content diagnostics", () => {
  it.each([
    [{ parameters: [{ ...slider, default: 25 }] }, "invalid-parameter-default", ["parameters", 0, "default"]],
    [{ steps: ["intro", "intro"] }, "invalid-step", ["steps", 1]],
    [{ steps: [] }, "invalid-step", ["steps"]],
    [{ steps: ["Intro"] }, "invalid-step", ["steps", 0]],
    [{ assets: ["assets/../diagram.svg"] }, "unsafe-asset-path", ["assets", 0]],
    [{ title: { vi: "Điện" } }, "missing-translation", ["title", "en"]],
    [{ title: { ...title, en: " " } }, "missing-translation", ["title", "en"]],
    [{ reviewStatus: "approved" }, "missing-sources", ["sources"]],
  ] satisfies [Partial<Record<string, unknown>>, ContentIssueCode, (string | number)[]][])(
    "reports the specific rule and location for %j",
    (fields, code, path) => {
      expectIssue(catalog({ lessons: [lessonContent({ ...lesson, ...fields })] }), code, lessonPath, path);
    },
  );

  it("reports paths for a missing or blank MDX translation and a missing quiz", () => {
    const incomplete = catalog({
      lessons: [{ manifest: { filePath: "content\\electronics\\ohms-law\\lesson.json", data: lesson },
        translations: { en: " \n" } }],
    });
    expectIssue(incomplete, "missing-translation", "content\\electronics\\ohms-law\\vi.mdx", []);
    expectIssue(incomplete, "missing-translation", "content\\electronics\\ohms-law\\en.mdx", []);
    expectIssue(incomplete, "missing-quiz", "content\\electronics\\ohms-law\\quiz.json", []);
  });

  it("reports quiz answers that do not match the option IDs", () => {
    const input = catalog({
      lessons: [lessonContent(lesson, { ...quiz, questions: [{ ...question, correctAnswers: ["missing"] }] })],
    });
    expectIssue(input, "invalid-quiz-answer", quizPath, ["questions", 0, "correctAnswers", 0]);
  });
});
