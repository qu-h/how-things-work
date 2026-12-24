import { expect, test } from 'vitest'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { importCatalog } from '../src/import'

const row = { sourceUrl: 'https://example.org/a', title: 'Fixture', observedAt: '2026-01-01',
  licenseStatus: 'reuse-allowed', license: 'synthetic', licenseEvidence: 'fixture only' }
test('dry-run, canonical dedup, repeat and protect human edits', ({ onTestFinished }) => {
  const root = mkdtempSync(join(tmpdir(), 'htw-'))
  onTestFinished(() => rmSync(root, { recursive: true }))
  const out = join(root, 'output')

  const data = [row, { ...row, sourceUrl: 'https://EXAMPLE.org:443/a#top' }]
  expect(importCatalog(data, out, true).duplicates).toBe(1)
  expect(existsSync(out)).toBe(false)
  const created = importCatalog(data, out, false)
  expect(created.actions).toHaveLength(2)
  const file = created.actions[0]!.path
  expect(JSON.parse(readFileSync(file,'utf8')).provenance).toMatchObject({ license: 'synthetic', sourceUrl: row.sourceUrl })
  expect(importCatalog(data, out, false).actions.every(a => a.status === 'unchanged')).toBe(true)
  writeFileSync(file, 'edited')
  expect(importCatalog(data, out, false).actions[0]?.status).toBe('protected')
  expect(readFileSync(file,'utf8')).toBe('edited')
})
test('quarantine ambiguous duplicates, invalid sources and missing evidence', () => {
  const result = importCatalog([row, { ...row, licenseStatus: 'unknown' },
    { ...row, sourceUrl: 'https://example.org/b', licenseEvidence: '' }, { sourceUrl: 'file:///x' }], '.', true)
  expect(result.quarantine).toHaveLength(3)
  expect(result.actions).toHaveLength(1)
})
test('read repository catalog without writing', () => {
  const url = new URL('../../../research/catalog.json', import.meta.url)
  const catalog = existsSync(url) ? JSON.parse(readFileSync(url, 'utf8')) : [row]
  expect(importCatalog(catalog, '.', true).actions.length).toBeGreaterThan(0)
})
