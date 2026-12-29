// Run with the production guide immediately preceding this change.
// Keep the original 1,000-session simulation and its scoring unchanged.
const assert=require('node:assert/strict')
const source=require('node:fs').readFileSync('thousand.cjs','utf8').split('const rows=simulate')[0]
function paired(code,standard){
 const {simulate,report,guide,load}=new Function('require',code+';return {simulate,report,guide,load}')(require)
 const old=simulate(load(process.argv[2])),rows=simulate(guide)
 const before=report(old),after=report(rows)
 const doubles=r=>r.filter(x=>x.ok&&x.errors.length>=2).length
 const gains=new Map()
 assert.equal(old.length,1000)
 assert.equal(rows.length,old.length)
 rows.forEach((x,i)=>{
  const prior=old[i]
  assert.equal(x.job,prior.job)
  assert.equal(x.site,prior.site)
  if(prior.ok)assert(x.ok,x.job+' '+x.site)
  if(prior.id&&!prior.ok&&x.ok)gains.set(x.job,1+(gains.get(x.job)||0))
 })
 console.log('Wrong to correct',Object.fromEntries(gains),'Double errors recovered',doubles(rows))
 assert(after.questions<=before.questions)
 assert(after.wrong<=before.wrong)
 assert(doubles(rows)>=doubles(old))
 if(standard){
  assert.deepEqual(before,{total:1000,correct:397,wrong:438,unresolved:165,questions:7001,multiple:400})
  assert(after.correct>=430&&after.wrong<=405&&after.unresolved<=165)
  assert(gains.size>=10&&doubles(rows)>=50)
 }
}
paired(source,true)
const shifted=source.replace(/const flips=.*\n/,'const flips=[[0,2],[1,2],[0,3],[2,3],[2,4]][i%5]\n')
assert.notEqual(shifted,source)
paired(shifted,false)
