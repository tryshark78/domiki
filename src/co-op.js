let live=null
function beginSession(){
 const host=visit?.id||account,uid=account
 const base='walks/'+host,path=base+'/'+uid
 const session=live={host,uid,path,others:new Map(),last:0,stamp:0,enabled:false,placed:!visit,stop:[]}
 session.stop.push(cloud.watch('.info/serverTimeOffset',offset=>session.offset=offset||0))
 session.stop.push(cloud.watch('.info/connected',async online=>{
  session.enabled=false
  if(!online)return
  try{
   await cloud.drop(path)
   if(session!==live)return
   session.enabled=true
   session.last=0;session.sent=null
  }catch{if(session===live)walkNotice('Совместная прогулка недоступна.')}
 }))
 session.stop.push(cloud.watch(base,players=>{
  if(session!==live)return
  for(const id of session.others.keys())if(!players?.[id])removePeer(session,id)
  for(const [id,p] of Object.entries(players||{})){
   if(id===uid||!uidOK(id)||!validLook(p.look))continue
   if(Date.now()+(session.offset||0)-p.at>35000)continue
   if(!session.placed&&id===host&&(walker.activity||p.y!==0&&p.y!==330))session.placed=true
   if(!session.placed&&id===host){
    session.placed=true
    // Put the visitor close to the host without overlapping them.
    const level=p.y===0?0:p.y===330?1:2
    seek: for(const gap of [190,130,80])for(const delta of [0,1.57,-1.57,Math.PI]){
     const x=p.x+gap*Math.sin(p.yaw+delta),z=p.z-gap*Math.cos(p.yaw+delta)
     if(level===2||!clearWalk(x,z,level)||!floors[level].rooms.some(r=>r.id!==2&&r.parts.some(rect=>inside(x,z,rect))))continue
     const support=p.activity&&barriers[level].find(b=>!Array.isArray(b)&&hitPiece(b,p.x,p.z))
     const clear=Array.from({length:12},(_,i)=>(i+1)/12).every(t=>{
      const X=p.x+(x-p.x)*t,Z=p.z+(z-p.z)*t
      return (support&&touchesBody(support,X,Z))||clearWalk(X,Z,level)
     })
     if(!clear)continue
     Object.assign(walker,{x,z,level,y:p.y,heading:Math.atan2(p.x-x,z-p.z),pitch:-.31})
     break seek
    }
   }
   let peer=session.others.get(id)
   if(!peer){
    peer={pose:{...p},phase:0,walking:false}
    session.others.set(id,peer)
    walkNotice(p.nick+' на прогулке')
   }
   peer.target=p
   peer.pose.look=p.look
  }
  showCompany(session)
  walkDirty=true
 },()=>{if(session===live){leaveWalk();if(visit)returnHome('Доступ к прогулке закрыт.')}}))
}
function removePeer(session,id){
 sceneView.people.remove(id)
 session.others.delete(id)
 walkDirty=true
}
function showCompany(session){
 $('company').textContent=[...session.others.values()].map(peer=>peer.target.nick).join(' · ')
}
function endSession(){
 if(!live)return
 const session=live
 live=null
 for(const stop of session.stop)stop()
 for(const id of session.others.keys())removePeer(session,id)
 cloud.put(session.path,null).catch(()=>{})
 $('company').textContent=''
}
function stepPeers(dt,time){
 if(!live)return
 const s=live
 if(s.enabled&&time-s.last>=100){
  s.last=time
  const {x,y,z,heading,activity}=walker
  const pose={x:Math.round(x),y:Math.round(y),z:Math.round(z),yaw:+Math.atan2(Math.sin(heading),Math.cos(heading)).toFixed(2)}
  if(activity){
   pose.activity=activity
   pose.surface=Math.round(walker.surface)
   // Body direction belongs to the furniture while the camera looks around.
   const facing=walker.facing
   pose.yaw=+Math.atan2(Math.sin(facing),Math.cos(facing)).toFixed(2)
   if(activity==='lie'){
    pose.x=Math.round(x+Math.sin(facing)*walker.centerOffset)
    pose.z=Math.round(z-Math.cos(facing)*walker.centerOffset)
   }
  }
  const encoded=JSON.stringify(pose)
  if(s.sent!==encoded||time-s.stamp>12000){
   s.sent=encoded;s.stamp=time
   cloud.put(s.path,{...pose,...persona,at:cloud.time()}).catch(()=>{
    if(live===s){s.enabled=false;walkNotice('Потеряно соединение с друзьями.')}
   })
  }
 }
 for(const [id,peer] of s.others){
  const p=peer.pose,t=peer.target
  if(Date.now()+(s.offset||0)-t.at>35000){
   removePeer(s,id)
   showCompany(s)
   continue
  }
  const distance=Math.hypot(t.x-p.x,t.z-p.z,t.y-p.y)
  const turn=Math.atan2(Math.sin(t.yaw-p.yaw),Math.cos(t.yaw-p.yaw))
  const changed=p.activity!==t.activity
  p.activity=t.activity
  p.surface=t.surface
  const f=changed||distance>110||lessMotion.matches?1:1-Math.exp(-dt*17)
  const moving=distance>.2
  for(const key of ['x','y','z'])p[key]+=(t[key]-p[key])*f
  p.yaw+=turn*f
  const running=p.activity==='run'&&!lessMotion.matches
  if(changed||running||moving||peer.walking||Math.abs(turn)>.002)walkDirty=true
  peer.walking=moving
  if(running)peer.phase+=dt*11
  else if(moving)peer.phase+=distance*f/15
  const stride=running?1.7:moving&&!lessMotion.matches?1:0
  if(walkDirty)sceneView.people.pose(id,p,stride*Math.sin(peer.phase))
 }
}
function paintPeers(c,level){
 if(!live)return
 for(const {pose:p} of live.others.values()){
  if(Math.round(p.y/storeyHeight)!==level)continue
  c.beginPath()
  c.arc(p.x,p.z,20,0,Math.PI*2)
  c.fillStyle='#be5329'
  c.fill()
  c.lineWidth=5
  c.strokeStyle='white'
  c.stroke()
 }
}