const fs=require('fs'),assert=require('node:assert/strict')
const src=fs.readFileSync('thousand.cjs','utf8').split('const rows=simulate')[0]
const {simulate,report,guide}=new Function('require',src+';return {simulate,report,guide}')(require)
const {interview,replayClues}=new Function(fs.readFileSync('dist/guide.js','utf8')+';return {interview,replayClues}')()
function play(...answers){
 const a={}
 for(const v of [-1,-1,1,-1,-1,-1,...answers]){
  const {q}=interview(a)
  assert(q&&!(q in a))
  a[q]=v
 }
 assert.deepEqual(replayClues(a),a)
 return interview(a)
}
assert.equal(play().q,'photons')
assert.equal(play(0).q,'pulses')
assert.equal(play(0,0).opts.length,0)
assert.equal(play(1,-1,-1,-1).opts.length,0)
assert.equal(play(1,0,0,0).opts.length,3)
for(const start of [[1],[.5],[0,1],[-.5,1]]){
 for(const [i,key] of ['spcm','idqube','pmt'].entries())
  assert.equal(play(...start,...Array(i).fill(-1),1).opts[0].key,key)
}
assert.match(play(-1,1).opts[0].name,/VEML7700/)
for(const clean of [false,true]){
 const old=simulate(guide,clean),now=simulate(interview,clean)
 assert.deepEqual(now.map(x=>x.id),old.map(x=>x.id))
 const extra=now.filter(x=>'photons' in x.a).length
 assert.equal(report(now).questions,report(old).questions+extra)
 console.log({clean,extra,full:report(now)})
}
