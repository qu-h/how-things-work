import type { CheatsheetSection, Locale, LessonManifest } from "@htw/learning-engine";
import { Badge } from "@htw/ui";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageFrame } from "@/components/page-frame";
import { catalog } from "@/lib/catalog";
import { requireLocale } from "@/lib/locale";
import "./sheet.css";

type Props = { params: Promise<{ locale: string; courseId: string; cheatsheetId: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  const { courses, cheatsheets } = catalog();
  const routes = (cheatsheets ?? []).flatMap(sheet => {
    const course = courses.find(c => c.id === sheet.courseId);
    return course ? [{ courseId: course.slug, cheatsheetId: sheet.id }] : [];
  });
  return routes.length ? routes : [{ courseId: "_empty", cheatsheetId: "_empty" }];
}

async function getSheet({ params }: Props) {
  const { locale, courseId, cheatsheetId } = await params;
  const { courses, lessons, cheatsheets } = catalog();
  const course = courses.find(c => c.slug === courseId);
  const sheet = cheatsheets?.find(s => s.courseId === course?.id && s.id === cheatsheetId);
  if (!course || !sheet) notFound();
  return { locale: requireLocale(locale), course, sheet, lessons };
}

export async function generateMetadata(props: Props) {
  const { locale, sheet } = await getSheet(props);
  return { title: sheet.title[locale], description: sheet.summary[locale] };
}

function SectionBody({ section, locale, targets }: {
  section: CheatsheetSection;
  locale: Locale;
  targets: Map<string, LessonManifest>;
}) {
  const vi = locale === "vi";
  function reference(see?: { lessonId: string; step: string }) {
    if (!see) return null;
    const lesson = targets.get(see.lessonId);
    if (!lesson) return null;
    const step = lesson.steps.indexOf(see.step) + 1;
    return <Link className="mt-1 block text-sm text-accent underline"
      href={`/${locale}/lessons/${lesson.slug}/?step=${encodeURIComponent(see.step)}`}>
      {lesson.title[locale]} · {vi ? "Bước" : "Step"} {step}
    </Link>;
  }

  if (section.kind === "path") return (
    <ol className="list-decimal space-y-4 pl-6 marker:font-bold marker:text-accent">
      {section.steps.map((item, i) => <li key={i}>
        <strong>{item.title[locale]}</strong>
        <p>{item.text[locale]}</p>
        {reference(item.see)}
      </li>)}
    </ol>
  );
  if (section.kind === "list") return (
    <ul className="list-disc space-y-3 pl-6">
      {section.items.map((item, i) => <li key={i}>{item.text[locale]}{reference(item.see)}</li>)}
    </ul>
  );

  const headers = section.kind === "numbers"
    ? (vi ? ["Đại lượng", "Giá trị"] : ["Quantity", "Value"])
    : (vi ? ["Tình huống", "Giải pháp"] : ["When", "Use"]);
  return (
    <table className="w-full table-fixed text-left">
      <caption className="sr-only">{section.title[locale]}</caption>
      <thead><tr>{headers.map(header => <th key={header} scope="col">{header}</th>)}</tr></thead>
      <tbody>{section.rows.map((row, i) => {
        const [label, value, detail] = "label" in row
          ? [row.label, row.value, row.note] : [row.when, row.use, row.why];
        return <tr key={i}>
          <th scope="row">{label[locale]}</th>
          <td>{value[locale]}
            {detail && <p className="mt-1 text-muted">{detail[locale]}</p>}
            {reference(row.see)}
          </td>
        </tr>;
      })}</tbody>
    </table>
  );
}

export default async function CheatsheetPage(props: Props) {
  const { locale, course, sheet, lessons } = await getSheet(props);
  const vi = locale === "vi";
  const targets = new Map(lessons.map(({ manifest }) => [manifest.id, manifest]));
  return (
    <PageFrame locale={locale} route={`/courses/${course.slug}/cheatsheets/${sheet.id}`}>
      <article className="cheatsheet mx-auto max-w-4xl">
        <Link className="font-semibold text-accent underline print:hidden" href={`/${locale}/courses/${course.slug}/`}>
          ← {course.title[locale]}
        </Link>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <p className="font-bold text-accent">{vi ? "Bảng tra cứu" : "Cheatsheet"}</p>
          {sheet.reviewStatus === "draft" && <Badge>{vi ? "Bản nháp" : "Draft"}</Badge>}
        </div>
        <h1 className="my-3 text-3xl font-bold sm:text-4xl">{sheet.title[locale]}</h1>
        <p className="text-lg text-muted">{sheet.summary[locale]}</p>
        {sheet.sections.map((section, i) => (
          <section key={i} className="mt-6 space-y-3 rounded-xl border border-line bg-surface p-4 sm:p-6">
            <h2 className="text-xl font-bold">{section.title[locale]}</h2>
            {section.note && <p className="text-muted">{section.note[locale]}</p>}
            <SectionBody section={section} locale={locale} targets={targets} />
          </section>
        ))}
      </article>
    </PageFrame>
  );
}
