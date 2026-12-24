import type { CourseManifest, LessonManifest, Locale, Quiz } from "@htw/content-schema";

export interface LoadedLesson {
  manifest: LessonManifest;
  translations: Record<Locale, string>;
  quiz: Quiz;
}
export interface Catalog {
  courses: CourseManifest[];
  lessons: LoadedLesson[];
}

export function localize(text: Partial<Record<Locale, string>>, locale: Locale): string {
  return [text[locale], text.vi, text.en].find(value => value?.trim()) ?? "";
}

export function courseOutline(course: CourseManifest, lessons: readonly LessonManifest[]) {
  const byId = new Map(lessons.map(lesson => [lesson.id, lesson]));
  return course.modules.map(({ id, title, lessonIds }) => ({
    id, title, lessons: lessonIds.flatMap(key => byId.get(key) ?? []),
  })).filter(module => module.lessons.length);
}

export function lessonNeighbors(course: CourseManifest, lessonId: string) {
  const ids = course.modules.flatMap(module => module.lessonIds);
  const i = ids.indexOf(lessonId);
  return { previous: ids[i - 1], next: i < 0 ? undefined : ids[i + 1] };
}

export function prerequisiteStatus(lesson: LessonManifest, completed: Iterable<string>) {
  const done = new Set(completed);
  const missing = lesson.prerequisites.filter(id => !done.has(id));
  return { ready: !missing.length, missing };
}

export function normalizeSearch(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("đ", "d")
    .trim().replace(/\s+/g, " ");
}

export function buildSearchIndex(lessons: readonly LessonManifest[], locale: Locale) {
  return lessons.map(lesson => {
    const fields = [lesson.title, ...lesson.learningObjectives.map(o => o.text), ...(lesson.glossary ?? [])];
    return {
      id: lesson.id, courseId: lesson.courseId, slug: lesson.slug, title: localize(lesson.title, locale),
      text: normalizeSearch(fields.map(field => localize(field, locale)).join(" ")),
    };
  });
}

export function searchLessons(index: ReturnType<typeof buildSearchIndex>, query: string) {
  const words = normalizeSearch(query).split(" ");
  return index.filter(entry => words.every(word => entry.text.includes(word)));
}
