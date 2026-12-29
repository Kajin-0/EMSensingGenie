// Compare with a3f382d, preserving both error schedules and the original scoring.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const source=fs.readFileSync('thousand.cjs','utf8').split('const rows=simulate')[0]
function compare(code,standard){
 const {simulate,load,guide,report}=new Function('require',code+';return {simulate,load,guide,report}')(require)
 const old=simulate(load(process.argv[2])),rows=simulate(guide)
 const before=report(old),after=report(rows)
 assert.equal(rows.length,1000)
 for(const [i,x] of rows.entries()){
  const prior=old[i]
  assert.equal(x.job,prior.job)
  assert.equal(x.site,prior.site)
  if(prior.ok)assert(x.ok,x.job+' '+x.site)
 }
 assert(after.questions<=before.questions&&after.wrong<=before.wrong&&after.unresolved<=before.unresolved)
 if(standard){
  assert.deepEqual(before,{total:1000,correct:430,wrong:405,unresolved:165,questions:7000,multiple:400})
  for(const [pattern,min] of [['picture,uv',7],['presence,door',4]]){
   const gains=old.filter((x,i)=>x.errors.join()===pattern&&x.id&&!x.ok&&rows[i].ok)
   assert(gains.length>=min)
   console.log(pattern,'wrong to correct',gains.length)
  }
 }
}
compare(source,true)
const shifted=source.replace(/const flips=.*\n/,'const flips=[[0,2],[1,2],[0,3],[2,3],[2,4]][i%5]\n')
assert.notEqual(shifted,source)
compare(shifted,false)
const {advise,replayClues}=new Function(fs.readFileSync('dist/guide.js','utf8')+';return {advise,replayClues}')()
const reading={picture:1,uv:1,uvImage:-1,uvLamp:-1,command:-1}
assert.deepEqual(advise(reading).opts.map(x=>x.key),['uv','uvi'])
assert.equal(advise(reading,true).q,'uvIndex')
const index={...reading,uvIndex:1}
assert.equal(advise(replayClues(index)).opts[0].key,'uvi')
assert.equal(advise(replayClues({...index,command:1})).opts[0].key,'ir')
assert.equal(advise(replayClues({...index,uvImage:1})).opts[0].key,'uvCamera')
assert.equal(advise({...reading,uvLamp:1}).q,'uv254')
assert.equal(advise({...reading,uvLamp:0}).opts.length,0)
const door={picture:0,presence:1,distance:-1,door:1}
assert.equal(advise(door).q,'warmCheck')
assert.equal(advise({...door,warmCheck:1}).q,'glass')
assert.equal(advise({...door,warmCheck:-1,build:1}).opts[0].key,'contact')
assert.equal(advise({...door,warmCheck:-1,build:-1}).opts[0].key,'open')
