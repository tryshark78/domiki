function makeScene(T){
 const canvas=$('model')
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 renderer.setPixelRatio(Math.min(2,devicePixelRatio))
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,1,3000)
 const target=new T.Vector3(160,50,202.5)
 const sun=new T.DirectionalLight('#fff4df',2.05)
 sun.position.set(260,580,510)
 sun.target.position.copy(target)
 sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-320,right:320,top:320,bottom:-320,near:1,far:1100})
 sun.shadow.mapSize.set(1536,1536)
 sun.shadow.normalBias=.45
 sun.shadow.radius=4
 scene.add(sun,sun.target,new T.HemisphereLight('#fffafa','#e4d7ca',1.8))
 const materials=new Map()
 const tints=new Map()
 const textures=grains.map(g=>new T.CanvasTexture(g))
 const texture=textures[0]
 const plain=document.createElement('canvas')
 plain.width=plain.height=1
 const brush=plain.getContext('2d')
 brush.fillStyle='white'
 brush.fillRect(0,0,1,1)
 const solidMap=new T.CanvasTexture(plain)
 const surfaceMaps=new Map()
 function surfaceMap(id){
  if(surfaceMaps.has(id))return surfaceMaps.get(id)
  const swatch=document.createElement('canvas')
  const finish=surfaceById.get(id)
  swatch.width=512
  swatch.height=finish.group==='Плитка'?256:768
  const ctx=swatch.getContext('2d')
  ctx.fillStyle=finish.color
  ctx.fillRect(0,0,swatch.width,swatch.height)
  const map=new T.CanvasTexture(swatch)
  map.wrapS=finish.group==='Плитка'?T.MirroredRepeatWrapping:T.RepeatWrapping
  map.wrapT=T.RepeatWrapping
  map.colorSpace=T.SRGBColorSpace
  surfaceMaps.set(id,map)
  const image=new Image()
  image.onload=()=>{
   ctx.drawImage(image,0,0,swatch.width,swatch.height)
   map.needsUpdate=true
   render()
  }
  image.src=surfaceImages[id]
  return map
 }
 function material(key){
  if(materials.has(key))return materials.get(key)
  if(key==='glass'){
   const pane=new T.MeshStandardMaterial({color:'#86c8dd',transparent:true,opacity:.32,roughness:.2,depthWrite:false})
   materials.set(key,pane)
   return pane
  }
  if(key==='daylight'){
   const sky=document.createElement('canvas')
   sky.width=4
   sky.height=256
   const c=sky.getContext('2d'),gradient=c.createLinearGradient(0,0,0,256)
   gradient.addColorStop(0,'#a5cfeb')
   gradient.addColorStop(.64,'#f3fbff')
   gradient.addColorStop(1,'#c7d8bd')
   c.fillStyle=gradient
   c.fillRect(0,0,4,256)
   const map=new T.CanvasTexture(sky)
   map.colorSpace=T.SRGBColorSpace
   const skyMaterial=new T.MeshBasicMaterial({map})
   materials.set(key,skyMaterial)
   return skyMaterial
  }
  const [field,id,factor]=key.split(':')
  if(field==='cover'){
   const tile=surfaceById.get(id).group==='Плитка'
   const finish=new T.MeshStandardMaterial({map:surfaceMap(id),color:id==='graphite'?'#bfbfbf':id==='pearl'?'#f2f2f2':'#dfdfdf',roughness:tile?.67:.96})
   materials.set(key,finish)
   return finish
  }
  const mat=new T.MeshStandardMaterial({color:id?'#ffffff':key,roughness:.85})
  if(field==='wood'||field==='floor')mat.map=texture
  if(id)tints.set(key,{field,id,factor:Number(factor||1),mat})
  materials.set(key,mat)
  return mat
 }
 function paint(sample){
  for(const {field,id,factor,mat} of tints.values()){
   if((id==='preview')!==!!sample)continue
   const owner=sample||(field==='wood'||field==='accent'?pieces.get(id):house[id])
   if(!owner)continue
   mat.color.set(owner[field]).multiplyScalar(factor)
   if(field==='wood')mat.map=owner.solid?solidMap:textures[grainType(owner.wood)]
  }
 }
 const cube=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(1,1,1,20)
 function mesh(parent,geo,x,y,z,color){
  const part=new T.Mesh(geo,material(color))
  part.position.set(x,y,z)
  part.castShadow=part.receiveShadow=true
  parent.add(part)
  return part
 }
 function box(parent,x,y,z,w,h,d,color,r=0){
  if(color.startsWith('cover:')){
   const [,id]=color.split(':')
   const finish=surfaceById.get(id)
   const geometry=new T.BoxGeometry(w,h,d)
   const {position,normal,uv}=geometry.attributes
   // Project in room centimetres so that joints line up across adjacent faces and floor pieces.
   for(let index=0;index<position.count;index++){
    const px=x+position.getX(index),py=y+position.getY(index),pz=z+position.getZ(index)
    const horizontal=Math.abs(normal.getY(index))>.5
    const along=Math.abs(normal.getX(index))>.5?pz:px
    uv.setXY(index,along/finish.w,(horizontal?-pz:py)/finish.h)
   }
   return mesh(parent,geometry,x,y,z,color)
  }
  if(!r){
   const part=mesh(parent,cube,x,y,z,color)
   part.scale.set(w,h,d)
   return part
  }
  const geo=new T.BoxGeometry(w,h,d,8,8,8)
  const half=new T.Vector3(w/2-r,h/2-r,d/2-r)
  const low=half.clone().negate(),pos=geo.attributes.position,n=geo.attributes.normal
  const v=new T.Vector3(),center=new T.Vector3()
  for(let i=0;i<pos.count;i++){
   v.fromBufferAttribute(pos,i)
   center.copy(v).clamp(low,half)
   v.sub(center).normalize()
   n.setXYZ(i,v.x,v.y,v.z)
   v.multiplyScalar(r).add(center)
   pos.setXYZ(i,v.x,v.y,v.z)
  }
  return mesh(parent,geo,x,y,z,color)
 }
 function rod(parent,x,y,z,r,h,color){
  const part=mesh(parent,cylinder,x,y,z,color)
  part.scale.set(r,h,r)
  return part
 }
 const groups=new Map()
 const highlight=box(scene,0,.7,0,1,1,1,'#117861')
 const shadowCanvas=document.createElement('canvas')
 shadowCanvas.width=shadowCanvas.height=128
 const ctx=shadowCanvas.getContext('2d')
 ctx.filter='blur(6px)'
 ctx.fillStyle='rgba(52,30,13,.4)'
 ctx.fillRect(12,12,104,104)
 const shadowMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false})
 const plane=new T.PlaneGeometry(1,1)
 const pieces=new Map()
 let architecture
 function dispose(object){
  object.parent?.remove(object)
  object.traverse(o=>{
   if(o.geometry&&![cube,cylinder,plane].includes(o.geometry)){
    if(o.geometry.type==='ExtrudeGeometry'&&!o.material.map)o.material.dispose()
    o.geometry.dispose()
   }
  })
 }
 function rebuild(rooms=shownRooms()){
  for(const group of groups.values())dispose(group)
  groups.clear()
  pieces.clear()
  for(const room of rooms){
   for(const p of [...house[room.id].items,...installed(room)]){
    if(pieces.has(p.id))continue
    const g=new T.Group()
    g.userData.id=p.id
    g.userData.room=room
    makeFurniture(T,box,rod,g,p)
    const shadow=new T.Mesh(plane,shadowMat)
    shadow.rotation.x=-Math.PI/2
    shadow.position.y=.2
    shadow.scale.set(p.w*1.17/g.scale.x,p.d*1.17/g.scale.z,1)
    if(!p.lift)g.add(shadow)
    groups.set(p.id,g)
    pieces.set(p.id,p)
    scene.add(g)
   }
  }
  for(const [key,{field,id,mat}] of tints){
   if(id!=='preview'&&(field==='wood'||field==='accent')&&!pieces.has(id)){
    mat.dispose()
    materials.delete(key)
    tints.delete(key)
   }
  }
 }
 let angle,tilt
 function setCamera(){
  const region=frame()
  const angles={1:-.3,2:-.7,9:.56}
  angle=activeRoom ? (angles[activeRoom.id]??.43) : 0
  tilt=activeRoom ? 1.02 : 1.21
  if(activeRoom?.id===9)tilt=.87
  target.set(region.x+region.width/2,activeRoom?.id===2?155:98,region.z+region.depth/2)
  const radius=activeRoom?Math.max(region.width,region.depth)*.8+100:840
  sun.position.copy(target).add(new T.Vector3(100,530,307.5).multiplyScalar(radius/350))
  sun.target.position.copy(target)
  Object.assign(sun.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,far:radius*3.4})
  sun.shadow.camera.updateProjectionMatrix()
 }
 const eyes=new T.PerspectiveCamera(73,1,1.5,2200)
 let shadowLevel,upperCasters=[]
 function startTour(){
  if(architecture)dispose(architecture.level)
  const level=new T.Group()
  scene.add(level)
  architecture={level}
  for(const storey of floors){
   const part=makeStorey(T,level,box,material,storey)
   part.level.position.y=(storey.number-1)*storeyHeight
  }
  rebuild(allRooms)
  for(const p of pieces.values()){
   const g=groups.get(p.id),b=bounds(p),room=g.userData.room
   if(p.type==='door'){
    g.position.y=room.id>6?storeyHeight:0
    attachLeaf(p.slot,g)
    continue
   }
   g.position.set(room.x+p.x+b.width/2,(room.id>6?storeyHeight:0)+(p.lift||0),room.z+p.z+b.depth/2)
   g.rotation.y=p.q*Math.PI/2
  }
  shadowLevel=null
  upperCasters=[]
  const collect=o=>{if(o.isMesh&&o.castShadow)upperCasters.push(o)}
  level.children[1].traverse(collect)
  for(const g of groups.values())if(g.userData.room.id>6)g.traverse(collect)
  highlight.visible=false
  paint()
  sun.position.set(735,1600,1150)
  sun.target.position.set(345,160,590)
  Object.assign(sun.shadow.camera,{left:-850,right:850,top:850,bottom:-850,far:3000})
  sun.shadow.camera.updateProjectionMatrix()
  renderer.shadowMap.autoUpdate=false
  renderer.shadowMap.needsUpdate=true
  renderer.setPixelRatio(Math.min(1.5,devicePixelRatio))
 }
 function tourView({x,y,z,heading,pitch}){
  const w=view.clientWidth,h=view.clientHeight
  if(!w||!h)return
  const upper=y>storeyHeight/2
  if(walkDoors.some(d=>d.angle!==d.lastShadow)){
   for(const d of walkDoors)d.lastShadow=d.angle
   renderer.shadowMap.needsUpdate=true
  }
  if(upper!==shadowLevel){
   shadowLevel=upper
   for(const o of upperCasters)o.castShadow=upper
   renderer.shadowMap.needsUpdate=true
  }
  const ratio=renderer.getPixelRatio()
  if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio))renderer.setSize(w,h,false)
  eyes.aspect=w/h
  eyes.fov=eyes.aspect<1?86:73
  eyes.updateProjectionMatrix()
  eyes.position.set(x,y+eyeHeight(),z)
  eyes.rotation.set(pitch,-heading,0,'YXZ')
  renderer.render(scene,eyes)
 }
 function setView(resetCamera=true){
  upperCasters=[]
  renderer.shadowMap.autoUpdate=true
  if(renderer.getPixelRatio()!==Math.min(2,devicePixelRatio))renderer.setPixelRatio(Math.min(2,devicePixelRatio))
  if(architecture)dispose(architecture.level)
  architecture=makeStorey(T,scene,box,material)
  if(resetCamera)setCamera()
  rebuild()
 }
 function draw(){
  const W=view.clientWidth,H=view.clientHeight
  if(!W||!H||!architecture)return
  if(canvas.width!==Math.floor(W*renderer.getPixelRatio())||canvas.height!==Math.floor(H*renderer.getPixelRatio()))renderer.setSize(W,H,false)
  const sin=Math.sin(angle),cos=Math.cos(angle)
  const region=frame()
  const width=region.width+80,depth=region.depth+80
  const wide=width*Math.abs(cos)+depth*Math.abs(sin)
  const deep=depth*Math.abs(cos)+width*Math.abs(sin)
  const height=activeRoom?.id===2?340:215
  const high=deep*Math.sin(tilt)+height*Math.cos(tilt)
  const unit=Math.max(wide/W,high/H)*1.055
  Object.assign(camera,{left:-W*unit/2,right:W*unit/2,top:H*unit/2,bottom:-H*unit/2})
  architecture.update(sin,cos)
  camera.position.set(sin*Math.cos(tilt),Math.sin(tilt),cos*Math.cos(tilt)).multiplyScalar(1700).add(target)
  camera.lookAt(target)
  camera.updateProjectionMatrix()
  paint()
  highlight.visible=!!selected
  for(const p of pieces.values()){
   const g=groups.get(p.id),b=bounds(p)
   const {x,z}=p.type==='door'?{x:0,z:0}:g.userData.room
   g.position.set(x+p.x+b.width/2,p.lift||0,z+p.z+b.depth/2)
   g.rotation.y=p.q*Math.PI/2
   if(selected===p.id){
    highlight.position.set(g.position.x,(p.lift||0)+.36,g.position.z)
    highlight.rotation.y=g.rotation.y
    highlight.scale.set(p.w+6,.6,p.d+6)
   }
  }
  renderer.render(scene,camera)
  showGizmo((x,z,y)=>{
   const pt=new T.Vector3(x+region.x,y,z+region.z).project(camera)
   return [(1+pt.x)*W/2,(1-pt.y)*H/2]
  },angle,1/unit)
  if(!activeRoom&&showNumbers){
   floor.rooms.forEach(({center:[x,z],id},i)=>{
    const point=new T.Vector3(x,id===2?167:25,z).project(camera)
    placeNumber(i,(point.x+1)*W/2,(1-point.y)*H/2)
   })
  }
 }
 const sight=new T.Raycaster()
 sight.far=190
 const broadcast=makeBroadcast(T)
 const ray=new T.Raycaster(),ground=new T.Plane(new T.Vector3(0,1,0),0)
 function aimedAction(){
  if(walker.level===2)return
  sight.setFromCamera({x:0,y:0},eyes)
  const hit=sight.intersectObjects(scene.children,true).find(({object})=>object.visible&&object.material!==shadowMat)
  if(!hit)return
  for(let o=hit.object;o;o=o.parent){
   const door=walkDoors.find(d=>d.mesh===o&&d.level===walker.level)
   if(door){
    if(hit.distance>150)return
    const name=door.id==='glass'?'стеклянную дверь':door.id==='front'?'входную дверь':'дверь'
    return {door,label:(door.target?'Закрыть ':'Открыть ')+name}
   }
   if(o.userData.action)return o.userData.action
   if(o.userData.room){
    if((o.userData.room.id>6?1:0)!==walker.level)return
    return furnitureAction(o,pieces.get(o.userData.id),hit.point,broadcast)
   }
  }
 }
 function updateShadows(){renderer.shadowMap.needsUpdate=true}
 function pick(x,y,hitTest){
  ray.setFromCamera({x:x/view.clientWidth*2-1,y:1-y/view.clientHeight*2},camera)
  const point=ray.ray.intersectPlane(ground,new T.Vector3())
  if(!hitTest||!activeRoom)return point
  const hit=ray.intersectObjects([...groups.values()],true).find(h=>h.object.material!==shadowMat)
  let owner=hit?.object
  while(owner&&!owner.userData.room)owner=owner.parent
  return {x:point.x,z:point.z,id:owner?.userData.id}
 }
 function rotate(dx,dy=0){
  angle+=dx
  tilt=Math.min(1.51,Math.max(!activeRoom ? .55 : .29,tilt+dy))
  draw()
 }
 function reset(){setCamera();draw()}
 // The preview has its own camera and material keys. Its transforms never touch the room.
 function makePreview(){
  const output=$('sample')
  const engine=new T.WebGLRenderer({canvas:output,antialias:true,alpha:true})
  engine.setPixelRatio(Math.min(2,devicePixelRatio))
  const studio=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,1,6400)
  const key=new T.DirectionalLight('#fff4df',2.05)
  key.position.set(1,3,2)
  studio.add(key,new T.HemisphereLight('#fffafa','#e4d7ca',1.8))
  const shade=new T.Mesh(plane,shadowMat)
  shade.rotation.x=-Math.PI/2
  studio.add(shade)
  let item,ref,top
  function build(p){
   if(item)dispose(item)
   item=new T.Group()
   ref=types.get(p.type)
   makeFurniture(T,box,rod,item,{...ref,type:p.type,id:'preview'})
   top=new T.Box3().setFromObject(item).max.y
   studio.add(item)
  }
  function show(p,azimuth,elevation){
   const w=output.clientWidth,h=output.clientHeight
   if(!w||!h||!item)return
   if(output.width!==Math.floor(w*engine.getPixelRatio())||output.height!==Math.floor(h*engine.getPixelRatio()))engine.setSize(w,h,false)
   item.scale.set(p.w/ref.w,p.h/ref.h,p.d/ref.d)
   shade.scale.set(p.w*1.24,p.d*1.24,1)
   const height=top*item.scale.y,span=Math.hypot(p.w,p.d)
   const unit=Math.max(span/w,(height*Math.cos(elevation)+span*Math.sin(elevation))/h)*1.12
   Object.assign(lens,{left:-w*unit/2,right:w*unit/2,top:h*unit/2,bottom:-h*unit/2})
   lens.position.set(Math.sin(azimuth)*Math.cos(elevation),Math.sin(elevation),Math.cos(azimuth)*Math.cos(elevation)).multiplyScalar(3000)
   lens.position.y+=height/2
   lens.lookAt(0,height/2,0)
   lens.updateProjectionMatrix()
   paint(p)
   engine.render(studio,lens)
  }
  return {build,show}
 }
 const people=peopleRenderer(T,scene,box,rod,mesh,dispose)
 return {draw,rotate,reset,rebuild,pick,setView,makePreview,startTour,tourView,aimedAction,updateShadows,people}
}
