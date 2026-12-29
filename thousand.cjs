// Cross 40 measurement briefs with 25 deployments. Outcomes are judged
// on the first suggestion. No answer counts as unresolved, never a hit.
const fs=require('node:fs')
const tasks=`Record daylight work|day|picture build detail
Film fast machinery|speed|picture fast build
Watch after hours|camera|picture night dark allow outside
Make DIY IR video|noir|picture night dark allow build
Locate heat loss with phone|phone|picture heat phone
Inspect hot panels handheld|hand|picture heat
Log a heat map continuously|array|picture heat fixed build
Map reflected ultraviolet|uvCamera|picture uv uvImage
Read sunlight UV index|uvi|light uv uvIndex
Log UV intensity changes|uv|light uv build
Check a labelled 254 nm source|uvc|light uv uvLamp uv254
Compare light levels by hand|lux|light readout
Automate lighting by brightness|ambient|light build fixed
Sort items by color|rgb|light color object build
Compare lamp color bands|spectrum|light color fine build
Decode an optical remote|ir|light remote build
Log air temperature|room|temperature air build
Find hot surfaces by hand|thermo|temperature spot manual
Automate surface readings|spot|temperature spot build
Check whether door is open|open|presence door
Wire a cabinet switch|contact|presence door build
Count items through a slot|beam|presence cross gap build
Track nearby objects|short|presence distance continuous close build
Range across three meters|range|presence distance continuous build
Measure wall separation|bosch|presence distance far manual
Track objects beyond four meters|radar|presence distance continuous far build
Trigger lights on motion|motion|presence
Detect seated occupants|presence|presence still
Log stationary presence DIY|stay radar|presence still build
Monitor outdoor movement|outdoor|presence outside
Monitor CO2 on a display|aranet air|airQuality co2 readout
Wire a CO2 logger|co2|airQuality co2 build
Track dust levels|air|airQuality particles
Image escaping methane|gas|picture leak methane
Measure compass heading|mag|magnet heading build
Detect a magnetic marker|hall|magnet build
Read contactless tags|nfc|wireless card
Receive local broadcasts|sdr|wireless radio
Read a handheld remote|ir|wireless remote
Build a touch control|touch|touch build`.split('\n')
const sites='school museum greenhouse warehouse farm studio workshop factory garage observatory laboratory library theater aquarium airport hotel stadium marina bakery office depot mill hangar campus makerspace'.split(' ')
const roots='picture presence light temperature airQuality magnet wireless touch'.split(' ')
function simulate(advise,clean=false){
 let seed=9127
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const rows=[]
 for(const line of tasks)for(const site of sites){
  const [job,ids,list]=line.split('|'),yes=new Set(list.split(' '))
  if(yes.has("door"))yes.add("shut");if(yes.has("remote"))yes.add("command")
  const truth=k=>yes.has(k)?1:-1
  const prefs={surfaceCheck:-truth('air'),rangeCheck:truth('distance'),colorCheck:truth('color'),stillCheck:truth('still'),uvRetry:truth('uv'),warmCheck:truth('heat'),ordinary:truth('picture')}
  const i=sites.indexOf(site),a={},errors=[],unsure=[]
  const noise={}
  for(const k of [...roots,...'night heat dark uv uvImage uvLamp fast door distance glass spot air remote color methane allow still build'.split(' ')]){
   const n=random()
   noise[k]=n<.07?0:n<.26?.5:1
  }
  // Misread the first two questions, confuse a display with a photo,
  // miss the key signal or mistake a requirement for a preference.
  const flips=i%5===0?[0,1]:i%5===1?[1,3]:i%5===2?[2]:[]
  let r
  for(let j=0;j<25;j++){
   r=advise(a)
   if(!r.q)break
   const k=r.q
   if(k in a)throw Error(k)
   let v=prefs[k]??truth(k)
   if(!clean&&flips.includes(j)){v=-v;errors.push(k)}
   else if(!clean&&k in noise){v*=noise[k];if(Math.abs(v)<1)unsure.push(k)}
   a[k]=v
  }
  if(r.q)throw Error('loop')
  const id=r.opts[0]?.key
  rows.push({job,site,a,errors,unsure,id,ok:ids.split(' ').includes(id)})
 }
 return rows
}
function report(rows){
 const result={total:rows.length,correct:rows.filter(x=>x.ok).length,wrong:rows.filter(x=>x.id&&!x.ok).length,unresolved:rows.filter(x=>!x.id).length,questions:rows.reduce((n,x)=>n+Object.keys(x.a).length,0),multiple:rows.filter(x=>x.errors.length>=2).length}
 console.log(result)
 return result
}
const load=p=>new Function(fs.readFileSync(p,'utf8')+';return advise')()
const assert=require('node:assert/strict')
const guide=load('dist/guide.js')
const rows=simulate(guide)
assert.equal(new Set(rows.map(x=>x.job+' '+x.site)).size,1000)
assert(simulate(guide,true).every(x=>x.ok))
if(process.argv[2]){
 const old=simulate(load(process.argv[2]))
 const before=report(old)
 assert.deepEqual(before,{total:1000,correct:364,wrong:443,unresolved:193,questions:7006,multiple:400})
 assert(old.every((x,i)=>!x.ok||rows[i].ok))
}
const stats=report(rows)
if(process.env.DETAIL)fs.writeFileSync(process.env.DETAIL,JSON.stringify(rows))
const replay=new Function(fs.readFileSync('dist/guide.js','utf8')+';return replayClues')()
assert(stats.questions<=7006&&stats.correct>=371&&stats.wrong<=438)
let extra=0,edits=0
// Optional user review, distinct from first-pick scoring. Assume the user
// identifies the flipped answers and gives definite answers on new branches.
const fixed=rows.map(row=>{
 const yes=new Set(tasks.find(t=>t.startsWith(row.job+'|')).split('|')[2].split(' '))
 const values={...row.a}
 for(const k of row.errors)values[k]=yes.has(k)?1:-1
 if(!row.errors.length)return row
 edits+=row.errors.length
 const a=replay(values)
 for(let j=0;j<24;j++){
  const r=guide(a)
  if(!r.q){
   const ids=tasks.find(t=>t.startsWith(row.job+'|')).split('|')[1]
   return {...row,a,id:r.opts[0]?.key,ok:ids.split(' ').includes(r.opts[0]?.key)}
  }
  extra++;a[r.q]=yes.has(r.q)?1:-1
 }
 throw Error(row.job)
})
const recovery=report(fixed)
console.log({edits,extra,totalPromptsIncludingAbandoned:stats.questions+extra})
assert(recovery.correct>=948&&recovery.wrong===0)
