import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { crawl, type Cache } from './crawl.js'
import { sites } from './policy.js'
import { chrome, nodeFetch } from './transport.js'

const { values } = parseArgs({ options: {
  'dry-run': { type: 'boolean' }, 'max-pages': { type:'string', default:'4' },
  playwright: { type:'boolean' }, fresh: { type:'boolean' },
}})
const limit = Number(values['max-pages'])
if (!Number.isSafeInteger(limit) || limit < 1) throw Error('Expected positive --max-pages per site')
const mode = values.playwright ? 'playwright' : 'fetch'
const settings = { sites, mode, maxPagesPerSite: limit, concurrency: 2 }
const dir = fileURLToPath(new URL('../../../research/', import.meta.url))
const cacheDir = join(dir,'.cache', mode)
const filename = (url: string) => join(cacheDir, encodeURIComponent(url)+'.json')
async function save(path: string, value: unknown) {
  await writeFile(path, JSON.stringify(value,null,2)+'\n')
}
const cache: Cache = {
  async read(url) {
    if (values.fresh) return
    try {
      const data = JSON.parse(await readFile(filename(url),'utf8'))
      if (data.entry.sourceUrl === url && Date.now()-Date.parse(data.entry.observedAt) < 86400000) return data
    } catch { return }
  },
  write: (url,data) => save(filename(url),data),
}
async function main() {
  if (values['dry-run']) return console.log(settings)
  const started = new Date().toISOString()
  await mkdir(cacheDir,{recursive:true})
  await mkdir(join(dir,'crawl-runs'),{recursive:true})
  const browser = values.playwright ? await chrome() : undefined
  try {
    const { catalog, reports, stopped } = await crawl(browser?.get ?? nodeFetch, limit, cache)
    const summary = { ...settings, started, stopped, total:catalog.length,
      reports: reports.map(({entries,...rest}) => ({...rest,count:entries.length})) }
    await save(join(dir,'crawl-runs',started.replace(/[:.]/g,'-')+'.json'),summary)
    console.log(JSON.stringify(summary))
    if (!stopped && reports.every(r => r.entries.length)) await save(join(dir,'catalog.json'),catalog)
    else process.exitCode = 1
  } finally { await browser?.close() }
}
await main()
