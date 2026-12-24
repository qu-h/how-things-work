import { lessonManifestSchema, quizSchema, type Locale } from "@htw/content-schema";

export const names = ["lesson.json", "quiz.json", "vi.mdx", "en.mdx"] as const;
export type Files = Record<typeof names[number], string>;
const pretty = (value: unknown) => JSON.stringify(value, null, 2) + "\n";

export function template(): Files {
  const id = "new-lesson";
  return {
    "lesson.json": pretty({
      schemaVersion: 1, id, slug: id, courseId: "electronics", moduleId: "basics", order: 1,
      title: { vi: "Bài mới", en: "New lesson" }, difficulty: "beginner", estimatedMinutes: 5,
      prerequisites: [], renderer: "2d", simulationId: id,
      parameters: [{ id: "switch", type: "toggle", default: false }],
      steps: ["start"], learningObjectives: [{ id: "observe", text: { vi: "Quan sát", en: "Observe" } }],
      sources: [], reviewStatus: "draft", contentVersion: 1,
    }),
    "quiz.json": pretty({
      schemaVersion: 1, lessonId: id, questions: [{
        id: "initial", type: "true-false", objectiveIds: ["observe"],
        prompt: { vi: "Ban đầu công tắc bật.", en: "The switch starts on." },
        options: [{ id: "true", label: { vi: "Đúng", en: "True" } },
          { id: "false", label: { vi: "Sai", en: "False" } }],
        correctAnswers: ["false"], explanation: { vi: "Mặc định là tắt.", en: "It defaults to off." },
      }],
    }),
    "vi.mdx": "# Bài mới\n", "en.mdx": "# New lesson\n",
  };
}

function object(text: string): Record<string, unknown> | undefined {
  try {
    const data = JSON.parse(text);
    if (data && typeof data === "object" && !Array.isArray(data)) return data;
  } catch { /* Keep invalid text editable. */ }
}

export function setReview(files: Files, status: "draft" | "auto-reviewed"): Files {
  const data = object(files["lesson.json"]);
  return data ? { ...files, "lesson.json": pretty({ ...data, reviewStatus: status }) } : files;
}

export function importFiles(entries: [string, string][]): Files {
  const files = Object.fromEntries(entries) as Files;
  if (entries.length !== names.length || !names.every(name => typeof files[name] === "string")) {
    throw new Error("Expected one of each lesson file.");
  }
  return object(files["lesson.json"])?.reviewStatus === "approved" ? setReview(files, "draft") : files;
}

export function inspect(files: Files, locale: Locale) {
  const vi = locale === "vi";
  const errors: string[] = [];
  const manifest = object(files["lesson.json"]);
  const quiz = object(files["quiz.json"]);
  const lesson = lessonManifestSchema.safeParse(manifest);
  const questions = quizSchema.safeParse(quiz);
  for (const [name, data, result] of [
    ["lesson.json", manifest, lesson], ["quiz.json", quiz, questions],
  ] as const) {
    if (!data) errors.push(name + (vi ? " — Cần một đối tượng JSON hợp lệ." : " — Expected a valid JSON object."));
    else if (!result.success) {
      for (const issue of result.error.issues) errors.push(name + " › " + issue.path.join(".") + " — " + issue.message);
    }
  }
  if (manifest?.reviewStatus === "approved") errors.push(vi
    ? "lesson.json › reviewStatus — Chỉ người duyệt mới được phê duyệt trong Git."
    : "lesson.json › reviewStatus — Only a human reviewer can approve in Git.");
  if (lesson.success && questions.success) {
    if (questions.data.lessonId !== lesson.data.id) errors.push("quiz.json › lessonId ≠ lesson.json › id");
    const objectives = new Set(lesson.data.learningObjectives.map(o => o.id));
    questions.data.questions.forEach((q, i) => {
      for (const id of q.objectiveIds) if (!objectives.has(id)) {
        errors.push("quiz.json › questions." + i + ".objectiveIds — " + (vi ? "Không có mục tiêu " : "Unknown objective ") + id);
      }
    });
  }
  for (const name of ["vi.mdx", "en.mdx"] as const) {
    if (!files[name].trim()) errors.push(name + (vi ? " — Thiếu nội dung." : " — Missing text."));
  }
  return {
    errors, title: lesson.data?.title[locale] ?? (typeof manifest?.id === "string" ? manifest.id : "…"),
    status: manifest?.reviewStatus === "auto-reviewed" ? "auto-reviewed" : "draft",
    editable: !!manifest,
    invalidStatus: manifest?.reviewStatus !== "draft" && manifest?.reviewStatus !== "auto-reviewed",
  };
}

export function exportFiles(files: Files) {
  const { errors } = inspect(files, "en");
  if (errors.length) throw new Error(errors.join("\n"));
  return names.map(name => [name, files[name]] as [string, string]);
}

export const storageKey = "htw.studio.v1";
export type Queue = { drafts: Files[]; active: number };

export function restore(raw: string): Queue {
  const { version, drafts, active } = JSON.parse(raw);
  if (version !== 1 || !Array.isArray(drafts) || !Number.isInteger(active) || !drafts[active] ||
      !drafts.every(d => d && names.every(name => typeof d[name] === "string"))) {
    throw new Error("Invalid studio data");
  }
  return { drafts, active };
}
