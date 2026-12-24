import { expect, it } from 'vitest'
import { bundleStructure, htmlStructure, inspectionSites, inspectSite, publicUrl } from '../src/inspect.js'

const root = inspectionSites[0]!
const fast = async () => {}
const reply = (text: string, status = 200, type = 'text/html') => ({ text, status, type })

it('accepts observed same-origin public URLs and rejects credentials, queries and private paths', () => {
  expect(publicUrl('./index-a.js', root + 'assets/main.js')).toBe(root + 'assets/index-a.js')
  for (const raw of ['https://other.test/x', 'http://well-kept-secrets.vercel.app/',
    'https://user@well-kept-secrets.vercel.app/x', '/x?token=a', '/api/x', '/private/x', 'data:abc']) {
    expect(publicUrl(raw, root)).toBeUndefined()
  }
})

it('extracts declared resources, license and repository links without retaining lesson prose', () => {
  const result = htmlStructure(`<title>Example &amp; course</title>
    <meta content="Author" name="author">
    <!-- <script src="/fake.js"></script> -->
    <script type="module" src="/assets/main.js"></script>
    <link href="/assets/vendor.js" rel="modulepreload">
    <link rel="license" href="/license">
    <a href="https://github.com/owner/project">Code</a>
    <a href="/#/caching/1">Caching</a><a href="/login?token=secret">Private</a>
    <p>LESSON BODY MUST NOT BE EXPORTED</p>`, root)
  expect(result.title).toBe('Example & course')
  expect(result.scripts).toEqual([root + 'assets/main.js'])
  expect(result.modulePreloads).toEqual([root + 'assets/vendor.js'])
  expect(result.licenseLinks).toEqual([root + 'license'])
  expect(result.repositoryLinks).toEqual(['https://github.com/owner/project'])
  expect(result.routes).toContain(root + '#/caching/1')
  expect(JSON.stringify(result)).not.toMatch(/LESSON BODY|token=secret/)
})

it('records observed bundle markers and map declarations without copying or executing code', () => {
  const result = bundleStructure('location.hash; {title:"PRIVATE LESSON", steps:[]}\n' +
    '//# sourceMappingURL=./main.js.map', root + 'assets/main.js')
  expect(result.markers.hashRouting).toBe(true)
  expect(result.fieldOccurrences.steps).toBe(1)
  expect(result.declaredSourceMap).toBe(root + 'assets/main.js.map')
  expect(JSON.stringify(result)).not.toContain('PRIVATE LESSON')
  expect(bundleStructure('', root).declaredSourceMap).toBeNull()
  expect(bundleStructure('import("./app-a.js"); import x from "./data-b.js";' +
    'import("https://external.test/a.js")', root + 'assets/main.js').declaredModuleImports)
    .toEqual([root + 'assets/app-a.js', root + 'assets/data-b.js'])
})

it('respects robots per resource, records hashes and never guesses map URLs', async () => {
  const calls: string[] = []
  const result = await inspectSite(root, async url => {
    calls.push(url)
    if (url.endsWith('robots.txt')) return reply('User-agent: *\nDisallow: /assets/no.js')
    if (url === root) return reply('<script src="/assets/yes.js"></script><script src="/assets/no.js"></script>')
    return reply('const title="SECRET";', 200, 'application/javascript')
  }, fast)
  expect(calls).toEqual([root + 'robots.txt', root, root + 'assets/yes.js'])
  expect(result.resources).toHaveLength(2)
  expect(result.sourceRecovered).toBe(false)
  expect(result.licenseStatus).toBe('unknown')
  expect(JSON.stringify(result)).not.toContain('SECRET')
})

it.each([401, 403, 429])('stops after access denial (%i)', async status => {
  const result = await inspectSite(root, async () => reply('', status), fast)
  expect(result.stopped).toBe(true)
  expect(result.events).toHaveLength(1)
})

it('follows literal imports once and caps the number of scripts', async () => {
  const result = await inspectSite(root, async url => {
    if (url.endsWith('robots.txt')) return reply('User-agent: *\nAllow: /')
    if (url === root) return reply('<script src="/assets/main.js"></script>')
    return reply('import("./main.js");' + Array.from({ length: 10 }, (_, i) =>
      `import("./chunk-${i}.js");`).join(''), 200, 'application/javascript')
  }, fast)
  expect(result.resources).toHaveLength(7)
  expect(result.events).toHaveLength(8)
})

it('retries transient errors, obeys crawl delay and does not follow redirects', async () => {
  const waits: number[] = []
  let calls = 0
  const result = await inspectSite(root, async url => {
    calls++
    if (calls === 1) return reply('', 503)
    if (url.endsWith('robots.txt')) return reply('User-agent: *\nCrawl-delay: 2')
    return reply('', 302)
  }, async ms => { waits.push(ms) })
  expect(waits).toEqual([1000, 2000])
  expect(result.html).toBeUndefined()
  expect(result.events.map(e => e.result)).toEqual([503, 200, 302])
})
