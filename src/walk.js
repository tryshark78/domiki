// Coordinates use the same centimetres as the editor. Positive yaw turns right.
const storeyHeight=330,walkRise=storeyHeight/floors[0].treads.length
const bodyRadius=17
let walker=null,barriers,lookDrag,joystick,walkFrame,lastMove,lockHeld=false,noticeTimer
const pressed=new Set()
const levelAt=p=>p.level===2?(p.y<storeyHeight/2?0:1):p.level
const inside=(x,z,[a,b,w,d])=>x>=a&&x<=a+w&&z>=b&&z<=b+d
const clampWalk=(n,a,b)=>Math.max(a,Math.min(n,b))
function walkBlocks(){
 const layers=floors.map(f=>{
  const walls=[...f.partitions]
  for(const room of f.rooms)for(const item of house[room.id].items){
   if(item.lift>=240)continue
   walls.push({...item,x:room.x+item.x,z:room.z+item.z})
  }
  return walls
 })
 layers[0].push([359,651,234,106],[359,751,331,6])
 layers[1].push([359,624,331,33],[359,751,331,6])
 // The two flights overlap in plan with the floor above. Switch collision layers
 // only through the lower and upper landings, never through the rail.
 layers.push([[359,651,234,6],[359,751,331,6],[489,525,201,15],[359,624,3,33]])
 return layers
}
function touchesBody(barrier,x,z){
 const [u,v]=localPoint(barrier,x,z)
 const dx=Math.max(0,Math.abs(u)-barrier.w/2),dz=Math.max(0,Math.abs(v)-barrier.d/2)
 return dx*dx+dz*dz<bodyRadius**2
}
function clearWalk(x,z,level,feet=0,head=180){
 if(x<bodyRadius||x>690-bodyRadius||z<bodyRadius||z>1172-bodyRadius)return false
 for(const d of walkDoors){
  if(d.level===level&&leafDistance(x,z,d)<bodyRadius+2)return false
 }
 for(const barrier of barriers[level]){
  if(!Array.isArray(barrier)){
   if(barrier.lift>=head||(barrier.lift||0)+barrier.h<=Math.max(10,feet))continue
   if(touchesBody(barrier,x,z))return false
   continue
  }
  const [a,b,w,d]=barrier
  const dx=x-clampWalk(x,a,a+w),dz=z-clampWalk(z,b,b+d)
  if(dx*dx+dz*dz<bodyRadius**2)return false
 }
 return true
}
function stairHeight(x,z){
 const step=x>=593?4+5*(.5+Math.atan2(z-654,x-593)/Math.PI)
  :z<654?(x-489)/26:9+(593-x)/26
 return clampWalk(step*walkRise,0,storeyHeight)
}
function moveAxis(x,z){
 let level=walker.level
 if(level===0&&x>=489&&z>=540&&z<651)level=2
 else if(level===1&&x>=359&&z>=657&&z<751)level=2
 else if(level===2){
  if(x<489&&z<654)level=0
  else if(x<359&&z>=654)level=1
 }
 if(!clearWalk(x,z,level,walker.air||0,eyeHeight()+20))return
 Object.assign(walker,{x,z,level,y:level===2?stairHeight(x,z):storeyHeight*level})
}
function walkBy(dx,dz){
 const count=Math.ceil(Math.hypot(dx,dz)/4)
 for(let i=0;i<count;i++){
  moveAxis(walker.x+dx/count,walker.z)
  moveAxis(walker.x,walker.z+dz/count)
 }
}
function spawnWalk(level,room){
 const hall=floors[level].rooms[0]
 if(!room)room=hall
 const starts={
  1:[349,1100,328,540],2:[432,595,630,595],
  3:[167,857,80,1130],4:[167,668,22,650],5:[330,470,350,10],6:[472,853,610,1100],
  7:[304,401,395,742],8:[314,292,558,34],9:[408,814,528,1014],
  10:[300,925,103,1120],11:[185,684,25,516],12:[181,401,73,55]
 }
 const [sx,sz,tx,tz]=starts[room.id]
 if(room.id===2)room=hall
 let best=Infinity,spot
 function candidate(x,z){
  const distance=(x-sx)**2+(z-sz)**2
  if(distance>=best||!room.parts.some(rect=>inside(x,z,rect))||!clearWalk(x,z,level))return
  best=distance
  const heading=Math.atan2(tx-x,z-tz)
  spot={x,z,y:level*storeyHeight,level,heading,pitch:room.id===9?-.5:room.id===7?-.31:-.18}
 }
 candidate(sx,sz)
 if(!spot)for(const [a,b,w,d] of room.parts){
  for(let x=a+2;x<a+w;x+=5)for(let z=b+2;z<b+d;z+=5)candidate(x,z)
 }
 return spot
}
function walkNotice(text){
 clearTimeout(noticeTimer)
 $('tourNotice').textContent=text
 noticeTimer=setTimeout(()=>$('tourNotice').textContent='',3200)
}
function jumpLevel(level){
 const spot=spawnWalk(level)
 if(!spot){walkNotice('В холле нет свободного места.');return}
 walker=spot
 stopMotion()
 drawWalk()
}
function drawMap(){
 const {x,z,heading}=walker,i=levelAt(walker),f=floors[i]
 const room=f.rooms.find(r=>r.parts.some(a=>inside(x,z,a)))
 const label=walker.level===2?'Лестница':room?room.name+' №'+room.id:'Проём'
 const where=(i+1)+' этаж · '+label
 if($('where').textContent!==where){
  $('where').textContent=where
  $('switchLevel').textContent=i?'На 1 этаж':'На 2 этаж'
 }
 const c=$('map').getContext('2d')
 c.setTransform(1,0,0,1,0,0)
 c.clearRect(0,0,276,452)
 c.setTransform(.36,0,0,.36,14,15)
 c.fillStyle='#efe9dd'
 c.fillRect(0,0,690,1172)
 c.fillStyle='#c1e0cf'
 for(const rect of room?.parts||[])c.fillRect(...rect)
 c.fillStyle='#a8947e'
 for(const r of f.rooms)for(const item of house[r.id].items){
  drawFootprint(c,item,r.x,r.z,1,()=>c.fillRect(0,0,item.w,item.d))
 }
 c.strokeStyle='#917657'
 c.lineWidth=6
 for(const tread of f.planTreads||f.treads){
  c.beginPath()
  for(const [x,z] of tread)c.lineTo(x,z)
  c.closePath()
  c.stroke()
 }
 c.lineWidth=14
 c.strokeStyle=c.fillStyle='#293932'
 c.strokeRect(0,0,690,1172)
 for(const rect of f.partitions)c.fillRect(...rect)
 for(const d of walkDoors){
  if(i!==d.level)continue
  const a=d.base+d.angle
  c.beginPath()
  c.moveTo(d.x,d.z)
  c.lineTo(d.x+d.width*Math.cos(a),d.z+d.width*Math.sin(a))
  c.strokeStyle='#99542a'
  c.lineWidth=12
  c.stroke()
 }
 paintPeers(c,i)
 c.translate(x,z)
 c.rotate(heading)
 c.beginPath()
 c.moveTo(0,0)
 c.arc(0,0,122,-2.16,-.98)
 c.closePath()
 c.fillStyle='#00644b44'
 c.fill()
 c.beginPath()
 c.moveTo(0,-51)
 c.lineTo(34,32)
 c.lineTo(0,19)
 c.lineTo(-34,32)
 c.closePath()
 c.strokeStyle='white'
 c.lineWidth=17
 c.lineJoin='round'
 c.stroke()
 c.fillStyle='#09644f'
 c.fill()
}
function drawWalk(){
 if(!walker)return
 sceneView.tourView(walker)
 promptAction()
 drawMap()
}
function stopMotion(){
 pressed.clear()
 joystick=null
 lookDrag=null
 $('stick').firstChild.style.transform=''
}
let walkDirty=false
function turnWalk(dx,dy){
 walker.heading+=dx
 walker.pitch=clampWalk(walker.pitch-dy,-1.47,1.47)
 walkDirty=true
}
function eyeHeight(){
 if(walker.activity){
  const bob=walker.activity==='run'&&!lessMotion.matches?Math.sin(walker.meters*7)*1.6:0
  return walker.eye+bob
 }
 return 160+(walker.air||0)-(walker.crouch||0)
}
function moveVertical(dt,down){
 const prev=eyeHeight(),target=down?54:0
 const bend=walker.crouch||0,air=walker.air||0
 let support=0,limit=315
 if(walker.level!==2){
  for(const item of barriers[walker.level]){
   if(Array.isArray(item)||!touchesBody(item,walker.x,walker.z))continue
   const top=(item.lift||0)+item.h
   if(top<=Math.max(10,air))support=Math.max(support,top)
   else if(item.lift)limit=Math.min(limit,item.lift)
  }
  if(floors[walker.level].doorways.some(rect=>inside(walker.x,walker.z,rect)))limit=Math.min(limit,207)
 }
 walker.crouch=Math.max(air+180-limit,bend+clampWalk(target-bend,-dt*340,dt*340))
 // Feet follow low objects and fall back to the floor when stepping off.
 const v=walker.speedY||0
 const ceiling=Math.min(44,limit-180+walker.crouch)
 walker.air=clampWalk(air+v*dt-490*dt*dt,support,ceiling)
 walker.support=support
 walker.speedY=walker.air<=support||walker.air>=ceiling?0:v-980*dt
 if(eyeHeight()!==prev)walkDirty=true
}
function walkTick(time){
 if(!walker)return
 const dt=Math.max(0,Math.min(.075,(time-lastMove)/1000))
 lastMove=time
 moveDoors(dt)
 animateFurniture(dt,time)
 stepPeers(dt,time)
 const key=code=>Number(pressed.has(code))
 const down=key('ControlLeft')||key('ControlRight')||key('KeyC')
 if(!walker.activity)moveVertical(dt,down)
 const yaw=key('ArrowRight')-key('ArrowLeft'),pitch=key('ArrowDown')-key('ArrowUp')
 if(yaw||pitch)turnWalk(yaw*dt*1.9,pitch*dt*1.4)
 const x=key('KeyD')-key('KeyA')+(joystick?.x||0)
 const z=key('KeyW')-key('KeyS')-(joystick?.z||0)
 if(!walker.activity&&(x||z)){
  const distance=dt*(down?75:key('ShiftLeft')||key('ShiftRight')?240:138)/Math.max(1,Math.hypot(x,z))
  const s=Math.sin(walker.heading),c=Math.cos(walker.heading)
  walkBy((x*c+z*s)*distance,(x*s-z*c)*distance)
  walkDirty=true
 }
 if(walkDirty){drawWalk();walkDirty=false}
 walkFrame=requestAnimationFrame(walkTick)
}
const viewCanvas=$('model')
function lockMouse(){
 if(!walker||!viewCanvas.requestPointerLock||document.pointerLockElement)return
 try{viewCanvas.requestPointerLock()?.catch(()=>{})}catch{}
}
document.addEventListener('pointerlockchange',()=>{
 if(document.pointerLockElement===viewCanvas){
  if(!walker){document.exitPointerLock();return}
  lockHeld=true
  lookDrag=null
  $('lookHelp').textContent='Мышь — обзор'
 }else if(lockHeld&&walker){
  lockHeld=false
  leaveWalk()
 }
})
document.addEventListener('mousemove',e=>{
 if(walker&&document.pointerLockElement===viewCanvas)turnWalk(e.movementX*.0026,e.movementY*.0026)
})
viewCanvas.addEventListener('pointerdown',e=>{
 if(!walker||e.button!==0||lookDrag||document.pointerLockElement)return
 viewCanvas.setPointerCapture(e.pointerId)
 lookDrag={id:e.pointerId,x:e.clientX,z:e.clientY,moved:false}
})
viewCanvas.addEventListener('pointermove',e=>{
 if(!walker||lookDrag?.id!==e.pointerId||document.pointerLockElement)return
 const dx=e.clientX-lookDrag.x,dy=e.clientY-lookDrag.z
 turnWalk(dx*.005,dy*.005)
 lookDrag.x=e.clientX
 lookDrag.z=e.clientY
 lookDrag.moved=true
})
viewCanvas.addEventListener('pointerup',e=>{
 if(walker&&lookDrag?.id===e.pointerId&&!lookDrag.moved&&e.pointerType==='mouse')lockMouse()
})
viewCanvas.addEventListener('lostpointercapture',()=>{lookDrag=null})
const stick=$('stick')
function steer(e){
 if(!walker||joystick?.id!==e.pointerId)return
 const r=stick.getBoundingClientRect()
 const x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2
 const length=Math.max(34,Math.hypot(x,z))
 joystick.x=x/length
 joystick.z=z/length
 stick.firstChild.style.transform='translate('+joystick.x*34+'px,'+joystick.z*34+'px)'
}
stick.onpointerdown=e=>{
 if(!walker||joystick)return
 stick.setPointerCapture(e.pointerId)
 joystick={id:e.pointerId}
 steer(e)
}
stick.onpointermove=steer
stick.onlostpointercapture=()=>{joystick=null;stick.firstChild.style.transform=''}
function enterWalk(e){
 if(walker||drag||!sceneView)return
 if(!persona){openAccount();return}
 resetWalkDoors()
 barriers=walkBlocks()
 const level=floor.number-1
 walker=spawnWalk(level,activeRoom)
 if(!walker){
  walker=spawnWalk(level)
  if(!walker){$('guide').textContent='Нет места для прогулки. Освободи проход в комнате.';return}
  walkNotice('В комнате тесно. Начинаем в холле.')
 }
 $('tour').hidden=false
 document.body.classList.add('walking')
 $('drawing').hidden=true
 viewCanvas.hidden=false
 viewCanvas.setAttribute('aria-label','Прогулка по дому. WASD для ходьбы, Shift для бега, Ctrl или C для приседания, пробел для прыжка, стрелки для обзора, E для действия с предметом под прицелом, Escape для выхода.')
 $('lookHelp').textContent='Тяни для обзора · Клик для захвата мыши'
 $('leave').focus({preventScroll:true})
 if(e.pointerType==='mouse'||(!e.pointerType&&matchMedia('(pointer:fine)').matches))lockMouse()
 sceneView.startTour()
 beginSession()
 drawWalk()
 lastMove=performance.now()
 walkFrame=requestAnimationFrame(walkTick)
}
function leaveWalk(){
 if(!walker)return
 endSession()
 resetActions()
 walker=null
 walkDoors=[]
 lockHeld=false
 cancelAnimationFrame(walkFrame)
 if(document.pointerLockElement===viewCanvas)document.exitPointerLock()
 stopMotion()
 document.body.classList.remove('walking')
 $('tour').hidden=true
 $('tourNotice').textContent=''
 viewCanvas.setAttribute('aria-label','Объёмная модель. '+$('heading').textContent)
 sceneView.setView()
 mode(plan)
 $('walk').focus({preventScroll:true})
}
window.addEventListener('keydown',e=>{
 if(!walker||e.altKey||e.metaKey)return
 if(e.code==='Space'){
  e.preventDefault()
  if(!walker.activity&&!e.repeat&&!walker.speedY&&(walker.air||0)===(walker.support||0)&&(walker.air||0)<42)walker.speedY=286
  return
 }
 if(e.key==='Escape'){leaveWalk();return}
 if(e.code==='KeyE'||/^[eу]$/i.test(e.key)){
  e.preventDefault()
  if(!e.repeat)interact()
  return
 }
 if(e.code==='Digit1'||e.code==='Digit2'){
  if(!e.repeat)jumpLevel(e.code==='Digit1'?0:1)
  return
 }
 if(/^(Key[WASDC]|Arrow(Up|Down|Left|Right)|(Control|Shift)(Left|Right))$/.test(e.code)){
  e.preventDefault()
  pressed.add(e.code)
 }
})
window.addEventListener('keyup',e=>pressed.delete(e.code))
window.addEventListener('blur',stopMotion)
document.addEventListener('visibilitychange',stopMotion)
$('useDoor').onclick=interact
$('leave').onclick=leaveWalk
$('walk').onclick=enterWalk
$('switchLevel').onclick=()=>jumpLevel(1-levelAt(walker))
