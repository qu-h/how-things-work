import { z } from "zod";

export type ContentIssueCode =
  | "invalid-schema"
  | "duplicate-id"
  | "duplicate-slug"
  | "missing-reference"
  | "invalid-reference"
  | "invalid-parameter-default"
  | "invalid-step"
  | "unsafe-asset-path"
  | "missing-translation"
  | "missing-sources"
  | "missing-quiz"
  | "invalid-quiz-answer"
  | "unknown-simulation";

export interface ContentIssue {
  code: ContentIssueCode;
  filePath: string;
  fieldPath: readonly (string | number)[];
  message: string;
  fixHint: string;
}

export interface ContentDocument {
  filePath: string;
  data: unknown;
}

export function addIssue(
  issues: ContentIssue[],
  code: ContentIssueCode,
  filePath: string,
  fieldPath: ContentIssue["fieldPath"],
  message: string,
  fixHint: string,
): void {
  issues.push({ code, filePath, fieldPath, message, fixHint });
}

function guidance(issue: z.core.$ZodIssue, path: ContentIssue["fieldPath"]):
  [ContentIssueCode, string] {
  const field = path.at(-1);
  if ((field === "en" || field === "vi") &&
      ((issue.code === "invalid_type" && issue.input === undefined) ||
        (issue.code === "custom" && issue.message === "Provide non-blank text."))) {
    return ["missing-translation", `Provide non-blank text for ${field}.`];
  }
  if (path[0] === "steps") {
    return ["invalid-step", "Use a non-empty, ordered list of unique step IDs in kebab-case."];
  }
  if (path[0] === "assets" && typeof path[1] === "number" &&
      (issue.code === "invalid_type" || issue.message.startsWith("Use a lesson-relative"))) {
    return ["unsafe-asset-path", "Use a portable path such as assets/diagram.svg."];
  }
  if (path[0] === "sources" && path.length === 1 && issue.code === "custom") {
    return ["missing-sources", "Add a verified source before setting the lesson to auto-reviewed or approved."];
  }
  if (path[0] === "parameters" && field === "default") {
    return ["invalid-parameter-default", "Choose a default supported by the parameter type and its bounds or options."];
  }
  if (path[0] === "questions" && path[2] === "correctAnswers") {
    return ["invalid-quiz-answer", "Use unique option IDs and supply the number of answers required by the question type."];
  }
  return ["invalid-schema", issue.code === "custom" ? issue.message : "Use the field shape documented in docs/CONTENT_SCHEMA.md."];
}

export function readDocument<T>(
  document: ContentDocument,
  schema: z.ZodType<T>,
  issues: ContentIssue[],
): T | undefined {
  const result = schema.safeParse(document.data, { reportInput: true });
  if (result.success) return result.data;

  for (const issue of result.error.issues) {
    const path = issue.path.map((part) => typeof part === "symbol" ? String(part) : part);
    const [code, hint] = guidance(issue, path);
    addIssue(issues, code, document.filePath, path, issue.message, hint);
  }
}
