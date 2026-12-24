import { existsSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { translate } from './translate'

const { values } = parseArgs({ options: {
  help: { type: 'boolean' }, 'dry-run': { type: 'boolean' },
  input: { type: 'string' }, from: { type: 'string' },
  glossary: { type: 'string' }, out: { type: 'string', default: 'staging/translate' },
} })
if (values.help) console.log('content:translate --input file.mdx --from vi|en [--glossary content/glossary.json] [--out staging/translate] [--dry-run]')
else {
  if (!values.input || !values.from) throw Error('Expected --input file.mdx --from vi|en')
  const shared = 'content/glossary.json'
  const glossary = values.glossary ?? (existsSync(shared) ? shared : 'tools/translator/example.json')
  console.log(JSON.stringify({ glossary, ...translate(values.input, values.from, glossary, values.out, !!values['dry-run']) }, null, 2))
}
