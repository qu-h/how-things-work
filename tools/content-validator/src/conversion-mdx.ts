import glossary from "../../translator/example.json";

const headings = {
  vi: ["Mục tiêu học tập", "Kiến thức cần có", "Lý thuyết", "Từng bước thực hành",
    "Thí nghiệm", "Ngộ nhận thường gặp", "Thuật ngữ", "Giới hạn mô hình"],
  en: ["Learning objectives", "Prerequisites", "Theory", "Step by step",
    "Experiment", "Common misconceptions", "Glossary", "Model limitations"],
};

const practiceHeadings = {
  vi: ["Tình huống", "Nhiệm vụ", "Bài học rút ra", "Xem lại"],
  en: ["Scenario", "Your task", "Takeaway", "Review"],
};

const retained = glossary.filter(term => term.vi === term.en)
  .map(term => term.en.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).sort((a, b) => b.length - a.length);
const terms = new RegExp("(?<![\\p{L}\\p{N}_])(?:" + retained.join("|") + ")(?![\\p{L}\\p{N}_])", "giu");
const english = new Set(("the this that these those a an is are was were be been being will would can could " +
  "when where what why how if then else but and or with from for into of to in on at by as " +
  "you your it its we our they their not do does have has which here there through across " +
  "click press turn open close change see observe watch try increase decrease select set " +
  "current voltage circuit switch flows light bulb battery resistor changes happens").split(" "));

function checkVietnamese(body: string) {
  const issues: string[] = [];
  const prose = body.replace(/\]\([^)]*\)/g, "]").replace(/https?:\/\/\S+|\$[^$\n]+\$/g, " ").replace(terms, " ")
    .replace(/\b[A-Z][A-Z0-9]+\b/g, " ");
  const paragraphs = prose.split(/\n\s*\n/);
  for (const sample of [prose, ...paragraphs]) {
    const words = sample.match(/\p{L}{2,}/gu) ?? [];
    const ascii = words.filter(word => /^[a-z]+$/i.test(word)).length;
    if (words.length >= 10 && ascii / words.length >= 0.85) {
      issues.push(`check Vietnamese diacritics (${ascii}/${words.length} ASCII words): ${words.slice(0, 6).join(" ")}`);
      break;
    }
  }
  for (const paragraph of paragraphs) {
    const tokens = paragraph.toLowerCase().match(/\p{L}+/gu) ?? [];
    let hits = 0;
    let start = 0;
    for (const [i, word] of tokens.entries()) {
      if (!/^[a-z]+$/.test(word)) {
        start = i + 1;
        hits = 0;
      } else if (english.has(word)) hits++;
      if (hits >= 3 && i - start >= 3) {
        issues.push("possible English prose: " + tokens.slice(start, i + 1).join(" ").slice(0, 90));
        break;
      }
    }
  }
  return issues;
}

function withoutCode(text: string) {
  let fence = "";
  return text.normalize("NFC").split(/\r?\n/).map(line => {
    if (fence) {
      const closing = line.trim();
      if (closing.startsWith(fence) && !closing.split("").some(c => c !== fence[0])) fence = "";
      return "";
    }
    fence = /^ {0,3}(`{3,}|~{3,})/.exec(line)?.[1] ?? "";
    return fence ? "" : line.replace(/(`+).*?\1/g, "…");
  }).join("\n");
}

export function checkMdx(locale: keyof typeof headings, text: string, steps: number, kind: "lesson" | "practice" = "lesson") {
  if (!text.trim()) return [locale + ".mdx: missing or empty"];
  const issues: string[] = [];
  const body = withoutCode(text);
  const seen = new Set<string>();
  let practice = false;
  let count = 0;
  let indent: number | undefined;
  for (const line of body.split("\n")) {
    const title = /^ {0,3}##\s+(.+)$/.exec(line)?.[1]?.trim();
    if (title) {
      const name = title.split(/\s+[—–-]\s+|:\s+/)[0]!;
      seen.add(name);
      practice = name === headings[locale][3];
    } else if (/^ {0,3}#\s/.test(line)) practice = false;
    const item = /^( {0,3})\d+[.)]\s+\S/.exec(line);
    if (practice && item) {
      indent ??= item[1]!.length;
      if (item[1]!.length === indent) count++;
    }
  }
  const required = kind === "practice" ? practiceHeadings : headings;
  for (const name of required[locale]) if (!seen.has(name)) issues.push("missing ## " + name);
  if (kind === "lesson" && count !== steps) issues.push(`practice steps: found ${count}, expected ${steps}`);
  const tags = body.match(/<\/?[a-z][\w-]*(?:\s+[^<>]*)?\/?>/g);
  if (tags) issues.push("raw HTML: " + [...new Set(tags)].join(" "));
  if (locale === "vi") issues.push(...checkVietnamese(body.replace(/^ {0,3}#{1,6}\s+.*$/gm, "")));
  return issues.map(issue => locale + ".mdx: " + issue);
}
