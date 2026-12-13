const $ = id => document.getElementById(id)
const initial = [
 {id:'bed',name:'Кровать',w:160,d:200,h:55,x:120,z:0,q:3,color:'#648981'},
 {id:'side',name:'Тумбочка',w:40,d:40,h:50,x:280,z:160,q:3,color:'#aa7351'},
 {id:'pc',name:'Компьютерный стол',w:140,d:60,h:75,x:0,z:205,q:1,color:'#465966'},
 {id:'desk',name:'Письменный стол',w:140,d:60,h:75,x:0,z:345,q:2,color:'#b38350'},
 {id:'rack',name:'Вешалка на колёсах',w:90,d:45,h:155,x:275,z:210,q:3,color:'#bd6947'},
 {id:'closet',name:'Шкафчик',w:80,d:50,h:120,x:270,z:310,q:3,color:'#9e6748'},
 {id:'shelf',name:'Стеллаж',w:75,d:30,h:145,x:0,z:115,q:1,color:'#8b795a'}
]
const fields=['w','d','h','x','z']
const storageKey='domiki-guest-v1'
const historyStack=[]
const defaultWall='#eeeae0',defaultFloor='#e0c296'
const types=new Map([...initial,doorType,...collectionTypes].map(p=>[p.id,p]))
const labels={bed:'Кровать',side:'Тумба',pc:'ПК',desk:'Стол',rack:'Вешалка',closet:'Шкаф',shelf:'Стеллаж'}
function piece(type,id){
 const source=types.get(type)
 return {wood:'#dfb484',accent:type==='bed'?'#527973':'#314044',...source,type,id}
}
const originals=()=>initial.map(p=>piece(p.id,p.id))
const validColor=v=>typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v)
function paintOf(p){
 return noWood(p)||fabric(p)||p.family===4?p.accent:p.wood
}
function overlap(a,size,c,d){
 return Math.max(0,Math.min(a+size,c+d)-Math.max(a,c))
}
function problem(room,p,arr,restoring=false){
 if(mounted(p)){
  if(p.lift+p.h>(room.id>6?325:315))return 'Предмет выше потолка.'
  if(!attached(room,p))return 'Выбери сплошной участок стены или измени высоту от пола.'
 }
 const a=bounds(p)
 const x=a.x+room.x,z=a.z+room.z
 let inside=0
 for(const [left,top,w,d] of room.parts){
  inside+=overlap(x,a.width,left,w)*overlap(z,a.depth,top,d)
 }
 if(inside!==a.width*a.depth)return 'Предмет выходит за границы помещения.'
 if(room.id===5&&!restoring&&z<36&&x<393&&x+a.width>306){
  const old=arr.find(other=>other.id===p.id)
  if(!old||old.x!==p.x||old.z!==p.z||old.w!==p.w||old.d!==p.d||old.q!==p.q)
   return 'Оставь 36 см для прохода перед панорамной дверью.'
 }
 for(const {rect:[left,top,w,d]} of room.doors){
  const closed=w<d
   ? x<=left+w&&x+a.width>=left&&z<top+d&&z+a.depth>top
   : x<left+w&&x+a.width>left&&z<=top+d&&z+a.depth>=top
  if(closed)return 'Здесь дверной проём.'
 }
 for(const other of arr){
  if(other.id===p.id)continue
  const b=bounds(other)
  if(mounted(p)||mounted(other)){
   const top=t=>(t.lift||0)+t.h*({side:1.66,bed:1.51,pc:1.65,desk:1.36,closet:1.25}[t.type]||1)
   if(top(p)<=(other.lift||0)||top(other)<=(p.lift||0))continue
  }
  if(a.x<b.x+b.width && b.x<a.x+a.width && a.z<b.z+b.depth && b.z<a.z+a.depth&&intersects(p,other))
   return 'Пересечение с предметом «'+b.name+'».'
 }
 return ''
}
function readPiece(record,ids){
 if(!/^[a-zA-Z0-9_-]{1,60}$/.test(record?.id))return
 const type=record?.type??record?.id
 if(type==='door'||!types.has(type)||typeof record.id!=='string'||ids.has(record.id))return
 const p=piece(type,record.id)
 if(typeof record.solid==='boolean')p.solid=record.solid
 if(Number.isFinite(record.q)&&record.q>=0&&record.q<4)p.q=quarter(degrees(record))
 if(mounted(p)&&Number.isInteger(record.lift)&&record.lift>=0&&record.lift<=325)p.lift=record.lift
 for(const field of fields)if(Number.isInteger(record[field]))p[field]=record[field]
 for(const field of ['wood','accent'])if(validColor(record[field]))p[field]=record[field]
 if(type==='plasma')Object.assign(p,tvSize(Number.isInteger(record.diagonal)&&record.diagonal>=19&&record.diagonal<=120?record.diagonal:55))
 if(p.w<minSize(p,'w')||p.w>1172||p.d<minSize(p,'d')||p.d>1172||p.h<minSize(p,'h')||p.h>325)return
 ids.add(p.id)
 return p
}
function loadHouse(saved){
 const state={doors:{},reserve:[]}
 if(arguments.length===0)try{saved=JSON.parse(localStorage.getItem(storageKey))}catch{}
 const ids=new Set()
 for(const room of allRooms){
  const data=saved?.[room.id]
  const records=data?.items
  const items=[]
  if(Array.isArray(records)&&room.id!==2){
   // Keep items that still fit in place before relocating displaced ones.
   const displaced=[]
   for(const record of records.slice(0,100)){
    const p=readPiece(record,ids)
    if(p)(problem(room,p,items,true)?displaced:items).push(p)
   }
   for(const p of displaced){
    const b=bounds(p)
    const near={...p,x:Math.max(0,Math.min(p.x,room.width-b.width)),z:Math.max(0,Math.min(p.z,room.depth-b.depth))}
    const next=problem(room,near,items)?locate(p,room,items):near
    if(next)items.push(next)
    else state.reserve.push(p)
   }
  }else if(room.id===9)items.push(...originals())
  state[room.id]={items,wall:validColor(data?.wall)?data.wall:defaultWall,
   floor:validColor(data?.floor)?data.floor:defaultFloor}
  for(const key of ['wall','floor']){
   const id=validSurface(data?.[key+'Finish'],key)
   if(id)state[room.id][key+'Finish']=id
  }
 }
 if(Array.isArray(saved?.reserve))for(const record of saved.reserve.slice(0,1100)){
  const p=readPiece(record,ids)
  if(p)state.reserve.push(p)
 }
 for(const s of slots){
  const record=saved?.doors?.[s.id]
  if(!record||!/^[a-zA-Z0-9_-]{1,60}$/.test(record.id)||typeof record.id!=='string'||ids.has(record.id))continue
  const p=fitDoor(piece('door',record.id),s)
  for(const field of ['wood','accent'])if(validColor(record[field]))p[field]=record[field]
  p.solid=record.solid===true
  state.doors[s.id]=p
  ids.add(p.id)
 }
 return state
}
let house=loadHouse(),selected=null,plan=false,sceneView,drag
const contents=()=>activeRoom?[...house[activeRoom.id].items,...installed(activeRoom)]:[]
const current=()=>contents().find(p=>p.id===selected)
function save(){
 if(visit)return
 if(persona)return syncHome()
 try{
  localStorage.setItem(storageKey,JSON.stringify(house))
  $('saving').textContent='Сохранено в этом браузере'
 }catch{$('saving').textContent='Сохранение в этом браузере недоступно.'}
}
function remember(snapshot=structuredClone(house)){
 historyStack.push({snapshot,room:activeRoom,floor})
 if(historyStack.length>80)historyStack.shift()
 $('undo').disabled=false
}
function refreshList(){
 const reserve=$('reserve')
 reserve.hidden=!!visit||!house.reserve.length
 reserve.querySelector('summary').textContent='В запасе · '+house.reserve.length
 $('storedItems').replaceChildren()
 if(!reserve.hidden&&activeRoom&&activeRoom.id!==2)for(const item of house.reserve){
  const button=document.createElement('button')
  button.textContent=item.name+' · '+item.w+' × '+item.d+' × '+item.h+' см'
  button.onclick=()=>openStudio(true,false,item.type,item)
  $('storedItems').append(button)
 }
 const list=$('list')
 list.replaceChildren()
 for(const p of contents()){
  const button=document.createElement('button')
  button.dataset.item=p.id
  const label=document.createElement('b'),size=document.createElement('span')
  label.textContent=p.type==='door'?'Дверь · №'+p.slot:p.name
  size.className='size'
  button.append(label,size)
  button.onclick=()=>{
   select(selected===p.id?null:p.id)
   if(selected&&innerWidth<940)$('editor').scrollIntoView({block:'nearest'})
  }
  list.append(button)
 }
 $('itemHint').textContent=contents().length?'Ширина × глубина × высота в см. Стрелки сдвигают мебель на 1 см. У модели «Кровать» указана высота спального места.':'Здесь пока пусто. Открой каталог и выбери предмет.'
 if(activeRoom&&installed(activeRoom).length&&!house[activeRoom.id].items.length)
  $('itemHint').textContent='Размеры полотна указаны в сантиметрах. Дверь привязана к проёму.'
}
function select(id){
 const wasSelected=selected
 selected=id
 if(id!==wasSelected)showShelf(id?'edit':'placed')
 $('message').textContent=''
 $('editor').hidden=!id
 $('pencil').hidden=!id
 if(id){
  const p=current()
  const door=p.type==='door'
  $('name').textContent=door?'Дверь · №'+p.slot:p.name
  $('editor').querySelector('form').hidden=door
  $('editHint').textContent=door?'Наведи прицел на дверь и нажми E.':mounted(p)?'Перетащи к нужной стене. Высота от пола измеряется до нижнего края.':'Тяни зелёное кольцо для поворота. Отступы в см от левой и верхней стен.'
  $('quickBoard').hidden=noWood(p)
  $('quickBoard').setAttribute('aria-pressed',!!p.solid)
  $('finishType').textContent=p.solid?'ЛДСП':'Дерево'
  if(!door){
   dimensionFields(p,'')
   for(const k of ['x','z'])$(k).value=p[k]
   $('angle').parentElement.hidden=mounted(p)
   $('angle').disabled=mounted(p)
   $('angle').value=degrees(p)
   $('wallSide').parentElement.hidden=!mounted(p)
   $('wallSide').value=p.q
  }
  $('woodLabel').hidden=noWood(p)
  $('pencil').setAttribute('aria-label','Редактировать в 3D · '+p.name)
  $('materialLabel').textContent=accentName(p)
  $('woodPaint').value=p.wood
  $('accentPaint').value=p.accent
  document.querySelector('aside').scrollTop=0
 }
 contents().forEach((p,i)=>{
  const button=$('list').children[i]
  button.style.setProperty('--color',paintOf(p))
  button.setAttribute('aria-pressed',p.id===id)
  button.lastChild.textContent=p.w+' × '+p.d+' × '+p.h
 })
 $('undo').disabled=!historyStack.length
 render()
}
function changed(id){
 sceneView?.rebuild()
 refreshList()
 select(id)
 save()
}
function update(next,record=true){
 if(visit||next.type==='door')return false
 const error=problem(activeRoom,next,house[activeRoom.id].items)
 $('message').textContent=error
 if(error)return false
 const p=current()
 if([...fields,'q','diagonal','lift'].every(k=>next[k]===p[k])){if(record)select(selected);return false}
 if(record)remember()
 const resized=['w','d','h','lift'].some(k=>next[k]!==p[k])
 Object.assign(p,next)
 if(resized)sceneView?.rebuild()
 select(selected)
 if(record)save()
 return true
}
// A free rectangle can be slid to a boundary or a neighbour on either axis.
function locate(p,room=activeRoom,items=house[room.id].items){
 if(mounted(p))return wallPlace(p,room,items)
 const xs=new Set([0]),zs=new Set([0])
 if(room.id===5){xs.add(393);zs.add(36)}
 for(const [x,z,w,d] of room.parts){
  xs.add(x-room.x)
  zs.add(z-room.z)
 }
 for(const item of items){
  const b=bounds(item)
  xs.add(b.x+b.width)
  zs.add(b.z+b.depth)
 }
 for(const {rect:[x,z,w,d]} of room.doors){
  xs.add(x+w-room.x+1)
  zs.add(z+d-room.z+1)
 }
 for(const q of [p.q,quarter(degrees(p)+90)]){
  const b=bounds({...p,q})
  const candidates=[...xs].flatMap(x=>[...zs].map(z=>({...p,x,z,q})))
  candidates.unshift({...p,x:Math.floor((room.width-b.width)/2),z:Math.floor((room.depth-b.depth)/2),q})
  const free=candidates.find(a=>!problem(room,a,items))
  if(free)return free
 }
}
$('pencil').onclick=()=>openStudio(false)
$('quickPalette').onclick=()=>openStudio(false,true)
function removeSelected(){
 if(visit||!current())return
 remember()
 const p=current(),items=house[activeRoom.id].items
 if(p.type==='door')delete house.doors[p.slot]
 else items.splice(items.indexOf(p),1)
 changed(null)
}
$('remove').onclick=removeSelected
$('undo').onclick=()=>{
 if(visit||!historyStack.length||drag)return
 const last=historyStack.pop()
 house=last.snapshot
 const section=shelf
 openView(last.floor,last.room)
 if(section==='walls'||section==='floors')showShelf(section)
 save()
}
$('reset').onclick=()=>{
 remember()
 house[activeRoom.id].items=originals().map(p=>({...p,id:crypto.randomUUID()}))
 changed(null)
}
for(const k of fields){
 const input=$(k)
 input.type='number'
 input.required=true
 input.min=['x','z'].includes(k)?0:20
 input.max=k==='h'?325:1172
}
$('editor').querySelector('form').onsubmit=e=>{
 e.preventDefault()
 const p=current()
 let next=readDimensions(p,'')
 if(!next)return
 next.x=$('x').valueAsNumber
 next.z=$('z').valueAsNumber
 if(mounted(p)){
  const q=Number($('wallSide').value)
  if(q!==p.q||!attached(activeRoom,next)){
   next=wallPlace(next,activeRoom,house[activeRoom.id].items,footprint(next),q)
   if(!next){$('message').textContent='На выбранной стене нет места.';return}
  }
 }else if($('angle').valueAsNumber!==degrees(p))next=rotatePiece(next,$('angle').valueAsNumber)
 update(next)
}
$('diagonal').oninput=()=>readDimensions(current(),'')
$('close').onclick=()=>select(null)
window.addEventListener('keydown',e=>{
 if(visit||document.querySelector('dialog[open]')||walker||$('studio').open||$('destination').open||drag||['INPUT','SELECT'].includes(e.target.tagName))return
 if(e.key==='Escape'){
  if(selected)select(null)
  else if(shelf==='items'&&category){$('allKinds').click();return}
  else if(activeRoom)openView(floor,null)
 }
 if(!selected)return
 if(e.key==='Delete'){removeSelected();return}
 const delta={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
 if(!delta)return
 e.preventDefault()
 const p=current()
 update({...p,x:p.x+delta[0],z:p.z+delta[1]})
})
for(const key of ['wood','accent','wall','floor']){
 const input=$(key+'Paint')
 let before
 function applyColor(){
  const targets=['wood','accent'].includes(key)?[current()]:shownRooms().map(room=>house[room.id])
  const switchSurface=targets.some(t=>t?.[key+'Finish'])
  if(visit||!targets[0]||(!switchSurface&&targets.every(t=>t[key]===input.value)))return
  if(!before)before=structuredClone(house)
  for(const target of targets){
   target[key]=input.value
   delete target[key+'Finish']
  }
  if(switchSurface){
   sceneView?.setView(false)
   refreshSurfaces(key)
   mode(plan)
   return
  }
  if(selected)$('list').children[contents().indexOf(current())].style.setProperty('--color',paintOf(current()))
  render()
 }
 input.oninput=applyColor
 input.onchange=input.onblur=e=>{
  if(e.type==='change')applyColor()
  if(before){remember(before);before=null;save()}
 }
}
const view=$('view')
let scale,ox,oz
function drawPlan(){
 const canvas=$('drawing'),ctx=canvas.getContext('2d')
 const W=view.clientWidth,H=view.clientHeight
 canvas.width=W*2
 canvas.height=H*2
 const region=frame()
 const pad=activeRoom?95:30
 const margin=80
 scale=Math.min((W-pad)/(region.width+margin),(H-pad)/(region.depth+margin))
 ox=(W-region.width*scale)/2
 oz=(H-region.depth*scale)/2
 ctx.setTransform(2*scale,0,0,2*scale,2*ox-region.x*scale*2,2*oz-region.z*scale*2)
 function fill([x,z,w,d],color){
  ctx.fillStyle=color
  ctx.fillRect(x,z,w,d)
 }
 if(!activeRoom){
  for(const rect of floor.partitions)fill(rect,'#334640')
  for(const side of floor.exterior){
   for(const rect of side.blocks)fill(rect,'#334640')
   for(const rect of side.windows)fill(rect,'#6fa4b7')
  }
 }
 for(const room of shownRooms()){
  const paint=house[room.id]
  for(const part of room.parts){
   fill(part,surfaceColor(room,'floor'))
   if(paint.floorFinish)drawFloorFinish(ctx,part,paint.floorFinish)
   else if(activeRoom){
    ctx.save()
    ctx.beginPath()
    ctx.rect(...part)
    ctx.clip()
    for(let x=room.x;x<room.x+room.width;x+=10)fill([x,room.z,.5,room.depth],'#35241140')
    for(let z=room.z;z<room.z+room.depth;z+=10)fill([room.x,z,room.width,.5],'#35241140')
    ctx.restore()
   }
  }
  for(const {rect} of activeRoom?room.outline:room.walls){
   fill(rect,'#334640')
   const [x,z,w,d]=rect
   if(w>4&&d>4)fill([x+2,z+2,w-4,d-4],surfaceColor(room,'wall'))
  }
  for(const {rect} of room.windows){
   fill(rect,'#6fa4b7')
   if(isPanorama(rect)){
    fill([306,-38,87,38],'#eef8fa')
    fill([306,-9,87,5],'#246076')
   }
  }
  for(const {rect} of room.doors)fill(rect,'#fffdfa')
  if(!activeRoom)for(const p of paint.items){
   drawFootprint(ctx,p,room.x,room.z,1,()=>fill([0,0,p.w,p.d],paintOf(p)))
  }
 }
 for(const s of slots){
  const door=house.doors[s.id]
  if(!door||s.level!==floor.number-1||(activeRoom&&!slotsFor(activeRoom).includes(s)))continue
  fill(s.rect,selected===door.id?'#107252':door.wood)
 }
 if(!activeRoom||activeRoom.id===2){
  ctx.strokeStyle='#65513b'
  ctx.lineWidth=2
  if(floor.number===1)fill([359,654,234,97],house[1].floor)
  for(const [i,tread] of (floor.planTreads||floor.treads).entries()){
   ctx.beginPath()
   for(const [x,z] of tread)ctx.lineTo(x,z)
   ctx.closePath()
   ctx.fillStyle='hsl(35 43% '+(87-i*2)+'%)'
   ctx.fill()
   ctx.stroke()
  }
  if(!activeRoom){
   floor.rooms.forEach(({center:[x,z]},i)=>placeNumber(i,ox+x*scale,oz+z*scale))
   return
  }
 }
 ctx.setTransform(2,0,0,2,2*ox,2*oz)
 function rect(x,z,w,d,color){fill([x*scale,z*scale,w*scale,d*scale],color)}
 function label(str,x,z,angle=0,color='#192e29'){
  ctx.save()
  ctx.translate(x*scale,z*scale)
  ctx.rotate(angle)
  ctx.fillStyle=color
  ctx.font='bold '+(W<600?12:14)+'px Arial'
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.fillText(str,0,0)
  ctx.restore()
 }

 label(region.width+' см',region.width/2,-38-18/scale)
 label(region.depth+' см',region.width+38+18/scale,region.depth/2,-Math.PI/2)

 if(region.id===9){
  label('Вход 90',-28/scale,54,-Math.PI/2)
  label('Окно 150',125,435+20/scale)
 }
 const items=house[activeRoom.id].items
 for(const p of items.slice().sort((a,b)=>(a.lift||0)-(b.lift||0))){
  drawFootprint(ctx,p,0,0,scale,()=>{
   const {w,d}=p
   rect(0,0,w,d,p.id===selected?'#11634c':'#635b52')
   if(Math.min(w,d)>4){
    rect(1.6,1.6,w-3.2,d-3.2,'#fffefa')
    rect(1.6,1.6,w-3.2,d-3.2,p.id===selected?'#91d5bd':paintOf(p)+'70')
   }
   let angle=w>=d?0:-Math.PI/2
   if(Math.cos(angle-angleOf(p))<-.001)angle+=Math.PI
   const name=labels[p.type]||p.name
   if(Math.min(w,d)*scale>18){
    if(Math.max(w,d)*scale>name.length*7.4)label(name,w/2,d/2,angle)
    else if(Math.max(w,d)*scale>28)label(name.slice(0,2)+'.',w/2,d/2,angle)
   }
   if(d>=6)rect(w*.25,d-4,w*.5,2,'#45564c')
  })
 }

 const base=items.find(p=>p.type==='bed'),shelving=items.find(p=>p.type==='shelf')
 if(!base||!shelving||!Number.isInteger(base.q)||!Number.isInteger(shelving.q))return
 const bed=bounds(base),shelf=bounds(shelving)
 const gap=bed.x-shelf.x-shelf.width
 const overlap=Math.min(bed.z+bed.depth,shelf.z+shelf.depth)-Math.max(bed.z,shelf.z)
 const z=Math.max(bed.z,shelf.z)+overlap/2
 const blocked=items.map(bounds).some(p=>p.x<bed.x && p.x+p.width>shelf.x+shelf.width && p.z<z+10 && p.z+p.depth>z-10)
 if(!blocked&&gap*scale>=43&&overlap>=30){
  rect(bed.x-gap/2-22/scale,z-9/scale,44/scale,18/scale,'white')
  label('↔ '+gap,bed.x-gap/2,z,0,'#125642')
 }
}

function render(){
 if(walker){drawWalk();return}
 if(plan){drawPlan();showGizmo((x,z)=>[ox+x*scale,oz+z*scale],0,scale)}
 else sceneView?.draw()
}
function mode(flat){
 plan=flat
 $('drawing').hidden=!plan
 $('model').hidden=plan
 $('controls').hidden=plan
 $('volume').setAttribute('aria-pressed',!plan)
 $('flat').setAttribute('aria-pressed',plan)
 $('numbers').hidden=!!activeRoom
 $('markers').hidden=!!activeRoom||(!plan&&!showNumbers)
 if(activeRoom){
  $('guide').textContent=plan?(house[activeRoom.id].floorFinish?'Швы плитки показаны в масштабе. Размеры указаны в сантиметрах.':'Клетка 10 см. Размеры указаны в сантиметрах.'):'Тяни фон для вращения, мебель — для перестановки.'
  if(activeRoom.id===2)$('guide').textContent='Лестница соединяет холлы №1 и №7.'
 }else{
  $('guide').textContent=plan?'Нажми на комнату, чтобы открыть её.':'Тяни модель для вращения. Нажми на комнату для редактирования.'
 }
 render()
}
function openView(nextFloor,room){
 if(drag)return
 floor=nextFloor
 activeRoom=room
 selected=null
 const title=room?room.name+' №'+room.id:floor.number===1?'Первый этаж':'Второй этаж'
 $('heading').textContent=title
 $('summary').textContent=(room||floor).area+' м² по плану'
 $('first').setAttribute('aria-pressed',floor.number===1)
 $('second').setAttribute('aria-pressed',floor.number===2)
 $('overview').hidden=!!room
 $('whole').hidden=!room
 $('furnishing').hidden=!room||room.id===2
 $('reset').hidden=room?.id!==9
 $('panelTitle').hidden=!!room
 $('description').textContent=room?.note||''
 $('paintScope').textContent=room?'Отделка выбранного помещения':'Отделка всего этажа. Для отдельной комнаты выбери её на модели.'
 for(const key of ['wall','floor']){
  const values=shownRooms().map(r=>house[r.id][key])
  $(key+'Paint').value=values[0]
  if(values.some(v=>v!==values[0]))$('paintScope').textContent='Отделка в комнатах различается. Новый цвет применится ко всему этажу.'
 }
 $('drawing').setAttribute('aria-label','План. '+title)
 $('model').setAttribute('aria-label','Объёмная модель. '+title)
 $('rooms').replaceChildren()
 $('markers').replaceChildren()
 for(const entry of floor.rooms){
  const button=document.createElement('button')
  button.innerHTML='<strong>'+entry.id+'</strong><span><b>'+entry.name+'</b><span class="size">'+entry.area+' м²</span></span>'
  button.onclick=()=>openView(floor,entry)
  $('rooms').append(button)
  const pin=document.createElement('span')
  pin.textContent=entry.id
  $('markers').append(pin)
 }
 document.querySelector('aside').scrollTop=0
 if(innerWidth<940)window.scrollTo(0,0)
 refreshList()
 resetCatalog()
 refreshVisit()
 sceneView?.setView()
 mode(plan)
 select(null)
}
$('first').onclick=()=>openView(floors[0],null)
$('second').onclick=()=>openView(floors[1],null)
$('whole').onclick=()=>openView(floor,null)
$('numbers').onclick=()=>{
 showNumbers=!showNumbers
 $('numbers').setAttribute('aria-pressed',showNumbers)
 mode(plan)
}
$('volume').onclick=()=>mode(false)
$('flat').onclick=()=>mode(true)
$('left').onclick=()=>sceneView.rotate(-Math.PI/4)
$('right').onclick=()=>sceneView.rotate(Math.PI/4)
$('home').onclick=()=>sceneView.reset()
function point(e,hitTest=true){
 const r=view.getBoundingClientRect()
 const x=e.clientX-r.left,y=e.clientY-r.top
 if(!plan)return sceneView.pick(x,y,hitTest)
 const pos={x:(x-ox)/scale,z:(y-oz)/scale}
 if(!activeRoom)return pos
 const slot=slotsFor(activeRoom).find(s=>house.doors[s.id]&&inside(pos.x+activeRoom.x,pos.z+activeRoom.z,s.rect))
 if(slot)return {...pos,id:house.doors[slot.id].id}
 const hit=house[activeRoom.id].items.slice().sort((a,b)=>(b.lift||0)-(a.lift||0)).find(p=>hitPiece(p,pos.x,pos.z,mounted(p)?3/scale:0))
 return {...pos,id:hit?.id}
}

view.onpointerdown=e=>{
 if(walker||drag||e.button!==0)return
 const start=point(e)
 view.setPointerCapture(e.pointerId)
 drag={start,screen:e.clientX,top:e.clientY,pointer:e.pointerId,original:structuredClone(house)}
 if(visit)drag.start.id=null
 else if(activeRoom)select(start.id||null)
}
view.onpointermove=e=>{
 if(!drag||drag.pointer!==e.pointerId)return
 const dx=e.clientX-drag.screen,dy=e.clientY-drag.top
 if(!drag.moved && Math.hypot(dx,dy)<4)return
 drag.moved=true
 if(!drag.start.id){
  if(!plan)sceneView.rotate((drag.screen-e.clientX)*.009,dy*.005)
  drag.screen=e.clientX
  drag.top=e.clientY
  return
 }
 const start=drag.original[activeRoom.id].items.find(p=>p.id===drag.start.id)
 if(!start)return
 const pos=point(e,false),b=bounds(start)
 const x=Math.max(0,Math.min(activeRoom.width-b.width,Math.round(start.x+pos.x-drag.start.x)))
 const z=Math.max(0,Math.min(activeRoom.depth-b.depth,Math.round(start.z+pos.z-drag.start.z)))
 let next={...start,x,z}
 if(mounted(start)){
  const c=footprint(start)
  next=wallPlace(start,activeRoom,house[activeRoom.id].items,{x:c.x+pos.x-drag.start.x,z:c.z+pos.z-drag.start.z})
 }
 if(next&&update(next,false))drag.changed=true
}

view.onpointerup=e=>{
 if(activeRoom||!drag||drag.moved||e.pointerId!==drag.pointer)return
 const {x,z}=drag.start
 const room=floor.rooms.find((room,i)=>{
  if($('markers').hidden)return false
  const r=$('markers').children[i].getBoundingClientRect()
  return Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<=20
 })||floor.rooms.find(room=>room.parts.some(([left,top,w,d])=>x>=left&&x<=left+w&&z>=top&&z<=top+d))

 if(room){
  drag=null
  openView(floor,room)
 }
}
view.onlostpointercapture=()=>{
 if(drag?.changed){
  remember(drag.original)
  save()
 }
 drag=null
}
new ResizeObserver(render).observe(view)
