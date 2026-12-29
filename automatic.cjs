// Compare both schedules against the last live guide, counting every question.
const assert=require('node:assert/strict'),fs=require('node:fs')
const src=fs.readFileSync('thousand.cjs','utf8').split('const rows=simulate')[0]
function compare(code,standard){
 const {simulate,load,report,guide}=new Function('require',code+';return {simulate,load,report,guide}')(require)
 const previous=simulate(load(process.argv[2])),now=simulate(guide)
 const before=report(previous),after=report(now)
 assert.equal(now.length,1000)
 for(const [i,x] of now.entries()){
  const prior=previous[i]
  assert.equal(x.job,prior.job)
  assert.equal(x.site,prior.site)
  if(prior.ok)assert(x.ok,x.job+' '+x.site)
 }
 assert(after.questions<=before.questions&&after.wrong<=before.wrong&&after.unresolved<=before.unresolved)
 const gains=now.filter((x,i)=>x.ok&&!previous[i].ok&&x.errors.length>=2)
 console.log('Recovered double errors',gains.length)
 if(standard){
  assert.deepEqual(before,{total:1000,correct:462,wrong:373,unresolved:165,questions:6994,multiple:400})
  assert(gains.length>=13)
 }
}
compare(src,true)
const shifted=src.replace(/const flips=.*\n/,'const flips=[[0,2],[1,2],[0,3],[2,3],[2,4]][i%5]\n')
assert.notEqual(src,shifted)
compare(shifted,false)
// Explicit extended cases, since the frozen scripts do not supply retry answers.
const {advise,replayClues,prompts}=new Function(fs.readFileSync('dist/guide.js','utf8')+';return {advise,replayClues,prompts}')()
const uv={picture:1,uv:1,uvImage:-1,uvLamp:-1,command:0}
assert.equal(advise(uv).q,'retry_exposureCheck')
assert.equal(advise({...uv,command:1}).opts[0].key,'ir')
const remote={...uv,retry_exposureCheck:-1,retry_eventOutput:1,retry_objectOutput:-1,retry_deviceOutput:1,retry_card:-1,retry_remote:1}
assert.deepEqual(replayClues(remote),remote)
assert.equal(advise(remote).opts[0].key,'ir')
assert.deepEqual(replayClues({...remote,uvImage:1}),{picture:1,uv:1,uvImage:1})
const moving={picture:-1,presence:1,distance:-1,door:-1,cross:-1,uv:-1,rangeCheck:-1,still:-1}
assert.equal(advise(moving).q,'ordinary')
assert.equal(advise({...moving,ordinary:1}).q,'heat')
assert.equal(advise({...moving,ordinary:-1}).q,'outside')
for(const seed of [uv,{...moving,ordinary:0}]){
 for(const v of [-1,-.5,0,.5,1]){
  const a={...seed}
  for(let i=0;;i++){
   const r=advise(a)
   if(!r.q)break
   assert(i<24&&prompts[r.q]&&!(r.q in a),r.q)
   a[r.q]=v
  }
 }
}
