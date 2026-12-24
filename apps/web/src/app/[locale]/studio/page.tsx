import { PageFrame } from "@/components/page-frame";
import { requireLocale } from "@/lib/locale";
import { Studio } from "@/studio/studio";

export default async function StudioPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = requireLocale((await params).locale);
  return <PageFrame locale={locale} route="/studio"><Studio locale={locale} /></PageFrame>;
}
