import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { agent } from './policy.js'
import { snapshotSites, snapshotSite, type BinaryTransport } from './snapshot.js'

const research = fileURLToPath(new URL('../../../research/', import.meta.url))
const permission = JSON.parse(await readFile(join(research, 'source-permission.json'), 'utf8'))
if (!snapshotSites.every(site => permission.sites.includes(site)) ||
  !['code', 'lesson-content', 'images-and-models'].every(scope => permission.scope.includes(scope))) {
  throw Error('Missing permission record')
}
const args = process.argv.slice(2)
const resume = args[0] === '--resume' ? args[1] : undefined
if (resume ? args.length !== 2 || !/^\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z$/.test(resume) : args.some(arg => arg !== '--dry-run')) {
  throw Error('Usage: snapshot-cli.ts [--dry-run | --resume RUN_ID]')
}
const runId = resume ?? new Date().toISOString().replace(/[:.]/g, '-')
const output = join(research, 'source-snapshots', runId)
const old = resume ? JSON.parse(await readFile(join(output, 'manifest.json'), 'utf8')) : undefined
const cachedFiles = new Map<string, { site: string, path: string, sha256: string }>()
for (const site of old?.reports ?? []) for (const file of site.files) {
  cachedFiles.set(file.url, { site: new URL(site.root).hostname, path: file.path, sha256: file.sha256 })
}
for (const file of old?.retainedAdditionalFiles ?? []) cachedFiles.set(file.url, file)
const get: BinaryTransport = async url => {
  const r = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(20000),
    headers: { 'User-Agent': agent } })
  if (r.status !== 200) { await r.body?.cancel(); return { status: r.status, type: '', body: new Uint8Array() } }
  const reader = r.body!.getReader()
  const chunks: Uint8Array[] = []
  let bytes = 0
  try {
    while (true) {
      const part = await reader.read()
      if (part.done) break
      bytes += part.value.byteLength
      if (bytes > 12 * 1024 * 1024) throw Error('Resource exceeds 12 MiB limit')
      chunks.push(part.value)
    }
  } finally { await reader.cancel() }
  return { status: r.status, type: r.headers.get('content-type') ?? '', body: Buffer.concat(chunks) }
}

if (args.includes('--dry-run')) console.log(JSON.stringify({ sites: snapshotSites, output,
  permission: 'research/source-permission.json', maxFilesPerSite: 200, maxBytesPerSite: 48 * 1024 * 1024 }))
else {
  const reports: Awaited<ReturnType<typeof snapshotSite>>[] = []
  await mkdir(output, { recursive: true })
  if (!resume) await writeFile(join(output, 'permission.json'), JSON.stringify(permission, null, 2) + '\n', { flag: 'wx' })
  for (const root of snapshotSites) {
    const siteDir = join(output, new URL(root).hostname)
    const report = await snapshotSite(root, get, async (path, body) => {
      const target = join(siteDir, path)
      await mkdir(join(target, '..'), { recursive: true })
      try {
        const existing = await readFile(target)
        if (!existing.equals(Buffer.from(body))) throw Error('Existing snapshot differs: ' + path)
        return
      } catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error }
      await writeFile(target, body, { flag: 'wx' })
    }, undefined, async url => {
      const entry = cachedFiles.get(url)
      if (!entry) return
      const body = await readFile(join(output, entry.site, entry.path))
      const { createHash } = await import('node:crypto')
      if (createHash('sha256').update(body).digest('hex') !== entry.sha256) throw Error('Cached hash mismatch')
      const type = /\.js$/.test(entry.path) ? 'application/javascript' : /\.css$/.test(entry.path) ?
        'text/css' : /\.html$/.test(entry.path) ? 'text/html' : 'application/octet-stream'
      return { status: 200, type, body }
    })
    reports.push(report)
    const selected = new Set(reports.flatMap(r => r.files.map(file => file.url)))
    const retainedAdditionalFiles = [...cachedFiles].filter(([url]) => !selected.has(url))
      .map(([url, file]) => ({ url, ...file }))
    await writeFile(join(output, 'manifest.json'), JSON.stringify({ schemaVersion: 1,
      permissionEvidence: 'permission.json', locales: ['en', 'vi'],
      scope: 'Observed same-origin resources with English/Vietnamese lesson locale imports; shared UI assets may include other locales; no audio/video',
      reports, retainedAdditionalFiles }, null, 2) + '\n')
    console.log(JSON.stringify({ root, files: report.files.length, bytes: report.bytes,
      completeObservedGraph: report.complete, stopped: report.stopped }))
    if (report.stopped) break
  }
  console.log(JSON.stringify({ directory: 'research/source-snapshots/' + runId }))
  if (reports.some(report => !report.complete)) process.exitCode = 1
}
