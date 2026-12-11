import type { CourseManifest, LessonManifest, Quiz, QuizQuestion } from "../src";

export const title = { vi: "Mạch điện", en: "Electric circuit" };
export const coursePath = "content/electronics/course.json";
export const lessonPath = "content/electronics/ohms-law/lesson.json";
export const quizPath = "content/electronics/ohms-law/quiz.json";

export const slider = {
  id: "voltage", type: "slider", min: 0, max: 24, step: 0.1, default: 0.3, unit: "V",
} as const;

export const select = {
  id: "mode",
  type: "select",
  options: [{ value: "dc", label: title }, { value: "ac", label: title }],
  default: "dc",
} as const;

export const course: CourseManifest = {
  schemaVersion: 1,
  id: "electronics",
  slug: "electronics",
  title,
  modules: [{ id: "fundamentals", title, lessonIds: ["ohms-law"] }],
};

export const lesson: LessonManifest = {
  schemaVersion: 1,
  id: "ohms-law",
  slug: "ohms-law",
  courseId: "electronics",
  moduleId: "fundamentals",
  order: 1,
  title,
  difficulty: "beginner",
  estimatedMinutes: 10,
  prerequisites: [],
  renderer: "2d",
  simulationId: "ohms-law",
  parameters: [slider, { id: "closed", type: "toggle", default: true }, { ...select, options: [...select.options] }],
  steps: ["intro", "experiment"],
  learningObjectives: [{ id: "predict-current", text: title }],
  sources: [],
  reviewStatus: "draft",
  contentVersion: 1,
  assets: ["assets/điện/diagram-1.svg"],
};

export const question = {
  id: "current",
  type: "single-choice",
  prompt: title,
  options: [{ id: "increases", label: title }, { id: "decreases", label: title }],
  correctAnswers: ["increases"],
  explanation: title,
  objectiveIds: ["predict-current"],
} satisfies QuizQuestion;

export const quiz: Quiz = { schemaVersion: 1, lessonId: "ohms-law", questions: [question] };
