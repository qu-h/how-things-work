import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { agent } from './policy.js'
import { inspectionSites, inspectSite, type InspectionTransport } from './inspect.js'

const output = fileURLToPath(new URL('../../../research/source-inspection/', import.meta.url))
const maxBytes = 4 * 1024 * 1024
const get: InspectionTransport = async url => {
  const response = await fetch(url, { headers: { 'User-Agent': agent },
    redirect: 'manual', signal: AbortSignal.timeout(15000) })
  if (response.status !== 200) {
    await response.body?.cancel()
    return { status: response.status, type: '', text: '' }
  }
  const reader = response.body!.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  try {
    while (true) {
      const part = await reader.read()
      if (part.done) break
      size += part.value.byteLength
      if (size > maxBytes) throw Error('Resource exceeds inspection size limit')
      chunks.push(part.value)
    }
  } finally { await reader.cancel() }
  return { status: response.status, type: response.headers.get('content-type') ?? '',
    text: Buffer.concat(chunks).toString('utf8'),
    sourceMap: response.headers.get('sourcemap') ?? response.headers.get('x-sourcemap') ?? undefined }
}

const args = process.argv.slice(2)
if (args.some(arg => arg !== '--dry-run')) throw Error('Usage: inspect-cli.ts [--dry-run]')
if (args.includes('--dry-run')) {
  console.log(JSON.stringify({ sites: inspectionSites, output,
    maxScriptEntrypointsPerSite: 3, maxScriptsPerSite: 6,
    maxResourceBytes: maxBytes, bodySaved: false }, null, 2))
} else {
  const reports: Awaited<ReturnType<typeof inspectSite>>[] = []
  for (const root of inspectionSites) {
    const report = await inspectSite(root, get)
    reports.push(report)
    if (report.stopped) break
  }
  await mkdir(output, { recursive: true })
  const filename = new Date().toISOString().replace(/[:.]/g, '-') + '.json'
  await writeFile(output + '/' + filename, JSON.stringify({ schemaVersion: 1,
    scope: 'Public document and declared entrypoint structure; no original source or lesson bodies',
    reports }, null, 2) + '\n', { flag: 'wx' })
  console.log(JSON.stringify({ file: 'research/source-inspection/' + filename,
    sites: reports.length, resources: reports.reduce((sum, r) => sum + r.resources.length, 0),
    stopped: reports.some(r => r.stopped) }))
  if (reports.some(r => r.stopped || !r.html || r.events.some(e => e.result === 'transport-error' ||
    (typeof e.result === 'number' && e.result !== 200)))) process.exitCode = 1
}
