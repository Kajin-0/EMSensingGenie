// Compare paired sessions against the last production guide.
const assert=require('node:assert/strict')
const source=require('node:fs').readFileSync('thousand.cjs','utf8').split('const rows=simulate')[0]
function compare(code,strict){
 const {simulate,report,guide,load}=new Function('require',code+';return {simulate,report,guide,load}')(require)
 const old=simulate(load(process.argv[2])),rows=simulate(guide)
 const before=report(old),after=report(rows)
 const doubles=r=>r.filter(x=>x.ok&&x.errors.length>=2).length
 const lost=old.filter((x,i)=>x.ok&&!rows[i].ok)
 console.log({previousDouble:doubles(old),currentDouble:doubles(rows),lost:lost.length})
 if(strict){
  assert.equal(before.total,1000)
  assert.equal(lost.length,0)
  assert(after.questions<=before.questions)
  assert(after.wrong<=before.wrong)
  assert(doubles(rows)>doubles(old))
 }
}
compare(source,true)
// Regression check. Shift both errors away from the standard schedule.
const shifted=source.replace(/const flips=.*\n/,'const flips=[[0,2],[1,2],[0,3],[2,3],[2,4]][i%5]\n')
assert.notEqual(source,shifted)
compare(shifted,true)
