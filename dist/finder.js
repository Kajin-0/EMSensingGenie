const $=s=>document.querySelector(s)
const panel=$('section'), portrait=$('.portrait'), library=$('#catalog'), input=$('input'), filter=$('select')
const rows=db.flatMap(([b,f,t,models],i)=>models.map(([m,id,url,s])=>({b,f,t,m,id,url,s,i})))
$('#count').textContent=rows.length+' catalog entries'
const sourceFor={
 OPT3001:'https://www.ti.com/product/OPT3001',OPT4048:'https://www.ti.com/product/OPT4048',
 MLX90614:'https://www.melexis.com/en/product/MLX90614/Factory-Calibrated-Infrared-Temperature-Sensor',
 MLX90640:'https://www.melexis.com/en/product/mlx90640/far-infrared-thermal-sensor-array',
 VL53L1X:'https://www.st.com/en/imaging-and-photonics-solutions/vl53l1X'}
for(const r of rows){
 if(sourceFor[r.id])r.url=sourceFor[r.id]
 if(r.m==='Hamamatsu'&&/^G121(80-00[3]A|80-010A|83-010K)$/.test(r.id))r.url='https://www.hamamatsu.com/us/en/product/optical-sensors/infrared-detector/ingaas-photodiode/'+r.id+'.html'
}
const link=(r,label)=>'<a class="source" href="'+r.url+'" target="_blank" rel="noopener noreferrer">'+label+'</a>'
for(const b of [...new Set(rows.map(x=>x.b))].sort())filter.add(new Option(b,b))
let limited=null
function search(){
 const terms=input.value.toLowerCase().trim().split(/\s+/)
 const hits=rows.filter(r=>(limited===null||limited===r.i)&&(!filter.value||filter.value===r.b)&&terms.every(t=>[r.b,r.f,r.m,r.id,r.t,r.s,r.m.includes('VIGO')?'MCT HgCdTe':'',r.f.includes('MPPC')?'SiPM':''].join(' ').toLowerCase().includes(t)))
 $('.strip span').textContent=hits.length+' matches'
 $('.rows').innerHTML=hits.map(r=>link(r,r.m+' '+r.id+'<span>'+r.b+' · '+r.f+(r.s?' · '+r.s:'')+'</span>')).join('')||'<p>No matches.</p>'
 $('.rows').scrollTop=0
}
function openLibrary(i=null){
 limited=i;input.value='';filter.value=''
 $('#catalog h2').textContent=i===null?'Sensor library':'Group examples'
 search();library.showModal();library.scrollTop=0
}
input.oninput=filter.onchange=search
$('#library').onclick=()=>openLibrary()
$('#help').onclick=()=>$('#about').showModal()
for(const btn of document.querySelectorAll('.close'))btn.onclick=()=>btn.closest('dialog').close()
$('#export').onclick=function(){
 const table=[['Band','Maker or mission','Identifier','Device group','Keywords','Reference','Selected specifications','Category'],...rows.map(r=>[r.b,r.m,r.id,r.f,r.t,r.url,r.s,r.t.includes('space')?'Research instrument':'Hardware or series'])]
 if(!this.href)this.href=URL.createObjectURL(new Blob(['\uFEFF'+table.map(row=>row.map(x=>'"'+x.replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}))
}
let state,undo=[]
function start(){state={history:[],excluded:[],until:0,bands:{}};undo=[];draw()}
$('#restart').onclick=start
function change(fn){undo.push(structuredClone(state));fn();draw()}
function act(label,fn,parent=$('.actions')){
 const b=document.createElement('button');b.textContent=label;b.onclick=fn;parent.append(b)
}
function expression(n){
 portrait.dataset.face=n
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)portrait.animate([{translate:'0 0'},{translate:n===2?'0 -10px':'0 -4px'},{translate:'0 0'}],{duration:440})
}
function screen(label,title,content){
 panel.innerHTML='<small>'+label+'</small><h1 tabindex="-1">'+title+'</h1>'+content+'<div class="actions"></div>'
 $('h1').focus({preventScroll:true})
}
function draw(){
 const {history,excluded}=state
 const {top,best,canAsk,guess}=decide(state)
 const i=top.i,[band,name,t,models]=db[i]
 const all=rows.filter(r=>r.i===i)
 const wave=guess&&name.startsWith('Waveguide')
 const clues=state.bands[i]||[]
 const refined=wave?waveguide(all,clues):null
 if(wave&&refined.cut){
  expression(1)
  screen('Question '+(history.length+clues.length+1),'Is the frequency at least '+refined.cut+' GHz?','<div class="choices"></div>')
  answers.forEach((label,a)=>act(label,()=>change(()=>{state.bands[i]=[...clues,[refined.cut,a]]}),$('.choices')))
 }else if(wave&&!refined.possible.length){
  expression(1)
  screen('Outside this band','I couldn’t match that frequency.','<p>Check the frequency or explore the other waveguide bands.</p>')
  act('View waveguides',()=>{openLibrary();input.value='waveguide';search()})
  act('Keep going',()=>change(()=>{excluded.push(i);state.until=history.length+1}))
 }else if(guess){
  expression(2)
  const examples=wave?refined.possible:all
  const sample=examples[0]
  const research=t.includes('space')
  screen('My guess',name,'<p>'+band+' · '+Math.min(99,Math.round(top.p*100))+'% group score</p><p>'+(research?'Research instrument':examples.length>1?'One example':'Catalog match')+'<br><strong>'+sample.m+' '+sample.id+'</strong></p>'+(sample.s?'<p>'+sample.s+'</p>':'')+link(sample,research?'View instrument':'View product information'))
  if(canAsk)act('Keep going',()=>change(()=>{state.until=history.length+2}))
  if(excluded.length<db.length-1)act('Wrong guess',()=>change(()=>{excluded.push(i);state.until=history.length+1}))
  if(all.length>1)act('See all '+all.length+' examples',()=>openLibrary(i))
 }else if(!canAsk||history.length>=Math.max(20,state.until)&&history.length%5===0){
  expression(1)
  screen('Still thinking','I’m not sure yet.','<p>There isn’t enough evidence for a clear match.</p>')
  if(canAsk)act('Keep going',()=>change(()=>{state.until=history.length+5}))
  act('View library',()=>openLibrary())
 }else{
  expression(history.length%3===0?0:1)
  screen('Question '+(history.length+1),qs[best].label,'<div class="choices"></div>')
  answers.forEach((label,a)=>act(label,()=>change(()=>{history.push([best,a])}),$('.choices')))
 }
 if(undo.length)act('Back',()=>{state=undo.pop();draw()})
}
start()
