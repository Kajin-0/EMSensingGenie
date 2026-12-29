// Application guide. A route selects the relevant tasks before ranking.
// Each question describes a decision a person can make about their project.
const prompts={
 picture:'Do you need a picture or video?',
 night:'Does your sensor need to see at night?',
 heat:'Are you trying to see where things are hot or cold?',
 dark:'Could it be completely dark, with no light at all?',
 allow:'Can you light the scene, even with invisible infrared light?',
 detail:'Do you need to recognize small details, like markings or faces?',
 glass:'Will the camera have to look through a closed window?',
 fast:'Will the subject move quickly, like a spinning wheel?',
 outside:'Will it be used outdoors?',
 build:'Are you comfortable wiring a sensor to a small computer and writing some code?',
 phone:'Would you like to use your phone as the display?',
 presence:'Are you checking for movement, an open door or the distance to something?',
 distance:'Do you need an actual distance reading?',
 door:'Is the goal to tell whether a door or window is open?',
 cross:'Do you only need to know when something crosses a particular line?',
 gap:'Can you mount two parts facing each other less than half a meter apart?',
 still:'Should it keep detecting a person who is sitting still?',
 zone:'Do you need to tell which part of a room someone is in?',
 far:'Will you measure farther than 4 meters (13 feet)?',
 close:'Will the target always be within about 1 meter (3 feet)?',
 continuous:'Do you need readings automatically as the object moves?',
 temperature:'Do you want to measure temperature?',
 air:'Is it the temperature of the air around you?',
 spot:'Is a single surface temperature enough?',
 light:'Are you measuring light or color?',
 uv:'Do you want to measure ultraviolet light from the sun or a lamp?',
 color:'Do you need to tell colors apart?',
 object:'Are you checking the color of an object rather than a light source?',
 airQuality:'Do you want to check air quality or detect a gas?',
 methane:'Are you trying to see escaping methane from a distance?',
 co2:'Is carbon dioxide in a room your main concern?',
 particles:'Do you also want to track particles like dust or smoke?',
 magnet:'Are you sensing a magnet or finding compass direction?',
 heading:'Do you want a compass direction?',
 wireless:'Are you trying to pick up a wireless signal?',
 card:'Do you need to read a card or tag held up close?',
 remote:'Is it a signal from a TV-style remote control?',
 radio:'Do you want to listen to radio signals with a computer?',
 touch:'Are you making a button that responds to a finger touching it?',
}
const guides={}
function product(key,name,url,build,why,limit){
 guides[key]={key,name,url:typeof url==='number'?'https://www.adafruit.com/product/'+url:url,build,why,limit}
}
const pi='https://www.raspberrypi.com/products/camera-module-3/'
product('camera','Reolink Argus 3 Pro','https://reolink.com/us/product/argus-3-pro/',false,'A battery camera with built-in night vision. Turn on its spotlights for color.','In darkness without the spotlights, the picture is black and white.')
product('noir','Raspberry Pi Camera Module 3 NoIR',pi,true,'Captures detail at night using invisible infrared light.','Needs a Raspberry Pi and a separate infrared light in darkness. Daytime colors can shift.')
product('day','Raspberry Pi Camera Module 3',pi,true,'Captures ordinary color photos or video in a compact build.','Needs a Raspberry Pi and visible light. Its filter blocks infrared illumination.')
product('speed','Raspberry Pi Global Shutter Camera','https://www.raspberrypi.com/documentation/accessories/global-shutter-camera.html',true,'Captures the frame at once so fast objects keep their shape.','Requires a compatible lens, a Raspberry Pi and enough light for short exposures.')
product('phone','FLIR ONE Pro','https://www.flir.com/products/flir-one-pro/',false,'Shows warm outlines and hot spots on a phone in complete darkness.','Check phone compatibility. The 160 × 120 heat image cannot show fine visual details.')
product('hand','FLIR TG165-X','https://support.flir.com/dsdownload/assets/87501-0101-en-us.html',false,'A handheld 80 × 60 heat map helps locate hot spots without a phone.','Best for inspecting surfaces up close. Distant objects occupy very few pixels.')
product('array','Adafruit MLX90640',4407,true,'Gives a 32 × 24 grid of temperatures that you can monitor continuously.','Enough for broad warm shapes, too coarse for faces or small details.')
product('thermo','Fluke 62 MAX','https://www.fluke.com/en-us/product/temperature-measurement/ir-thermometers/fluke-62-max',false,'Point it at a surface to read one temperature without touching it.','The measured spot grows with distance. Shiny surfaces can give misleading readings.')
product('spot','Melexis MLX90614',1748,true,'Lets a project log the temperature of one surface without contact.','The object must fill the view. Reflections from shiny surfaces affect the reading.')
product('room','Adafruit BME280',2652,true,'Measures air temperature, humidity and pressure in one small board.','Keep it away from hot electronics and direct sun to measure the surrounding air.')
product('air','Airthings View Plus','https://www.airthings.com/en/view-plus',false,'Tracks room temperature, CO₂, fine particles and other indoor air trends.','More equipment than a simple thermometer. This is an indoor monitor.')
product('aranet','Aranet4 HOME','https://aranet.com/attachment/47/Aranet4_User_Manual_WEB.pdf#page=2',false,'Displays indoor CO₂, temperature and humidity without a custom build.','Does not measure smoke particles or identify gas leaks.')
product('co2','Adafruit SCD-41',5190,true,'Adds direct CO₂ measurements to a room monitor you build.','Needs a controller, ventilation around the board and appropriate calibration.')
product('voc','Adafruit SGP40',4829,true,'Tracks changes in airborne chemicals such as fumes from cleaning products.','Gives a relative index. It cannot tell you which chemical is present.')
product('gas','FLIR G-Series','https://www.flir.com/products/flir-g-series/?model=10401-0101',false,'Specialized cameras can reveal escaping methane under suitable conditions.','Professional equipment. Gas type, background and viewing conditions matter. A general thermal camera cannot substitute.')
product('motion','Aqara Motion Sensor P1','https://us.aqara.com/products/motion-sensor-p1',false,'Triggers a smart-home action when a warm body moves through its view.','Needs a compatible hub. Someone sitting still may stop triggering it.')
product('presence','Aqara Presence Sensor FP2','https://www.aqara.com/us/product/presence-sensor-fp2',false,'Uses radar to follow room occupancy and zones without recording images.','Needs power and room setup. Moving objects can cause unwanted detections.')
product('pir','Adafruit PIR motion sensor',189,true,'A simple signal tells your project when a person or animal moves past.','Does not measure distance or reliably detect someone sitting still.')
product('stay','Adafruit STHS34PF80',6426,true,'Detects body heat and motion without a camera, even when someone pauses.','Room temperature, mounting and the size of the warm target affect detection.')
product('radar','TI IWRL6432BOOST','https://www.ti.com/tool/IWRL6432BOOST',true,'A radar development board for measuring presence, movement and range in darkness.','Requires radar software and tuning. This development kit takes work to set up.')
product('open','Aqara Door and Window Sensor','https://www.aqara.com/en/product/door-and-window-sensor',false,'Reports opening and closing as a magnet moves away from the frame.','Requires a compatible hub and space to align both pieces.')
product('contact','Adafruit magnetic contact switch',375,true,'Gives a controller a simple open or closed signal without needing light.','Align the magnet and wired switch closely when the door is shut.')
product('beam','Adafruit 5 mm break beam',2168,true,'Detects an object blocking a narrow invisible beam. Useful for counting passes.','Mount both ends facing each other up to 50 cm apart. Direct sunlight can interfere.')
product('short','Adafruit VL53L4CD',5396,true,'Measures very small gaps and nearby objects from one side.','Its quoted range ends around 1.3 m. Check performance on your target.')
product('range','Adafruit VL53L1X',3967,true,'Measures changing distance from one side or signals when an object comes close.','Up to 4 m in favorable conditions. Bright sun and dark targets shorten the range.')
product('bosch','Bosch GLM 20','https://www.bosch-professional.com/ge/en/products/glm-20-0601072E00',false,'A handheld meter for checking room dimensions and distances up to 20 m.','Designed for aimed measurements. It does not send readings to a controller.')
product('lux','Extech LT300','https://www.flir.com/globalassets/imported-assets/document/extech-catalog-41.pdf#page=101',false,'Read brightness directly in lux to compare lighting across a space.','Measures light falling on its probe. It cannot identify colors.')
product('ambient','Adafruit VEML7700',4162,true,'Logs brightness in lux or helps automate a lamp as daylight changes.','Needs a controller. A tinted cover changes the reading.')
product('rgb','Adafruit TCS34725',1334,true,'Its built-in white light helps compare the colors of nearby objects.','Keep distance and lighting consistent. Glossy surfaces can reflect the lamp.')
product('spectrum','Adafruit AS7341',4698,true,'Separates light into several color bands for comparing lamps or materials.','Needs controlled lighting and a controller. It does not provide a continuous spectrum.')
product('uvi','Solarmeter Model 6.5','https://www.solarmeter.com/wp-content/uploads/Solarmeter-Model-6.5-UV-Index-01252023.pdf#page=2',false,'Displays the UV index directly for quick comparisons.','Use a different meter if you need power at a specific wavelength.')
product('uv','Adafruit LTR390',4831,true,'Logs changes in ultraviolet and ambient light over time.','Needs code and calibration for quantitative UV readings.')
product('mag','Adafruit LIS3MDL',4479,true,'Measures magnetic fields along three axes for compass projects.','Nearby steel and motors distort readings. Calibrate after installation.')
product('hall','Adafruit US5881LUA',158,true,'Switches when the right pole of a magnet passes nearby.','Check magnet orientation and spacing. It gives no compass direction.')
product('nfc','Adafruit PN532',364,true,'Reads compatible contactless tags held close to the board.','Check tag compatibility. This is a short-range reader.')
product('ir','Vishay TSOP38238',157,true,'Receives commands from common infrared remotes.','Needs a compatible 38 kHz signal and code to decode the command.')
product('sdr','RTL-SDR Blog V4','https://www.rtl-sdr.com/V4/',false,'Turns a computer into a receiver for exploring radio signals.','You need a suitable antenna, drivers and receiver software.')
product('touch','Adafruit AT42QT1010',1374,true,'Acts like a button without moving parts.','Needs a power supply and a connection to the device it controls.')
Object.assign(prompts,{
 leak:'Are you trying to find a leak that’s invisible to the eye?',
 manual:'Will you be there to take readings by hand?',
 fixed:'Should it stay in one place and run unattended?',
 tag:'Does the object carry a small magnet?',
 readout:'Do you want to see a number directly on the device?',
 sunlight:'Could bright sunlight shine directly on the sensor?',
 fine:'Do you need to tell apart very similar shades?',
})
function advise(a,more=false){
 const yes=k=>a[k]>0, no=k=>a[k]<0
 const ask=(...keys)=>keys.find(k=>k&&!(k in a))
 let task,required,extra=[],note='',opts=[]
 const offer=(id,score,when='')=>opts.push({...guides[id],score,when})
 const choose=(name,requiredKeys,extraKeys=[])=>{task=name;required=requiredKeys;extra=extraKeys}
 let q=ask('picture')
 if(q)return {q}
 if(yes('picture')){
  q=ask('night','heat',no('night')&&no('heat')&&'leak',yes('leak')&&'methane')
  if(q)return {q}
  if(yes('leak')&&!yes('methane'))return {task:'Leak detection',note:'The material matters. A camera for methane may miss other gases. Identify the substance before choosing a detector.',opts:[]}
  if(yes('methane'))choose('Gas imaging',[])
  else if(yes('heat'))choose('Heat maps',['glass',!yes('glass')&&'build',!yes('glass')&&'phone'],['fixed','detail'])
  else choose('Cameras',[!no('night')&&'dark',!no('night')&&'allow',!no('night')&&'glass','detail','build'],[no('night')&&'fast','outside'])
 }else{
  for(const key of ['presence','temperature','light','airQuality','magnet','wireless','touch']){
   if(!(key in a))return {q:key}
   if(!yes(key))continue
   if(key==='presence'){
    q=ask('distance',!yes('distance')&&'door',!yes('distance')&&!yes('door')&&'cross')
    if(q)return {q}
    if(yes('distance'))choose('Distance',['far',!yes('far')&&'close','continuous','build'],['sunlight',!yes('continuous')&&'manual'])
    else if(yes('door'))choose('Door state',['build'],['tag'])
    else if(yes('cross'))choose('Counting passes',['gap','build'],['sunlight','close'])
    else choose('Motion and presence',['still','outside','build'],yes('outside')?[]:['zone'])
   }else if(key==='temperature'){
    if(ask('air'))return {q:'air'}
    if(yes('air'))choose('Room temperature',['build'],['readout','particles'])
    else choose('Surface temperature',['spot','glass',!yes('glass')&&'build'],yes('spot')?['manual']:['phone'])
   }else if(key==='light'){
    if(ask('uv',!yes('uv')&&'color'))return {q:ask('uv',!yes('uv')&&'color')}
    if(yes('uv'))choose('UV light',['build'],['readout'])
    else if(yes('color'))choose('Color',['object','build'],['fine'])
    else if(a.uv===0&&a.color===0)choose('Measuring light',['build'])
    else choose('Brightness',['build'],['readout','fixed'])
   }else if(key==='airQuality'){
    if(ask('methane'))return {q:'methane'}
    if(yes('methane'))choose('Gas imaging',[])
    else choose('Indoor air',['co2','particles','build'],['readout'])
   }else if(key==='magnet')choose('Magnetic sensing',['heading','build'],yes('heading')?[]:['door'])
   else if(key==='wireless'){
    if(ask('card',!yes('card')&&'remote',!yes('card')&&!yes('remote')&&'radio'))return {q:ask('card',!yes('card')&&'remote',!yes('card')&&!yes('remote')&&'radio')}
    if(yes('card')||yes('remote')||yes('radio'))choose('Wireless signals',['build'])
   }else choose('Touch sensing',['build'])
   break
  }
 }
 if(!task)return {task:'More clues needed',opts:[],note:'I haven’t identified the task yet. Go back to change a clue or try the full detector finder.'}
 q=ask(...required,...(more?extra:[]))
 if(q)return {q}
 const v=k=>a[k]||0
 switch(task){
  case 'Cameras':{
   const unlit=yes('dark')&&no('allow')
   if(!unlit){
    offer('camera',5+v('night')+v('outside'),yes('glass')?'Place the camera outside the window.':'')
    if(!no('night'))offer('noir',3+3*v('night')-v('outside'),yes('outside')?'Add a weatherproof housing.':'')
    if(no('night')){offer('day',6+v('detail'));offer('speed',3+5*v('fast'))}
   }
   if(!no('night')&&!yes('glass')&&(unlit||(!yes('detail')&&!no('heat')))){
    offer('phone',3+2*v('dark')-v('detail'),'For warm outlines only.')
    offer('array',2+2*v('dark')-v('detail'),'For warm outlines only.')
   }
   if(unlit)note=yes('detail')?'Fine markings need reflected light. These alternatives show only heat patterns.':'With no light, these options show heat patterns. They need a temperature difference.'
   if(!no('night')&&!yes('dark')&&no('allow'))note='These cameras need enough existing light. Disable built-in lighting if it is not permitted.'
   if(!unlit&&yes('dark')&&a.allow===0)note='For fine detail in complete darkness, plan for an infrared light. A heat image alone won’t show markings.'
   if(yes('glass'))note=unlit?'Ordinary glass blocks thermal imaging. Move the sensor outside or add light outside the window.':'Keep infrared lights outside the window to avoid glare. Thermal cameras see the glass surface.'
   break
  }
  case 'Heat maps':
  case 'Surface temperature':
   if(yes('glass')){note='These sensors would measure the window itself. Move the sensor to the same side of the glass as the target.';break}
   if(task==='Surface temperature'&&!no('spot')){
    offer('thermo',6+v('manual'));offer('spot',6-v('manual'))
    offer('hand',2,'If a temperature map would help.')
   }else{
    offer('hand',5-3*v('phone')-v('fixed'))
    if(a.phone!==-1)offer('phone',5+3*v('phone')+v('detail')-v('fixed'))
    offer('array',4+3*v('fixed')-v('detail'))
   }
   break
  case 'Room temperature':offer('room',5);offer('aranet',4+v('readout'));offer('air',3+3*v('particles'));break
  case 'Door state':offer('open',6);offer('contact',5);if(yes('tag'))offer('hall',4);break
  case 'Counting passes':
   if(!no('gap'))offer('beam',6+v('gap')-3*v('sunlight'))
   offer('range',4-v('close'));if(!no('close'))offer('short',3+3*v('close'))
   note='These detect crossings. To count reliably, allow for objects that stop or pass together.'
   break
  case 'Motion and presence':
   if(yes('outside')){
    offer('radar',4,'Needs weather protection and field testing.')
    if(!yes('still'))offer('outdoor',6)
    note='Outdoor conditions change detection range. Check the enclosure and coverage before installation.'
   }else{
    offer('presence',5+3*v('still')+3*v('zone'));offer('stay',4+2*v('still')-v('zone'))
    if(!yes('still')&&!yes('zone')){offer('motion',6);offer('pir',5)}
    if(!no('build'))offer('radar',2+2*v('zone'))
   }break
  case 'Distance':
   if(!yes('continuous'))offer('bosch',5+v('manual'),yes('close')?'Minimum distance is 15 cm.':'')
   if(!yes('far')){
    offer('range',5+v('continuous')-v('close')-v('sunlight'))
    if(!no('close'))offer('short',4+3*v('close')+v('continuous')-v('sunlight'))
   }
   if(!yes('close'))offer('radar',1+2*v('continuous')+2*v('sunlight'),'Confirm range with the intended target.')
   if(yes('far'))note='Check your maximum distance. A room measurement and continuous tracking need different equipment.'
   break
  case 'Measuring light':
   note='The choice depends on whether you want brightness, color or ultraviolet light.'
   offer(yes('build')?'ambient':'lux',5);offer('spectrum',4);offer(yes('build')?'uv':'uvi',3);break
  case 'Brightness':offer('lux',5+2*v('readout'));offer('ambient',5+2*v('fixed'));break
  case 'Color':offer('rgb',5+2*v('object')-v('fine'));offer('spectrum',5-v('object')+2*v('fine'));break
  case 'UV light':offer('uvi',5+v('readout'));offer('uv',5-v('readout'));break
  case 'Indoor air':
   if(!yes('co2')&&!yes('particles')){note='These compare indoor air trends. They cannot identify an unknown gas.';offer('voc',4)}
   offer('air',4+4*v('particles')+v('readout'))
   if(!no('co2')&&!yes('particles')){offer('aranet',6+v('readout'));offer('co2',6-v('readout'))}
   if(yes('co2')&&yes('particles'))note='For both CO₂ and particles, look for a monitor that measures them separately.'
   break
  case 'Gas imaging':offer('gas',6);break
  case 'Magnetic sensing':
   if(!yes('heading')){offer('hall',5);offer('contact',4+2*v('door'));if(yes('door'))offer('open',5)}
   if(!no('heading')||!yes('door'))offer('mag',3+4*v('heading'))
   break
  case 'Wireless signals':offer(yes('card')?'nfc':yes('remote')?'ir':'sdr',5);break
  case 'Touch sensing':offer('touch',5);break
 }
 for(const r of opts)r.score+=(r.build?1:-1)*3*v('build')
 opts.sort((a,b)=>b.score-a.score)
 if(no('build')&&opts.length&&opts.every(r=>r.build))note+=(note?' ':'')+'The options I found need electronics work. Look for a finished device using the same sensing method.'
 return {task,opts:opts.slice(0,3),note,extra:!!ask(...extra)}
}
product('outdoor','Philips Hue Outdoor Motion Sensor','https://www.philips-hue.com/en-us/p/hue-outdoor-motion-sensor/046677570989',false,'Triggers outdoor lighting when someone walks past, even at night.','Requires a Hue Bridge. It detects movement, so it can miss a person who stays still.')
