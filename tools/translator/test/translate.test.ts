import { expect, test } from 'vitest'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { onTestFinished } from 'vitest'
import { translate } from '../src/translate'
import { fileURLToPath } from 'node:url'

const glossary = fileURLToPath(new URL('../example.json', import.meta.url))
test('conversion glossary covers all domains and identifies retained English terms', () => {
  const terms: { vi: string, en: string }[] = JSON.parse(readFileSync(glossary, 'utf8'))
  expect(terms.length).toBeGreaterThanOrEqual(150)
  expect(new Set(terms.map(term => term.en.toLowerCase())).size).toBe(terms.length)
  const dictionary = new Map(terms.map(term => [term.en, term.vi]))
  expect(dictionary.get('capacitor')).toBe('tụ điện')
  expect(dictionary.get('latency')).toBe('độ trễ')
  expect(dictionary.get('authentication')).toBe('xác thực')
  for (const term of ['pull-up', 'load balancer', 'cache', 'TLS']) {
    expect(dictionary.get(term)).toBe(term)
  }
})

test.each([['vi','điện áp','voltage'],['en','voltage','điện áp']] as const)(
  'review %s without changing protected text', (from, term, expected) => {
  const root = mkdtempSync(join(tmpdir(), 'htw-'))
  onTestFinished(() => rmSync(root, { recursive: true }))
  const out = join(root, 'output')

  const input = join(root, 'source.mdx')
  const text = term + '\r\n~~~js\nconst id = "voltage"\n~~~\n$I = V/R$ 3 mA [link](#voltage) <Step id="x" />'
  writeFileSync(input, text)
  expect(translate(input, from, glossary, out, true).suggestions[0]?.to).toBe(expected)
  expect(existsSync(out)).toBe(false)
  const result = translate(input, from, glossary, out, false)
  expect(result.target).not.toBe(from)
  expect(readFileSync(result.draft, 'utf8')).toBe(text)
  expect(JSON.parse(readFileSync(result.reviewPath,'utf8')).checklist.length).toBeGreaterThan(0)
  expect(() => translate(input, from, glossary, out, false)).toThrow()
})
