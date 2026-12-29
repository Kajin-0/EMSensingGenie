const fs=require('fs'),assert=require('node:assert/strict')
const script=['data','engine'].map(n=>fs.readFileSync('dist/'+n+'.js','utf8')).join('\n')
eval(script+`
const counts=[]
let skipped=0
for(const [i,g] of db.entries()){
 for(const skip of [false,true]){
 let state={history:[],excluded:[],until:0},q=decide(state)
 while(!q.guess&&q.canAsk&&state.history.length<qs.length){
  assert(!state.history.some(([k])=>k===q.best))
  let answer=skip&&state.history.length%4===0?2:+!qs[q.best].yes[i]
  state.history.push([q.best,answer]);q=decide(state)
 }
 if(skip){if(q.guess&&q.top.i===i)skipped++; continue}
 if(!q.guess||q.top.i!==i)console.log(i,g[1],q.top,q.guess)
 else counts.push(state.history.length)
 state.excluded.push(i);assert.notEqual(decide(state).top.i,i)
 }
}
console.log('correct',counts.length,'skip run',skipped,'max',Math.max(...counts),'mean',counts.reduce((a,b)=>a+b)/counts.length)
for(const a of [1,2,4]){
 const s={history:[],excluded:[],until:0}
 for(let n=0;n<20;n++){const d=decide(s);assert(!d.guess);s.history.push([d.best,a])}
}
assert.equal(db.flatMap(g=>g[3]).length,417)
assert.equal(counts.length,db.length)
`)
eval(script+`
const detectors=db.flatMap(g=>g[3]).filter(r=>r[1].startsWith('WR')).map(r=>({s:r[3],id:r[1]}))
for(let f=50;f<=1700;f++){
 const clues=[]
 let result=waveguide(detectors,clues)
 while(result.cut){
  clues.push([result.cut,+(f<result.cut)])
  result=waveguide(detectors,clues)
 }
 assert(result.possible.some(r=>{let [a,b]=r.s.match(/\\d+/g).map(Number);return a<=f&&b>=f}))
}
`)
