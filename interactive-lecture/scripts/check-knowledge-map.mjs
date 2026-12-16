import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const learn = new URL('../public/learn/', import.meta.url)
const readJson = async path => JSON.parse(await readFile(new URL(path, learn), 'utf8'))
const fields = ['html', 'latex', 'title', 'body', 'problem', 'label', 'answer', 'solution_steps']
const groups = ['mechanics', 'electromagnetism', 'waves', 'optics', 'thermo', 'modern']

const [index, layout, ...catalogs] = await Promise.all([
  readJson('reading/index.json'),
  readJson('data/knowledge/sphere-layout.json'),
  readJson('data/knowledge/concepts-00-08.json'),
  readJson('data/knowledge/concepts-09-16.json'),
])

const sections = new Map(Object.entries(index).flatMap(([ch, info]) => info.sections.map(section => {
  const sec = String(section.sec)
  return [ch + '/' + sec, { ch, sec, concepts: [] }]
})))

const concepts = new Map()
const groupByConcept = new Map()
const byGroup = Object.fromEntries(groups.map(group => [group, 0]))
for (const concept of catalogs.flatMap(catalog => catalog.concepts)) {
  const { id, ch, sec, label, summary, group, match } = concept
  assert.match(id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  assert(!concepts.has(id), 'Duplicate concept ID: ' + id)
  assert(groups.includes(group), 'Unknown group: ' + group)
  assert(label?.trim() && summary?.trim() && match?.trim(), 'Incomplete concept: ' + id)
  const section = sections.get(ch + '/' + sec)
  assert(section, 'Unknown reading section: ' + ch + '/' + sec)
  section.concepts.push(concept)
  concepts.set(id, new Set())
  groupByConcept.set(id, group)
  byGroup[group]++
}

await Promise.all([...sections.values()].map(async ({ ch, sec, concepts }) => {
  assert(concepts.length, 'No concepts for ' + ch + '/' + sec)
  const reading = await readJson('reading/' + ch + '/' + sec.replace('.', '-') + '.json')
  for (const { id, match } of concepts) {
    const hits = reading.blocks.filter(block => fields.some(field =>
      [block[field]].flat().some(value => typeof value === 'string' && value.includes(match))))
    assert.equal(hits.length, 1, 'Expected one source block for ' + id + ' in ' + ch + '/' + sec)
    assert(['text', 'formula', 'example', 'callout'].includes(hits[0].type), 'Source block is outside the body: ' + id)
  }
}))

const links = new Set()
const directedLinks = new Set()
for (const { source, target, label } of catalogs.flatMap(catalog => catalog.links)) {
  assert(source !== target && concepts.has(source) && concepts.has(target), 'Invalid relation: ' + source + ' → ' + target)
  const key = [source, target].sort().join('/')
  assert(!links.has(key) && label?.trim(), 'Duplicate or unlabeled relation: ' + key)
  links.add(key)
  directedLinks.add(source + '/' + target)
  concepts.get(source).add(target)
  concepts.get(target).add(source)
}

assert.deepEqual(Object.keys(layout).sort(), [...groups].sort(), 'Unexpected groups in sphere layout')
for (const group of groups) {
  const { positions, paths } = layout[group]
  assert.equal(Object.keys(positions).length, byGroup[group], 'Incomplete sphere layout: ' + group)
  const occupied = new Set()
  for (const [id, position] of Object.entries(positions)) {
    assert.equal(groupByConcept.get(id), group, 'Misplaced concept: ' + id)
    assert(Array.isArray(position) && position.length === 2 && position.every(Number.isFinite) &&
      Math.hypot(...position) < 1, 'Invalid sphere position: ' + id)
    assert(!occupied.has(position.join('/')), 'Overlapping sphere position: ' + id)
    occupied.add(position.join('/'))
  }
  assert(Array.isArray(paths) && paths.length, 'Missing main paths: ' + group)
  for (const path of paths) {
    assert(Array.isArray(path) && path.length >= 2, 'Incomplete main path: ' + group)
    assert(path.every(id => groupByConcept.get(id) === group), 'Main path leaves its group: ' + group)
    for (let i = 1; i < path.length; i++) {
      assert(directedLinks.has(path[i - 1] + '/' + path[i]), 'Main path lacks a catalog relation: ' + path[i - 1] + ' → ' + path[i])
    }
  }
}

const reached = new Set([concepts.keys().next().value])
for (const id of reached) for (const next of concepts.get(id)) reached.add(next)
assert.equal(reached.size, concepts.size, 'Concept graph contains disconnected components')
console.log(JSON.stringify({ sections: sections.size, concepts: concepts.size, links: links.size, groups: byGroup }))
