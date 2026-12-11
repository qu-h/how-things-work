import { z } from "zod";
import { duplicateIndexes, idSchema, localizedStringSchema } from "./common";

export const quizOptionSchema = z.strictObject({
  id: idSchema,
  label: localizedStringSchema,
});

const questionFields = {
  id: idSchema,
  prompt: localizedStringSchema,
  explanation: localizedStringSchema,
  objectiveIds: z.array(idSchema).min(1),
};

export const quizQuestionSchema = z.discriminatedUnion("type", [
  z.strictObject({
    ...questionFields,
    type: z.literal("single-choice"),
    options: z.array(quizOptionSchema).min(2),
    correctAnswers: z.array(idSchema).length(1),
  }),
  z.strictObject({
    ...questionFields,
    type: z.literal("multiple-choice"),
    options: z.array(quizOptionSchema).min(2),
    correctAnswers: z.array(idSchema).min(1),
  }),
  z.strictObject({
    ...questionFields,
    type: z.literal("true-false"),
    options: z.array(quizOptionSchema.extend({ id: z.enum(["true", "false"]) })).length(2),
    correctAnswers: z.array(z.enum(["true", "false"])).length(1),
  }),
]).superRefine((question, ctx) => {
  const optionIds = question.options.map(({ id }) => id);
  const validAnswers = new Set<string>(optionIds);
  for (const index of duplicateIndexes(optionIds)) {
    ctx.addIssue({
      code: "custom",
      path: ["options", index, "id"],
      message: "Choose a unique quiz option ID.",
    });
  }
  for (const field of ["correctAnswers", "objectiveIds"] as const) {
    for (const index of duplicateIndexes(question[field])) {
      ctx.addIssue({ code: "custom", path: [field, index], message: "Use each ID only once in this list." });
    }
  }
  question.correctAnswers.forEach((answer, index) => {
    if (!validAnswers.has(answer)) {
      ctx.addIssue({
        code: "custom",
        path: ["correctAnswers", index],
        message: "Use an ID declared in this question's options.",
      });
    }
  });
});

export const quizSchema = z.strictObject({
  schemaVersion: z.literal(1),
  lessonId: idSchema,
  questions: z.array(quizQuestionSchema).min(1),
}).superRefine((quiz, ctx) => {
  for (const index of duplicateIndexes(quiz.questions.map(({ id }) => id))) {
    ctx.addIssue({
      code: "custom",
      path: ["questions", index, "id"],
      message: "Choose a unique quiz question ID.",
    });
  }
});

export type Quiz = z.infer<typeof quizSchema>;
export type QuizQuestion = z.infer<typeof quizQuestionSchema>;
export type QuizOption = z.infer<typeof quizOptionSchema>;
