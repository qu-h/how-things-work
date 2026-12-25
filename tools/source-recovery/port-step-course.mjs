// Splits a recovered step-by-step course bundle ("Designed to Scale", "Well-Kept Secrets") into reviewable ES modules:
// one shared engine, one lazy module per lesson, Vietnamese dictionaries and a scoped stylesheet.
// The bundle is parsed, never executed. Usage: node tools/source-recovery/port-step-course.mjs <course> <snapshot-dir>
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repo = fileURLToPath(new URL("../../", import.meta.url));
const ts = createRequire(join(repo, "package.json"))("typescript");
const postcss = createRequire(join(repo, "apps/web/package.json"))("postcss");

// `names`: public engine names, keyed by what they are called in the minified bundle.
// `patches`: exact edits that adapt the engine to being embedded. Each must match exactly once.
// `effects`: top-level statements that complete the engine, by how they start.
const stagePatches = [
  ["new ResizeObserver(", "this.observer = new ResizeObserver("],
  ["}).observe(e);", "}), this.observer.observe(e);"],
  ["let t = e => { this.tick(e), requestAnimationFrame(t); };", "let t = e => { if (this.dead) return; this.tick(e), requestAnimationFrame(t); };"],
  ["layoutOf(e) {", "destroy() { this.dead = !0, this.observer.disconnect(), this.svg.remove(); }\n    layoutOf(e) {"],
];
const darkPatch = [["document.documentElement.dataset.theme === `dark`", "document.documentElement.classList.contains(`dark`)"]];
const fontPatch = root => [["getComputedStyle(document.documentElement)", `getComputedStyle(document.querySelector(\`.${root}\`) || document.documentElement)`]];
const searchPatches = (name, box, href, pick) => [
  [`${name}({ getState: e,`, `${name}({ host, href, signal, getState: e,`],
  [`let ${box} = document.createElement(\`div\`);`, `searchHref = href; let ${box} = document.createElement(\`div\`);`],
  [`document.querySelector(\`.window\`).appendChild(${box})`, `host.appendChild(${box})`],
  [`let r = ${href}(n.lessonId, n.step); ${pick}t?.(n.lessonId, r), location.hash !== r && (location.hash = r);`, `${pick}t(n.lessonId, n.step);`],
];
const courses = {
  "designed-to-scale": {
    title: "Designed to Scale", content: "system-design", root: "dts", lessonIds: "scaleLessonIds", lessonMap: "wf", textWidths: "ei",
    names: {
      gp: "Stage", i: "icon", r: "folder", s: "modules", o: "chapters", c: "courseLessons", mr: "setLanguage",
      O: "translate", Op: "translateLesson", sr: "uiText", Dm: "metrics", ym: "callouts", Fm: "levels",
      zm: "legendHtml", Gm: "panelSvg", Lm: "fitText", pm: "createSearch",
    },
    page: ["wf", "Q", "Z", "$", "Om", "Y"], effects: [], renamed: {},
    patches: {
      Tr: darkPatch, ri: fontPatch("dts"), gp: stagePatches, dm: [["`#/${e}/${t + 1}`", "searchHref(e, t)"]],
      pm: [...searchPatches("pm", "c", "dm", "ae(), "), ["(e.preventDefault(), ie()); }, !0);", "(e.preventDefault(), ie()); }, { capture: !0, signal });"]],
    },
  },
  "well-kept-secrets": {
    title: "Well-Kept Secrets", content: "security", root: "wks", lessonIds: "secretsLessonIds", lessonMap: "bD", textWidths: "nO",
    names: {
      Tj: "Stage", i: "icon", r: "folder", c: "modules", o: "chapters", u: "courseLessons", YD: "setLanguage",
      K: "translate", Vj: "translateLesson", QD: "localizeNumber", BD: "uiText", oN: "metrics", tN: "callouts", gN: "levels",
      bN: "legendHtml", TN: "panelSvg", vN: "fitText", DM: "createSearch",
    },
    page: ["bD", "Q", "$", "sN", "X", "lN", "OM"], renamed: { dns: "dns-spoofing" },
    // Same font files as Designed to Scale; the source has no Vietnamese subset, so that one is added.
    fontsOf: "designed-to-scale",
    // The legend builder wrote to the page; its patch returns the markup instead.
    detached: { bN: ["$"] },
    effects: ["Object.assign(Sk, {", "Sk.block =", "for (let e of Object.values(Ck))"],
    patches: {
      Ik: darkPatch, aO: fontPatch("wks"), Tj: stagePatches, TM: [["`#/${e}/${t + 1}`", "searchHref(e, t)"]],
      ho: [["id: `dns`", "id: `dns-spoofing`"]],
      s: [["id: `dns`,", "id: `dns-spoofing`,"]],
      bN: [["$(`#legend`).innerHTML = e.legend.map", "return e.map"]],
      DM: [...searchPatches("DM", "s", "TM", ""), ["(e.preventDefault(), te()); }, !0);", "(e.preventDefault(), te()); }, { capture: !0, signal });"]],
    },
  },
};
const [, , courseId, snapshot] = process.argv;
const course = courses[courseId];
if (!course || !snapshot) throw new Error(`Usage: port-step-course.mjs <${Object.keys(courses).join(" | ")}> <snapshot-dir>`);
const { names: engineExports, patches } = course;
const host = `${courseId}.vercel.app`;
const site = resolve(snapshot, host);
const readable = join(site, "readable/assets");
const original = join(site, "original/assets");
const out = join(repo, "packages/renderer-graph/src", courseId, "generated");
// Each lesson keeps its own module and dictionary in its content folder.
const contentDir = join(repo, "content", course.content);
const playerDir = id => join(contentDir, id, "player");
const banner = "// Generated by tools/source-recovery/port-step-course.mjs. Do not edit.\n"
  + `// Source: https://${host}/ by Dilum Sanjaya (research/source-permission.json).\n`;

function only(dir, pattern) {
  const found = readdirSync(dir).filter(name => pattern.test(name));
  if (found.length !== 1) throw new Error(`${pattern}: expected one file, found ${found.length}`);
  return join(dir, found[0]);
}

const bundle = only(readable, /^index-.*\.js$/);
const program = ts.createProgram([bundle], { allowJs: true, noResolve: true, noLib: true, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext });
const checker = program.getTypeChecker();
const source = program.getSourceFile(bundle);

// 1. Every top-level binding with the top-level bindings it refers to.
const bindings = new Map();
const owners = new Map();
function add(node, name, text) {
  bindings.set(name, { name, node, text, position: node.getStart(source), deps: new Set() });
  owners.set(node, name);
}
for (const statement of source.statements) {
  if (ts.isVariableStatement(statement)) {
    for (const item of statement.declarationList.declarations) {
      if (!ts.isIdentifier(item.name)) throw new Error("Unexpected top-level destructuring");
      add(item, item.name.text, `var ${item.getText(source)};`);
    }
  } else if (ts.isFunctionDeclaration(statement)) add(statement, statement.name.text, statement.getText(source));
  else {
    const text = statement.getText(source);
    const start = course.effects.find(effect => text.startsWith(effect));
    if (start) add(statement, `effect ${start}`, text);
  }
}
for (const binding of bindings.values()) {
  (function visit(node) {
    if (ts.isIdentifier(node)) {
      const symbol = ts.isShorthandPropertyAssignment(node.parent)
        ? checker.getShorthandAssignmentValueSymbol(node.parent) : checker.getSymbolAtLocation(node);
      const name = owners.get(symbol?.valueDeclaration);
      if (name && name !== binding.name && !course.detached?.[binding.name]?.includes(name)) binding.deps.add(name);
    }
    ts.forEachChild(node, visit);
  })(binding.node);
}
function closure(roots) {
  const seen = new Set();
  const queue = [...roots];
  while (queue.length) {
    const name = queue.pop();
    if (seen.has(name)) continue;
    seen.add(name);
    queue.push(...bindings.get(name).deps);
  }
  return seen;
}

// 2. Bindings used by a single lesson live with it; everything else is engine.
const lessons = new Map(bindings.get(course.lessonMap).node.initializer.properties
  // "pg-…" entries are the author's unlinked placeholder drafts, not lessons.
  .filter(property => !property.name.text.startsWith("pg-")).map(property => {
  const name = property.initializer.text;
  const id = bindings.get(name).node.initializer.properties.find(p => p.name.text === "id").initializer.text;
  return [course.renamed[id] ?? id, name];
}));
const engine = closure([...Object.keys(engineExports), ...course.effects.map(effect => `effect ${effect}`)]);
for (const banned of course.page) {
  if (engine.has(banned)) throw new Error(`Engine must not depend on the page binding ${banned}`);
}
const users = new Map();
for (const [id, root] of lessons) {
  for (const name of closure([root])) users.set(name, [...(users.get(name) ?? []), id]);
}
for (const [name, ids] of users) if (ids.length > 1) engine.add(name);
for (const name of closure(engine)) engine.add(name);

const ordered = names => [...names].map(name => bindings.get(name)).sort((a, b) => a.position - b.position);
function emit(binding) {
  let { text } = binding;
  for (const [from, to] of patches[binding.name] ?? []) {
    if (text.split(from).length !== 2) throw new Error(`Patch for ${binding.name} must match once: ${from}`);
    text = text.replace(from, () => to);
  }
  if (/\b(?:eval|fetch|importScripts|WebSocket|XMLHttpRequest)\s*\(|new Function|localStorage|sendBeacon/.test(text)) {
    throw new Error(`Unexpected capability in ${binding.name}`);
  }
  return text;
}

for (const id of lessons.keys()) if (!existsSync(join(contentDir, id, "lesson.json"))) throw new Error(`No content folder for ${id}`);
rmSync(out, { recursive: true, force: true });
for (const entry of readdirSync(contentDir, { withFileTypes: true })) {
  if (entry.isDirectory()) rmSync(playerDir(entry.name), { recursive: true, force: true });
}
for (const id of lessons.keys()) mkdirSync(playerDir(id));
for (const dir of ["vi", ...(course.fontsOf ? [] : ["fonts"])]) mkdirSync(join(out, dir), { recursive: true });

const shared = [...engine].filter(name => users.has(name));
writeFileSync(join(out, "engine.js"), [
  banner, "let searchHref;", ...ordered(engine).map(emit),
  // Text widths are cached; measure again once the web font arrives.
  "typeof document < `u` && document.fonts && document.fonts.addEventListener(`loadingdone`, () => WIDTHS.clear());".replace("WIDTHS", course.textWidths),
  `export const engine = { ${Object.entries(engineExports).map(([from, to]) => `${to}: ${from}`).join(", ")} };`,
  `// Building blocks shared by the lesson modules.\nexport { ${shared.join(", ")} };`, "",
].join("\n"));
for (const [id, root] of lessons) {
  const own = [...closure([root])].filter(name => !engine.has(name));
  const imports = [...new Set(own.flatMap(name => [...bindings.get(name).deps]))].filter(name => engine.has(name));
  writeFileSync(join(playerDir(id), "lesson.js"), [
    banner, imports.length ? `import { ${imports.sort().join(", ")} } from "@htw/renderer-graph/${courseId}/engine";` : "",
    ...ordered(own).map(emit), `export default ${root};`, "",
  ].join("\n"));
}

// 3. Vietnamese dictionaries, read as literals.
function literal(node) {
  if (ts.isStringLiteralLike(node)) return node.text;
  if (ts.isObjectLiteralExpression(node)) return Object.fromEntries(node.properties.map(p => [p.name.text, literal(p.initializer)]));
  if (ts.isCallExpression(node) && node.expression.getText() === "JSON.parse") return JSON.parse(literal(node.arguments[0]));
  throw new Error(`Not a literal: ${ts.SyntaxKind[node.kind]}`);
}
function dictionary(file) {
  const parsed = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.ES2022, true, ts.ScriptKind.JS);
  return literal(parsed.statements.find(ts.isVariableStatement).declarationList.declarations[0].initializer);
}
const uiFile = /\.\/vi\/ui\.json": \(\) => \w+\(\(\) => import\(`\.\/([^`]+)`/.exec(source.text)[1];
const json = value => `${JSON.stringify(value, null, 1)}\n`;
writeFileSync(join(out, "vi/ui.json"), json(dictionary(join(readable, uiFile))));
const vi = dictionary(only(readable, /^(lessons-)?vi-.*\.js$/));
for (const id of lessons.keys()) {
  const sourceId = Object.keys(course.renamed).find(key => course.renamed[key] === id) ?? id;
  if (!vi[sourceId]) throw new Error(`No Vietnamese dictionary for ${id}`);
  writeFileSync(join(playerDir(id), "vi.json"), json(vi[sourceId]));
}
writeFileSync(join(contentDir, "player-lessons.js"), [
  banner, "export const lessonLoaders = {",
  ...[...lessons.keys()].map(id => `  ${JSON.stringify(id)}: () => import("./${id}/player/lesson.js"),`), "};",
  "export const viLoaders = {",
  ...[...lessons.keys()].map(id => `  ${JSON.stringify(id)}: () => import("./${id}/player/vi.json"),`), "};", "",
].join("\n"));

// 4. Stylesheet, confined to the root class of the course so that the rest of the site is unaffected.
const css = postcss.parse(readFileSync(only(original, /^index-.*\.css$/), "utf8"));
const frames = new Set();
css.walkAtRules("keyframes", rule => { frames.add(rule.params); rule.params = `${course.root}-${rule.params}`; });
function scope(selector) {
  if (selector.includes("[dir=rtl]") || selector.includes("[data-lang-pending]")) return null;
  if (selector.startsWith("::view-transition")) return selector;
  if (selector === "html" || selector === "body") return `.${course.root}`;
  if (!selector.startsWith(":root")) return `.${course.root} ${selector}`;
  const [, head, tail] = /^:root(\S*)(.*)$/.exec(selector);
  const dark = head.includes("[data-theme=dark]");
  const rest = tail.replace(/^ body\b/, "");
  return `${dark ? ":root.dark " : ""}.${course.root}${head.replace("[data-theme=dark]", "")}${rest}`;
}
css.walkRules(rule => {
  if (rule.parent.type === "atrule" && rule.parent.name === "keyframes") return;
  const selectors = rule.selectors.map(scope).filter(Boolean);
  if (selectors.length) rule.selectors = selectors; else rule.remove();
});
css.walkDecls(/^animation(-name)?$/, decl => {
  decl.value = decl.value.replace(/[\w-]+/g, word => frames.has(word) ? `${course.root}-${word}` : word);
});
css.walkAtRules("font-face", rule => {
  if (/cyrillic|greek/.test(rule.toString())) { rule.remove(); return; }
  rule.walkDecls("src", decl => {
    const name = /assets\/([^)]+)/.exec(decl.value)[1];
    const target = name.replace(/-[\w-]{8}\.woff2$/, ".woff2");
    if (!course.fontsOf) cpSync(join(original, name), join(out, "fonts", target));
    else if (!existsSync(join(out, "../..", course.fontsOf, "generated/fonts", target))) throw new Error(`Missing font ${target}`);
    decl.value = `url(${course.fontsOf ? `../../${course.fontsOf}/generated` : "."}/fonts/${target}) format("woff2")`;
  });
});
if (course.fontsOf && !css.toString().includes("vietnamese")) {
  const shared = postcss.parse(readFileSync(join(out, "../..", course.fontsOf, "generated/style.css"), "utf8"));
  shared.walkAtRules("font-face", rule => {
    if (!rule.toString().includes("vietnamese")) return;
    rule.walkDecls("src", decl => { decl.value = decl.value.replace("./fonts", `../../${course.fontsOf}/generated/fonts`); });
    css.prepend(rule.clone());
  });
}
writeFileSync(join(out, "style.css"), `/* ${banner.replaceAll("// ", "").trim()} */\n${css.toString().replaceAll("}", "}\n")}`);
writeFileSync(join(out, "../lesson-ids.ts"), `${banner}export const ${course.lessonIds}: readonly string[] = ${JSON.stringify([...lessons.keys()], null, 2)};\n`);

// 5. Types for the hand-written player.
writeFileSync(join(out, "engine.d.ts"), `${banner}import type { Engine } from "../../step-player/types";
export const engine: Engine;
`);
writeFileSync(join(contentDir, "player-lessons.d.ts"), `${banner}import type { StepCourse } from "@htw/renderer-graph/step-player/types";
export const lessonLoaders: StepCourse["lessonLoaders"];
export const viLoaders: StepCourse["viLoaders"];
`);
console.log(`${lessons.size} lessons, ${engine.size} engine bindings`);
