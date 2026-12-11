import { Card } from "@htw/ui";
import { CourseCatalog } from "@/components/course-catalog";
import { PageFrame } from "@/components/page-frame";
import { requireLocale } from "@/lib/locale";
import { courses } from "@/lib/mock-catalog";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const locale = requireLocale((await params).locale);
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
      <div className="mb-10 grid gap-4 sm:grid-cols-2">
        <Card>
          <h2 className="text-xl font-bold">{vi ? "Tiến độ học tập" : "Learning progress"}</h2>
          <p className="mt-2 text-muted">{vi ? "Theo dõi tiến độ sẽ có sau khi tích hợp bài học." : "Progress tracking will be available when lessons are integrated."}</p>
        </Card>
        <Card>
          <h2 className="text-xl font-bold">{vi ? "Bài đã lưu" : "Bookmarks"}</h2>
          <p className="mt-2 text-muted">{vi ? "Tính năng lưu bài sẽ có sau khi tích hợp bài học." : "Bookmarking will be available when lessons are integrated."}</p>
        </Card>
      </div>
      <CourseCatalog locale={locale} courses={courses.map((course) => ({
        id: course.id,
        title: course.title[locale],
        description: course.description[locale],
        lessonTitles: course.lessons.map((lesson) => lesson.title[locale]),
      }))} />
    </PageFrame>
  );
}
