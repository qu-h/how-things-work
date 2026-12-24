import { expect, test } from 'vitest'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { generate } from '../src/generate'
import topic from '../topic.json'
import { quizSchema } from '@htw/content-schema'

test('stage both locales, valid quiz, simulation and safe prompt', ({ onTestFinished }) => {
  const root = mkdtempSync(join(tmpdir(), 'htw-'))
  onTestFinished(() => rmSync(root, { recursive: true }))
  const out = join(root, 'output')

  expect(generate(topic, out, true)).toHaveLength(6)
  expect(existsSync(out)).toBe(false)
  const data = { ...topic, privateNote: 'hidden', title: { ...topic.title, vi: '<script>{alert()}' } }
  generate(data, out, false)
  const read = (name: string) => readFileSync(join(out, topic.id, name), 'utf8')
  expect(read('task.md')).not.toMatch(/hidden|script|alert/)
  expect(read('vi.mdx')).not.toContain('<script>')
  expect(read('en.mdx')).toContain(topic.objective.en)
  expect(quizSchema.parse(JSON.parse(read('quiz.json'))).lessonId).toBe(topic.id)
  expect(JSON.parse(read('simulation-spec.json')).renderer).toBe('2d')
  expect(JSON.parse(read('outline.json')).reviewStatus).toBe('draft')
  expect(() => generate(topic, out, false)).toThrow()
})
test('reject raw catalog and unsafe paths', () => {
  expect(() => generate({ ...topic, licenseStatus: 'unknown' }, '.', true)).toThrow()
  expect(() => generate({ ...topic, id: '../x' }, '.', true)).toThrow()
})
