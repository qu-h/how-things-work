import { courseCheatsheets, courseOutline } from "@htw/learning-engine";
import { Badge, Card } from "@htw/ui";
import { PracticeLabel } from "@/components/practice-label";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageFrame } from "@/components/page-frame";
import { catalog } from "@/lib/catalog";
import { requireLocale } from "@/lib/locale";

type Props = { params: Promise<{ locale: string; courseId: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  const ids = catalog().courses.map(c => ({ courseId: c.slug }));
  return ids.length ? ids : [{ courseId: "_empty" }];
}

async function getCourse({ params }: Props) {
  const { locale, courseId } = await params;
  const data = catalog();
  const { courses, lessons } = data;
  const course = courses.find(c => c.slug === courseId);
  if (!course) notFound();
  return { locale: requireLocale(locale), course, sheets: courseCheatsheets(data, course.id), manifests: lessons.map(l => l.manifest) };
}

export async function generateMetadata(props: Props) {
  const { course, locale } = await getCourse(props);
  return { title: course.title[locale] };
}

export default async function CoursePage(props: Props) {
  const { locale, course, manifests, sheets } = await getCourse(props);
  const vi = locale === "vi";
  return (
    <PageFrame locale={locale} route={`/courses/${course.slug}`}>
      <Link href={`/${locale}/`} className="font-semibold text-accent underline">
        ← {vi ? "Tất cả lĩnh vực" : "All subjects"}
      </Link>
      <h1 className="my-6 text-4xl font-bold">{course.title[locale]}</h1>
      {!!sheets.length && <Card className="mb-5 max-w-3xl">
        <h2 id="cheatsheets" className="text-2xl font-bold">{vi ? "Bảng tra cứu" : "Cheatsheets"}</h2>
        <ul className="divide-y divide-line">{sheets.map(sheet => <li key={sheet.id} className="py-3">
          <Link className="inline-block py-2 font-semibold text-accent underline"
            href={`/${locale}/courses/${course.slug}/cheatsheets/${sheet.id}/`}>{sheet.title[locale]}</Link>
          <p className="text-muted">{sheet.summary[locale]}</p>
        </li>)}</ul>
      </Card>}
      {courseOutline(course, manifests).map(module => (
        <Card className="mb-5 max-w-3xl" key={module.id}>
          <h2 id={module.id} className="text-2xl font-bold">{module.title[locale]}</h2>
          <ol className="divide-y divide-line">
            {module.lessons.map(lesson => (
              <li key={lesson.id} className="py-3">
                <Link href={`/${locale}/lessons/${lesson.slug}/`} className="mr-3 inline-block py-2 font-semibold text-accent underline">
                  {lesson.title[locale]}
                </Link>
                <PracticeLabel type={lesson.practiceType} locale={locale} />
                {lesson.reviewStatus === "draft" && <Badge>{vi ? "Bản nháp" : "Draft"}</Badge>}
                <p>{lesson.estimatedMinutes} {vi ? "phút" : "min"}</p>
                <p className="text-muted">{vi ? "Kiến thức cần có" : "Prerequisites"} · {lesson.prerequisites.map(id =>
                  manifests.find(m => m.id === id)?.title[locale] ?? id
                ).join(", ") || (vi ? "Không yêu cầu" : "None")}</p>
              </li>
            ))}
          </ol>
        </Card>
      ))}
    </PageFrame>
  );
}
