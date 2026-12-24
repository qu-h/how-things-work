import { existsSync } from "node:fs";
import { courseManifestSchema, lessonManifestSchema } from "@htw/content-schema";
import { parseContent, readContentTree, type ContentTree } from "@htw/learning-engine/server";
import { simulationRegistry } from "../simulations/registry";

// Course outlines can reserve slots before a lesson's files land. Keep the
// validator strict for existing files, including malformed JSON and bad IDs.
export function availableContent(tree: ContentTree): ContentTree {
  const missing = new Set<string>();
  const lessons = tree.lessons.filter(entry => {
    if (!existsSync(entry.manifest.filePath)) {
      missing.add(entry.manifest.filePath);
      return false;
    }
    return entry.quiz && entry.translations.vi?.trim() && entry.translations.en?.trim();
  });
  const manifests = lessons.map(entry => lessonManifestSchema.parse(entry.manifest.data));
  const ids = new Set(manifests.map(m => m.id));
  const positions = new Map<string, { order: number; offset: number }>();
  const courses = tree.courses.flatMap(doc => {
    const course = courseManifestSchema.parse(doc.data);
    const modules = course.modules.flatMap(module => {
      const lessonIds = module.lessonIds.filter(id => ids.has(id));
      lessonIds.forEach((id, i) => positions.set(id, { order: i + 1, offset: module.lessonIds.indexOf(id) - i }));
      return lessonIds.length ? [{ ...module, lessonIds }] : [];
    });
    return modules.length ? [{ ...doc, data: { ...course, modules } }] : [];
  });
  return {
    ...tree,
    courses,
    issues: tree.issues.filter(issue => !missing.has(issue.filePath)),
    lessons: lessons.map((entry, i) => {
      const manifest = manifests[i]!;
      const position = positions.get(manifest.id);
      const data = {
        ...manifest,
        // Draft authors can reserve an order before preceding lessons exist.
        // Use the visible course outline for drafts, retaining strict published order.
        order: manifest.reviewStatus === "draft" && position
          ? position.order : manifest.order - (position?.offset ?? 0),
        prerequisites: manifest.prerequisites.filter(id => ids.has(id)),
      };
      return { ...entry, manifest: { ...entry.manifest, data } };
    }),
  };
}

export function catalog() {
  return parseContent(availableContent(readContentTree()), {
    simulationIds: Object.keys(simulationRegistry),
    includeDrafts: process.env.HTW_PREVIEW_DRAFTS !== "false",
  });
}
