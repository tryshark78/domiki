// One interior opening belongs to a room and the adjoining hall.
const slots=allRooms.filter(r=>![1,2,7].includes(r.id)).map(room=>{
 const [x,z,w,d]=room.doors[0].rect
 const vertical=w<d
 return {id:room.id,hall:room.id>6?7:1,level:room.id>6?1:0,rect:[x,z,w,d],
  x:x+(vertical?w/2:4),z:z+(vertical?4:d/2),base:vertical?Math.PI/2:0,width:Math.max(w,d)-8}
})
const panorama={id:'glass',level:0,x:309,z:-6,width:81,base:0,outside:-1}
const entrance={id:'front',level:0,x:298,z:1179,width:95,base:0,outside:1}
const isPanorama=rect=>rect[0]===219&&rect[1]===-38&&rect[2]===261
const doorType={id:'door',name:'Дверь',w:82,d:4,h:206,q:0,x:0,z:0}
const slotsFor=room=>slots.filter(s=>room.id===s.id||room.id===s.hall)
function installed(room){
 return slotsFor(room).map(s=>house.doors[s.id]).filter(Boolean)
}
function fitDoor(p,s){
 Object.assign(p,{slot:s.id,w:s.width,d:4,h:206,x:s.x-(s.base?2:0),z:s.z-(s.base?0:2),q:s.base?1:0})
 return p
}
function doorTitle(slot){
 return 'Холл №'+slot.hall+' ↔ Комната №'+slot.id
}
function availableSlots(p){
 return slotsFor(activeRoom).filter(s=>!house.doors[s.id]||house.doors[s.id].id===p.id)
}
function configureDoor(){
 const options=availableSlots(draft)
 if(!options.length){
  $('message').textContent='Во всех проёмах уже есть двери. Выбери дверь в списке, чтобы изменить её.'
  return false
 }
 const select=$('slot')
 select.replaceChildren()
 for(const s of options)select.add(new Option(doorTitle(s)+' · '+(s.width+8)+' см',s.id))
 const slot=options.find(s=>s.id===draft.slot)||options[0]
 select.value=slot.id
 fitDoor(draft,slot)
 select.onchange=()=>{
  fitDoor(draft,options.find(s=>s.id===Number(select.value)))
  syncSample()
 }
 return true
}
let walkDoors=[]
function resetWalkDoors(){
 walkDoors=[...slots.filter(s=>house.doors[s.id]),panorama,entrance].map(s=>({...s,angle:0,target:0}))
}
function attachLeaf(id,mesh){
 const door=walkDoors.find(d=>d.id===id)
 door.mesh=mesh
 poseLeaf(door)
}
function poseLeaf(d){
 const a=d.base+d.angle
 d.mesh.rotation.y=-a
 d.mesh.position.x=d.x+Math.cos(a)*d.width/2
 d.mesh.position.z=d.z+Math.sin(a)*d.width/2
}
function leafDistance(x,z,d,angle=d.angle){
 const a=d.base+angle,dx=x-d.x,dz=z-d.z
 const along=clampWalk(dx*Math.cos(a)+dz*Math.sin(a),0,d.width)
 return Math.hypot(dx-along*Math.cos(a),dz-along*Math.sin(a))
}
function nearbyDoor(){
 if(!walker||walker.level===2)return
 const {x,z,heading,level}=walker
 let best,score=Infinity
 for(const d of walkDoors){
  if(d.level!==level)continue
  const dx=d.x+Math.cos(d.base)*d.width/2-x,dz=d.z+Math.sin(d.base)*d.width/2-z
  const dist=Math.hypot(dx,dz)
  if(dist>148)continue
  const facing=(dx*Math.sin(heading)-dz*Math.cos(heading))/Math.max(1,dist)
  if(facing<.35&&dist>48)continue
  const hidden=floors[level].partitions.some(rect=>{
   for(let i=1;i<32;i++)if(inside(x+dx*i/32,z+dz*i/32,rect))return true
   return false
  })
  if(hidden)continue
  const cost=dist-facing*65
  if(cost<score){score=cost;best=d}
 }
 return best
}
function promptDoor(){
 const d=nearbyDoor()
 $('useDoor').hidden=!d
 if(!d)return
 const label=(d.target?'Закрыть':'Открыть')+(d.id==='glass'?' стеклянную дверь':d.id==='front'?' входную дверь':' дверь')
 if($('doorAction').textContent!==label)$('doorAction').textContent=label
}
function useDoor(){
 const d=nearbyDoor()
 if(!d)return
 const side=(walker.z-d.z)*Math.cos(d.base)-(walker.x-d.x)*Math.sin(d.base)
 const target=d.target?0:(d.outside||-Math.sign(side)||1)*Math.PI/2
 for(let i=1;i<=20;i++){
  if(leafDistance(walker.x,walker.z,d,d.angle+(target-d.angle)*i/20)<bodyRadius+2){
   walkNotice('Отойди на шаг от двери.')
   return
  }
 }
 d.target=target
 promptDoor()
}
function moveDoors(dt){
 for(const d of walkDoors){
  if(d.angle===d.target)continue
  const step=lessMotion.matches?Math.PI:dt*4.6
  const next=d.angle+clampWalk(d.target-d.angle,-step,step)
  if(walker.level===d.level&&leafDistance(walker.x,walker.z,d,next)<bodyRadius+2){
   d.target=d.target?0:Math.sign(d.angle)*Math.PI/2
   continue
  }
  d.angle=next
  poseLeaf(d)
  walkDirty=true
 }
}