import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { labExperiments } from '../public/labs/lab-experiments.js'
import plan from '../public/learn/study-plan.json' with { type:'json' }
import cards from '../public/learn/lesson-cards.json' with { type:'json' }
import schedule from '../server/semester-template.json' with { type:'json' }
import mapping from '../src/lib/textbook-map.json' with { type:'json' }
import reading from '../public/learn/reading/index.json' with { type:'json' }
import topics from '../server/discussions.json' with { type:'json' }

const file = name => new URL('../public/' + name,import.meta.url)
const json = name => JSON.parse(readFileSync(file(name),'utf8'))
const ids = Object.keys(cards)
function complete(object,fields) {
  for (const key of fields) assert.ok(object?.[key]?.trim(),key)
}

test('64 meetings match the actual timetable and have distinct guided and delayed tasks',()=>{
  assert.equal(plan.meetings.length,64)
  const tasks = new Set()
  for (const [i,m] of plan.meetings.entries()) {
    const {week,number,title,lessonIds,activity,check,recall} = m
    assert.equal(week,Math.floor(i/4)+1)
    assert.equal(number,i%4+1)
    assert.deepEqual({title,lessonIds,activity},schedule.weeks[week-1].meetings[number-1])
    assert.ok(lessonIds.every(id=>cards[id]))
    assert.ok(lessonIds.some(id=>topics.some(t=>t.section===plan.lessons[id].sec)))
    complete(check,['goal','question','help','answer'])
    complete(recall,['question','answer'])
    tasks.add(check.question)
    tasks.add(recall.question)
    if ([17,52].includes(i)) assert.equal(m.timeline.length,6)
  }
  assert.equal(tasks.size,128)
})

test('128 classroom lessons and every reading page have a guide, exercise and solution',()=>{
  const scheduled = new Set(plan.meetings.flatMap(m=>m.lessonIds))
  assert.equal(scheduled.size,101)
  assert.equal(ids.length,128)
  assert.deepEqual(ids.sort(),Object.keys(mapping).sort())
  assert.equal(new Set(ids.map(id=>cards[id].prediction)).size,ids.length)
  const bookPages = new Set()
  let added = 0
  for (const [id,item] of Object.entries(plan.lessons)) {
    const {searchParams:q} = new URL(item.book,'https://localhost/')
    const section = json('learn/reading/'+q.get('ch')+'/'+item.sec.replace('.','-')+'.json')
    assert.equal(item.sec,q.get('sec'))
    bookPages.add(item.sec)
    if (!item.seconds) {
      assert.equal(section.homeworkLessonId || 'book-'+item.sec,id)
      complete(item.check,['goal','question','help','answer'])
      continue
    }
    assert.equal(mapping[id],item.book)
    if (!scheduled.has(id)) complete(item.independent,['goal','question','help','answer'])
    const card = cards[id]
    complete(card,['goal','prerequisite','prediction'])
    assert.equal(card.options.length,3)
    assert.equal(new Set(card.options).size,3)
    assert.equal(card.feedback.length,3)
    assert.ok(card.feedback.every(text=>text.trim()))
    assert.ok(Number.isInteger(card.correct) && card.options[card.correct])
    complete(card.example,['problem','conclusion'])
    assert.ok(card.example.steps.length>=2 && card.example.steps.every(step=>step.trim()))
    const edition = item.edition === 'live' ? 'live/' : ''
    const lecture = json('weblec/'+id+'/'+edition+'weblec.json')
    if (edition) {
      assert.ok(existsSync(file('weblec/'+id+'/live/audio.mp3')),id)
      assert.equal(item.seconds, Math.floor(lecture.duration))
    }
    const cue = lecture.slides[card.page-1]
    assert.ok(cue?.duration>0.1,id)
    assert.equal(item.focusSeconds,Math.round(cue.duration),id)
    if (!lecture.slides.some(page=>page.interactions?.length)) added++
  }
  assert.deepEqual(Object.keys(plan.lessons).filter(id=>plan.lessons[id].edition==='live').sort(),['compose','damping','emosc','energy','kin1-1','kin1-2','kin1-3','kin10-1','kin10-2','kin10-3','kin10-4','kin10-5','kin10-6','kin12-1','kin12-10','kin12-2','kin12-3','kin12-4','kin12-5','kin12-6','kin12-7','kin12-8','kin12-9','kin13-1','kin13-2','kin13-3','kin13-4','kin13-5','kin13-6','kin13-7','kin13-8','kin13-9','kin14-1','kin14-2','kin14-3','kin14-4','kin14-5','kin14-6','kin14-7','kin14-8','kin15-1','kin15-10','kin15-11','kin15-12','kin15-13','kin15-14','kin15-15','kin15-2','kin15-3','kin15-4','kin15-5','kin15-6','kin15-7','kin15-8','kin15-9','kin16-1','kin16-2','kin16-3','kin2-1','kin2-2','kin2-3','kin2-4','kin2-5','kin3-1','kin3-10','kin3-2','kin3-4','kin3-5','kin3-6','kin3-7','kin3-9','kin4-1','kin4-2','kin4-3','kin4-4','kin4-5','kin4-6','kin4-7','kin4-8','kin4-9','kin5-1','kin5-2','kin5-3','kin5-4','kin5-5','kin5-6','kin5-7','kin5-8','kin6-1','kin6-2','kin6-3','kin6-4','kin6-5','kin6-6','kin6-7','kin7-1','kin7-2','kin7-3','kin7-4','kin7-5','kin7-6','kin7-7','kin7-8','kin7-9','kin8-1','kin8-2','kin8-3','kin8-4','kin8-5','nonlinear','opt11-1','opt11-10','opt11-11','opt11-12','opt11-13','opt11-14','opt11-2','opt11-3','opt11-4','opt11-5','opt11-6','opt11-7','opt11-8','opt11-9','pendulum','pre_vector','rotvec','shm'])
  assert.equal(added,1)
  assert.equal(bookPages.size,135)
  assert.deepEqual(bookPages,new Set(Object.values(reading).flatMap(ch=>ch.sections.map(s=>s.sec))))
})

test('all 3D instruments and independent labs have a task and a way back to the lesson',()=>{
  const linked = new Set()
  for (const [section,labs] of Object.entries(plan.labs)) {
    assert.ok(Object.values(plan.lessons).some(lesson=>lesson.sec===section))
    for (const row of labs) {
      complete(row,['task','url','title'])
      const url = new URL(row.url,'https://localhost/')
      const html = file(url.pathname.slice(1))
      assert.ok(existsSync(html))
      assert.match(readFileSync(html,'utf8'),/study-return\.js/)
      if (url.searchParams.has('lab')) linked.add(url.searchParams.get('lab'))
    }
  }
  assert.deepEqual(linked,new Set(labExperiments.map(lab=>lab.id)))
})
