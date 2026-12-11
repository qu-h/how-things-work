import { readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, isAbsolute, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../out/", import.meta.url));
const port = Number(process.argv[2]);
const host = "127.0.0.1";
const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};

if (!(await stat(root).catch(() => null))?.isDirectory()) {
  throw new Error("Missing apps/web/out. Run pnpm build before Playwright.");
}

function send(response, status, body = "", contentType = "text/plain", head = false) {
  response.writeHead(status, { "Content-Type": contentType });
  response.end(head ? undefined : body);
}

createServer(async (request, response) => {
  const head = request.method === "HEAD";
  if (request.method !== "GET" && !head) {
    response.setHeader("Allow", "GET, HEAD");
    return send(response, 405);
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, `http://${host}`).pathname);
  } catch {
    return send(response, 400);
  }
  if (pathname === "/__htw_e2e_ready") return send(response, 200, "ready", "text/plain", head);
  if (/[\u0000\\:]/.test(pathname)) return send(response, 400);

  let file = resolve(root, `.${pathname}`);
  const fromRoot = relative(root, file);
  if (fromRoot === ".." || fromRoot.startsWith(`..${sep}`) || isAbsolute(fromRoot)) {
    return send(response, 400);
  }

  try {
    if ((await stat(file)).isDirectory()) file = resolve(file, "index.html");
    const body = await readFile(file);
    return send(response, 200, body, contentTypes[extname(file)] ?? "application/octet-stream", head);
  } catch (error) {
    if (error.code === "ENOENT" || error.code === "ENOTDIR") {
      return send(response, 404, "Not found", "text/plain", head);
    }
    console.error(error);
    return send(response, 500, "Failed to read export", "text/plain", head);
  }
}).listen(port, host);
