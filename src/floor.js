function upperStorey(){
 // Centimetres from the upper left inside corner of the original drawing.
 // Footprints split at the offsets in the walls. Areas are the printed values.
 const rooms=[
  {id:7,name:'Холл',area:'15,2',center:[458,491],
   parts:[[242,353,448,271],[242,624,117,133],[359,624,130,33],[242,757,118,118]],
   note:'Холл соединяет пять комнат. Лестница расположена у правой наружной стены.'},
  {id:8,name:'Комната',area:'16,5',center:[450,171],
   parts:[[210,0,480,343]],note:'4,80 × 3,43 м. На верхней стене окно шириной 1,50 м.'},
  {id:9,name:'Спальня',area:'13',center:[527,989],
   parts:[[370,767,320,405]],note:'3,20 × 4,05 м.'},
  {id:10,name:'Комната',area:'13,1',center:[162,985],
   parts:[[0,768,233,117],[0,885,360,287]],note:'Комната с выступом у входа. Ширина вдоль окна 3,60 м, длина левой стены 4,04 м.'},
  {id:11,name:'Комната',area:'6,6',center:[116,615],
   parts:[[0,473,232,285]],note:'2,32 × 2,85 м. Дверной проём шириной 80 см выходит в холл.'},
  {id:12,name:'Комната',area:'9,6',center:[100,232],
   parts:[[0,0,200,353],[0,353,231,110]],note:'Длина 4,63 м. Ширина у дальней стены 2 м, у входа 2,31 м.'}
 ]

 // Wall rectangles exclude the openings. The side window is scaled from the scan.
 const exterior=[
  {side:'top',blocks:[[-30,-30,300,30],[420,-30,300,30]],windows:[[270,-30,150,30]]},
  {side:'right',blocks:[[690,0,30,654],[690,734,30,438]],windows:[[690,654,30,80]]},
  {side:'bottom',blocks:[[-30,1172,150,30],[270,1172,150,30],[570,1172,150,30]],
   windows:[[120,1172,150,30],[420,1172,150,30]]},
  {side:'left',blocks:[[-30,0,30,1172]],windows:[]}
 ]
 const partitions=[
  [200,0,10,343],[200,343,71,10],[361,343,329,10],
  [231,353,11,10],[231,453,11,10],[232,463,10,187],[232,730,10,38],[233,768,9,107],
  [0,463,232,10],[0,758,232,10],
  [233,875,23,10],[346,875,14,10],[360,757,330,10],
  [360,767,10,9],[360,866,10,306]
 ]
 const doorways=[[271,343,90,10],[231,363,11,90],[232,650,10,80],[256,875,90,10],[360,776,10,90]]
 // The 2.71 m hall and 4.05 m bedroom leave 1.33 m clear at the stair.
 // A descending straight run, turning steps and the visible return.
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
 return {number:2,rooms,exterior,partitions,doorways,treads,stairCut,area:'74'}
}

function groundStorey(){
 // Align the stairwell with the upper landing. Outer walls are 38 cm thick.
 const rooms=[
  {id:1,name:'Холл',area:'14,7',center:[312,789],
   parts:[[223,540,266,114],[223,654,136,97],[223,751,199,154],[286,905,136,16],[223,921,199,251]],
   note:'Вход в дом снизу на плане. Проём шириной 1,03 м.'},
  {id:2,name:'Лестница',area:'5,5',center:[561,698],
   parts:[[489,540,201,114],[359,654,331,97]],
   note:'Поворотная лестница ведёт в холл №7 второго этажа.'},
  {id:3,name:'Комната',area:'7,9',center:[104,980],
   parts:[[0,794,209,378]],note:'Два окна, на левой стене и у нижнего края плана.'},
  {id:4,name:'Комната',area:'5,0',center:[104,660],
   parts:[[0,540,208,238]],note:'Ширина 2,08 м. Окно 76 см и дверной проём 81 см.'},
  {id:5,name:'Комната',area:'36,2',center:[345,263],
   parts:[[0,0,690,525]],note:'6,90 × 5,25 м. Панорамное остекление 2,61 м с дверью в центре. По боковым стенам два окна. Потолок 3,15 м.'},
  {id:6,name:'Комната',area:'10,2',center:[563,958],
   parts:[[437,767,253,405]],note:'2,53 × 4,05 м. Окна на правой и нижней стенах.'}
 ]
 const exterior=[
  {side:'top',blocks:[[-38,-38,257,38],[480,-38,248,38]],windows:[[219,-38,261,38]]},
  {side:'right',blocks:[[690,0,38,289],[690,439,38,432],[690,1021,38,151]],
   windows:[[690,289,38,150],[690,871,38,150]]},
  {side:'bottom',blocks:[[-38,1172,103,38],[140,1172,154,38],[397,1172,156,38],[628,1172,100,38]],
   windows:[[65,1172,75,38],[553,1172,75,38]]},
  {side:'left',blocks:[[-38,0,38,292],[-38,442,38,215],[-38,733,38,86],[-38,921,38,251]],
   windows:[[-38,292,38,150],[-38,657,38,76],[-38,819,38,102]]}
 ]
 const partitions=[
  [0,525,280,15],[376,525,314,15],
  [208,540,15,94],[208,715,15,79],[209,794,14,20],[209,904,14,268],
  [0,778,208,16],[223,905,63,16],
  [422,751,268,16],[422,767,15,48],[422,905,15,267]
 ]
 const doorways=[[280,525,96,15],[208,634,15,81],[209,814,14,90],[422,815,15,90],[294,1172,103,38]]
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
 // On the survey the upper flight is cut diagonally above the first floor.
 const planTreads=treads.map((step,i)=>i<9?step:step.map(([x,z])=>
  [x,z===654?751-97*(x-359)/234:z]))
 return {number:1,rooms,exterior,partitions,doorways,treads,planTreads,area:'79,5'}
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
  // A single opening can span two rectangles of the same hall.
  room.doors=floor.doorways.flatMap(rect=>{
   const face=room.parts.map(part=>contact(rect,part)).find(Boolean)
   return face?[{side:face.side,rect}]:[]
  })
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
