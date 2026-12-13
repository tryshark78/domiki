// Coordinates are in the unscaled model. The pivot itself rotates in world
// proportions, so resizing a cabinet never stretches an open door.
function cabinetBuilder(T,group,p,box,rod){
 const oak='wood:'+p.id+':1',wood='wood:'+p.id+':0.66',metal='accent:'+p.id
 return function cabinet(x,y,front,w,h,d,cols,rows,finish=oak,handle=metal){
  const back=front-d,u=w/cols,v=h/rows
  const depthLimit=types.get(p.type).d/2-(p.type==='sliding'?7.6:4.6)
  front=Math.min(front,depthLimit)
  d=front-back
  const sliding=p.type==='sliding',drawer=rows>1||['vanity','console','daybed'].includes(p.type)
  const shell=(X,Y,Z,W,H,D)=>box(group,X,Y,Z,W,H,D,wood)
  shell(x,y+h/2,back+1,w,h,2)
  for(const Y of [y+1,y+h-1])shell(x,Y,front-d/2+1,w,2,d-2)
  for(let i=0;i<=cols;i++){
   const X=x-w/2+i*u+(i===0?1:i===cols?-1:0)
   shell(X,y+h/2,front-d/2+1,2,h-4,d-2)
  }
  if(!drawer){
   const count=Math.ceil(h/42)
   for(let j=1;j<count;j++)shell(x,y+j*h/count,front-d/2,w-4,2,d-4)
  }
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
   const cx=x-w/2+(i+.5)*u,cy=y+(j+.5)*v
   const sign=i%2||p.type==='oneDoor'?1:-1
   const mount=new T.Group(),pivot=new T.Group(),panel=new T.Group()
   const hinge=drawer||sliding?0:sign*(u/2-.6)
   const z=front+1+(sliding&&i?3:0)
   mount.position.set(cx+hinge,cy,z)
   const ratio=group.scale.x/group.scale.z
   mount.scale.z=ratio
   panel.scale.z=1/ratio
   panel.position.x=-hinge
   group.add(mount)
   mount.add(pivot)
   pivot.add(panel)
   const part=(...args)=>box(panel,...args)
   part(0,0,0,u-1.2,v-1.2,2,finish,.45)
   if(drawer){
    part(0,v*.18,1.8,u*.38,1.7,1.6,handle,.6)
    part(0,3-v/2,-d/2,u-6,1.5,d-4,oak)
    for(const s of [-1,1])part(s*(u/2-3.8),-v*.09,-d/2,1.5,v*.6,d-4,oak)
    part(0,-v*.09,3-d,u-6,v*.6,1.5,oak)
   }else{
    if(p.type==='locker'){
     for(let Y=12-v/2;Y<v/2-8;Y+=6)part(0,Y,1.5,u-13,3,2,metal,.8).rotation.x=.28
    }
    if((p.type==='triple'||sliding)&&i===1)part(0,0,1.3,u-6,v-16,.8,'#aec2c8')
    if(p.type==='armoire')for(const Y of [-52,39])part(0,Y,1.3,u-14,73,.8,wood)
    const knob=-sign*(u/2-6)
    if(p.type==='oneDoor')rod(panel,knob,-9,2,2,2.4,metal).rotation.x=Math.PI/2
    else part(knob,0,2.5,2,Math.min(18,v*.3),2,handle,.5)
   }
   const action={label:drawer?'Выдвинуть ящик':'Открыть шкафчик',undo:drawer?'Задвинуть ящик':'Закрыть шкафчик',
    progress:0,on:false,move(t){
     if(drawer)mount.position.z=z+d*.7*t
     else if(sliding)mount.position.x=cx-sign*(u-6)*t
     else pivot.rotation.y=sign*t*1.52
    }}
   pivot.userData.action=action
   if(!group.userData.fronts)group.userData.fronts=[]
   if(sliding&&i){
    const partner=group.userData.fronts[0].action
    action.partner=partner
    partner.partner=action
   }
   group.userData.fronts.push({action,cx,cy,front,back,u,v})
  }
 }
}

// A shared canvas plays an original landscape loop on powered screens.
function makeBroadcast(T){
 const canvas=document.createElement('canvas')
 canvas.width=512
 canvas.height=288
 const ctx=canvas.getContext('2d')
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 const material=new T.MeshBasicMaterial({map})
 let last=-Infinity
 function frame(time){
  if(time-last<65)return false
  last=time
  const t=lessMotion.matches?0:time/1000
  const sky=ctx.createLinearGradient(0,0,0,195)
  sky.addColorStop(0,'#366ea4')
  sky.addColorStop(.64,'#ffb687')
  sky.addColorStop(1,'#ffdd9b')
  ctx.fillStyle=sky
  ctx.fillRect(0,0,512,200)
  ctx.fillStyle='#ffedb2'
  ctx.beginPath()
  ctx.arc(325,126+8*Math.sin(t*.3),43,0,Math.PI*2)
  ctx.fill()
  for(let i=0;i<2;i++){
   ctx.fillStyle=i?'#324d67':'#816886'
   ctx.beginPath()
   ctx.moveTo(0,197)
   for(let x=0;x<=525;x+=25)ctx.lineTo(x,122+i*34+Math.sin(x*.027+i)*21+Math.cos(x*.054)*10)
   ctx.lineTo(525,197)
   ctx.fill()
  }
  ctx.fillStyle='#286883'
  ctx.fillRect(0,190,512,98)
  for(let i=0;i<45;i++){
   ctx.fillStyle=i%3?'#5496ab':'#ffa979'
   ctx.fillRect((i*149+13*t)%570-58,193+(i*29)%96,15+i,2)
  }
  const boat=(t*19+170)%640-60
  ctx.fillStyle='#fff4d9'
  ctx.beginPath()
  ctx.moveTo(boat,215)
  ctx.lineTo(boat,141)
  ctx.lineTo(boat-43,215)
  ctx.fill()
  ctx.fillStyle='#1f3141'
  ctx.fillRect(boat-51,219,72,8)
  map.needsUpdate=true
  return true
 }
 return {material,frame}
}

const bedHeights={bed:55,single:50,platform:36,canopy:50,padded:50,daybed:47,bunk:46,loftBed:182,houseBed:35}
const seatHeights={high:75,highBack:80,office:52,gamer:52,tub:43,pouf:42,bench:48,stool:45,rocker:51,lounge:45,wing:45,recliner:45}
function furnitureAction(group,item,point,broadcast){
 const type=item.type,model=types.get(type)
 const {x,y,z}=group.position,angle=angleOf(item),s=Math.sin(angle),c=Math.cos(angle)
 const localX=((point.x-x)*c-(point.z-z)*s)/group.scale.x
 const localY=(point.y-y)/group.scale.y
 const localZ=((point.z-z)*c+(point.x-x)*s)/group.scale.z
 if(group.userData.fronts){
  // Aim into a compartment to close it even when its open leaf is edge-on.
  for(const f of group.userData.fronts){
   if(Math.abs(localX-f.cx)>f.u/2||Math.abs(localY-f.cy)>f.v/2)continue
   if(localZ>=f.front-.5||f.action.on&&localZ>f.back+.5)return f.action
  }
  if(!['media','daybed','loftBed'].includes(type))return
  if(type==='media'&&localY<55)return
  if(type==='loftBed'&&localY<140)return
 }
 if(type==='pc'&&(localY<84||Math.abs(localX)>34))return
 if(group.userData.switch)return group.userData.switch
 const screen=group.children.find(o=>o.userData.screen)
 if(screen){
  const off=screen.material,name=type==='pc'?'монитор':'телевизор'
  const reflection=group.children.filter(o=>o.userData.reflection)
  const button={label:'Включить '+name,undo:'Выключить '+name,on:false,
   toggle(){
    screen.material=this.on?broadcast.material:off
    for(const o of reflection)o.visible=!this.on
   },frame:broadcast.frame}
  group.userData.switch=button
  return button
 }
 function pose(activity,label,u,v,surface,heading,pitch){
  const height=surface*group.scale.y
  const eye=height+({run:160,lie:42,sit:90})[activity]
  const X=u*group.scale.x,Z=v*group.scale.z
  const centerOffset=activity==='lie'?Math.abs(v?Z:X):0
  return {activity,label,surface:height,eye,heading,facing:heading,centerOffset,pitch,x:x+c*X+s*Z,z:z-s*X+c*Z,group}
 }
 if(type==='treadmill')return pose('run','Бежать на дорожке',0,18,16.5,-angle,-.48)
 if(Object.hasOwn(bedHeights,type)){
  const across=['bunk','loftBed','houseBed','daybed'].includes(type)
  const height=type==='bunk'&&localY>108?165:bedHeights[type]
  const side=model.w>140&&localX<0?-1:1
  const u=across?-model.w*.32:model.w>140?side*model.w*.22:0
  return pose('lie','Лечь',u,across?0:-model.d*.31,height,(across?Math.PI/2:Math.PI)-angle,.36)
 }
 if(model.family===1||model.family===3&&!['crib','cradle'].includes(type)){
  const sofa=model.family===3,seat=sofa?43:seatHeights[type]||49
  const u=sofa?clampWalk(localX,45-model.w/2,model.w/2-45):0
  const v=type==='chaise'?-25:type==='recliner'?-18:sofa?11:3
  return pose('sit','Сесть',u,v,seat,Math.PI-angle,-.12)
 }
}

const movingFronts=new Set(),playingScreens=new Set()
function resetActions(){
 movingFronts.clear()
 playingScreens.clear()
}
function actionLabel(){
 if(walker.activity==='run')return 'Остановиться · '+Math.floor(walker.meters)+' м'
 if(walker.activity)return 'Встать'
 const action=sceneView.aimedAction()
 if(action)return action.on?action.undo:action.label
}
function promptAction(){
 const label=actionLabel()
 const tour=$('tour')
 if(tour.dataset.activity!==(walker.activity||''))tour.dataset.activity=walker.activity||''
 $('aim').classList.toggle('ready',!!label&&!walker.activity)
 $('useDoor').hidden=!label
 if(label&&$('doorAction').textContent!==label)$('doorAction').textContent=label
}
function interact(){
 if(walker.activity){
  walker=walker.returnTo
  stopMotion()
 }else{
  if(walkDirty)drawWalk()
  const action=sceneView.aimedAction()
  if(!action)return
  if(action.door)toggleDoor(action.door)
  else if(action.activity){
   if(action.eye>=(walker.level?325:315)-5){
    walkNotice('Слишком мало места до потолка.')
    return
   }
   stopMotion()
   walker={...action,level:walker.level,y:walker.y,returnTo:walker,meters:0}
  }else{
   action.on=!action.on
   if(action.move){
    if(action.on&&action.partner?.on){
     action.partner.on=false
     movingFronts.add(action.partner)
    }
    movingFronts.add(action)
   }else{
    action.toggle()
    if(action.on){
     action.frame(performance.now())
     playingScreens.add(action)
    }else playingScreens.delete(action)
   }
  }
 }
 drawWalk()
}
function animateFurniture(dt,time){
 for(const action of movingFronts){
  const target=Number(action.on),step=lessMotion.matches?1:dt*3.4
  action.progress+=clampWalk(target-action.progress,-step,step)
  const t=action.progress
  action.move(t*t*(3-2*t))
  if(t===target)movingFronts.delete(action)
  sceneView.updateShadows()
  walkDirty=true
 }
 if(!lessMotion.matches&&playingScreens.size){
  const screen=playingScreens.values().next().value
  if(screen.frame(time))walkDirty=true
 }
 if(walker.activity==='run'){
  const speed=pressed.has('ShiftLeft')||pressed.has('ShiftRight')?4:2.5
  const before=Math.floor(walker.meters)
  walker.meters+=dt*speed
  if(lessMotion.matches){
   if(Math.floor(walker.meters)!==before)walkDirty=true
   return
  }
  for(const o of walker.group.children){
   if(o.userData.belt!==undefined)o.position.z=-65+(o.userData.belt*12+walker.meters*100)%156
  }
  walkDirty=true
 }
}
