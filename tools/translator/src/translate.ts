import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { localeSchema, localizedStringSchema } from '@htw/content-schema'

export function translate(input: string, from: string, glossary: string, out: string, dryRun: boolean) {
  const source = localeSchema.parse(from)
  const target = source === 'vi' ? 'en' : 'vi'
  const text = readFileSync(input, 'utf8')
  const terms = localizedStringSchema.array().parse(JSON.parse(readFileSync(glossary, 'utf8')))
  const lines = text.split(/\r?\n/)
  const suggestions = terms.flatMap(term => {
    const escaped = term[source].replace(/[.*+?^$()|[\]\\]/g, '\\$&')
    const pattern = new RegExp('(?<![\\p{L}\\p{M}\\p{N}_])' + escaped + '(?![\\p{L}\\p{M}\\p{N}_])', 'iu')
    const hits = lines.flatMap((line, i) => pattern.test(line) ? [i + 1] : [])
    return hits.length ? [{ from: term[source], to: term[target], lines: hits }] : []
  })
  // Keep markup and prose intact. A glossary match is context for a reviewer, never a rewrite.
  const review = {
    source, target, suggestions,
    checklist: [
      'Translate prose manually. Apply glossary suggestions only in prose and check ambiguous terms.',
      'Preserve IDs, code, formulas, numbers, units, links and MDX markup exactly.',
      'Check natural Vietnamese, technical nouns and equivalent meaning with a bilingual reviewer.',
      'Validate both locales and record technical review before approval.',
    ],
  }
  const draft = join(out, target + '.mdx')
  const checklist = join(out, 'review.json')
  if (!dryRun) {
    if (existsSync(draft) || existsSync(checklist)) throw Error('Choose an empty --out directory')
    mkdirSync(out, { recursive: true })
    writeFileSync(draft, text, { flag: 'wx' })
    writeFileSync(checklist, JSON.stringify(review, null, 2) + '\n', { flag: 'wx' })
  }
  return { draft, reviewPath: checklist, ...review }
}
