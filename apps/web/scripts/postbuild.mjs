import { copyFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// A segment starts at __next.*. Keep all preceding route directories intact.
export function copySegments(root) {
  let copied = 0;
  function visit(directory, route, parts) {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const source = join(directory, entry.name);
      if (entry.isDirectory()) {
        if (parts.length || entry.name.startsWith("__next.")) {
          visit(source, route, [...parts, entry.name]);
        } else if (entry.name !== "_next") {
          visit(source, source, []);
        }
      } else if (parts.length && entry.isFile() && entry.name.endsWith(".txt")) {
        copyFileSync(source, join(route, [...parts, entry.name].join(".")));
        copied++;
      }
    }
  }
  visit(root, root, []);
  return copied;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const copied = copySegments(fileURLToPath(new URL("../out/", import.meta.url)));
  console.log(`Copied ${copied} static prefetch segments.`);
}
