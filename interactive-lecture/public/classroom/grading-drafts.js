// Each saved version belongs to one teacher, class, assignment and submission.
// An unsaved local change always keeps its original revision for conflict detection.
export function gradingDrafts(cache, prefix, request, actorId) {
  function entries() {
    return [...cache].filter(([key])=>key.startsWith(prefix))
  }
  function stats() {
    const rows=entries()
    return {dirty:rows.filter(([,v])=>v.dirty).length,count:rows.length}
  }
  function remember(id,revision,values) {
    const key=prefix+id
    const old=cache.get(key)
    cache.set(key,{revision,values,draftRevision:old?.draftRevision ?? null,dirty:true})
  }
  async function load(active) {
    const {drafts}=await request('GET')
    if(!active()) return false
    for(const [key,value] of entries()) if(!value.dirty) cache.delete(key)
    for(const row of drafts) {
      const key=prefix+row.submissionId
      if(!cache.get(key)?.dirty) cache.set(key,{revision:row.gradeRevision,draftRevision:row.revision,
        values:row.values,dirty:false})
    }
    return true
  }
  async function save() {
    const drafts=entries().filter(([,v])=>v.dirty).map(([key,v])=>({
      submissionId:key.slice(prefix.length),gradeRevision:v.revision,expectedRevision:v.draftRevision,
      values:{...v.values},
    }))
    if(!drafts.length) return
    const {drafts:saved}=await request('PUT',{actorId,drafts})
    for(const result of saved) {
      const key=prefix+result.submissionId
      const entry=cache.get(key)
      if(!entry) continue
      const sent=drafts.find(v=>v.submissionId===result.submissionId)
      if(!sent || sent.expectedRevision!==entry.draftRevision) continue
      entry.draftRevision=result.revision
      entry.dirty=JSON.stringify(sent.values)!==JSON.stringify(entry.values)
    }
  }
  return {stats,remember,load,save}
}
