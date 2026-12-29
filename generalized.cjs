// Compare the frozen schedules with bc6eb43 before exercising revised answers.
const fs=require('node:fs'),assert=require('node:assert/strict')
const source=fs.readFileSync('thousand.cjs','utf8').split('const rows=simulate')[0]
const api=new Function(fs.readFileSync('dist/guide.js','utf8')+';return {advise,recordRevisions,prompts,outputChecks,replayClues}')()
function compare(code,standard){
 const {simulate,load,report,guide,tasks}=new Function('require',code+';return {simulate,load,report,guide,tasks}')(require)
 const old=simulate(load(process.argv[2])),rows=simulate(guide)
 const before=report(old),after=report(rows)
 if(standard)assert.deepEqual(report(simulate(guide,true)),report(simulate(load(process.argv[2]),true)))
 assert.equal(rows.length,1000)
 for(const [i,x] of rows.entries()){
  const p=old[i]
  assert.equal(x.job,p.job)
  assert.equal(x.site,p.site)
  if(p.ok)assert(x.ok,x.job+' '+x.site)
 }
 assert(after.questions<=before.questions&&after.wrong<=before.wrong&&after.unresolved<=before.unresolved)
 if(!standard)return
 assert.deepEqual(before,{total:1000,correct:475,wrong:360,unresolved:165,questions:6988,multiple:400})
 assert(after.correct>=486&&after.wrong<=353&&after.unresolved<=161)
 console.log('Corrected wrong',rows.filter((x,i)=>x.ok&&!old[i].ok&&old[i].id).length,
 'Recovered unresolved',rows.filter((x,i)=>x.ok&&!old[i].id).length)
 // Independent coverage check. These extra questions count only in this
 // revision scenario. The frozen suite never simulates Back or Review.
 const seen=new Set()
 const clean=simulate(guide,true)
 for(const {a,id} of clean){
  const keys=Object.keys(a).slice(0,2)
  const prev=Object.fromEntries(keys.map(k=>[k,-a[k]]))
  const changed=[]
  api.recordRevisions(changed,prev,a)
  assert.equal(changed.length,2)
  const task=guide(a).task
  seen.add(task)
  const ask=guide(a,false,false,changed)
  assert.equal(ask.q,'retry_'+api.outputChecks[task],task)
  assert(api.prompts[ask.q])
  assert.equal(guide({...a,[ask.q]:1},false,false,changed).opts[0].key,id)
  assert.equal(guide({...a,[ask.q]:-1},false,false,changed).q,'retry_eventOutput')
 }
 console.log('Revision confirmations',clean.length,'families',seen.size)
 assert(seen.size>=19)
 // Counterfactual only. Give the remaining wrong sessions the two-reversal
 // signal, reject the proposed goal and answer subsequent questions clearly.
 // Keep the setup answers from the original run, including any uncertainty.
 const meanings={eventOutput:'presence wireless remote touch magnet',objectOutput:'presence',deviceOutput:'wireless remote',environmentOutput:'temperature airQuality',lightOutput:'light',ordinary:'picture',shut:'door',rangeCheck:'distance',warmCheck:'heat',uvRetry:'uv',command:'remote',stillCheck:'still',colorCheck:'color'}
 let count=0,hits=0,extra=0
 for(const x of rows.filter(x=>x.id&&!x.ok)){
  const [,ids,traits]=tasks.find(line=>line.startsWith(x.job+'|')).split('|')
  const yes=new Set(traits.split(' ')),a={...x.a}
  const revised=Object.keys(a).slice(0,2)
  count++
  for(let i=0;;i++){
   const r=guide(a,false,false,revised)
   if(!r.q){
    if(ids.split(' ').includes(r.opts[0]?.key))hits++
    break
   }
   assert(i<25&&!(r.q in a)&&r.q.startsWith('retry_'),x.job+' '+r.q)
   const key=r.q.slice(6)
   a[r.q]=i>0&&(meanings[key]||key).split(' ').some(k=>yes.has(k))?1:-1
   extra++
  }
 }
 assert.equal(hits,count)
 console.log('Explicit rejection and accurate subsequent answers',{count,hits,extra})
}
compare(source,true)
const shifted=source.replace(/const flips=.*\n/,'const flips=[[0,2],[1,2],[0,3],[2,3],[2,4]][i%5]\n')
assert.notEqual(source,shifted)
compare(shifted,false)
