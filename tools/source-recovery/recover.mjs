import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { resolve, join, dirname, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseBundle } from './static-data.mjs'

const root = fileURLToPath(new URL('../../', import.meta.url))
const snapshot = resolve(root, process.argv[2] ?? '')
const allowedParent = resolve(root, 'research/source-snapshots')
if (!snapshot.startsWith(allowedParent + '/') && !snapshot.startsWith(allowedParent + '\\')) throw Error('Pass a snapshot run directory')
const manifest = JSON.parse(await readFile(join(snapshot, 'manifest.json'), 'utf8'))
const permission = JSON.parse(await readFile(join(snapshot, 'permission.json'), 'utf8'))
if (!permission.sites?.includes('https://well-kept-secrets.vercel.app/') ||
  !['code', 'lesson-content'].every(scope => permission.scope?.includes(scope))) throw Error('Missing source permission')
const catalog = JSON.parse(await readFile(join(root, 'research/catalog.json'), 'utf8'))
const summary = []
for (const site of manifest.reports) {
  const siteDirectory = join(snapshot, new URL(site.root).hostname)
  const records = []
  for (const file of site.files.filter(f => /\.js$/i.test(f.path) && !/\/(?:three|vendor)[-_]/i.test(f.path))) {
    const text = await readFile(join(siteDirectory, file.path), 'utf8')
    const parsed = parseBundle(text, file.path)
    const readable = file.path.replace(/^original\//, 'readable/')
    await mkdir(dirname(join(siteDirectory, readable)), { recursive: true })
    await writeFile(join(siteDirectory, readable), parsed.readable())
    records.push(...parsed.records().map(record => ({ sourceFile: file.path, ...record })))
  }
  await writeFile(join(siteDirectory, 'literal-records.json'), JSON.stringify({
    sourceUrl: site.root, permissionEvidence: '../permission.json',
    method: 'Static TypeScript AST literal extraction; functions and dynamic expressions omitted; code never executed',
    completeLessonExport: false, records,
  }, null, 2) + '\n')
  const expected = catalog.filter(row => new URL(row.sourceUrl).origin === new URL(site.root).origin &&
    (row.topic !== 'system-design' || /^#\/[a-z0-9-]+\/1$/.test(new URL(row.sourceUrl).hash)))
  const normalizeTitle = value => String(value ?? '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
  const lessons = []
  const missing = []
  for (const row of expected) {
    const url = new URL(row.sourceUrl)
    const id = url.hash ? url.hash.split('/')[1] : url.pathname.slice(1)
    const candidates = records.filter(record => (id && record.data.id === id) ||
      normalizeTitle(record.data.title) === normalizeTitle(row.title))
      .sort((a, b) => JSON.stringify(b.data).length - JSON.stringify(a.data).length)
    if (candidates[0]) lessons.push({ catalogSourceUrl: row.sourceUrl, sourceUrl: site.root,
      routeRevalidated: site.root.includes('electronics-101') && site.files.some(file => file.url === row.sourceUrl),
      ...candidates[0] })
    else missing.push({ catalogSourceUrl: row.sourceUrl, title: row.title })
  }
  await writeFile(join(siteDirectory, 'lessons.json'), JSON.stringify({ sourceUrl: site.root,
    permissionEvidence: '../permission.json', expected: expected.length, recovered: lessons.length,
    completeLessonExport: false,
    method: 'Largest matching literal record by catalog ID/title; dynamic expressions omitted',
    lessons, missing }, null, 2) + '\n')
  const collections = {}
  if (site.root.includes('designed-to-scale')) {
    const groups = {
      practice: record => record.data.id && record.data.kind &&
        ['options', 'targets', 'questions', 'rule'].some(key => key in record.data),
      blueprints: record => record.data.id && 'parts' in record.data && Array.isArray(record.data.stages),
      cheatsheets: record => record.data.id && Array.isArray(record.data.sections) && 'summary' in record.data,
    }
    for (const [group, predicate] of Object.entries(groups)) {
      const selected = new Map()
      for (const record of records.filter(predicate)) {
        if (JSON.stringify(record.data).length > JSON.stringify(selected.get(record.data.id)?.data ?? '').length) {
          selected.set(record.data.id, record)
        }
      }
      collections[group] = selected.size
      await writeFile(join(siteDirectory, group + '.json'), JSON.stringify({ sourceUrl: site.root,
        permissionEvidence: '../permission.json', records: [...selected.values()] }, null, 2) + '\n')
    }
  }
  summary.push({ root: site.root, records: records.length,
    withSteps: records.filter(r => Array.isArray(r.data.steps)).length,
    catalogLessonsExpected: expected.length, catalogLessonsRecovered: lessons.length, ...collections })
}

// This mixed bundle is never saved or reformatted. Only selected benign lesson literals leave memory.
const securityRoot = 'https://well-kept-secrets.vercel.app/'
const inspectionsDirectory = join(root, 'research/source-inspection')
const latest = (await readdir(inspectionsDirectory)).filter(file => /^\d.*\.json$/.test(file)).sort().at(-1)
if (!latest) throw Error('Run the source inspector first')
const inspection = JSON.parse(await readFile(join(inspectionsDirectory, latest), 'utf8'))
const report = inspection.reports.find(r => r.root === securityRoot)
if (!report?.robots?.rootAllowed) throw Error('Missing robots evidence')
const url = report.html.scripts[0]
if (new URL(url).origin + '/' !== securityRoot) throw Error('Unexpected source origin')
const response = await fetch(url, { headers: { 'User-Agent': 'HTWInventory' },
  redirect: 'manual', signal: AbortSignal.timeout(20000) })
if (response.status !== 200 || !/javascript/.test(response.headers.get('content-type') ?? '')) throw Error('Security source unavailable')
const source = await response.text()
if (Buffer.byteLength(source) > 4 * 1024 * 1024) throw Error('Security source exceeds size limit')
const allowed = new Set([
  'what-runs-on-crypto', 'who-is-on-the-wire', 'security-goals', 'tamper-seals', 'signatures',
  'http-in-the-clear', 'certificates', 'tls-handshake', 'dns', 'ssl-stripping', 'how-wifi-works',
  'sessions-cookies', 'phishing-2fa', 'passkeys', 'oauth', 'sql-injection', 'xss',
  'memory-bugs', 'zero-days', 'supply-chain', 'card-payment', 'stripe-to-chip', 'contactless',
  'online-payments', 'bank-heists', 'double-spend', 'blockchain', 'bitcoin-transaction',
  'smart-contracts', 'bgp', 'cables-satellites', 'telecom', 'power-grid', 'stuxnet',
  'ransomware', 'one-bad-update', 'ai-bug-hunters', 'deepfakes', 'prompt-injection',
  'ai-agents', 'poisoned-models', 'guarding-models', 'qubits', 'interference', 'error-correction',
  'pq-tls', 'pq-messaging', 'pq-migration', 'e2e-encryption', 'vpn-tor', 'anatomy-of-a-breach',
  // Added 2026-12-24 at the owner's request; lessons teach mechanisms and defences only (docs/CONVERSION_GUIDE.md).
  'hard-problems', 'caesar-to-enigma', 'keys-brute-force', 'block-modes', 'hashing', 'randomness',
  'key-exchange', 'rsa', 'factoring', 'elliptic-curves', 'wep', 'wpa2', 'wifi-cracking', 'cafe-mitm',
  'password-storage', 'bitcoin-keys', 'breaking-bitcoin', 'crypto-heists', 'ai-vs-encryption', 'shor',
  'grover', 'breaking-rsa-2048', 'quantum-headlines', 'harvest-now', 'bitcoin-vs-quantum', 'lattices',
  'ml-kem', 'pq-signatures', 'what-breaks-the-world',
])
const lessons = parseBundle(source).selectedLessons(allowed)
const securityDirectory = join(snapshot, new URL(securityRoot).hostname)
await mkdir(securityDirectory, { recursive: true })
await writeFile(join(securityDirectory, 'selected-lessons.json'), JSON.stringify({
  sourceUrl: url, observedAt: new Date().toISOString(),
  sha256: createHash('sha256').update(source).digest('hex'), permissionEvidence: '../permission.json',
  method: 'Static literals from an explicit lesson allowlist; full bundle and executable callbacks not saved',
  completeLessonExport: false, lessons,
  missingAllowedIds: [...allowed].filter(id => !lessons.some(r => r.data.id === id)),
}, null, 2) + '\n')
summary.push({ root: securityRoot, selectedLessons: lessons.length,
  steps: lessons.reduce((sum, r) => sum + r.data.steps.length, 0), fullBundleSaved: false })
await writeFile(join(snapshot, 'extraction-summary.json'), JSON.stringify({
  schemaVersion: 1, observedAt: new Date().toISOString(), reports: summary,
}, null, 2) + '\n')
console.log(JSON.stringify({ directory: relative(root, snapshot), reports: summary }))
