import { z } from "zod";
import { assetPathSchema, duplicateIndexes, idSchema, localizedStringSchema, nonBlankStringSchema } from "./common";
import { parameterSchema } from "./parameter";

export const difficultySchema = z.enum(["beginner", "intermediate", "advanced"]);
export const rendererSchema = z.enum(["2d", "graph", "3d"]);
export const reviewStatusSchema = z.enum(["draft", "auto-reviewed", "approved"]);

export const sourceSchema = z.strictObject({
  title: nonBlankStringSchema,
  url: z.url({ protocol: /^https?$/ }),
  publisher: nonBlankStringSchema.optional(),
  accessed: z.iso.date(),
  license: nonBlankStringSchema.optional(),
});

export const learningObjectiveSchema = z.strictObject({
  id: idSchema,
  text: localizedStringSchema,
});

export const practiceTypeSchema = z.enum(["incident", "spot", "drill", "quiz"]);
export type PracticeType = z.infer<typeof practiceTypeSchema>;

export const lessonManifestSchema = z.strictObject({
  schemaVersion: z.literal(1),
  id: idSchema,
  slug: idSchema,
  courseId: idSchema,
  moduleId: idSchema,
  order: z.int().positive(),
  title: localizedStringSchema,
  difficulty: difficultySchema,
  estimatedMinutes: z.int().positive(),
  prerequisites: z.array(idSchema),
  kind: z.enum(["lesson", "practice"]).optional(),
  practiceType: practiceTypeSchema.optional(),
  renderer: rendererSchema.optional(),
  simulationId: idSchema.optional(),
  parameters: z.array(parameterSchema).optional(),
  steps: z.array(idSchema).min(1),
  learningObjectives: z.array(learningObjectiveSchema).min(1),
  glossary: z.array(localizedStringSchema).optional(),
  sources: z.array(sourceSchema),
  reviewStatus: reviewStatusSchema,
  contentVersion: z.int().positive(),
  assets: z.array(assetPathSchema).optional(),
}).superRefine((lesson, ctx) => {
  if ((lesson.kind === "practice") !== (lesson.practiceType !== undefined)) {
    ctx.addIssue({ code: "custom", path: ["practiceType"], message: "Specify practiceType exactly for practice." });
  }
  if (lesson.practiceType !== "quiz") {
    for (const key of ["renderer", "simulationId", "parameters"] as const) {
      if (lesson[key] === undefined) {
        ctx.addIssue({ code: "custom", path: [key], message: "Required for simulated content." });
      }
    }
  }
  const uniqueLists = [
    { path: ["prerequisites"], values: lesson.prerequisites },
    { path: ["parameters"], values: (lesson.parameters ?? []).map(({ id }) => id), key: "id" },
    { path: ["steps"], values: lesson.steps },
    { path: ["learningObjectives"], values: lesson.learningObjectives.map(({ id }) => id), key: "id" },
    { path: ["assets"], values: lesson.assets ?? [] },
  ];
  for (const { path, values, key } of uniqueLists) {
    for (const index of duplicateIndexes(values)) {
      ctx.addIssue({
        code: "custom",
        path: [...path, index, ...(key ? [key] : [])],
        message: "Use each value only once in this list.",
      });
    }
  }
  if (lesson.reviewStatus !== "draft" && lesson.sources.length === 0) {
    ctx.addIssue({ code: "custom", path: ["sources"], message: "Cite at least one verified source." });
  }
}).transform(lesson => ({ ...lesson, parameters: lesson.parameters ?? [] }));

export const courseModuleSchema = z.strictObject({
  id: idSchema,
  title: localizedStringSchema,
  lessonIds: z.array(idSchema).min(1),
});

export const courseManifestSchema = z.strictObject({
  schemaVersion: z.literal(1),
  id: idSchema,
  slug: idSchema,
  title: localizedStringSchema,
  modules: z.array(courseModuleSchema).min(1),
});

export type Difficulty = z.infer<typeof difficultySchema>;
export type Renderer = z.infer<typeof rendererSchema>;
export type ReviewStatus = z.infer<typeof reviewStatusSchema>;
export type Source = z.infer<typeof sourceSchema>;
export type LearningObjective = z.infer<typeof learningObjectiveSchema>;
export type LessonManifest = z.infer<typeof lessonManifestSchema>;
export type CourseModule = z.infer<typeof courseModuleSchema>;
export type CourseManifest = z.infer<typeof courseManifestSchema>;
