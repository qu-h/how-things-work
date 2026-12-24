import { readFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { generate } from './generate'

const { values } = parseArgs({ options: {
  help: { type: 'boolean' }, 'dry-run': { type: 'boolean' },
  topic: { type: 'string' }, out: { type: 'string', default: 'staging/generate' },
} })
if (values.help) console.log('content:generate --topic tools/content-generator/topic.json [--out staging/generate] [--dry-run]')
else {
  if (!values.topic) throw Error('Missing --topic file.json')
  console.log(generate(JSON.parse(readFileSync(values.topic, 'utf8')), values.out, !!values['dry-run']))
}
