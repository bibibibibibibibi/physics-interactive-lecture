// Load the same TSX definitions as the candidate without starting a server,
// writing generated modules into src/, or requiring a browser for the math.
import { api } from './inquiry-data.mjs'
import { seriesEvidence } from './prepare-series.mjs'
import { fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const root = fileURLToPath(new URL('../', import.meta.url))
export const { lessons, practice, prepare, snap, readings, setting, words, frameAt, asQuiz } = api
export const { specialPrompts, thermalGuides, thermalCorrections, introductions } = api
export const { specialFeedback, sketches, nextMark } = api
export const { thermalQuestions, qualifications, additionalLineNotes, clarify, recordedLine, fullTopic } = api
export const { beforeCheck, checkOpenings, assignmentPage, guided, readingHints, studyAt, availableStudy, spokenCheck } = api
export const reflections = {...api.earlyReflections,...api.laterReflections}
export const previewRoot=resolve(root,process.env.INQUIRY_SITE_DIR || '../work/lecture-upgrade/series/site')
export const evidenceRoot=process.env.INQUIRY_SITE_DIR ? seriesEvidence(previewRoot) : resolve(previewRoot,'../evidence')

export function get(id) {
  if (!Object.hasOwn(lessons,id)) throw Error('未知课程 '+id)
  return JSON.parse(readFileSync(resolve(root,'public/weblec',id,'weblec.json'),'utf8'))
}

/** Read precisely the material selected by the two local HTTP entry points. */
export function previewData(id) {
  if (!Object.hasOwn(lessons,id)) throw Error('未知课程 '+id)
  const subdir=/^sp[2-6]$/.test(id)?'inquiry':''
  return JSON.parse(readFileSync(resolve(previewRoot,'weblec',id,subdir,'weblec.json'),'utf8'))
}
