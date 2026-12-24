import { backoff, normalize, robots, sites } from './policy.js'
import { refused, type Transport, type Reply } from './transport.js'

function metadata(url: string, reply: Reply) {
  const html = reply.text.replace(/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
  const title = (reply.dom?.title ?? html.match(/<title\b[^>]*>([^<]*)<\/title>/i)?.[1] ?? '')
    .replaceAll('&amp;', '&').replace(/\s+/g, ' ').trim()
  const links = reply.dom?.links ?? Array.from(html.matchAll(/<a\b[^>]*?\shref\s*=\s*["']([^"']+)["']/gi),
    m => m[1]!)
  const entry = {
    sourceUrl: url, title: title && title.length <= 160 && !/@|https?:|[a-z0-9]{24}|\d{7}|token|password/i.test(title) ? title : 'unknown',
    topic: 'unknown', chapter: 'unknown', order: 'unknown', observedAt: new Date().toISOString(),
    interactionType: 'unknown', evidence: reply.dom ? 'Chrome DOM' : 'HTTP 200 text/html', licenseStatus: 'unknown',
  }
  return { entry, links: [...new Set(links.map(link => normalize(link,url)).filter((s): s is string => !!s))] }
}
export type Snapshot = ReturnType<typeof metadata>
export interface Cache {
  read(url: string): Promise<Snapshot | undefined>
  write(url: string, data: Snapshot): Promise<void>
}
export async function crawl(get: Transport, maxPages: number, cache?: Cache,
  sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms))) {
  let stopped = false
  async function visit(root: string) {
    const events: {url: string, result: string | number}[] = []
    const entries: Snapshot['entry'][] = []
    const report = { root, events, entries, attempted: 0, discovered: 0 }
    let delay = 1000
    let first = true
    async function request(url: string) {
      for (let attempt = 0; attempt < 3; attempt++) {
        if (!first) await sleep(Math.max(delay, attempt ? backoff(attempt-1) : 0))
        first = false
        if (stopped) return
        try {
          const reply = await get(url)
          events.push({url, result: reply.status})
          if (refused(reply.status) ||
              /captcha|cf-chl-|verify (?:that )?you are human|<title>just a moment/i.test(reply.text)) {
            stopped = true
            events.push({url, result:'access-stop'})
            return
          }
          if (reply.status < 500 && reply.status !== 408) return reply
        } catch { events.push({url, result:'transport-error'}) }
      }
    }
    const file = await request(root+'robots.txt')
    if (!file || ![200,404,410].includes(file.status) ||
        (file.status === 200 && /<html|<!doctype/i.test(file.text))) return report
    const policy = robots(file.status === 200 ? file.text : '')
    delay = policy.delay
    if (delay > 60000) {
      events.push({url:root, result:'crawl-delay exceeds run limit'})
      return report
    }
    const maps = new Set(policy.maps.length ? policy.maps : [root+'sitemap.xml'])
    const pages = new Set<string>()
    function enqueue(raw: string) {
      const url = normalize(raw,root)
      if (url && !url.endsWith('.xml')) pages.add(url)
    }
    const seen = new Set<string>()
    for (const raw of maps) {
      if (stopped || seen.size >= 8) break
      const url = normalize(raw,root)
      if (!url || seen.has(url) || !policy.allows(url)) continue
      seen.add(url)
      const map = await request(url)
      if (map?.status !== 200) continue
      const index = /<sitemapindex\b/i.test(map.text)
      for (const match of map.text.matchAll(/<loc>([^<]+)<\/loc>/gi)) {
        const loc = match[1]!.trim()
        if (index) maps.add(loc)
        else enqueue(loc)
      }
    }
    pages.add(root)
    for (const url of pages) {
      if (stopped || report.attempted >= maxPages) break
      if (!policy.allows(url)) {
        events.push({url,result:'disallowed'})
        continue
      }
      report.attempted++
      let data = await cache?.read(url)
      if (data) events.push({url,result:'cache'})
      else {
        const reply = await request(url)
        if (reply?.status !== 200 || !/^text\/html\b/i.test(reply.type)) continue
        data = metadata(url,reply)
        await cache?.write(url,data)
      }
      entries.push(data.entry)
      data.links.forEach(enqueue)
    }
    report.discovered = pages.size
    return report
  }
  // Two origins in parallel, at most one request at a time on each.
  const reports = await Promise.all(sites.map(visit))
  return { stopped, reports, catalog: reports.flatMap(r => r.entries) }
}
