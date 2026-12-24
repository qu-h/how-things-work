"use client";

import { Card } from "@htw/ui";
import { PracticeLabel } from "@/components/practice-label";
import Link from "next/link";
import { useState } from "react";

import { normalizeSearch, searchLessons, type buildSearchIndex } from "@htw/learning-engine";
import { useProgress } from "../lib/use-progress";

export function CourseCatalog({ courses, locale, index }: {
  courses: { id: string; slug: string; title: string }[];
  locale: "vi" | "en"; index: ReturnType<typeof buildSearchIndex>;
}) {
  const [query, setQuery] = useState("");
  const vi = locale === "vi";
  const progress = useProgress();
  const lessons = index.filter(item => item.kind !== "cheatsheet");
  const completed = lessons.filter(item => progress.lessons[item.id]?.completed);
  const bookmarks = lessons.filter(item => progress.bookmarks.includes(item.id));
  const term = normalizeSearch(query);
  const results = searchLessons(index, query);
  const matches = courses.filter(c => normalizeSearch(c.title).includes(term) || results.some(r => r.courseId === c.id));
  const lessonLink = (item: typeof index[number]) => (
    item.kind === "cheatsheet" ? <li key={item.id}>
      <Link className="inline-block py-2 text-accent underline"
        href={`/${locale}/courses/${courses.find(c => c.id === item.courseId)?.slug}/cheatsheets/${item.id}/`}>
        {vi ? "Bảng tra cứu" : "Cheatsheet"} · {item.title}
      </Link>
    </li> : <li key={item.id}><Link className="inline-block py-2 text-accent underline" href={`/${locale}/lessons/${item.slug}/`}>
      {item.title} {progress.lessons[item.id]?.completed && "✓"}
    </Link> <PracticeLabel type={item.practiceType} locale={locale} /></li>
  );

  return (
    <section aria-labelledby="categories-title">
      <div className="mb-10 grid gap-4 sm:grid-cols-2">
        <Card>
          <h2 className="text-xl font-bold">{vi ? "Tiến độ học tập" : "Learning progress"}</h2>
          <p>{completed.length}/{lessons.length} {vi ? "bài đã hoàn thành" : "lessons completed"}</p>
          <progress className="mt-3 w-full accent-accent" aria-label={vi ? "Tiến độ" : "Progress"} max={lessons.length || 1} value={completed.length} />
        </Card>
        <Card>
          <h2 className="text-xl font-bold">{vi ? "Bài đã lưu" : "Bookmarks"}</h2>
          {bookmarks.length ? <ul>{bookmarks.map(lessonLink)}</ul> : <p>{vi ? "Chưa lưu bài nào." : "No bookmarks yet."}</p>}
        </Card>
      </div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <h2 id="categories-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
          {vi ? "Lĩnh vực học" : "Explore by subject"}
        </h2>
        <div role="search" className="w-full sm:w-80">
          <label htmlFor="catalog-search" className="mb-1 block font-medium">
            {vi ? "Tìm khóa học, bài học hoặc bảng tra cứu" : "Find a course, lesson or cheatsheet"}
          </label>
          <input
            id="catalog-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="min-h-11 w-full rounded-lg border border-line bg-surface px-3"
            placeholder={vi ? "Ví dụ: Định luật Ohm" : "For example, Ohm’s law"}
          />
        </div>
      </div>
      <p role="status" className={matches.length ? "sr-only" : "rounded-xl border border-line p-5 text-muted"}>
        {matches.length
          ? vi ? `${matches.length} khóa học` : `${matches.length} ${matches.length === 1 ? "course" : "courses"}`
          : vi ? "Không tìm thấy khóa học nào." : "No matching courses."}
      </p>
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {matches.map((course) => (
          <li key={course.id}>
            <Card className="h-full">
              <h3 className="text-xl font-bold">
                <Link href={`/${locale}/courses/${course.slug}/`} className="flex min-h-11 items-center justify-between gap-3 rounded-md text-accent underline-offset-4 hover:underline">
                  {course.title}<span aria-hidden="true">↗</span>
                </Link>
              </h3>
              <ul>{results.filter(item => item.courseId === course.id).map(lessonLink)}</ul>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}
