// Public starter house. All distances in centimetres.
function spaces(rows){
 return rows.map(([id,name,parts,center])=>{
  const size=parts.reduce((sum,[x,z,w,d])=>sum+w*d,0)
  return {id,name,parts,center,area:(size/10000).toFixed(1).replace('.',','),note:parts.length===1?parts[0].slice(2).join(' × ')+' см':name}
 })
}
function exteriorWalls(number){
 return ['top','right','bottom','left'].map((side,i)=>{
  const horizontal=i%2===0,edge=[-38,690,1172,-38][i]
  const spans=(number===1?[[[219,261]],[[140,160],[900,140]],[[48,126],[294,103,true],[510,128]],[[130,170],[580,90],[939,120]]]:
    [[[85,140],[430,150]],[[120,120],[655,80],[965,110]],[[96,145],[445,145]],[[166,110],[485,145]]])[i]
  const cut=(a,b)=>horizontal?[a,edge,b,38]:[edge,a,38,b]
  const blocks=[],windows=[]
  let at=horizontal?-38:0
  for(const [x,w,door] of spans){
   blocks.push(cut(at,x-at))
   if(!door)windows.push(cut(x,w))
   at=x+w
  }
  blocks.push(cut(at,(horizontal?728:1172)-at))
  return {side,blocks,windows}
 })
}
function upperStorey(){
 const rooms=spaces([
  [7,'Галерея',[[210,370,480,50],[260,420,430,204],[260,624,99,133],[359,624,130,33],[0,757,359,110],[359,767,331,100]],[415,487]],
  [8,'Мастерская',[[320,0,370,360]],[505,180]],
  [9,'Спальня',[[350,877,340,295]],[520,1024]],
  [10,'Детская',[[0,877,340,295]],[170,1024]],
  [11,'Кабинет',[[0,370,200,377],[200,430,50,317]],[125,550]],
  [12,'Гостевая',[[0,0,310,360]],[155,180]]
 ])
 const exterior=exteriorWalls(2)
 const partitions=[[310,0,10,360],[0,360,215,10],[305,360,84,10],[479,360,211,10],
 [200,370,10,60],[210,420,50,10],[250,430,10,50],[250,570,10,177],[0,747,260,10],[359,757,331,10],
 [0,867,119,10],[209,867,211,10],[510,867,180,10],[340,877,10,295]]
 const doorways=[[215,360,90,10],[389,360,90,10],[250,480,10,90],[119,867,90,10],[420,867,90,10]]
 const treads=[]
 for(let i=0;i<9;i++){
  const x=359+i*26
  treads.push([[x,657],[x+26,657],[x+26,757],[x,757]])
 }
 const pivot=[593,657]
 const turn=[[593,757],[654,757],[690,710],[690,657],[690,624],[593,624]]
 for(let i=1;i<turn.length;i++){
  const tread=[pivot,turn[i-1]]
  if(i===2)tread.push([690,757])
  tread.push(turn[i])
  treads.push(tread)
 }
 for(let x=593;x>489;x-=26)treads.push([[x,657],[x-26,657],[x-26,624],[x,624]])
 const stairCut=[[359,657,234,100],[489,624,201,33],[593,657,97,100]]
 return {number:2,rooms,exterior,partitions,doorways,treads,stairCut,area:totalArea(rooms)}
}

function totalArea(rooms){return rooms.reduce((n,r)=>n+Number(r.area.replace(',','.')),0).toFixed(1).replace('.',',')}
function groundStorey(){
 const rooms=spaces([
  [1,'Прихожая',[[245,470,445,70],[245,540,244,114],[245,654,114,97],[245,751,160,421]],[323,883]],
  [2,'Лестница',[[489,540,201,114],[359,654,331,97]],[550,690]],
  [3,'Столовая',[[0,790,235,382]],[118,980]],
  [4,'Ванная',[[0,470,235,310]],[118,625]],
  [5,'Гостиная',[[0,0,690,460]],[345,230]],
  [6,'Кухня',[[415,761,275,411]],[553,966]]
 ])
 const exterior=exteriorWalls(1)
 const partitions=[[0,460,310,10],[410,460,280,10],[235,470,10,87],[235,647,10,231],[235,968,10,204],[0,780,235,10],
 [405,751,285,10],[405,761,10,111],[405,962,10,210]]
 const doorways=[[310,460,100,10],[235,557,10,90],[235,878,10,90],[405,872,10,90],[294,1172,103,38]]
 const treads=[]
 for(let x=489;x<593;x+=26)treads.push([[x,540],[x+26,540],[x+26,654],[x,654]])
 const corner=[593,654]
 const outline=[[593,540],[650,540],[690,609],[690,654],[690,702],[593,751]]
 for(let i=1;i<outline.length;i++){
  const tread=[corner,outline[i-1]]
  if(i===2)tread.push([690,540])
  if(i===5)tread.push([690,751])
  tread.push(outline[i])
  treads.push(tread)
 }
 for(let x=593;x>359;x-=26)treads.push([[x,654],[x-26,654],[x-26,751],[x,751]])
 return {number:1,rooms,exterior,partitions,doorways,treads,area:totalArea(rooms)}
}

const floors=[groundStorey(),upperStorey()]
// A wall can border two rooms. Clip each painted face to the room on its side.
function contact([x,z,w,d],[left,top,width,depth]){
 const startX=Math.max(x,left),endX=Math.min(x+w,left+width)
 const startZ=Math.max(z,top),endZ=Math.min(z+d,top+depth)
 if(endX>startX && (z+d===top||z===top+depth)){
  return {rect:[startX,z,endX-startX,d],side:z+d===top?'top':'bottom'}
 }
 if(endZ>startZ && (x+w===left||x===left+width)){
  return {rect:[x,startZ,w,endZ-startZ],side:x+w===left?'left':'right'}
 }
}
for(const floor of floors){
 const walls=[...floor.partitions,...floor.exterior.flatMap(side=>side.blocks)]
 const windows=floor.exterior.flatMap(side=>side.windows)
 for(const room of floor.rooms){
  room.x=Math.min(...room.parts.map(p=>p[0]))
  room.z=Math.min(...room.parts.map(p=>p[1]))
  room.width=Math.max(...room.parts.map(([x,z,w])=>x+w))-room.x
  room.depth=Math.max(...room.parts.map(([x,z,w,d])=>z+d))-room.z
  const adjacent=rects=>room.parts.flatMap(part=>rects.map(rect=>contact(rect,part)).filter(Boolean))
  room.walls=adjacent(walls)
  room.windows=adjacent(windows)
  room.doors=adjacent(floor.doorways)
  // Extend the horizontal cuts to the outer faces of adjoining walls.
  room.outline=room.walls.map(({side,rect})=>{
   if(side==='left'||side==='right')return {side,rect}
   const [x,z,width,depth]=rect
   let start=x,end=x+width
   const edge=side==='top'?z+depth:z
   for(const face of room.walls){
    const [left,top,w,d]=face.rect
    if(top!==edge&&top+d!==edge)continue
    if(face.side==='left'&&left+w===x)start=left
    if(face.side==='right'&&left===x+width)end=left+w
   }
   return {side,rect:[start,z,end-start,depth]}
  })
 }
}
const allRooms=floors.flatMap(f=>f.rooms)
let floor=floors[1],activeRoom=null,showNumbers=true
const shownRooms=()=>activeRoom?[activeRoom]:floor.rooms
const frame=()=>activeRoom||{x:0,z:0,width:690,depth:1172}
function placeNumber(index,x,y){
 const pin=$('markers').children[index]
 pin.style.left=x+'px'
 pin.style.top=y+'px'
}
