import { readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { conversionReport } from "./conversion";
import { parseContent, readContentTree, workspaceRoot, type ContentTree } from "@htw/learning-engine/server";

export function registryIds(source: string): string[] {
  const file = ts.createSourceFile("registry.ts", source, ts.ScriptTarget.Latest);
  for (const statement of file.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const decl of statement.declarationList.declarations) {
      if (!ts.isIdentifier(decl.name) || decl.name.text !== "simulationRegistry") continue;
      let value = decl.initializer;
      while (value && (ts.isAsExpression(value) || ts.isSatisfiesExpression(value)
        || ts.isParenthesizedExpression(value))) value = value.expression;
      if (!value || !ts.isObjectLiteralExpression(value)) break;
      return value.properties.map(property => {
        if (!ts.isPropertyAssignment(property) || !(ts.isIdentifier(property.name)
          || ts.isStringLiteral(property.name))) throw Error("Expected a static simulation key.");
        return property.name.text;
      });
    }
  }
  throw Error("Missing simulationRegistry object.");
}

export function run(source: string, tree: ContentTree) {
  let simulationIds: string[];
  try {
    simulationIds = registryIds(source);
  } catch {
    return { code: 1, message: "apps/web/src/simulations/registry.ts: Fix: declare simulationRegistry with literal keys." };
  }
  try {
    const catalog = parseContent(tree, { simulationIds, includeDrafts: true });
    return { code: 0, message: "Validated " + catalog.courses.length + " courses and " + catalog.lessons.length + " lessons." };
  } catch (error) {
    return { code: 1, message: String(error) };
  }
}

export function validateRepository(root = workspaceRoot(), args: string[] = []) {
  const path = join(root, "apps/web/src/simulations/registry.ts");
  let source: string;
  try {
    source = readFileSync(path, "utf8");
  } catch {
    return { code: 1, message: path + ": Fix: provide a readable simulation registry." };
  }
  const tree = readContentTree(root);
  const result = run(source, tree);
  const strict = args.includes("--strict-conversion");
  const report = args.includes("--report-conversion");
  if (!strict && !report) return result;
  try {
    const { count, checked, lines } = conversionReport(root, tree, report);
    const level = strict ? "errors" : "warnings";
    return {
      code: result.code || (strict && count ? 1 : 0),
      message: [result.message, `Conversion: ${checked} lessons, ${count} ${level}.`, ...lines].join("\n"),
    };
  } catch (error) {
    return { code: 1, message: result.message + "\nresearch/conversion/plan.json: " + String(error) };
  }
}
