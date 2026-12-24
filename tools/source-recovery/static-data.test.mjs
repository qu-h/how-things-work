import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseBundle } from './static-data.mjs'

test('extracts static lessons and omits executable expressions without running them', () => {
  const code = 'const label="Example", lesson={id:`safe`, title:label, steps:[{title:`Step`,body:`Text`,' +
    'draw:()=>{throw Error("must not run")}}],flag:!0,n:-2};const map={safe:lesson};'
  const parsed = parseBundle(code)
  const selected = parsed.selectedLessons(new Set(['safe']))
  assert.equal(selected.length, 1)
  assert.equal(selected[0].data.title, 'Example')
  assert.equal(selected[0].data.flag, true)
  assert.equal(selected[0].data.n, -2)
  assert.equal(selected[0].data.steps[0].draw, undefined)
  assert.equal(selected[0].omittedExpressions, 1)
  assert.doesNotThrow(() => parseBundle(parsed.readable()))
})

test('does not export excluded lessons and can read literals inside content factories', () => {
  const parsed = parseBundle('const map={safe:{id:"safe",title:"Safe",steps:[]},excluded:{id:"excluded",title:"Excluded",steps:[]}};' +
    'function f(){const local={id:"local",title:"Local",steps:[]}}')
  assert.deepEqual(parsed.selectedLessons(new Set(['safe'])).map(r => r.data.id), ['safe'])
  assert.deepEqual(parsed.records().map(r => r.data.id).sort(), ['excluded', 'local', 'safe'])
})

test('respects lexical variables and does not substitute shadowed function parameters', () => {
  const records = parseBundle('const title="Outside";function a(title){return {id:"a",title,steps:[]}};' +
    'function b(){const title="Inside";return {id:"b",title,steps:[]}};' +
    'const c={id:"c",title:title,steps:[]}').records()
  assert.deepEqual(records.map(r => [r.data.id, r.data.title]), [['b', 'Inside'], ['c', 'Outside']])
})

test('handles cycles and drops calls and prototype keys', () => {
  const record = parseBundle('const loop=loop;const a={id:"a",title:"A",description:loop,value:dangerous(),"__proto__":{polluted:true}}').records()[0]
  assert.equal(record.data.id, 'a')
  assert.equal(record.data.value, undefined)
  assert.equal(record.data.description, undefined)
  assert.equal(Object.getPrototypeOf(record.data), null)
})
