import { readFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { importCatalog } from './import'

const { values } = parseArgs({ options: {
  help: { type: 'boolean' }, 'dry-run': { type: 'boolean' },
  catalog: { type: 'string', default: 'research/catalog.json' },
  out: { type: 'string', default: 'staging/import' },
} })
if (values.help) console.log('content:import [--catalog research/catalog.json] [--out staging/import] [--dry-run]')
else {
  const data = JSON.parse(readFileSync(values.catalog, 'utf8'))
  console.log(JSON.stringify(importCatalog(data, values.out, !!values['dry-run']), null, 2))
}
