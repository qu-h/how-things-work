import { createHash } from 'node:crypto'
import { backoff, robots } from './policy.js'
import { htmlStructure, inspectionSites, publicUrl } from './inspect.js'
import { refused } from './transport.js'

// The security site's mixed bundle is handled separately through selected lesson data.
export const snapshotSites = inspectionSites.slice(1)
const extensions = /\.(?:js|css|json|svg|png|jpe?g|webp|ico|woff2?|ttf|glb|gltf|bin)$/i
export type BinaryReply = { status: number, type: string, body: Uint8Array }
export type BinaryTransport = (url: string) => Promise<BinaryReply>

export function referencedFiles(text: string, source: string, html = false, locales?: readonly string[]) {
  const root = new URL('/', source).href
  const raw: string[] = []
  const excluded = new Set<string>()
  if (html) {
    for (const match of text.matchAll(/<(?:script|link|img|source)\b[^>]*>/gi)) {
      for (const attr of match[0].matchAll(/(?:src|href)\s*=\s*["']([^"']+)["']/gi)) raw.push(attr[1]!)
    }
  } else {
    // Literal module imports, URL constructors, CSS URLs and Vite's declared asset table.
    for (const match of text.matchAll(/\b(?:from\s*|import\s*(?:\(\s*)?|new URL\s*\(\s*)["'`]([^"'`]+)["'`]/g)) {
      const context = text.slice(Math.max(0, match.index! - 240), match.index)
      const locale = context.match(/["'`]\.\/([a-z]{2}(?:-[a-z0-9]+)?)\/[^"'`]*\.json["'`]\s*:\s*\(\)\s*=>[^"'`{};]*$/i)?.[1]
      const url = publicUrl(match[1]!, source)
      if (locales && locale && !locales.includes(locale) && url) excluded.add(url)
      else raw.push(match[1]!)
    }
    for (const match of text.matchAll(/url\(\s*["']?([^\s)'";]+)["']?\s*\)/gi)) raw.push(match[1]!)
    for (const match of text.matchAll(/["'`](\/?assets\/[^"'`\s]+)["'`]/g)) raw.push(new URL(match[1]!, root).href)
  }
  return [...new Set(raw.flatMap(value => {
    const url = publicUrl(value, source)
    return url && !excluded.has(url) && extensions.test(new URL(url).pathname) ? [url] : []
  }))]
}

export async function snapshotSite(root: string, get: BinaryTransport,
  save: (path: string, body: Uint8Array) => Promise<void>,
  sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms)),
  cached?: (url: string) => Promise<BinaryReply | undefined>) {
  if (!snapshotSites.includes(root)) throw Error('Site is outside the full snapshot allowlist')
  const events: { url: string, status: number | string, cached?: boolean }[] = []
  const files: { url: string, path: string, bytes: number, sha256: string }[] = []
  const report = { root, observedAt: new Date().toISOString(), files, events,
    bytes: 0, stopped: false, limitReached: false, complete: false }
  let first = true
  let delay = 1000
  async function request(url: string) {
    const existing = await cached?.(url)
    if (existing) { events.push({ url, status: existing.status, cached: true }); return existing }
    for (let attempt = 0; attempt < 3; attempt++) {
      if (!first) await sleep(Math.max(delay, attempt ? backoff(attempt - 1) : 0))
      first = false
      try {
        const reply = await get(url)
        events.push({ url, status: reply.status })
        if (refused(reply.status) || (/text\/html/.test(reply.type) &&
          /captcha|cf-chl-|verify (?:that )?you are human/i.test(Buffer.from(reply.body).toString('utf8')))) {
          report.stopped = true
          return
        }
        if (reply.status < 500 && reply.status !== 408) return reply
      } catch { events.push({ url, status: 'transport-error' }) }
    }
  }
  const robot = await request(root + 'robots.txt')
  if (!robot || ![200, 404, 410].includes(robot.status)) return report
  const robotText = Buffer.from(robot.body).toString('utf8')
  if (robot.status === 200 && /<html|<!doctype/i.test(robotText)) return report
  const policy = robots(robot.status === 200 ? robotText : '')
  delay = policy.delay
  if (delay > 60000) return report
  const pending = new Set([root])
  const seen = new Set<string>()
  for (const url of pending) {
    if (report.stopped) break
    if (seen.size >= 200 || report.bytes >= 48 * 1024 * 1024) { report.limitReached = true; break }
    seen.add(url)
    if (!policy.allows(url)) { events.push({ url, status: 'robots-disallowed' }); continue }
    const reply = await request(url)
    if (!reply || reply.status !== 200) continue
    if (report.bytes + reply.body.byteLength > 48 * 1024 * 1024) { report.limitReached = true; break }
    const pathname = new URL(url).pathname
    const isHtml = /^text\/html\b/i.test(reply.type)
    if (pathname !== '/' && isHtml && extensions.test(pathname)) {
      events.push({ url, status: 'unexpected-html' })
      continue
    }
    const path = 'original/' + (pathname === '/' ? 'index.html' : pathname.slice(1) +
      (isHtml && !extensions.test(pathname) ? '/index.html' : ''))
    await save(path, reply.body)
    files.push({ url, path, bytes: reply.body.byteLength,
      sha256: createHash('sha256').update(reply.body).digest('hex') })
    report.bytes += reply.body.byteLength
    if (isHtml || /\.(?:js|css|json|gltf)$/i.test(pathname)) {
      const text = Buffer.from(reply.body).toString('utf8')
      referencedFiles(text, url, isHtml, ['en', 'vi']).forEach(ref => pending.add(ref))
      if (url === root && isHtml) htmlStructure(text, root).routes.forEach(route => {
        const page = publicUrl(route, root)
        if (page) pending.add(page)
      })
    }
  }
  report.complete = !report.stopped && !report.limitReached && files.some(f => f.url === root) &&
    !events.some(e => e.status !== 200)
  return report
}
