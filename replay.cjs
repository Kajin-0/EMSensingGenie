// Replay the same pre-error histories even when the next question policy changes.
// Run with node replay.cjs path/to/previous-engine.js
const fs=require('node:fs'),assert=require('node:assert/strict')
function load(path){
 return new Function(fs.readFileSync('dist/data.js','utf8')+'\n'+fs.readFileSync(path,'utf8')+
  '\nreturn {db,qs,reviewQuestion,recordReview,decide}')()
}
const old=load(process.argv[2]),current=load('dist/engine.js')
assert.deepEqual(old.qs.map(q=>q.label),current.qs.slice(0,old.qs.length).map(q=>q.label))
function step(engine,s,i,flip=false){
 const d=engine.decide(s),r=engine.reviewQuestion(s,d)
 if(!r&&d.guess)return d.top.i
 const q=r?.index??d.best
 let a=+!engine.qs[q].yes[i]
 if(flip)a=1-a
 if(r)engine.recordReview(s,r,a)
 else s.history.push([q,a])
}
function finish(engine,s,i,n){
 for(;n<25;n++){
  const answer=step(engine,s,i)
  if(answer!=null)return [answer===i?'correct':'wrong',n]
 }
 return ['unresolved',25]
}
const results={}
for(const [i] of old.db.entries()){
 const s={history:[],checked:[],excluded:[],until:0}
 for(let n=0;n<25&&s.history.length<15;n++){
  const copy=structuredClone(s)
  if(step(old,s,i)!=null)break
  if(s.history.length===copy.history.length||copy.history.length<6)continue
  step(old,copy,i,true)
  const [before,a]=finish(old,structuredClone(copy),i,n+1)
  const [after,b]=finish(current,copy,i,n+1)
  results[before+' to '+after]=(results[before+' to '+after]||0)+1
  results.before=(results.before||0)+a
  results.after=(results.after||0)+b
 }
}
console.log(results)
assert.equal(results['correct to correct'],239)
assert.equal(results.before,3931)
assert(results.after<=3535)
assert(results['wrong to correct']===9&&results['unresolved to correct']===27)
