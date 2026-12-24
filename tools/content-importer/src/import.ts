import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const digest = (data: string | Buffer) => createHash('sha256').update(data).digest('hex')
type Row = Record<string, unknown>
function canonical(value: unknown) {
  if (typeof value !== 'string') return
  try {
    const url = new URL(value)
    if (!/^https?:$/.test(url.protocol) || url.username || url.password) return
    url.hash = ''
    return url.href
  } catch { return }
}

function reviewed(row: Row) {
  return row.licenseStatus === 'reuse-allowed' &&
    [row.title, row.license, row.licenseEvidence, row.observedAt].every(
      value => typeof value === 'string' && value.trim()
    ) && Number.isFinite(Date.parse(String(row.observedAt)))
}

export function importCatalog(input: unknown, out: string, dryRun: boolean) {
  if (!Array.isArray(input)) throw Error('Expected a catalog array')
  const groups = new Map<string, Row[]>()
  const quarantine: { index?: number, sourceUrl?: string, reason: string }[] = []
  input.forEach((row, index) => {
    const url = canonical(row?.sourceUrl)
    if (!url) return quarantine.push({ index, reason: 'Invalid HTTP(S) sourceUrl' })
    const group = groups.get(url) ?? []
    group.push(row)
    groups.set(url, group)
  })

  const files: Record<string, string> = {}
  for (const [sourceUrl, rows] of groups) {
    const first = rows[0]!
    if (!rows.every(row => reviewed(row) && row.license === first.license)) {
      quarantine.push({ sourceUrl, reason: 'Missing or conflicting reuse approval, license or evidence' })
      continue
    }
    const id = 'source-' + digest(sourceUrl).slice(0, 24)
    const { observedAt, licenseStatus, license, licenseEvidence, evidence } = first
    files[id + '/lesson.json'] = JSON.stringify({
      id, reviewStatus: 'draft', title: first.title,
      provenance: { sourceUrl: first.sourceUrl, observedAt, licenseStatus, license, licenseEvidence, evidence },
    }, null, 2) + '\n'
  }
  const report = JSON.stringify(quarantine, null, 2) + '\n'
  files['quarantine-' + digest(report).slice(0, 16) + '.json'] = report
  const actions = Object.entries(files).map(([name, data]) => {
    const path = join(out, name)
    const sha256 = digest(data)
    try {
      const status = digest(readFileSync(path)) === sha256 ? 'unchanged' : 'protected'
      return { path, sha256, status }
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
    }
    if (!dryRun) {
      mkdirSync(dirname(path), { recursive: true })
      writeFileSync(path, data, { flag: 'wx' })
    }
    return { path, sha256, status: dryRun ? 'planned' : 'created' }
  })
  return { actions, quarantine, duplicates: input.length - groups.size - quarantine.filter(q => q.index !== undefined).length }
}
