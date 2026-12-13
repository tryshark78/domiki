// q is stored in quarter turns for compatibility with the first saved plans.
const degrees=p=>Math.round(p.q*90)%360
const quarter=deg=>((deg%360+360)%360)/90
const angleOf=p=>p.q*Math.PI/2
function bounds(p){
 const c=Math.abs(Math.cos(angleOf(p))),s=Math.abs(Math.sin(angleOf(p)))
 return {...p,width:Math.ceil(c*p.w+s*p.d-1e-8),depth:Math.ceil(s*p.w+c*p.d-1e-8)}
}
function footprint(p){
 const {width,depth}=bounds(p),c=Math.cos(angleOf(p)),s=Math.sin(angleOf(p))
 return {x:p.x+width/2,z:p.z+depth/2,u:[c,-s],v:[s,c],w:p.w/2,d:p.d/2}
}
function localPoint(p,x,z){
 const a=footprint(p),dx=x-a.x,dz=z-a.z
 return [dx*a.u[0]+dz*a.u[1],dx*a.v[0]+dz*a.v[1]]
}
function hitPiece(p,x,z,margin=0){
 const [u,v]=localPoint(p,x,z)
 return Math.abs(u)<=p.w/2+margin&&Math.abs(v)<=p.d/2+margin
}
// Separating axes of the two rectangles, including oblique corners.
function intersects(p,b){
 const a=footprint(p),r=footprint(b)
 const radius=(o,x,z)=>o.w*Math.abs(x*o.u[0]+z*o.u[1])+o.d*Math.abs(x*o.v[0]+z*o.v[1])
 return [a.u,a.v,r.u,r.v].every(([x,z])=>
  Math.abs((a.x-r.x)*x+(a.z-r.z)*z)<radius(a,x,z)+radius(r,x,z)-1e-6)
}
function atCenter(p,x,z,room){
 const {width,depth}=bounds(p)
 return {...p,x:Math.max(0,Math.min(room.width-width,Math.round(x-width/2))),
  z:Math.max(0,Math.min(room.depth-depth,Math.round(z-depth/2)))}
}
function rotatePiece(p,angle){
 const c=footprint(p)
 return atCenter({...p,q:quarter(angle)},c.x,c.z,activeRoom)
}
function drawFootprint(ctx,p,x,z,unit,paint){
 const center=footprint(p)
 ctx.save()
 ctx.translate((x+center.x)*unit,(z+center.z)*unit)
 ctx.rotate(-angleOf(p))
 ctx.translate(-p.w*unit/2,-p.d*unit/2)
 paint()
 ctx.restore()
}
const minSize=(p,k)=>mounted(p)||p.type==='yoga'||p.type==='matGym'?1:20
function wallRuns(room,p){
 const runs=[]
 const surfaces=room.walls.slice()
 if(p.lift+p.h<=82)surfaces.push(...room.windows.filter(f=>!isPanorama(f.rect)))
 for(const {rect:[x,z,w,d],side} of surfaces){
  const q=['top','left','bottom','right'].indexOf(side)
  const edge=[z+d-room.z,x+w-room.x,z-room.z,x-room.x][q]
  const a=q%2?z-room.z:x-room.x,b=a+(q%2?d:w)
  runs.push({q,edge,a,b})
 }
 const merged=[]
 for(const r of runs.sort((a,b)=>a.q-b.q||a.edge-b.edge||a.a-b.a)){
  const prev=merged.at(-1)
  if(prev&&prev.q===r.q&&prev.edge===r.edge&&prev.b>=r.a)prev.b=Math.max(prev.b,r.b)
  else merged.push(r)
 }
 return merged.filter(r=>r.b-r.a>=p.w)
}
function wallPosition(p,{q,edge},offset){
 const line=edge-(q>=2?p.d:0)
 return {...p,q,x:q%2?line:offset,z:q%2?offset:line}
}
function attached(room,p){
 return wallRuns(room,p).some(r=>{
  const offset=p.q%2?p.z:p.x
  const projected=wallPosition(p,r,offset)
  return p.q===r.q&&projected.x===p.x&&projected.z===p.z&&offset>=r.a&&offset+p.w<=r.b
 })
}
function wallPlace(p,room,items,center=null,side=null){
 const options=[]
 for(const r of wallRuns(room,p)){
  if(side!==null&&r.q!==side)continue
  const target=center?(r.q%2?center.z:center.x):(r.a+r.b)/2
  const nearest=Math.round(Math.max(r.a,Math.min(r.b-p.w,target-p.w/2)))
  const offsets=new Set([nearest,r.a,r.b-p.w])
  for(const other of items){
   if(other.id===p.id)continue
   const b=bounds(other)
   offsets.add((r.q%2?b.z:b.x)-p.w)
   offsets.add(r.q%2?b.z+b.depth:b.x+b.width)
  }
  for(const offset of offsets){
   if(offset<r.a||offset+p.w>r.b)continue
   const next=wallPosition(p,r,offset),pos=footprint(next)
   const distance=center?Math.hypot(center.x-pos.x,center.z-pos.z):Math.abs(offset-nearest)
   options.push({next,distance})
  }
 }
 return options.sort((a,b)=>a.distance-b.distance).find(o=>!problem(room,o.next,items))?.next
}
function tvSize(inches){
 const unit=inches*2.54/Math.hypot(16,9)
 return {diagonal:inches,w:Math.round(unit*16),h:Math.round(unit*9)}
}
function dimensionFields(p,prefix){
 const tv=p.type==='plasma'
 for(const k of ['w','d','h']){
  const input=$(prefix+k)
  input.min=minSize(p,k)
  input.readOnly=tv&&k!=='d'
  input.value=p[k]
 }
 for(const key of ['lift','diagonal']){
  const input=$(prefix+key)
  input.disabled=key==='lift'?!mounted(p):!tv
  input.parentElement.hidden=input.disabled
  input.value=p[key]??''
 }
}
function readDimensions(p,prefix){
 const next={...p}
 for(const k of ['w','d','h','lift','diagonal']){
  const el=$(prefix+k)
  if(el.disabled)continue
  if(!el.validity.valid)return
  next[k]=el.valueAsNumber
 }
 if(next.type==='plasma'){
  Object.assign(next,tvSize(next.diagonal))
  for(const k of ['w','h'])$(prefix+k).value=next[k]
 }
 return next
}