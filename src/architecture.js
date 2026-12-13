function makeStorey(T,scene,box,material,tourFloor=null){
 const storey=tourFloor||floor
 const single=tourFloor?null:activeRoom
 const rooms=tourFloor?storey.rooms:shownRooms()
 const ceiling=storey.number===1?315:325
 const level=new T.Group()
 scene.add(level)
 const trim='#fffdf5',cap='#908878'
 const sides=[]
 function slab(parent,[x,z,w,d],bottom,height,color){
  const block=box(parent,x+w/2,bottom+height/2,z+d/2,w,height,d,color)
  block.castShadow=false
  return block
 }
 const plankShades=[1,.94,1.05,.89,1.02]
 for(const room of rooms){
  for(const [x,z,width,depth] of room.parts){
   slab(level,[x,z,width,depth],-15,14,tourFloor?'#fffaf1':'#846346')
   if(house[room.id].floorFinish){
    slab(level,[x,z,width,depth],-1,1,surfaceKey(room,'floor'))
    continue
   }
   for(let left=x,i=0;left<x+width;left+=16,i++){
    const w=Math.min(16,x+width-left)
    for(let top=z,j=0;top<z+depth;j++){
     const d=Math.min(j===0?45+(i*43)%109:135,z+depth-top)
     const shade=plankShades[(i*3+j*7)%5]
     slab(level,[left,top,w,d],-1,1,'floor:'+room.id+':'+shade)
     top+=d
    }
   }
  }
 }
 const openings=single?single.doors.map(a=>a.rect):storey.doorways
 for(const part of openings){
  slab(level,part,-15,16,'#c5986b')
  if(!tourFloor)continue
  const [x,z,w,d]=part
  slab(level,part,210,ceiling-210,'#eee9df')
  const vertical=w<d
  const frame=vertical?[x-2,z,w+4,d]:[x,z-2,w,d+4]
  slab(level,frame,207,6,trim)
  for(const end of [0,1]){
   slab(level,vertical?[x-2,z+end*(d-4),w+4,4]:[x+end*(w-4),z-2,4,d+4],0,207,trim)
  }
  if(z===1172){
   const leaf=new T.Group()
   level.add(leaf)
   attachLeaf('front',leaf)
   slab(leaf,[-47.5,-3,95,6],0,207,'#876044')
   for(const at of [20,85])slab(leaf,[-37,-4,74,1],at,at===20?52:108,'#956f50')
   slab(leaf,[22,-9,16,6],102,3,'#363d38')
   outsideView(1)
  }
 }
 function outsideView(direction){
  // A daylight backdrop beyond the swing keeps the viewport inside the house.
  const start=direction>0?1172:0
  slab(level,[-1600,start+direction*165,3900,2],-120,620,'daylight')
  slab(level,[-1600,direction>0?1209:-168,3900,132],-5,4,'#afb4a1')
 }
 function glazing(high,low){
  const white='#fffdf6',edge='#43616a'
  slab(low,[219,-38,261,38],0,4,'#85b9cb')
  slab(low,[306,-12,87,9],4,5,edge)
  slab(high,[219,-38,261,38],0,2,white)
  slab(high,[219,-38,261,38],200,4,white)
  if(tourFloor)outsideView(-1)
  for(const x of [219,303,390,474])slab(high,[x,-13,6,13],2,198,white)
  for(const x of [225,396]){
   slab(high,[x,-8,78,2],2,198,tourFloor?'glass':'#a9cfdb')
   slab(high,[x,-12,78,10],2,3,white)
  }
  const leaf=new T.Group()
  high.add(leaf)
  if(tourFloor)attachLeaf('glass',leaf)
  else leaf.position.set(349.5,0,-6)
  slab(leaf,[-36,-1,72,2],7,188,tourFloor?'glass':'#8cb8c9')
  for(const x of [-40.5,35.5])slab(leaf,[x,-3,5,6],2,198,white)
  for(const y of [2,195])slab(leaf,[-35.5,-3,71,6],y,5,white)
  slab(leaf,[36,3,3,4],91,20,edge)
  slab(leaf,[25,6,14,3],105,2.5,edge)
 }
 function addWall(rect,side,paint,window){
  const high=new T.Group(),low=new T.Group()
  level.add(high,low)
  sides.push({side,high,low})
  if(tourFloor)level.remove(low)
  const [x,z,w,d]=rect
  slab(level,rect,-15,15,'#846346')
  if(tourFloor)slab(high,rect,204,ceiling-204,paint)
  if(!window){
   slab(high,rect,0,202,paint)
   slab(high,rect,202,2,tourFloor?paint:cap)
   slab(high,[x-1,z-1,w+2,d+2],0,8,trim)
   slab(low,rect,0,18,paint).castShadow=true
   slab(low,rect,18,1,cap)
   return
  }
  if(isPanorama(rect)){glazing(high,low);return}
  slab(low,rect,0,14,'#86afbb')
  slab(high,rect,0,82,paint)
  slab(high,[x-2,z-2,w+4,d+4],82,4,trim)
  slab(high,rect,200,4,trim)
  const horizontal=side==='top'||side==='bottom'
  const length=horizontal?w:d
  const mx=x+w/2,mz=z+d/2
  slab(high,horizontal?[x,mz-2,w,4]:[mx-2,z,4,d],86,114,tourFloor?'daylight':'#a6cbd6')
  const panes=length>210?3:length>95?2:1
  for(let i=0;i<=panes;i++){
   const at=(length-4)*i/panes
   slab(high,horizontal?[x+at,mz-6,4,12]:[mx-6,z+at,12,4],86,114,trim)
  }
 }
 if(single){
  for(const face of single.outline)addWall(face.rect,face.side,surfaceKey(single,'wall','wall:'+single.id),false)
  for(const face of single.windows)addWall(face.rect,face.side,surfaceKey(single,'wall','wall:'+single.id),true)
 }else{
  // Use one solid partition, with independent finishes on opposite sides.
  for(const rect of storey.partitions){
   slab(level,rect,-15,tourFloor?ceiling+15:108,'#e1dace').castShadow=!tourFloor
   const [x,z,w,d]=rect
   slab(level,[x-1,z-1,w+2,d+2],0,8,trim)
   if(!tourFloor)slab(level,rect,93,2,cap)
  }
  for(const {side,blocks,windows} of storey.exterior){
   for(const rect of blocks)addWall(rect,side,'#edeae1',false)
   for(const rect of windows)addWall(rect,side,'#edeae1',true)
  }
  for(const room of storey.rooms){
   if(tourFloor){
    for(const {rect:[x,z,w,d],side} of room.doors){
     const surface={top:[x,z+d,w,.25],bottom:[x,z-.25,w,.25],left:[x+w,z,.25,d],right:[x-.25,z,.25,d]}[side]
     slab(level,surface,213,ceiling-213,surfaceKey(room,'wall','wall:'+room.id))
    }
   }
   for(const face of [...room.walls,...room.windows]){
    const {side,rect:[x,z,w,d]}=face
    const outer=x<0||z<0||x>=690||z>=1172
    const window=room.windows.includes(face)
    const surface={top:[x,z+d,w,.25],bottom:[x,z-.25,w,.25],left:[x+w,z,.25,d],right:[x-.25,z,.25,d]}[side]
    const height=tourFloor?(window?82:ceiling):outer?(window?82:202):93
    if(isPanorama(face.rect)){
     if(tourFloor)slab(level,surface,204,ceiling-204,surfaceKey(room,'wall','wall:'+room.id))
     continue
    }
    const skin=slab(level,surface,0,height,surfaceKey(room,'wall','wall:'+room.id))
    if(tourFloor&&window)slab(level,surface,204,ceiling-204,surfaceKey(room,'wall','wall:'+room.id))
    if(outer)sides.push({side,high:skin})
   }
  }
 }
 if(tourFloor&&storey.number===2){
  slab(level,[-30,-30,750,1232],ceiling,8,'#fffaf1')
  for(const rect of [[0,0,690,624],[0,624,489,33],[0,657,359,100],[0,757,690,415]]){
   slab(level,rect,-15.5,1,'#fffaf1')
  }
  for(const [x,z,w,d] of [[359,624,331,3],[359,624,3,33]]){
   for(let i=0;i<Math.max(w,d);i+=20)slab(level,[x+(w>d?i:0),z+(d>w?i:0),3,3],0,88,'#51534c')
   slab(level,[x-1,z-1,w+2,d+2],88,6,'#936340')
  }
 }else if(!single||single.id===2)buildStairs()
 function buildStairs(){
  const upstairs=storey.number===2
  if(upstairs){
   for(const rect of storey.stairCut)slab(level,rect,-321,2,'#483929')
   for(const rect of [[359,755,331,2],[688,624,2,133],[489,624,201,2],[359,657,130,2],[489,624,2,33]]){
    slab(level,rect,-320,320,'#806649')
   }
  
   for(let x=365;x<=685;x+=40)slab(level,[x-2,619,4,4],0,81,'#4e5046')
   slab(level,[361,617,328,8],81,6,'#936340')
  }
  if(tourFloor){
   // Inner stringer separates the flights, with a matching rail on the return.
   slab(level,[359,651,234,6],0,150,'#d7c6ac')
   slab(level,[359,651,4,106],0,315,'#e1dace')
   slab(level,[359,751,331,6],0,330,'#e1dace')
   for(let i=0;i<=9;i++){
    const x=359+26*i,y=walkRise*(18-i)
    slab(level,[x-2,652,4,4],146,y+88-146,'#51534c')
   }
   const rail=box(level,476,walkRise*13.5+88,654,Math.hypot(234,walkRise*9),6,7,'#936340')
   rail.rotation.z=-Math.atan2(walkRise,26)
  }
  const rise=tourFloor?walkRise:315/storey.treads.length
  storey.treads.forEach((points,i)=>{
   const shape=new T.Shape()
   points.forEach(([x,z],k)=>k?shape.lineTo(x,-z):shape.moveTo(x,-z))
   shape.closePath()
   const geo=new T.ExtrudeGeometry(shape,{depth:rise,bevelEnabled:false})
   geo.rotateX(-Math.PI/2)
   const top=upstairs?-rise*i:rise*(i+1)
   const shade=upstairs?1-i*.04:.5+i*.02
   const stepMaterial=upstairs
    ? new T.MeshStandardMaterial({color:new T.Color('#b78254').multiplyScalar(shade)})
    : material('floor:2:'+shade)
   const step=new T.Mesh(geo,stepMaterial)
   step.position.y=top-rise
   level.add(step)
   const straight=upstairs ? i<9||i>=14 : i<4||i>=9
   const leading=straight?[points[0],points[3]]:[points[0],points[1]]
   const trailing=straight?[points[1],points[2]]:[points[0],points.at(-1)]
   const [a,b]=upstairs?trailing:leading
   const edge=box(level,(a[0]+b[0])/2,top+.5,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1]),1,2,'#63442d')
   edge.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0])
  })
 }
 return {level,update(sin,cos){
  const facing={top:cos,bottom:-cos,left:sin,right:-sin}
  for(const {side,high,low} of sides){
   high.visible=facing[side]>.05
   if(low)low.visible=!high.visible
  }
 }}
}
