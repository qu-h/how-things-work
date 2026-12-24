import { buildSearchIndex } from "@htw/learning-engine";
import { CourseCatalog } from "@/components/course-catalog";
import { PageFrame } from "@/components/page-frame";
import { requireLocale } from "@/lib/locale";
import { catalog } from "@/lib/catalog";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const locale = requireLocale((await params).locale);
  const { courses, lessons } = catalog();
  const vi = locale === "vi";

  return (
    <PageFrame locale={locale}>
      <section className="mb-8 rounded-3xl border border-line bg-tint px-6 py-10 sm:px-12 sm:py-16">
        <h1 className="max-w-4xl text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
          {vi ? "Mọi thứ hoạt động thế nào?" : "How do things work?"}
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-muted sm:text-xl">
          {vi ? "Chọn một lĩnh vực và khám phá từng khái niệm qua bài học tương tác." : "Choose a subject and explore each concept through interactive lessons."}
        </p>
      </section>
      <CourseCatalog locale={locale} courses={courses.map(c => ({ id: c.id, slug: c.slug, title: c.title[locale] }))}
        index={buildSearchIndex(lessons.map(l => l.manifest), locale)} />
    </PageFrame>
  );
}
