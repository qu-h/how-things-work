import type { Locale, PracticeType } from "@htw/learning-engine";
import { Badge } from "@htw/ui";

const labels = {
  incident: { vi: "Xử lý sự cố", en: "Incident response" },
  spot: { vi: "Tìm lỗi", en: "Spot the issue" },
  drill: { vi: "Luyện tính", en: "Calculation drill" },
  quiz: { vi: "Kiểm tra nhanh", en: "Quick check" },
};

export function PracticeLabel({ type, locale }: { type?: PracticeType; locale: Locale }) {
  if (!type) return null;
  return <span className="inline-flex flex-wrap items-center gap-2 text-sm">
    <Badge>{locale === "vi" ? "Thực hành" : "Practice"}</Badge>
    {labels[type][locale]}
  </span>;
}
