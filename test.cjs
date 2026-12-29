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
eval(fs.readFileSync('dist/guide.js','utf8')+`
function walk(prefs,more=false,other=-1){
 const a={}
 while(true){
  const reply=advise(a,more)
  if(!reply.q)return reply
  assert(prompts[reply.q]&&!(reply.q in a))
  a[reply.q]=prefs[reply.q]??other
 }
}
const cases=[
 [{picture:1,night:1,dark:1,allow:1,detail:1},'camera'],
 [{picture:1,night:1,dark:1,allow:1,detail:1,build:1},'noir'],
 [{picture:1,night:1,dark:1,allow:-1,lightCheck:1},'phone'],
 [{picture:1,night:1,dark:1,allow:-1,glass:1},undefined],
 [{picture:1,heat:1,phone:1},'phone'],
 [{picture:1,heat:1,build:1,fixed:1},'array'],
 [{picture:1,fast:1,build:1},'speed'],
 [{picture:1,leak:1,methane:1},'gas'],
 [{temperature:1,spot:1},'thermo'],
 [{temperature:1,air:1,build:1},'room'],
 [{temperature:1,glass:1},undefined],
 [{presence:1,still:1},'presence'],
 [{presence:1,door:1},'open'],
 [{presence:1,cross:1,gap:1,build:1},'beam'],
 [{presence:1,distance:1,far:1},'bosch'],
 [{presence:1,distance:1,continuous:1,close:1,build:1},'short'],
 [{presence:1,outside:1},'outdoor'],
 [{light:1,uv:1,uvIndex:1},'uvi'],
 [{picture:1,uv:1,uvImage:1},'uvCamera'],
 [{picture:1,uv:1,build:1},'uv'],
 [{picture:.5,uv:.5,uvImage:-1,uvIndex:1},'uvi'],
 [{light:1,uv:1,uvLamp:1,uv254:1},'uvc'],
 [{light:1,uv:1,uvLamp:1},undefined],
 [{light:1,color:1,object:1},'rgb'],
 [{light:1,build:1},'ambient'],
 [{airQuality:1,co2:1,particles:1},'air'],
 [{airQuality:1,co2:1,build:1},'co2'],
 [{magnet:1,heading:1},'mag'],
 [{wireless:1,remote:1},'ir'],
 [{wireless:1,card:1},'nfc'],
 [{wireless:1,radio:1},'sdr'],
 [{touch:1},'touch']
]
for(const [prefs,id] of cases){
 const result=walk(prefs,true)
 assert.equal(result.opts[0]?.key,id,JSON.stringify(prefs))
}
assert.equal(walk({},false,0).opts.length,0)
assert.equal(walk({picture:.5,night:.5,dark:.5,allow:1,build:.5}).opts[0].key,'noir')
const daylight={picture:1,night:-1,heat:-1,leak:-1,build:1}
assert.equal(advise(daylight).q,'uv')
assert.equal(advise({...daylight,uv:0}).q,'ordinary')
for(const uv of [.5,1])for(const uvImage of [-1,0,1]){
 const result=walk({...daylight,uv,uvImage})
 assert(result.opts.length&&result.opts.every(x=>x.key.startsWith('uv')))
}
assert.equal(advise({warmth:-1,uvRetry:1},false,true).q,'uvImage')
// Compare first results with the pre-change application guide (b9bbcbe).
const overlaps=[
 [
  {
   "picture": 1,
   "night": 1,
   "uv": 1,
   "uvImage": 1
  },
  "uvCamera"
 ],
 [
  {
   "picture": 1,
   "night": 1,
   "leak": 1,
   "methane": 1
  },
  "gas"
 ],
 [
  {
   "light": 1,
   "wireless": 1,
   "remote": 1
  },
  "ir"
 ],
 [
  {
   "presence": 1,
   "light": 1,
   "uv": 1
  },
  "uv"
 ],
 [
  {
   "light": 1,
   "uv": 0,
   "color": -1,
   "uvRetry": 0
  },
  "Measuring light"
 ],
 [
  {
   "picture": 1,
   "night": 1,
   "dark": 1,
   "allow": 1,
   "fast": 1,
   "build": 1
  },
  "speed"
 ],
 [
  {
   "picture": 1,
   "uv": 1,
   "uvImage": 0,
   "uvLamp": 1,
   "uv254": 1
  },
  "uvc"
 ]
]
function countPrompts(suite){
 let total=0
 for(const [prefs,id] of suite){
  const a={}
  while(true){
   const r=advise(a)
   if(!r.q){
    if(id==='Measuring light'){assert.equal(r.task,id);assert.equal(r.opts.length,0)}
    else assert.equal(r.opts[0]?.key,id,JSON.stringify(prefs))
    break
   }
   assert(prompts[r.q]&&!(r.q in a))
   a[r.q]=prefs[r.q]??-1
   total++
  }
 }
 return total
}
const ordinaryCount=countPrompts(cases),overlapCount=countPrompts(overlaps)
assert(ordinaryCount<=230&&overlapCount<=50)
console.log({ordinaryCount,overlapCount})
assert.equal(walk({light:1,uv:0,uvRetry:1,uvIndex:1}).opts[0].key,'uvi')
assert.equal(walk({picture:1,uv:0,night:1,ordinary:-1}).opts.length,0)
const used=new Set()
let paths=0
function explore(a,more=false){
 const r=advise(a,more)
 if(r.q){
  assert(prompts[r.q]&&!(r.q in a))
  for(const v of [-1,1])explore({...a,[r.q]:v},more)
 }else{
  paths++
  assert(r.opts.length<=3)
  assert.equal(new Set(r.opts.map(o=>o.key)).size,r.opts.length)
  for(const [i,o] of r.opts.entries()){
    assert(o.why&&o.limit&&o.name&&o.url.startsWith('https://'))
    if(i)assert(r.opts[i-1].score>=o.score)
    used.add(o.key)
  }
  if(!more&&r.extra)explore(a,true)
 }
}
explore({})
console.log({paths,examples:used.size,checks:cases.length})
assert.deepEqual([...Object.keys(guides).filter(k=>!used.has(k))],[])
`)

// Simulate an early misclick, then answer all subsequent questions
// (including reworded checks) according to the stored group traits.
eval(script+`
let turns=[],late=[],unanswered=0,bad=0
let unresolved=0,injected=0,recovered=0,checks=0,clean=0,cleanTurns=[]
for(const [target,g] of db.entries()){
 for(let inject=-1;inject<15;inject++){
  const s={history:[],excluded:[],checked:[],until:0}
  let wrong=false
  for(let turn=0;turn<25;turn++){
   const d=decide(s),review=reviewQuestion(s,d)
   if(!review&&d.guess){
    if(inject===-1){assert.equal(d.top.i,target);clean++;cleanTurns.push(turn)}
    if(wrong&&inject<6){turns.push(turn);injected++;recovered+=Number(d.top.i===target)}
    if(wrong&&inject>=6){late.push(turn);bad+=Number(d.top.i!==target)}
    break
   }
   assert(review||d.canAsk)
   const q=review?.index??d.best
   let a=+!qs[q].yes[target]
   if(!review||review.probe){
    assert(!s.history.some(([key])=>key===q))
    if(s.history.length===inject){a=1-a;wrong=true}
   }else{
    assert(!s.checked.includes(q));checks++
   }
   if(review)recordReview(s,review,a)
   else s.history.push([q,a])
   assert(s.checked.length<=2)
   assert(s.history.filter(([id])=>id>=secondary).length<=3)
   if(turn===24){
    assert(wrong)
    if(inject<6){turns.push(25);injected++;unresolved++}
    else {late.push(25);unanswered++}
    break
   }
  }
 }
}
assert.equal(clean,db.length)
const mean=x=>x.reduce((a,b)=>a+b,0)/x.length
assert.equal(injected,484)
assert.equal(recovered,injected)
assert(mean(cleanTurns)<=768/81&&Math.max(...cleanTurns)<=15&&mean(turns)<=6132/484)
assert(late.length===271&&bad===0&&unanswered===0&&mean(late)<=3498/271)
console.log({cleanMean:mean(cleanTurns),earlyMean:mean(turns),late:late.length,bad,unanswered,lateMean:mean(late)})
console.log({clean,min:Math.min(...cleanTurns),max:Math.max(...cleanTurns),injected,recovered,unresolved,incorrect:injected-recovered-unresolved,checks})
assert.deepEqual(possibilities(decide({history:[],excluded:[],until:0}),[]),[])
const s={history:[[lightId,1],[heatId,0]],excluded:[],checked:[],until:0}
const review=reviewQuestion(s,decide(s))
assert.equal(review.index,lightId)
recordReview(s,review,0)
assert.deepEqual(s.history,[[lightId,0],[heatId,0]])
assert(!reviewQuestion(s,decide(s)))
`)
eval(fs.readFileSync('dist/guide.js','utf8')+`
const empty={picture:-1,presence:-1,temperature:-1,light:-1,airQuality:-1,magnet:-1,wireless:-1,touch:-1}
assert.equal(advise(empty).retry,true)
assert.equal(advise(empty,false,true).q,'warmth')
assert.equal(advise({...empty,warmth:1,spot:1,glass:-1,build:-1},false,true).opts[0].key,'thermo')
const glass={picture:1,night:1,heat:1,glass:1}
assert.equal(advise(glass).q,'mountCheck')
assert(!advise({...glass,mountCheck:-1}).opts.length)
assert(advise({...glass,mountCheck:1}).q)
const conflict={picture:-1,presence:-1,temperature:1,air:-1,spot:-1}
assert.equal(advise(conflict).q,'warmCheck')
assert.equal(advise({...conflict,warmCheck:1,glass:-1,build:1,fixed:1,phone:-1}).opts[0].key,'array')
const stop={picture:-1,presence:1,distance:1,far:1,continuous:1}
assert(advise(stop).stability===1&&advise(stop).extra)
assert(advise(stop,true).q)
const partial={picture:-1,presence:1,distance:1,far:-1,continuous:1}
assert(advise(partial).q)
console.log('Adaptive stop, continued search and rephrasing tests passed')
`)
