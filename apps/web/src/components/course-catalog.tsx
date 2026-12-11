"use client";

import { Card } from "@htw/ui";
import Link from "next/link";
import { useState } from "react";

type CatalogCourse = { id: string; title: string; description: string; lessonTitles: string[] };

function searchable(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("đ", "d").trim();
}

export function CourseCatalog({
  courses, locale,
}: { courses: CatalogCourse[]; locale: "vi" | "en" }) {
  const [query, setQuery] = useState("");
  const vi = locale === "vi";
  const term = searchable(query);
  const matches = courses.filter(({ title, description, lessonTitles }) =>
    searchable([title, description, ...lessonTitles].join(" ")).includes(term),
  );

  return (
    <section aria-labelledby="categories-title">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <h2 id="categories-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
          {vi ? "Lĩnh vực học" : "Explore by subject"}
        </h2>
        <div role="search" className="w-full sm:w-80">
          <label htmlFor="catalog-search" className="mb-1 block font-medium">
            {vi ? "Tìm khóa học hoặc bài học" : "Find a course or lesson"}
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
                <Link href={`/${locale}/courses/${course.id}/`} className="flex min-h-11 items-center justify-between gap-3 rounded-md text-accent underline-offset-4 hover:underline">
                  {course.title}<span aria-hidden="true">↗</span>
                </Link>
              </h3>
              <p className="text-muted">{course.description}</p>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}
