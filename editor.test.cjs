// Run after node build.cjs. Local page only. No Firebase calls or account needed.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
const fs=require('node:fs')
const assert=require('node:assert/strict')
const http=require('node:http')
const page=fs.readFileSync('docs/index.html','utf8').replace('\ninitSocial()',`
window.qa={
 open:n=>openView(floors[n>6?1:0],allRooms.find(r=>r.id===n)),
 add:id=>addToRoom(id),current,read:()=>house,
 check:()=>{
  const room=allRooms.find(r=>r.id===5)
  for(const id of types.keys()){
   if(id==='door')continue
   const item=locate(piece(id,'sample'),room,[])
   if(!item||problem(room,item,[]))throw Error('No position for '+id)
   const loaded=readPiece(item,new Set())
   if(!loaded||problem(room,loaded,[]))throw Error('Load failed '+id)
  }
  const screen={...piece('plasma','screen'),x:0,z:0}
  const low=piece('lowboard','table')
  if(problem(room,screen,[low])||!problem(room,{...screen,lift:20},[low]))throw Error('TV mount')
  if(!problem(room,{...screen,x:240},[]))throw Error('glass')
  const a={...piece('desk','p'),q:.5,x:40,z:40}
  if(!intersects(a,{...a,id:'b',x:65,z:65})||intersects(a,{...a,id:'b',x:90,z:90}))throw Error('angles')
  return types.size
 },
 furniture:()=>{
  house[5].items=[
   ['closet',40,0],['side',135,0],['treadmill',450,0],['media',200,0],
   ['oneDoor',570,0],['office',60,250],['plasma',540,518,2]
  ].map(([type,x,z,q=0])=>({...piece(type,'fixture'+type),x,z,q}))
 },
 player:()=>({x:walker.x,z:walker.z,activity:walker.activity,meters:walker.meters,eye:eyeHeight()}),
 bedroom:()=>{
  Object.assign(walker,{level:1,y:330,x:428,z:847,heading:Math.PI/2,pitch:-.87})
  drawWalk()
 },
 tour:()=>{
  const slot=slots.find(s=>s.id===5)
  house.doors[5]=fitDoor(piece('door','door5'),slot)
  resetWalkDoors();barriers=walkBlocks()
  walker={x:345,y:0,z:1110,heading:Math.PI,pitch:0,level:0}
  document.body.classList.add('walking');$('tour').hidden=false
  sceneView.startTour();drawWalk()
 },
 pose:(heading,pitch=0,x=345,z=1140)=>{
  Object.assign(walker,{heading,pitch,x,z})
  drawWalk()
  return sceneView.aimedAction()?.door?.id
 },
 door:()=>walkDoors.find(d=>d.id==='front').target,
 step:()=>{moveDoors(.5);drawWalk()},
 tick:(ms)=>{lastMove=0;walkTick(ms);cancelAnimationFrame(walkFrame);return [eyeHeight(),walker.x,walker.z]},
 leave:leaveWalk
}`)
const server=http.createServer((req,res)=>{res.setHeader('content-type','text/html;charset=UTF-8');res.end(page)})
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 const errors=[]
 try{
  await new Promise(resolve=>server.listen(8318,'127.0.0.1',resolve))
  const p=await b.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
  p.setDefaultTimeout(7500)
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  const shot=id=>p.screenshot({path:'design/shots/'+id+'.png'})
  fs.mkdirSync('design/shots',{recursive:true})
  await p.goto('http://127.0.0.1:8318')
  await p.waitForFunction(()=>window.qa)
  assert.equal(await p.evaluate(()=>qa.check()),137)
  await p.evaluate(()=>qa.open(5))
  await p.fill('#lookup','дорожка')
  await p.click('[data-type=treadmill]')
  await p.click('#commit')
  const item=()=>p.evaluate(()=>qa.current())
  assert.equal((await item()).type,'treadmill')
  for(const [width,height] of [[390,844],[768,1024],[1440,900]]){
   await p.setViewportSize({width,height})
   await p.evaluate(()=>window.scrollTo(0,0))
   await p.waitForTimeout(250)
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   await shot('ring-'+width)
  }
  const spin=async()=>{
   const r=await p.locator('#gizmo').boundingBox(),h=await p.locator('#grip').boundingBox()
   const x=r.x+r.width/2,y=r.y+r.height/2
   const a=Math.atan2(h.y+h.height/2-y,h.x+h.width/2-x)
   await p.mouse.move(h.x+h.width/2,h.y+h.height/2)
   await p.mouse.down()
   await p.mouse.move(x+Math.cos(a-Math.PI/4)*r.width*.46,y+Math.sin(a-Math.PI/4)*r.width*.46,{steps:4})
   await p.mouse.up()
  }
  await p.focus('#grip')
  await p.keyboard.press('ArrowLeft')
  assert.equal(Math.round((await item()).q*90),1)
  await p.keyboard.press('ArrowRight')
  await spin()
  assert.equal((await item()).q,.5)
  await p.click('#flat')
  await spin()
  assert.equal((await item()).q,1)
  await p.click('#undo')
  assert.equal(await p.evaluate(()=>qa.read()[5].items[0].q),.5)
  await p.evaluate(()=>qa.add('plasma'))
  await p.fill('#sdiagonal','65')
  await p.fill('#slift','103')
  await shot('tv')
  await p.click('#commit')
  assert.equal((await item()).w,144)
  assert.equal((await item()).h,81)
  assert.equal((await item()).lift,103)
  await p.selectOption('#wallSide','3')
  await p.click('#editor form button')
  assert.equal((await item()).q,3)
  await p.click('#volume')
  for(const id of ['pipes','sections','panelRad','socket','socket2','socket3','oneDoor','squareBath']){
   await p.evaluate(id=>qa.add(id),id)
   await p.click('#commit')
   assert.equal((await item()).type,id)
  }
  await p.reload()
  await p.waitForFunction(()=>window.qa)
  const saved=await p.evaluate(()=>qa.read()[5].items)
  assert.equal(saved.length,10)
  assert.equal(saved[0].q,.5)
  assert.equal(saved[1].diagonal,65)
  await p.evaluate(()=>qa.open(5))
  await p.fill('#lookup','батарея')
  await shot('heating')
  await p.evaluate(()=>qa.open(9))
  await p.evaluate(()=>qa.tour())
  const pose=(...args)=>p.evaluate(a=>qa.pose(...a),args)
  for(const yaw of [0,Math.PI/2,-Math.PI/2]){
   assert.equal(await pose(yaw),undefined)
   await p.keyboard.press('e')
   assert.equal(await p.evaluate(()=>qa.door()),0)
  }
  assert.equal(await pose(Math.PI,1.43),undefined)
  assert.equal(await pose(0,0,328,600),5)
  assert.equal(await pose(Math.PI,0,328,600),undefined)
  assert.equal(await pose(0,0,350,68),'glass')
  assert.equal(await pose(0,0,350,200),undefined)
  assert.equal(await pose(Math.PI,0,345,1080),'front')
  await shot('aim')
  await p.keyboard.press('e')
  assert.ok(await p.evaluate(()=>qa.door()))
  await p.evaluate(()=>qa.step())
  assert.equal(await pose(Math.PI),undefined)
  assert.equal(await pose(-2.39,0,345,1140),'front')
  const tick=()=>p.evaluate(()=>qa.tick(75))
  await p.keyboard.down('Control')
  await tick();await tick()
  assert.equal((await tick())[0],106)
  await p.keyboard.up('Control')
  await tick();await tick();await tick()
  await p.keyboard.press('Space')
  assert.ok((await tick())[0]>160)
  for(let i=0;i<8;i++)await tick()
  assert.equal((await tick())[0],160)
  await pose(0,0,345,1100)
  await p.keyboard.down('w')
  const walk=1100-(await tick())[2]
  await p.keyboard.down('Shift')
  const run=1100-walk-(await tick())[2]
  assert.ok(run>walk&&walk>0)
  await p.keyboard.up('Shift');await p.keyboard.up('w')
  await p.evaluate(()=>{qa.leave();qa.open(5);qa.furniture();qa.tour()})
  const prompt=()=>p.innerText('#doorAction')
  const use=async()=>{await p.keyboard.press('e');await tick()}
  const player=()=>p.evaluate(()=>qa.player())
  await pose(0,-.55,62,149)
  assert.equal(await prompt(),'Открыть шкафчик')
  await use()
  assert.equal(await prompt(),'Закрыть шкафчик')
  await shot('open-cabinet')
  await use()
  await pose(0,-.92,155,134)
  assert.equal(await prompt(),'Выдвинуть ящик')
  await use()
  assert.equal(await prompt(),'Задвинуть ящик')
  await use()
  await pose(0,-.38,280,145)
  assert.equal(await prompt(),'Включить телевизор')
  await use()
  assert.equal(await prompt(),'Выключить телевизор')
  for(const [width,height] of [[390,844],[768,1024],[1440,900]]){
   await p.setViewportSize({width,height})
   await pose(0,-.38,280,145)
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   await shot('watch-'+width)
  }
  await use()
  await pose(Math.PI,-.28,598,395)
  assert.equal(await prompt(),'Включить телевизор')
  await use()
  assert.equal(await prompt(),'Выключить телевизор')
  await pose(0,-.88,493,235)
  assert.equal(await prompt(),'Бежать на дорожке')
  await use()
  assert.equal((await player()).activity,'run')
  for(let i=0;i<6;i++)await tick()
  assert.ok((await player()).meters>1)
  for(const [width,height] of [[390,844],[768,1024],[1440,900]]){
   await p.setViewportSize({width,height})
   await tick()
   assert.ok(await p.isHidden('#stick'))
   assert.equal(await p.isVisible('#faster'),width>750)
   await shot('running-'+width)
  }
  await use()
  assert.equal((await player()).z,235)
  await pose(0,-.78,93,386)
  assert.equal(await prompt(),'Сесть')
  await p.click('#useDoor')
  assert.equal((await player()).activity,'sit')
  await use()
  await p.evaluate(()=>qa.bedroom())
  assert.equal(await prompt(),'Лечь')
  await use()
  assert.equal((await player()).activity,'lie')
  assert.equal((await player()).eye,97)
  await shot('lying')
  await use()
  assert.equal((await player()).x,428)
  await p.evaluate(()=>qa.leave())
  await p.evaluate(()=>qa.add('side'))
  await shot('drawer')
  await p.click('#step')
  await shot('drawer-turn')
  assert.deepEqual(errors,[])
  console.log('137 models, placement, persistence, aiming, movement and furniture interactions passed')
 }finally{server.close();await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})