import { expect, it } from 'vitest'
import { referencedFiles, snapshotSite, snapshotSites } from '../src/snapshot.js'
const root = snapshotSites[0]!
const fast = async () => {}
const reply = (text: string, type = 'text/html', status = 200) =>
  ({ status, type, body: Buffer.from(text) })

it('follows observed imports, Vite assets and CSS URLs while excluding external resources and media', () => {
  expect(referencedFiles('import(`./data.js`);const x=["assets/app.js"];' +
    'url(./font.woff2);import("https://external.test/x.js");url(./song.mp3)', root + 'assets/main.js'))
    .toEqual([root + 'assets/data.js', root + 'assets/font.woff2', root + 'assets/app.js'])
})

it('selects English/Vietnamese locale imports without following every translation', () => {
  const text = 'const files={"./ar/lessons/caching.json":()=>import("./arabic.js"),' +
    '"./vi/lessons/caching.json":()=>import(`./vietnamese.js`)};const assets=["assets/arabic.js"];'
  expect(referencedFiles(text, root + 'assets/main.js', false, ['en', 'vi']))
    .toEqual([root + 'assets/vietnamese.js'])
})

it('saves an observed public resource graph with hashes and obeys robots', async () => {
  const saved = new Map<string, Uint8Array>()
  const result = await snapshotSite(root, async url => {
    if (url.endsWith('robots.txt')) return reply('User-agent: *\nDisallow: /assets/no.js', 'text/plain')
    if (url === root) return reply('<script src="/assets/main.js"></script><script src="/assets/no.js"></script><a href="/lesson">Lesson</a>')
    if (url.endsWith('.js')) return reply('import("./main.js")', 'application/javascript')
    return reply('<p>Lesson</p>')
  }, async (path, body) => { saved.set(path, body) }, fast)
  expect([...saved.keys()]).toEqual(['original/index.html', 'original/assets/main.js', 'original/lesson/index.html'])
  expect(result.files.every(f => /^[a-f0-9]{64}$/.test(f.sha256))).toBe(true)
  expect(result.events).toContainEqual({ url: root + 'assets/no.js', status: 'robots-disallowed' })
  expect(result.complete).toBe(false)
})

it.each([403, 429])('stops before writing on access refusal (%i)', async status => {
  const result = await snapshotSite(root, async () => reply('', '', status),
    async () => { throw Error('must not write') }, fast)
  expect(result.stopped).toBe(true)
  expect(result.files).toEqual([])
})

it('rejects the mixed security bundle from full archival', async () => {
  await expect(snapshotSite('https://well-kept-secrets.vercel.app/', async () => reply(''),
    async () => {}, fast)).rejects.toThrow('allowlist')
})

it('retries transient failures and reuses previously hashed cache entries', async () => {
  let calls = 0
  const waits: number[] = []
  const result = await snapshotSite(root, async () => {
    calls++
    return calls === 1 ? reply('', '', 503) : reply('User-agent: *\nAllow: /', 'text/plain')
  }, async () => {}, async ms => { waits.push(ms) }, async url =>
    url === root ? reply('<title>Cached</title>') : undefined)
  expect(calls).toBe(2)
  expect(waits).toEqual([1000])
  expect(result.files).toHaveLength(1)
  expect(result.events.at(-1)?.cached).toBe(true)
})
