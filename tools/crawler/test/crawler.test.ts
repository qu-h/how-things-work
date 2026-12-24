import { expect, it } from 'vitest'
import { crawl, type Snapshot } from '../src/crawl.js'
import { backoff, normalize, robots, sites } from '../src/policy.js'

const root = sites[0]!
const fast = async () => {}
const reply = (text: string, status = 200) => ({ text, status, type:'text/html' })

it('normalizes relative links and limits each crawl to its own HTTPS origin', () => {
  expect(normalize('../lesson#intro', root+'a/b')).toBe(root+'lesson')
  for (const raw of ['//example.com/', root.replace('.app/', '.app.example/'), sites[1]!,
    'javascript:void(0)', root.replace('https','http'), '/auth/key', '/?token=abc',
    root.replace('https://','https://user@'), '/users/person', '/a%40b']) {
    expect(normalize(raw, root)).toBeUndefined()
  }
})

it('combines matching groups and applies longest rule, allow ties and anchors', () => {
  const policy = robots('User-agent: *\nDisallow: /\nUser-agent: Other\nUser-agent: HTWInventory\nDisallow: /x*\nAllow: /xyz$ # ok\nCrawl-delay: 2\nUser-agent: htwinventory\nDisallow: /xyz$\nDisallow: /other\nSitemap: /map.xml')
  expect(policy.maps).toEqual(['/map.xml'])
  expect(policy.delay).toBe(2000)
  expect(['','x','xyz','xyza','other'].map(path => policy.allows(root+path))).toEqual([true,false,true,false,false])
  expect(robots('User-agent: *\nDisallow:\nDisallow: /%61').allows(root+'a')).toBe(false)
})

it('backs off exponentially on transient errors and stops after three attempts', async () => {
  expect([0,1,2].map(backoff)).toEqual([1000,2000,4000])
  const waits: number[] = []
  const result = await crawl(async () => reply('',503), 1, undefined, async ms => { waits.push(ms) })
  expect(waits).toEqual([1000,1000,2000,2000])
  expect(result.catalog).toEqual([])
})

it.each([401,403,429,200])('halts on refusal or CAPTCHA (%i)', async status => {
  const result = await crawl(async () => reply(status === 200 ? 'CAPTCHA' : '',status), 4, undefined, fast)
  expect(result.stopped).toBe(true)
  expect(result.catalog).toEqual([])
  expect(result.reports.every(r => r.events.every(e => e.url.endsWith('/robots.txt')))).toBe(true)
})

it('prioritizes sitemap pages, follows safe links once, enforces robots and reuses metadata only', async () => {
  const saved = new Map<string, Snapshot>()
  const cache = {
    read: async (url: string) => saved.get(url),
    write: async (url: string, data: Snapshot) => { saved.set(url,data) },
  }
  const get = async (url: string) => {
    const path = new URL(url).pathname
    if (path === '/robots.txt') return reply('User-agent: *\nDisallow: /blocked')
    if (path === '/sitemap.xml') return reply('<loc>/first</loc><loc>/first</loc><loc>/blocked</loc>')
    return reply('<title>Lesson</title>BODY<a href="/next">link</a><a href="/last">link</a>')
  }
  const result = await crawl(get,3,cache,fast)
  expect(result.catalog.map(e => e.sourceUrl)).toEqual(sites.flatMap(s => [s+'first', s, s+'next']))
  expect(JSON.stringify([...saved.values()])).not.toContain('BODY')
  const repeat = await crawl(get,3,cache,fast)
  expect(repeat.catalog).toEqual(result.catalog)
  expect(repeat.reports[0]!.events.filter(e => e.result === 'cache')).toHaveLength(3)
})
