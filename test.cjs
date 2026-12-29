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
assert.equal(db.flatMap(g=>g[3]).length,631)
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
eval(script+'\n'+fs.readFileSync('dist/models.js','utf8')+`
let unique=0,unknown=0,total=0,steps=[],ties=0
for(const [band,name,t,models] of db){
 const rows=models.map(([m,id,url,s,d])=>({m,id,url,s,d}))
 for(const target of rows){
  if(!Object.keys(target.d).length)continue
  assert(!summary(target.d).includes('undefined'))
  total++
  const clues=[]
  let result=narrow(rows,clues)
  while(result.next&&!result.exact&&clues.length<7){
   const q=result.next, y=predicate(target.d,q)
   assert(!clues.some(c=>c.key===q.key&&c.value===q.value))
   clues.push({...q,a:y===null?2:y?0:1})
   result=narrow(rows,clues)
   assert(result.ranked.some(x=>x.r.id===target.id))
  }
  if(result.exact){
   assert.equal(result.ranked[0].r.id,target.id)
   unique++;steps.push(clues.length)
  }else ties++
  const dk=clues.map(c=>({...c,a:2}))
  const none=narrow(rows,dk)
  assert(!none.exact)
  assert.equal(none.ranked.length,rows.length)
  unknown++
 }
}
console.log({total,unique,ties,unknown,mean:steps.reduce((s,n)=>s+n,0)/steps.length})
assert(unique>200)
`)
eval(script+'\n'+fs.readFileSync('dist/models.js','utf8')+`
function scenario(answers,expected){
 const s={history:[],excluded:[],until:0}
 let clues=[]
 for(const a of answers){
  const decision=decide(s)
  const rows=db[decision.top.i][3].map(([m,id,url,s,d])=>({id,d}))
  const answer=a==='y'?0:1
  if(!decision.guess)s.history.push([decision.best,answer])
  else{
   const q=narrow(rows,clues).next
   assert(q)
   clues.push({...q,a:answer})
  }
 }
 const decision=decide(s)
 assert(decision.guess)
 const rows=db[decision.top.i][3].map(([m,id,url,s,d])=>({id,d}))
 const result=narrow(rows,clues)
 assert(result.exact)
 assert.equal(result.ranked[0].r.id,expected)
}
scenario('yyynynn','MLX90641')
scenario('yyynyny','MLX90640')
scenario('yynnnnnyynyyy','P16112-043MF')
const inputs=[{id:'A',d:{width:2}},{id:'B',d:{width:3}},{id:'C',d:{}}]
let first=narrow(inputs,[]).next
assert.equal(first.value,3)
assert.deepEqual(narrow(inputs,[{...first,a:1}]).ranked.map(x=>x.r.id),['A','C'])
assert.equal(narrow(inputs,[{...first,a:3}]).ranked.length,3)
assert.equal(narrow(inputs,[{...first,a:4}]).ranked.length,3)
assert(!narrow(inputs,[{...first,a:2}]).exact)
assert.equal(narrow(inputs,[],['A']).ranked.length,2)
console.log('Scenario, neutral, tentative, missing and rejection checks passed')
`)
