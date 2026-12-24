import "katex/dist/katex.min.css";
import { courseOutline, lessonNeighbors } from "@htw/learning-engine";
import { Badge } from "@htw/ui";
import { PracticeLabel } from "@/components/practice-label";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Lesson } from "@/components/lesson";
import { PageFrame } from "@/components/page-frame";
import { catalog } from "@/lib/catalog";
import { requireLocale } from "@/lib/locale";
import { renderTheory } from "@/lib/theory";

type Props = { params: Promise<{ locale: string; lessonId: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  const ids = catalog().lessons.map(({ manifest }) => ({ lessonId: manifest.slug }));
  return ids.length ? ids : [{ lessonId: "_empty" }];
}

async function getLesson({ params }: Props) {
  const { locale, lessonId } = await params;
  const { courses, lessons } = catalog();
  const entry = lessons.find(({ manifest }) => manifest.slug === lessonId);
  const course = courses.find(c => c.id === entry?.manifest.courseId);
  if (!entry || !course) notFound();
  return { locale: requireLocale(locale), course, lessons, ...entry };
}

export async function generateMetadata(props: Props) {
  const { manifest, locale } = await getLesson(props);
  return { title: manifest.title[locale] };
}

export default async function LessonPage(props: Props) {
  const { locale, course, lessons, manifest, quiz, translations } = await getLesson(props);
  const manifests = lessons.map(item => item.manifest);
  const outline = courseOutline(course, manifests).map(module => ({
    title: module.title[locale], id: module.id,
    lessons: module.lessons.map(({ id, slug, title, practiceType }) => ({ id, slug, practiceType, title: title[locale] })),
  }));
  const prerequisites = manifests.filter(m => manifest.prerequisites.includes(m.id))
    .map(({ id, slug, title }) => ({ id, slug, title: title[locale] }));
  return (
    <PageFrame locale={locale} route={`/lessons/${manifest.slug}`}>
      <Link className="inline-block py-2 font-semibold text-accent underline" href={`/${locale}/courses/${course.slug}/`}>
        ← {course.title[locale]}
      </Link>
      <div className="my-4 flex flex-wrap items-center gap-3">
        <h1 className="text-4xl font-bold tracking-tight">{manifest.title[locale]}</h1>
        <PracticeLabel type={manifest.practiceType} locale={locale} />
        {manifest.reviewStatus === "draft" && <Badge>{locale === "vi" ? "Bản nháp" : "Draft"}</Badge>}
      </div>
      <Lesson key={manifest.id} locale={locale} manifest={manifest} quiz={quiz} outline={outline}
        prerequisites={prerequisites} neighbors={lessonNeighbors(course, manifest.id)}>
        {await renderTheory(translations[locale])}
      </Lesson>
    </PageFrame>
  );
}
