import { cheatsheetSchema } from "./cheatsheet";
import { z } from "zod";
import { idSchema, locales, type Locale } from "./common";
import { courseManifestSchema, lessonManifestSchema, type CourseManifest, type LessonManifest } from "./manifests";
import { quizSchema, type Quiz } from "./quiz";
import { addIssue, readDocument, type ContentDocument, type ContentIssue } from "./validation-issues";

export interface LessonContent {
  manifest: ContentDocument;
  translations: Partial<Record<Locale, string>>;
  quiz?: ContentDocument;
}

export interface ContentValidationInput {
  cheatsheets?: readonly ContentDocument[];
  courses: readonly ContentDocument[];
  lessons: readonly LessonContent[];
  simulationIds: Iterable<string>;
}

interface ParsedDocument<T> {
  filePath: string;
  data: T;
}

const identitySchema = z.object({ id: z.unknown(), slug: z.unknown() }).partial();

function indexIdentities(
  documents: readonly ContentDocument[],
  kind: "course" | "lesson" | "cheatsheet",
  issues: ContentIssue[],
): ReadonlyMap<string, string> {
  const indexes = { id: new Map<string, string>(), slug: new Map<string, string>() };
  for (const { filePath, data } of documents) {
    const identity = identitySchema.safeParse(data);
    if (!identity.success) continue;
    for (const field of ["id", "slug"] as const) {
      const value = idSchema.safeParse(identity.data[field]);
      if (!value.success) continue;
      const firstPath = indexes[field].get(value.data);
      if (firstPath !== undefined) {
        addIssue(issues, field === "id" ? "duplicate-id" : "duplicate-slug", filePath, [field],
          `The ${kind} ${field} "${value.data}" is also declared in ${firstPath}.`,
          `Use a unique ${kind} ${field} and update affected references or links.`);
      } else {
        indexes[field].set(value.data, filePath);
      }
    }
  }
  return indexes.id;
}

function siblingPath(filePath: string, name: string): string {
  const lastSeparator = Math.max(filePath.lastIndexOf("/"), filePath.lastIndexOf("\\"));
  return filePath.slice(0, lastSeparator + 1) + name;
}

function checkQuiz(
  { data: quiz, filePath }: ParsedDocument<Quiz>,
  lesson: LessonManifest,
  issues: ContentIssue[],
): void {
  if (quiz.lessonId !== lesson.id) {
    addIssue(issues, "invalid-reference", filePath, ["lessonId"],
      `This quiz belongs to lesson "${lesson.id}".`, "Use the ID from the adjacent lesson.json.");
  }
  const objectives = new Set(lesson.learningObjectives.map(({ id }) => id));
  quiz.questions.forEach((question, questionIndex) => {
    question.objectiveIds.forEach((id, index) => {
      if (objectives.has(id)) return;
      addIssue(issues, "missing-reference", filePath, ["questions", questionIndex, "objectiveIds", index],
        `Objective "${id}" is missing from the lesson.`, "Use an ID from lesson.json learningObjectives.");
    });
  });
}

function checkCourse(
  { data: course, filePath }: ParsedDocument<CourseManifest>,
  lessonFiles: ReadonlyMap<string, string>,
  lessons: ReadonlyMap<string, LessonManifest>,
  issues: ContentIssue[],
): void {
  const moduleIds = new Set<string>();
  const listedLessons = new Set<string>();
  course.modules.forEach((module, moduleIndex) => {
    if (moduleIds.has(module.id)) {
      addIssue(issues, "duplicate-id", filePath, ["modules", moduleIndex, "id"],
        `Module ID "${module.id}" is repeated.`, "Use a unique module ID within the course.");
    }
    moduleIds.add(module.id);
    module.lessonIds.forEach((id, lessonIndex) => {
      const fieldPath = ["modules", moduleIndex, "lessonIds", lessonIndex];
      if (listedLessons.has(id)) {
        addIssue(issues, "duplicate-id", filePath, fieldPath,
          `Lesson "${id}" is listed more than once.`, "List the lesson once in its own module.");
        return;
      }
      listedLessons.add(id);
      if (!lessonFiles.has(id)) {
        addIssue(issues, "missing-reference", filePath, fieldPath,
          `Lesson "${id}" is missing from the catalog.`, "Add the lesson manifest or fix the ID in lessonIds.");
        return;
      }
      const lesson = lessons.get(id);
      if (lesson && (lesson.courseId !== course.id || lesson.moduleId !== module.id)) {
        addIssue(issues, "invalid-reference", filePath, fieldPath,
          `Lesson "${id}" declares membership in ${lesson.courseId}/${lesson.moduleId}.`,
          "Move the lesson entry or align courseId and moduleId in lesson.json.");
      }
    });
  });
}

function checkMembership(
  { data: lesson, filePath }: ParsedDocument<LessonManifest>,
  course: CourseManifest,
  issues: ContentIssue[],
): void {
  const module = course.modules.find(({ id }) => id === lesson.moduleId);
  if (!module) {
    addIssue(issues, "missing-reference", filePath, ["moduleId"],
      `Module "${lesson.moduleId}" is missing from course "${lesson.courseId}".`,
      "Use a module ID from the course manifest.");
    return;
  }
  const index = module.lessonIds.indexOf(lesson.id);
  if (index === -1) {
    addIssue(issues, "missing-reference", filePath, ["id"],
      `The course module does not list lesson "${lesson.id}".`, "Add this ID to the module's lessonIds.");
  } else if (lesson.order !== index + 1) {
    addIssue(issues, "invalid-reference", filePath, ["order"],
      `Lesson order is ${lesson.order}, but its module lists it at position ${index + 1}.`,
      `Set order to ${index + 1} or update the order in lessonIds.`);
  }
}

function checkLesson(
  document: ParsedDocument<LessonManifest>,
  lessonFiles: ReadonlyMap<string, string>,
  courseFiles: ReadonlyMap<string, string>,
  courses: ReadonlyMap<string, CourseManifest>,
  simulationIds: ReadonlySet<string>,
  issues: ContentIssue[],
): void {
  const { data: lesson, filePath } = document;
  lesson.prerequisites.forEach((id, index) => {
    if (id === lesson.id) {
      addIssue(issues, "invalid-reference", filePath, ["prerequisites", index],
        "A lesson lists itself as a prerequisite.", "Remove this lesson's own ID from prerequisites.");
    } else if (!lessonFiles.has(id)) {
      addIssue(issues, "missing-reference", filePath, ["prerequisites", index],
        `Prerequisite "${id}" is missing from the catalog.`, "Use an existing lesson ID in prerequisites.");
    }
  });
  if (lesson.simulationId && !simulationIds.has(lesson.simulationId)) {
    addIssue(issues, "unknown-simulation", filePath, ["simulationId"],
      `Simulation "${lesson.simulationId}" is missing from the allowlist.`,
      "Use a registered simulation ID or add a trusted registry entry.");
  }
  const course = courses.get(lesson.courseId);
  if (course) {
    checkMembership(document, course, issues);
  } else if (!courseFiles.has(lesson.courseId)) {
    addIssue(issues, "missing-reference", filePath, ["courseId"],
      `Course "${lesson.courseId}" is missing from the catalog.`, "Use an existing course ID.");
  }
}

function byId<T extends { id: string }>(documents: readonly ParsedDocument<T>[]): ReadonlyMap<string, T> {
  const index = new Map<string, T>();
  for (const { data } of documents) {
    if (!index.has(data.id)) index.set(data.id, data);
  }
  return index;
}

export function validateContent(input: ContentValidationInput): ContentIssue[] {
  const issues: ContentIssue[] = [];
  const courseFiles = indexIdentities(input.courses, "course", issues);
  const lessonFiles = indexIdentities(input.lessons.map(({ manifest }) => manifest), "lesson", issues);
  const simulationIds = new Set(input.simulationIds);

  const courses = input.courses.flatMap((document) => {
    const data = readDocument(document, courseManifestSchema, issues);
    return data ? [{ filePath: document.filePath, data }] : [];
  });
  const lessons = input.lessons.flatMap(({ manifest, translations, quiz }) => {
    const lesson = readDocument(manifest, lessonManifestSchema, issues);
    for (const locale of locales) {
      if (!translations[locale]?.trim()) {
        addIssue(issues, "missing-translation", siblingPath(manifest.filePath, `${locale}.mdx`), [],
          `The ${locale} lesson text is missing or empty.`, `Provide a non-empty ${locale}.mdx file.`);
      }
    }
    if (quiz) {
      const data = readDocument(quiz, quizSchema, issues);
      if (data && lesson) checkQuiz({ filePath: quiz.filePath, data }, lesson, issues);
    } else {
      addIssue(issues, "missing-quiz", siblingPath(manifest.filePath, "quiz.json"), [],
        "The lesson quiz is missing.", "Provide a quiz.json file tied to this lesson ID.");
    }
    return lesson ? [{ filePath: manifest.filePath, data: lesson }] : [];
  });

  const lessonsById = byId(lessons);
  for (const course of courses) checkCourse(course, lessonFiles, lessonsById, issues);
  const coursesById = byId(courses);
  for (const lesson of lessons) checkLesson(lesson, lessonFiles, courseFiles, coursesById, simulationIds, issues);
  indexIdentities(input.cheatsheets ?? [], "cheatsheet", issues);
  for (const document of input.cheatsheets ?? []) {
    const sheet = readDocument(document, cheatsheetSchema, issues);
    if (!sheet) continue;
    if (!coursesById.has(sheet.courseId)) {
      addIssue(issues, "missing-reference", document.filePath, ["courseId"],
        "Unknown cheatsheet course.", "Use an existing course ID.");
    }
    sheet.sections.forEach((section, i) => {
      const key = section.kind === "path" ? "steps" : section.kind === "list" ? "items" : "rows";
      const entries = section.kind === "path" ? section.steps : section.kind === "list" ? section.items : section.rows;
      entries.forEach(({ see }, j) => {
        if (!see) return;
        const target = lessonsById.get(see.lessonId);
        if (target?.steps.includes(see.step)) return;
        addIssue(issues, "missing-reference", document.filePath,
          ["sections", i, key, j, "see", target ? "step" : "lessonId"],
          "Unknown destination " + see.lessonId + "/" + see.step, "Use an existing lesson and step ID.");
      });
    });
  }
  return issues;
}
