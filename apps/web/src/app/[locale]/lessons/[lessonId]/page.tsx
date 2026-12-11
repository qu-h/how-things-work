import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LessonWorkspace } from "@/components/lesson-workspace";
import { PageFrame } from "@/components/page-frame";
import { requireLocale } from "@/lib/locale";
import { lessons } from "@/lib/mock-catalog";

type Props = { params: Promise<{ locale: string; lessonId: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return lessons.map(({ lesson }) => ({ lessonId: lesson.id }));
}

async function getLesson(params: Props["params"]) {
  const { locale: rawLocale, lessonId } = await params;
  const locale = requireLocale(rawLocale);
  const entry = lessons.find(({ lesson }) => lesson.id === lessonId);
  if (!entry) notFound();
  return { locale, ...entry };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, lesson } = await getLesson(params);
  return { title: lesson.title[locale], description: lesson.description[locale] };
}

export default async function LessonPage({ params }: Props) {
  const { locale, lesson, course } = await getLesson(params);
  const vi = locale === "vi";
  const outlineLabel = vi ? "Danh mục bài học" : "Course outline";
  const simulationLabel = vi ? "Mô phỏng" : "Simulation";
  const outline = (
    <nav aria-label={outlineLabel}>
      <p className="mb-2 text-muted">{course.module[locale]}</p>
      <ol className="space-y-1">
        {course.lessons.map((item) => (
          <li key={item.id}>
            <Link
              href={`/${locale}/lessons/${item.id}/`}
              aria-current={item.id === lesson.id ? "page" : undefined}
              className="flex min-h-11 items-center rounded-md px-2 py-1 hover:bg-tint aria-[current=page]:bg-tint aria-[current=page]:font-bold aria-[current=page]:underline"
            >
              {item.title[locale]}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );

  return (
    <PageFrame locale={locale} route={`/lessons/${lesson.id}`}>
      <Link href={`/${locale}/courses/${course.id}/`} className="inline-flex min-h-11 items-center rounded-md font-semibold text-accent underline">
        <span aria-hidden="true" className="mr-2">←</span>
        {course.title[locale]}
      </Link>
      <h1 className="mt-3 mb-6 text-4xl font-bold tracking-tight sm:text-5xl">{lesson.title[locale]}</h1>
      <LessonWorkspace
        key={lesson.id}
        outlineLabel={outlineLabel}
        closeLabel={vi ? "Đóng danh mục" : "Close outline"}
        panelsLabel={vi ? "Nội dung bài học" : "Lesson resources"}
        outline={outline}
        simulation={(
          <section aria-labelledby="simulation-title" className="min-w-0 rounded-2xl border border-line bg-surface p-4 sm:p-6">
            <h2 id="simulation-title" className="text-xl font-bold">{simulationLabel}</h2>
            <div className="mt-4 grid min-h-52 place-items-center rounded-xl border border-dashed border-line bg-tint p-6 text-center text-muted sm:min-h-72">
              <p>{vi ? "Mô phỏng sẽ xuất hiện khi bài học được tích hợp." : "The simulation will appear when the lesson is integrated."}</p>
            </div>
          </section>
        )}
        tabs={[
          { id: "overview", label: vi ? "Tổng quan" : "Overview", content: <p>{lesson.description[locale]}</p> },
          { id: "theory", label: vi ? "Lý thuyết" : "Theory", content: <p>{vi ? "Nội dung lý thuyết đang được biên soạn." : "Theory is being prepared."}</p> },
          { id: "controls", label: vi ? "Điều khiển" : "Controls", content: <p>{vi ? "Điều khiển sẽ có cùng mô phỏng." : "Controls will be available with the simulation."}</p> },
          { id: "quiz", label: vi ? "Câu hỏi" : "Quiz", content: <p>{vi ? "Câu hỏi ôn tập đang được biên soạn." : "Review questions are being prepared."}</p> },
        ]}
      />
    </PageFrame>
  );
}
