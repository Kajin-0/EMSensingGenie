// Unlisted answers are No. ? means unknown and ~ means probably.
// Technical fixtures follow catalog traits with a tentative third answer.
// These simulate group identification, not model specifications or customer accuracy.
const fs=require('node:fs'),assert=require('node:assert/strict')
function run(guide){
 const source=['dist/data.js','dist/engine.js',guide].map(p=>fs.readFileSync(p,'utf8')).join('\n')
 return new Function(source+'\nreturn '+suite+'()')()
}
function simulate(){
const scenarios=`Nest box video|camera|picture night dark allow outside
Night robotics feed|noir|picture night dark allow build ~detail
High speed conveyor|speed|picture fast build
Strobe inspection at night|speed|picture night fast allow build
Unlit fine print without lamp|none|picture night dark detail
Thermal inspection behind fixed window|none|picture heat glass
Thermal through openable window|phone|picture heat glass mountCheck phone
Map insulation loss handheld|hand|picture heat
Thermal ceiling grid|array|picture heat fixed build
Night animal silhouettes|phone hand array|picture night dark lightCheck phone
Daytime plant growth video|day|picture build
Night methane plume|gas|picture night methane
Unknown gas leak|none|picture leak ?methane
Suspected methane leak unconfirmed|none|picture leak ~methane
Glare inspection UV|uvCamera|picture uv uvImage
UV index weather station|uvi|light uv uvIndex
Log sunlight to microcontroller|uv|light uv build
Germicidal 254 nm meter|uvc|light uv uvLamp uv254
Germicidal 222 nm meter|none|light uv uvLamp
Unlabelled UV-C lamp|none|light uv uvLamp ?uv254
Index requested from unlabelled lamp|none|light uv ?uvLamp uvIndex
UV image or reading on lamp|uvc|picture uv ?uvImage uvLamp uv254
Ambiguous UV exposure clarified|uvi|light ?uv uvRetry uvIndex
Screen mistaken for camera|uv|picture uv build
Possible UV from motion trigger|uv|presence ~uv build
Unclear UV versus lux|none|light ?uv ?uvRetry
Unclear output near germicidal lamp|none|picture uv ?uvImage ?uvLamp
UV-C uncertain wavelength|none|light uv uvLamp ~uv254
Unconfirmed UV source|none|light uv ?uvLamp ?uvIndex
Uncertain imaging spectrum|none|picture ?uv ?ordinary
Fruit sorting|rgb|light color object build
Compare LED channels|spectrum|light color fine build
Read illuminance handheld|lux|light readout
Automatic dimmer|ambient|light build fixed
Remote command logger|ir|light remote build
Unknown light color resolved|rgb|light ?color colorCheck object build
Optical remote probable|ir|light ~remote
Light level possible UV ruled out|lux|light ?uv readout
Match fabric hues|rgb spectrum|light color object ~fine
Brightness with unknown display|ambient|light build ?readout
Fridge door alarm|open|presence door
Wired gate reed switch|contact|presence door build
Count narrow chute parts|beam|presence cross gap build
Count wide conveyor|range short|presence cross build
Robot near wall|short range|presence distance close continuous build
Tape replacement across room|bosch|presence distance far manual
Track forklift at 8 m|radar|presence distance far continuous build
Counting stacked cartons|range beam|presence cross gap sunlight build
Dark hallway movement|motion|presence
Porch floodlight|outdoor|presence outside
Still person desk|presence|presence still
Stationary DIY occupancy|stay radar|presence still build
Room by zone|presence|presence zone
Possible range clarified|range short|presence ?distance rangeCheck continuous build
Uncertain still user clarified|presence|presence ?still stillCheck
Office air logger|room|temperature air build
Workshop IR gun|thermo|temperature spot manual
Embedded spot sensor|spot|temperature spot build
Scan warm pipes|hand|temperature warmCheck
Map heat on phone|phone|temperature warmCheck phone
Window blocks thermometer|none|temperature spot glass
Air or pipe clarified|spot|temperature ?air surfaceCheck spot build
Room temperature unclear|none|temperature ?air ?surfaceCheck ?spot
Air temperature after clarification|room|temperature ?air build
Temperature map not required|none|temperature
CO2 logging|co2|airQuality co2 build
Classroom display|aranet air|airQuality co2 readout
Particle pollution|air|airQuality particles
Particles and CO2|air|airQuality particles co2
Unidentified gas|none|airQuality ?methane ?particles ?co2
Methane camera|gas|airQuality methane
Heading for robot|mag|magnet heading build
Magnetic latch|contact open hall|magnet door
Read NFC tag|nfc|wireless card
USB broadcast receiver|sdr|wireless radio
TV remote decoder|ir|wireless remote
Unknown radio protocol|none|wireless ?card ?remote ?radio
Capacitive panel|touch|touch
Possible NFC badge|nfc|wireless ~card
No known task|none|?picture ?presence ?temperature ?airQuality ?light ?wireless ?magnet ?touch`.split('\n')
const technical=`29|Measure modulated THz with pneumatic cell
30|Image THz transmission
31|Rectify millimeter waveguide power
34|Track speed with chirped radar
38|Receive directional wideband radio
39|Log slow geomagnetic variation
41|Atomic vapor magnetometry
42|Monitor atmospheric electric field
43|Measure capacitance change
49|Identify mid infrared mission instrument
53|Cryogenic microwave sky bolometry
54|Microwave background radiometry
56|Map polarized far IR emission
59|Resolve far IR lines via heterodyne
60|Sample air showers in water
61|Image atmospheric Cherenkov flashes
62|Count photons with cryogenic nanowire
65|Measure IR with lead sulfide
66|Measure inductance displacement
68|Scan X-ray baggage lines`.split('\n')
function stress(){
 let totals=[0,0],fails=[],ambiguous=0
 for(const line of scenarios){
  const [title,expected,traits]=line.split('|'),prefs={},a={}
  if(/[?~]/.test(traits))ambiguous++
  for(const word of traits.split(' '))prefs[word.replace(/^[?~]/,'')]=word.startsWith('?')?0:word.startsWith('~')?.5:1
  for(;;){
   const r=advise(a)
   if(!r.q){
    const id=r.opts[0]?.key||'none'
    if(!expected.split(' ').includes(id))fails.push([title,id,Object.keys(a).join(' ')])
    break
   }
   if(r.q in a||!prompts[r.q]||Object.keys(a).length>25)throw Error(title+' '+r.q)
   a[r.q]=prefs[r.q]??-1;totals[0]++
  }
 }
 for(const line of technical){
  const [id,title]=line.split('|'),s={history:[],checked:[],excluded:[],until:0}
  for(let n=0;n<=25;n++){
   const d=decide(s),r=reviewQuestion(s,d)
   if(!r&&d.guess||n===25){
    if(n===25||d.top.i!==Number(id))fails.push([title,d.top.i])
    break
   }
   const q=r?.index??d.best
   let a=+!qs[q].yes[id]
   if(n===2)a=a?4:3
   if(r)recordReview(s,r,a);else s.history.push([q,a])
   totals[1]++
  }
 }
 return {totals,fails,ambiguous}
}
return stress()
}
const suite='('+simulate.toString()+')'
if(process.argv[2]){
 const before=run(process.argv[2])
 console.log('Baseline',before)
 assert.deepEqual(before.totals,[593,178])
 assert.equal(before.fails.length,7)
}
const after=run('dist/guide.js')
console.log('Candidate',after)
assert.deepEqual(after.fails,[])
assert(after.totals[0]<=593&&after.totals[1]<=178)
