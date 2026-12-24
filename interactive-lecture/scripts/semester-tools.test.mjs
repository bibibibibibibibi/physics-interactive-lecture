import assert from 'node:assert/strict'
import {test} from 'node:test'
import plans from '../server/teaching-plans.json' with {type:'json'}
import course from '../public/learn/study-plan.json' with {type:'json'}
import {selectPlan} from '../public/learn/js/instructor.js'
import {reviewQueue} from '../public/learn/js/notebook.js'
import {handbook} from '../public/learn/js/handbook.js'
import {gradingDrafts} from '../public/classroom/grading-drafts.js'

test('grade drafts remain separate across assignments, page changes and in-flight edits',async()=>{
  const cache=new Map([['grade:other:1',{dirty:true}]])
  let remote=[], finish
  const request=async(method,payload)=>{
    if(method==='GET') return {drafts:remote}
    assert.equal(payload.actorId,'teacher')
    assert.equal(payload.drafts.length,1)
    const row=payload.drafts[0]
    assert.equal(row.expectedRevision,remote[0]?.revision??null)
    remote=[{...row,revision:'new'}]
    await new Promise(resolve=>{finish=resolve})
    return {drafts:remote}
  }
  const tools=gradingDrafts(cache,'grade:one:',request,'teacher')
  tools.remember('1',null,{'score-x':'2'})
  const pending=tools.save()
  tools.remember('1',null,{'score-x':'3'})
  finish()
  await pending
  await tools.load(()=>true)
  assert.equal(tools.stats().dirty,1)
  assert.equal(cache.get('grade:one:1').values['score-x'],'3')
  const again=tools.save()
  finish()
  await again
  assert.equal(tools.stats().dirty,0)
  cache.delete('grade:one:1')
  await tools.load(()=>false)
  assert.equal(tools.stats().count,0)
  await tools.load(()=>true)
  assert.equal(cache.get('grade:one:1').values['score-x'],'3')
  assert.equal(cache.get('grade:other:1').dirty,true)
})

test('portable handbook includes only selected advice and never interprets it as markup',()=>{
  const doc=handbook(course,plans,[{lessonId:'kin5-3',advice:'复查 <script>alert(1)</script>',className:'private-class',outcome:'private-result'}])
  assert.doesNotMatch(doc,/private-class|private-result|undefined|<script|https?:\/\//)
  assert.match(doc,/复查 &lt;script&gt;/)
  assert.equal(doc.match(/<article id=/g).length,64)
  for(const key of Object.keys(plans)) {
    assert.ok(doc.includes('href="#m'+key+'"'))
    assert.ok(doc.includes('id="m'+key+'"'))
  }
})

test('every reference meeting has a 45-minute teaching script, fallback and retest',()=>{
  assert.equal(Object.keys(plans).length,64)
  assert.equal(course.meetings.length,64)
  const scripts=new Set()
  for(const m of course.meetings){
    const key=m.week+'-'+m.number
    const plan=plans[key]
    assert.deepEqual(plan.lessonIds,m.lessonIds,key)
    assert.equal(selectPlan(plans,m),plan)
    assert.ok(plan.timeline.length>=5,key)
    let end=0
    for(const [time,text] of plan.timeline){
      const [,a,b]=time.match(/^(\d+)–(\d+) 分$/)??[]
      assert.equal(Number(a),end,key+' '+time)
      assert.ok(Number(b)>end,key)
      end=Number(b)
      assert.ok(text.trim().length>10,key)
    }
    assert.equal(end,45,key)
    for(const field of ['prep','board','misconception','fallback','retest']){
      assert.ok(plan[field]?.trim().length>10,key+' '+field)
      assert.doesNotMatch(plan[field],/undefined|待补充|TODO/)
    }
    if(m.timeline){
      assert.deepEqual(plan.timeline,m.timeline)
      assert.equal(plan.retest,m.retest)
    }
    scripts.add(JSON.stringify(plan.timeline))
  }
  assert.equal(scripts.size,64)
})
test('moving the full lesson group preserves the script, changing its scope does not',()=>{
  const plan=plans['5-2']
  assert.equal(selectPlan(plans,{week:14,number:1,lessonIds:plan.lessonIds}),plan)
  assert.ok(!selectPlan(plans,{week:5,number:2,lessonIds:['kin5-3','kin13-2']}))
  assert.ok(!selectPlan(plans,null))
})
test('review reminders prefer the newest assessment and keep assignment corrections separate',()=>{
  const earlier='2030-03-01T00:00:00.000Z', at='2030-03-02T00:00:00.000Z'
  const now='2030-03-03T00:00:00.000Z'
  const check={lessonId:'kin5-3',meetingKey:'5-2',correct:false,assessment:'retry',updatedAt:at,
    followup:{assessment:'independent',updatedAt:earlier}}
  const correction={lessonId:check.lessonId,itemId:'a',assignmentId:'b',dueAt:null,updatedAt:now}
  const note={lessonId:check.lessonId,note:'净通量和局部场',dueAt:null,updatedAt:earlier}
  const result=reviewQueue([note,correction],[check],now)
  assert.equal(result.length,2)
  assert.equal(result[0].group,'due')
  assert.equal(result[0].dueAt,now)
  assert.equal(result[0].note,note.note)
  assert.equal(result[1].source,'订正')
  assert.equal(result[1].group,'done')
  assert.equal(reviewQueue([{...note,updatedAt:now}],[check],now)[0].group,'done')
  assert.equal(reviewQueue([],[{...check,followup:{...check.followup,updatedAt:at}}],now)[0].group,'done')
  assert.equal(reviewQueue([],[{...check,correct:true,assessment:'independent'}],now)[0].dueAt,'2030-03-09T00:00:00.000Z')
  assert.deepEqual(reviewQueue([],[],now),[])
})
