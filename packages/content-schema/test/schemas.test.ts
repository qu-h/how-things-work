import { describe, expect, it } from "vitest";
import {
  assetPathSchema, courseManifestSchema, idSchema, lessonManifestSchema, localizedStringSchema,
  parameterSchema, quizQuestionSchema, quizSchema, sourceSchema,
} from "../src";
import { course, lesson, question, quiz, select, slider, title } from "./fixtures";

describe("shared fields", () => {
  it("accepts lowercase segments and requires both locale strings", () => {
    expect(idSchema.parse("rc-circuit-2")).toBe("rc-circuit-2");
    expect(localizedStringSchema.parse(title)).toEqual(title);
    expect(localizedStringSchema.safeParse({ vi: "Điện" }).success).toBe(false);
    expect(localizedStringSchema.safeParse({ ...title, en: " \t" }).success).toBe(false);
  });

  it.each(["", "Ohm", "ohm_law", "-ohm", "ohm-", "ohm--law", "ohm/law", "điện", "ohm\n"])(
    "rejects malformed ID %j",
    (value) => expect(idSchema.safeParse(value).success).toBe(false),
  );

  it("accepts nested assets with Unicode filenames", () => {
    expect(assetPathSchema.parse("assets/điện/hình-01.svg")).toBe("assets/điện/hình-01.svg");
  });

  it.each([
    "../escape.svg", "assets/../escape.svg", "assets/./diagram.svg", "assets/a//b.svg",
    "assets\\..\\escape.svg", "assets/..\\escape.svg", "assets/%2e%2e/escape.svg",
    "/assets/a.svg", "C:/assets/a.svg", "assets/C:/escape.svg", "https://example.org/a.svg",
    "assets/NUL.svg", "assets/a.svg?x=1", "assets/a.svg\n", "assets/", "assets",
  ])("rejects unsafe asset path %j", (value) => {
    expect(assetPathSchema.safeParse(value).success).toBe(false);
  });
});

describe("parameter schema", () => {
  it("accepts all three kinds and allows a decimal slider default", () => {
    expect(parameterSchema.parse(slider)).toEqual(slider);
    expect(parameterSchema.parse({ ...slider, min: -0.3, max: 1, default: 0 })).toMatchObject({ default: 0 });
    expect(parameterSchema.parse({ id: "closed", type: "toggle", default: false })).toMatchObject({ default: false });
    expect(parameterSchema.parse(select)).toEqual(select);
  });

  it.each([
    { max: 0 }, { max: -1 }, { min: Number.NaN }, { max: Infinity }, { step: 0 },
    { step: -1 }, { step: 25 }, { default: -1 }, { default: 25 }, { default: 0.35 },
    { default: "1" }, { unit: "\t " },
  ])("rejects invalid slider fields %j", (fields) => {
    expect(parameterSchema.safeParse({ ...slider, ...fields }).success).toBe(false);
  });

  it.each([
    { ...select, default: "missing" },
    { ...select, options: [] },
    { ...select, options: [select.options[0], select.options[0]] },
    { ...select, options: [{ value: "dc", label: { vi: "Một chiều" } }] },
    { id: "closed", type: "toggle", default: 1 },
    { id: "unknown", type: "dial", default: true },
  ])("rejects invalid toggle or select %j", (parameter) => {
    expect(parameterSchema.safeParse(parameter).success).toBe(false);
  });
});

const source = {
  title: "Instructional reference for a synthetic test fixture",
  url: "https://example.org/reference",
  publisher: "Fixture publisher",
  accessed: "2024-02-29",
};

describe("lesson and course manifests", () => {
  it("accepts a draft with no sources and reviewed manifests with a source", () => {
    expect(lessonManifestSchema.parse(lesson)).toEqual(lesson);
    expect(lessonManifestSchema.safeParse({ ...lesson, reviewStatus: "approved", sources: [source] }).success).toBe(true);
    expect(lessonManifestSchema.safeParse({ ...lesson, reviewStatus: "auto-reviewed", sources: [source] }).success).toBe(true);
    expect(courseManifestSchema.parse(course)).toEqual(course);
  });

  it.each([
    { schemaVersion: 2 }, { id: "Ohm" }, { slug: "../ohm" }, { courseId: "" }, { moduleId: "a/b" },
    { order: 0 }, { order: 1.5 }, { difficulty: "expert" }, { estimatedMinutes: 0 },
    { prerequisites: ["Ohm"] }, { prerequisites: ["one", "one"] }, { renderer: "svg" },
    { simulationId: "external/model" }, { parameters: [slider, slider] },
    { steps: [] }, { steps: ["Intro"] }, { steps: ["intro", "intro"] },
    { steps: [{ id: "intro" }] }, { learningObjectives: [] },
    { learningObjectives: [lesson.learningObjectives[0], lesson.learningObjectives[0]] },
    { reviewStatus: "approved" }, { reviewStatus: "auto-reviewed" }, { reviewStatus: "published" },
    { contentVersion: 0 }, { contentVersion: "1" }, { assets: ["assets/../diagram.svg"] },
    { assets: ["assets/diagram.svg", "assets/diagram.svg"] },
  ])("rejects malformed lesson fields %j", (fields) => {
    expect(lessonManifestSchema.safeParse({ ...lesson, ...fields }).success).toBe(false);
  });

  it.each([
    { schemaVersion: "1" }, { slug: "Electronics" }, { title: { en: "Electronics" } },
    { modules: [] }, { modules: [{ id: "fundamentals", title, lessonIds: [] }] },
  ])("rejects malformed course fields %j", (fields) => {
    expect(courseManifestSchema.safeParse({ ...course, ...fields }).success).toBe(false);
  });

  it("validates source URLs, calendar dates, publisher and optional license", () => {
    expect(sourceSchema.parse({ ...source, license: "CC BY 4.0" })).toMatchObject({ license: "CC BY 4.0" });
    expect(sourceSchema.safeParse({ ...source, publisher: undefined }).success).toBe(true);
    for (const fields of [
      { url: "/reference" }, { url: "file:///secret" }, { accessed: "2025-02-29" },
      { accessed: "29/02/2024" }, { publisher: " " }, { license: "" },
    ]) {
      expect(sourceSchema.safeParse({ ...source, ...fields }).success).toBe(false);
    }
  });
});

describe("quiz schema", () => {
  const trueFalse = {
    ...question, type: "true-false",
    options: [{ id: "true", label: title }, { id: "false", label: title }],
    correctAnswers: ["true"],
  };

  it("accepts all three types of question and preserves the declared option order", () => {
    expect(quizSchema.parse(quiz)).toEqual(quiz);
    const multiple = { ...question, type: "multiple-choice", correctAnswers: ["decreases", "increases"] };
    expect(quizQuestionSchema.parse(multiple)).toEqual(multiple);
    expect(quizQuestionSchema.parse(trueFalse)).toEqual(trueFalse);
  });

  it.each([
    { ...question, correctAnswers: [] },
    { ...question, correctAnswers: ["wrong-id"] },
    { ...question, correctAnswers: ["increases", "decreases"] },
    { ...question, type: "multiple-choice", correctAnswers: [] },
    { ...question, type: "multiple-choice", correctAnswers: ["increases", "increases"] },
    { ...question, options: [question.options[0], question.options[0]] },
    { ...question, explanation: { vi: "Mạch điện" } },
    { ...question, objectiveIds: [] },
    { ...question, objectiveIds: ["predict-current", "predict-current"] },
    { ...trueFalse, options: [trueFalse.options[0], trueFalse.options[0]] },
    { ...trueFalse, options: question.options },
    { ...trueFalse, correctAnswers: ["false", "true"] },
    { ...trueFalse, correctAnswers: [true] },
  ])("rejects malformed question %j", (candidate) => {
    expect(quizQuestionSchema.safeParse(candidate).success).toBe(false);
  });

  it("rejects duplicate question IDs", () => {
    expect(quizSchema.safeParse({ ...quiz, questions: [question, question] }).success).toBe(false);
  });
});
