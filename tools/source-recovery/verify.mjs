import assert from 'node:assert/strict'
import { readFile, writeFile, readdir, stat } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { join, resolve, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const root = fileURLToPath(new URL('../../', import.meta.url))
const directory = resolve(root, process.argv[2] ?? '')
const allowedParent = resolve(root, 'research/source-snapshots')
assert(relative(allowedParent, directory) && !relative(allowedParent, directory).startsWith('..'))
const json = async path => JSON.parse(await readFile(path, 'utf8'))
const manifest = await json(join(directory, 'manifest.json'))
const allFiles = [...manifest.reports.flatMap(site => site.files.map(file => ({
  ...file, site: new URL(site.root).hostname,
}))), ...(manifest.retainedAdditionalFiles ?? [])]
assert.equal(new Set(allFiles.map(file => file.url)).size, allFiles.length)
let bytes = 0
const sourceMaps = []
for (const file of allFiles) {
  const path = resolve(directory, file.site, file.path)
  assert(!relative(directory, path).startsWith('..'))
  const body = await readFile(path)
  assert.equal(createHash('sha256').update(body).digest('hex'), file.sha256, file.url)
  bytes += body.byteLength
  if (file.path.endsWith('.js')) {
    for (const match of body.toString('utf8').matchAll(/(?:\/\/[#@]|\/\*[#@])\s*sourceMappingURL=([^\s*]+)/g)) {
      sourceMaps.push({ sourceUrl: file.url, reference: match[1].startsWith('data:') ? 'inline' : match[1] })
    }
  }
}
const counts = []
for (const [site, expected] of [['electronics-101-six.vercel.app', 68],
  ['designed-to-scale.vercel.app', 40], ['learn-arduino-red.vercel.app', 16]]) {
  const data = await json(join(directory, site, 'lessons.json'))
  assert.equal(data.expected, expected)
  assert.equal(data.lessons.length, expected)
  assert.deepEqual(data.missing, [])
  assert(data.lessons.every(lesson => typeof lesson.data.title === 'string' && lesson.omittedExpressions >= 0))
  counts.push({ site, lessons: expected })
}
for (const [name, expected] of [['practice', 23], ['blueprints', 6], ['cheatsheets', 13]]) {
  assert.equal((await json(join(directory, 'designed-to-scale.vercel.app', name + '.json'))).records.length, expected)
}
const security = await json(join(directory, 'well-kept-secrets.vercel.app/selected-lessons.json'))
assert.equal(security.lessons.length, 51)
assert.equal(new Set(security.lessons.map(lesson => lesson.data.id)).size, 51)
assert.equal(security.lessons.reduce((sum, lesson) => sum + lesson.data.steps.length, 0), 594)
assert.deepEqual(security.missingAllowedIds, [])
const readableFiles = []
async function validateReadable(path) {
  for (const name of await readdir(path)) {
    const child = join(path, name)
    if ((await stat(child)).isDirectory()) await validateReadable(child)
    else if (child.endsWith('.js')) {
      const source = ts.createSourceFile(name, await readFile(child, 'utf8'), ts.ScriptTarget.Latest, false, ts.ScriptKind.JS)
      assert.equal(source.parseDiagnostics.length, 0, child)
      readableFiles.push(relative(directory, child))
    }
  }
}
for (const site of manifest.reports) await validateReadable(join(directory, new URL(site.root).hostname, 'readable'))
const result = { checkedAt: new Date().toISOString(), status: 'passed',
  originalFilesHashed: allFiles.length, originalBytes: bytes,
  selectedGraphFiles: manifest.reports.reduce((sum, site) => sum + site.files.length, 0),
  retainedAdditionalFiles: manifest.retainedAdditionalFiles?.length ?? 0,
  completeSelectedGraphs: manifest.reports.every(site => site.complete),
  readableJavaScriptFilesParsed: readableFiles.length, declaredSourceMapsInSavedFiles: sourceMaps,
  lessons: counts, securityLessons: 51, securitySteps: 594,
  practice: 23, blueprints: 6, cheatsheets: 13 }
await writeFile(join(directory, 'verification.json'), JSON.stringify(result, null, 2) + '\n')
console.log(JSON.stringify(result))
