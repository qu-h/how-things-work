import { createHash } from 'node:crypto'
import { backoff, robots, sites } from './policy.js'
import { refused, type Reply } from './transport.js'

export const inspectionSites = [...sites,
  'https://designed-to-scale.vercel.app/', 'https://learn-arduino-red.vercel.app/']
export type InspectionReply = Reply & { sourceMap?: string }
export type InspectionTransport = (url: string) => Promise<InspectionReply>
const clean = (text: string) => text.replace(/<[^>]*>/g, '').replaceAll('&amp;', '&')
  .replace(/\s+/g, ' ').trim().slice(0, 180)

// Only URLs observed in public documents; never guess source-map or repository paths.
export function publicUrl(raw: string, base: string) {
  try {
    const url = new URL(raw, base)
    if (url.origin !== new URL(base).origin || url.protocol !== 'https:' ||
      url.username || url.password || url.search ||
      !/^\/[a-z0-9/_.-]*$/i.test(url.pathname) ||
      /(?:^|\/)(?:api|auth|admin|private|account|token)(?:\/|$)/i.test(url.pathname)) return
    url.hash = ''
    return url.href
  } catch { return }
}

function attributes(tag: string) {
  return Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*["']([^"']*)["']/g)]
    .map(match => [match[1]!.toLowerCase(), match[2]!]))
}

export function htmlStructure(html: string, root: string) {
  const visible = html.replace(/<!--[\s\S]*?-->/g, '')
  const scripts = [...visible.matchAll(/<script\b[^>]*>/gi)].map(m => attributes(m[0]))
  const links = [...visible.matchAll(/<link\b[^>]*>/gi)].map(m => attributes(m[0]))
  const anchors: (Record<string, string> & { title: string })[] =
    [...visible.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)]
    .map(m => ({ ...attributes(m[1]!), title: clean(m[2]!) }))
  const metadata = [...visible.matchAll(/<meta\b[^>]*>/gi)].map(m => attributes(m[0]))
  const urls = (raw: (string | undefined)[]) => [...new Set(raw.flatMap(value => {
    const url = value && publicUrl(value, root)
    return url ? [url] : []
  }))]
  return {
    title: clean(visible.match(/<title\b[^>]*>([^<]*)<\/title>/i)?.[1] ?? ''),
    author: clean(metadata.find(m => m.name === 'author')?.content ?? ''),
    scripts: urls(scripts.map(s => s.src)),
    stylesheets: urls(links.filter(l => l.rel === 'stylesheet').map(l => l.href)),
    modulePreloads: urls(links.filter(l => l.rel === 'modulepreload').map(l => l.href)),
    licenseLinks: urls([...links.filter(l => l.rel?.split(/\s+/).includes('license')),
      ...anchors.filter(a => /license|licence|terms|copyright/i.test(a.href ?? '') ||
        /license|licence|terms|copyright/i.test(a.title))].map(l => l.href)),
    repositoryLinks: [...new Set(anchors.map(a => a.href).filter((href): href is string =>
      !!href && /^https:\/\/(?:github|gitlab)\.com\/[\w.-]+\/[\w.-]+\/?$/.test(href)))],
    routes: [...new Set(anchors.flatMap(a => {
      if (!a.href || a.href === '#') return []
      try {
        const url = new URL(a.href, root)
        if (!publicUrl(url.href, root)) return []
        if (url.hash && !/^#\/?[a-z0-9/_-]+$/i.test(url.hash)) return []
        return [url.href]
      } catch { return [] }
    }))],
  }
}

export function bundleStructure(text: string, url: string, sourceMap?: string) {
  const declared = sourceMap ?? [...text.matchAll(/(?:\/\/[#@]|\/\*[#@])\s*sourceMappingURL=([^\s*]+)/g)]
    .at(-1)?.[1]
  return {
    declaredModuleImports: [...new Set([...text.matchAll(
      /\b(?:from\s*|import\s*(?:\(\s*)?)["'`]((?:\.\.?\/|\/)[^"'`]+\.js)["'`]/g,
    )].flatMap(match => {
      const resolved = publicUrl(match[1]!, url)
      return resolved ? [resolved] : []
    }))],
    markers: {
      vitePreload: /vite:preloadError|__vite__mapDeps/.test(text),
      modulePreload: /modulepreload/.test(text),
      three: /WebGLRenderer|THREE\.REVISION/.test(text),
      hashRouting: /hashchange|location\.hash/.test(text),
      reducedMotion: /prefers-reduced-motion/.test(text),
    },
    // Counts establish the data shape; no lesson prose, functions or assets are exported.
    fieldOccurrences: Object.fromEntries(['id', 'title', 'chapters', 'lessons', 'steps', 'quiz']
      .map(key => [key, [...text.matchAll(new RegExp(`(?:["']${key}["']|\\b${key})\\s*:`, 'g'))].length])),
    declaredSourceMap: declared ? publicUrl(declared, url) ?? 'external-or-inline-not-fetched' : null,
    sourceMapFetched: false,
  }
}

export async function inspectSite(root: string, get: InspectionTransport,
  sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms))) {
  if (!inspectionSites.includes(root)) throw Error('Site is outside the inspection allowlist')
  const events: { url: string, result: string | number }[] = []
  const resources: object[] = []
  let stopped = false
  let delay = 1000
  let first = true
  async function request(url: string) {
    for (let attempt = 0; attempt < 3; attempt++) {
      if (!first) await sleep(Math.max(delay, attempt ? backoff(attempt - 1) : 0))
      first = false
      try {
        const reply = await get(url)
        events.push({ url, result: reply.status })
        if (refused(reply.status) || (/^text\/html\b/i.test(reply.type) &&
          /captcha|cf-chl-|verify (?:that )?you are human/i.test(reply.text))) {
          stopped = true
          return
        }
        if (reply.status < 500 && reply.status !== 408) return reply
      } catch { events.push({ url, result: 'transport-error' }) }
    }
  }
  const report = { root, observedAt: new Date().toISOString(), licenseStatus: 'unknown',
    decision: 'reference', bodySaved: false, sourceRecovered: false,
    events, resources, html: undefined as ReturnType<typeof htmlStructure> | undefined,
    robots: undefined as { status: number, delayMs: number, rootAllowed: boolean } | undefined }
  const finish = () => ({ ...report, stopped })
  const file = await request(root + 'robots.txt')
  if (!file || ![200, 404, 410].includes(file.status) ||
    (file.status === 200 && /<html|<!doctype/i.test(file.text))) return finish()
  const policy = robots(file.status === 200 ? file.text : '')
  delay = policy.delay
  report.robots = { status: file.status, delayMs: delay, rootAllowed: policy.allows(root) }
  if (delay > 60000 || !policy.allows(root)) return finish()
  const page = await request(root)
  if (!page || page.status !== 200 || !/^text\/html\b/i.test(page.type)) return finish()
  report.html = htmlStructure(page.text, root)
  resources.push({ url: root, bytes: Buffer.byteLength(page.text),
    sha256: createHash('sha256').update(page.text).digest('hex') })
  // Follow literal module imports only, at most six JS files per site. Never execute code.
  const pending = new Set(report.html.scripts.slice(0, 3))
  let attempted = 0
  for (const url of pending) {
    if (attempted >= 6) break
    if (stopped) break
    if (!policy.allows(url)) { events.push({ url, result: 'robots-disallowed' }); continue }
    attempted++
    const reply = await request(url)
    if (!reply || reply.status !== 200 || !/(?:javascript|ecmascript)/i.test(reply.type)) continue
    const structure = bundleStructure(reply.text, url, reply.sourceMap)
    resources.push({ url, bytes: Buffer.byteLength(reply.text),
      sha256: createHash('sha256').update(reply.text).digest('hex'),
      ...structure })
    structure.declaredModuleImports.forEach(imported => pending.add(imported))
  }
  return finish()
}
