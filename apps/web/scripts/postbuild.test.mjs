import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, expect, test } from "vitest";
import { copySegments } from "./postbuild.mjs";

let root;
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "htw-export-"));
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

function put(path, data) {
  const file = join(root, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, data);
}

test("preserves route directories and nested originals across repeated runs", () => {
  const routes = [
    ["", "__next.!KGVudHJ5KQ/__PAGE__.txt"],
    ["en", "__next.$d$locale/__PAGE__.txt"],
    ["vi/lessons/ohms-law", "__next.$d$locale/lessons/$d$lessonId/__PAGE__.txt"],
  ];
  for (const [route, path] of routes) put(join(route, path), path);
  put("en/__next.$d$locale/ignore.json", "{}");
  expect(copySegments(root)).toBe(3);
  const files = readdirSync(root, { recursive: true });
  copySegments(root);
  expect(readdirSync(root, { recursive: true })).toEqual(files);
  for (const [route, path] of routes) {
    for (const name of [path, path.replaceAll("/", ".")]) {
      expect(readFileSync(join(root, route, name), "utf8")).toBe(path);
    }
  }
});

test("leaves flat exports and ordinary text files alone", () => {
  const flat = "en/__next.$d$locale.__PAGE__.txt";
  put(flat, "original");
  put("en/__next._tree.txt", "tree");
  put("en/assets/example.txt", "asset");
  expect(copySegments(root)).toBe(0);
  expect(readFileSync(join(root, flat), "utf8")).toBe("original");
});
