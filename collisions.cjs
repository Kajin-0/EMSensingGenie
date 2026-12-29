// Compare against 2d95e43. Never use simulation labels in the production guide.
const fs=require('node:fs'),assert=require('node:assert/strict')
const src=fs.readFileSync('thousand.cjs','utf8').split('const rows=simulate')[0]
function collisions(rows){
 const groups=Object.values(Object.groupBy(rows,x=>JSON.stringify(x.a)))
 const shared=groups.filter(g=>new Set(g.map(x=>x.job)).size>1)
 return {groups:shared.length,sessions:shared.flat().length,wrong:shared.flat().filter(x=>x.id&&!x.ok).length}
}
function run(code,standard){
 const {simulate,report,guide,load,tasks}=new Function('require',code+';return {simulate,report,guide,load,tasks}')(require)
 const old=simulate(load(process.argv[2])),rows=simulate(guide)
 const before=report(old),after=report(rows)
 assert.equal(rows.length,1000)
 rows.forEach((x,i)=>{
  assert.equal(x.job,old[i].job)
  assert.equal(x.site,old[i].site)
  if(old[i].ok)assert(x.ok,x.job+' '+x.site)
 })
 assert(after.questions<=before.questions&&after.wrong<=before.wrong&&after.unresolved<=before.unresolved)
 if(!standard)return
 assert.deepEqual(before,{total:1000,correct:441,wrong:394,unresolved:165,questions:6995,multiple:400})
 console.log('Shared histories',collisions(old),collisions(rows))
 assert(collisions(rows).wrong<collisions(old).wrong)
 assert(after.correct>=462)
 const starts=[false,...new Set([...rows,...old].map(x=>guide(x.a).task))]
 let seed=123
 for(const previous of starts)for(let n=0;n<300;n++){
  const a={}
  for(let turn=0;;turn++){
   const r=guide(a,false,previous)
   if(!r.q)break
   assert(turn<29&&!(r.q in a),previous+' '+r.q)
   seed=(Math.imul(1664525,seed)+1013904223)>>>0
   a[r.q]=[-1,-.5,0,.5,1][seed%5]
  }
 }
 console.log('Navigation checks',starts.length*300)
 // Separate diagnostic: assume a user explicitly rejects a wrong pick,
 // then provides unambiguous answers. Do not count this as automatic.
 let attempts=0,correct=0,extra=0,unresolved=0
 const histories=[]
 for(const x of rows){
  if(!x.id||x.ok)continue
  attempts++
  const [,ids,traits]=tasks.find(t=>t.startsWith(x.job+'|')).split('|')
  const yes=new Set(traits.split(' '))
  const map={exposureCheck:'uv',contactCheck:'door',lengthCheck:'distance',sceneCheck:'picture',activityCheck:'presence',levelCheck:'light',eventOutput:'presence wireless remote touch magnet',objectOutput:'presence',deviceOutput:'wireless remote',environmentOutput:'temperature airQuality',lightOutput:'light',ordinary:'picture',shut:'door',rangeCheck:'distance',warmCheck:'heat',uvRetry:'uv',command:'remote',stillCheck:'still',colorCheck:'color'}
  const a=Object.fromEntries(Object.entries(x.a).filter(([k])=>['build','outside','glass','phone','night','dark','allow','detail'].includes(k)))
  const previous=guide(x.a).task
  for(let i=0;;i++){
   const r=guide(a,false,previous)
   if(!r.q){
    const id=r.opts[0]?.key,ok=ids.split(' ').includes(id)
    if(ok)correct++
    if(!id)unresolved++
    histories.push({...x,id,ok,a:[x.a,a]})
    break
   }
   assert(i<24&&!(r.q in a),x.job+' '+r.q)
   extra++
   a[r.q]=(map[r.q]||r.q).split(' ').some(k=>yes.has(k))?1:-1
  }
 }
 assert.equal(correct,attempts)
 console.log('Optional retry only',{attempts,correct,unresolved,extra,shared:collisions(histories)})
}
run(src,true)
const shifted=src.replace(/const flips=.*\n/,'const flips=[[0,2],[1,2],[0,3],[2,3],[2,4]][i%5]\n')
assert.notEqual(shifted,src)
run(shifted,false)
