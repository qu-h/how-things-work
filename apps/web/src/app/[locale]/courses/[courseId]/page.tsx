import { Card } from "@htw/ui";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageFrame } from "@/components/page-frame";
import { requireLocale } from "@/lib/locale";
import { courses } from "@/lib/mock-catalog";

type Props = { params: Promise<{ locale: string; courseId: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return courses.map(({ id }) => ({ courseId: id }));
}

async function getCourse(params: Props["params"]) {
  const { locale: rawLocale, courseId } = await params;
  const locale = requireLocale(rawLocale);
  const course = courses.find(({ id }) => id === courseId);
  if (!course) notFound();
  return { locale, course };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, course } = await getCourse(params);
  return { title: course.title[locale], description: course.description[locale] };
}

export default async function CoursePage({ params }: Props) {
  const { locale, course } = await getCourse(params);
  const vi = locale === "vi";

  return (
    <PageFrame locale={locale} route={`/courses/${course.id}`}>
      <Link href={`/${locale}/`} className="inline-flex min-h-11 items-center rounded-md font-semibold text-accent underline">
        <span aria-hidden="true" className="mr-2">←</span>
        {vi ? "Tất cả lĩnh vực" : "All subjects"}
      </Link>
      <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">{course.title[locale]}</h1>
      <p className="mt-3 text-lg text-muted">{course.description[locale]}</p>
      <dl className="mt-5">
        <dt className="font-semibold">{vi ? "Kiến thức cần có" : "Prerequisites"}</dt>
        <dd className="text-muted">{course.prerequisites[locale]}</dd>
      </dl>
      <section aria-labelledby="module-title" className="mt-8 max-w-3xl">
        <Card>
          <h2 id="module-title" className="text-2xl font-bold">{course.module[locale]}</h2>
          <ol className="mt-3 divide-y divide-line">
            {course.lessons.map((lesson) => (
              <li key={lesson.id} className="py-2">
                <Link href={`/${locale}/lessons/${lesson.id}/`} className="inline-flex min-h-11 items-center rounded-md font-semibold text-accent underline">
                  {lesson.title[locale]}
                </Link>
                <p className="text-muted">{lesson.description[locale]}</p>
              </li>
            ))}
          </ol>
        </Card>
      </section>
    </PageFrame>
  );
}
