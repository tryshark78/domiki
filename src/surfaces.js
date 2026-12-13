const surfaceImages=/*SURFACE_IMAGES*/{}
const surfaceOptions=[
 {id:'silver',name:'Серебристая штукатурка',group:'Обои',w:106,h:156,color:'#9e9a97'},
 {id:'linen',name:'Серый лён',group:'Обои',w:106,h:156,color:'#92918d'},
 {id:'graphite',name:'Графитовый мрамор',group:'Плитка',w:120,h:60,color:'#575553'},
 {id:'pearl',name:'Светло-серый камень',group:'Плитка',w:120,h:60,color:'#959491'}
]
const surfaceById=new Map(surfaceOptions.map(option=>[option.id,option]))
function validSurface(id,key){
 const option=surfaceById.get(id)
 return option&&(key==='wall'||option.group==='Плитка')?option.id:undefined
}
function surfaceColor(room,key){
 return surfaceById.get(house[room.id][key+'Finish'])?.color||house[room.id][key]
}
function surfaceKey(room,key,fallback){
 const finish=house[room.id][key+'Finish']
 return finish?'cover:'+finish+':'+key:fallback
}
function selectSurface(key,id){
 if(visit||drag)return
 const prop=key+'Finish'
 const rooms=shownRooms()
 if(rooms.every(room=>house[room.id][prop]===id))return
 remember()
 for(const room of rooms){
  if(id)house[room.id][prop]=id
  else delete house[room.id][prop]
 }
 sceneView?.setView(false)
 refreshSurfaces(key)
 $('undo').disabled=false
 mode(plan)
 save()
}
function refreshSurfaces(key){
 const output=$('surfaceOptions')
 output.replaceChildren()
 const rooms=shownRooms()
 const active=id=>rooms.every(room=>house[room.id][key+'Finish']===id)
 const reset=document.createElement('button')
 reset.className='surfaceBase'
 reset.textContent=key==='wall'?'Однотонная стена':'Ламинат'
 reset.setAttribute('aria-pressed',active(undefined))
 output.append(reset)
 for(const group of key==='wall'?['Обои','Плитка']:['Плитка']){
  const heading=document.createElement('h3')
  heading.textContent=group
  const grid=document.createElement('div')
  grid.className='surfaceGrid'
  for(const entry of surfaceOptions.filter(option=>option.group===group)){
   const button=document.createElement('button')
   button.dataset.finish=entry.id
   button.setAttribute('aria-pressed',active(entry.id))
   const photo=document.createElement('img')
   photo.src=surfaceImages[entry.id]
   photo.alt=''
   const label=document.createElement('strong')
   label.textContent=entry.name
   button.append(photo,label)
   button.onclick=()=>{
    selectSurface(key,entry.id)
    output.querySelector('[data-finish="'+entry.id+'"]').focus({preventScroll:true})
   }
   grid.append(button)
  }
  output.append(heading,grid)
 }
 reset.onclick=()=>{
  selectSurface(key,undefined)
  output.querySelector('.surfaceBase').focus({preventScroll:true})
 }
 $('paintScope').textContent=activeRoom?'Отделка помещения №'+activeRoom.id:'Отделка всего этажа. Нажми на комнату, чтобы изменить её отдельно.'
}
function drawFloorFinish(ctx,part,id){
 const finish=surfaceById.get(id)
 if(!finish)return
 const [x,z,w,d]=part
 ctx.save()
 ctx.beginPath()
 ctx.rect(...part)
 ctx.clip()
 ctx.strokeStyle='#28262466'
 ctx.lineWidth=.55
 ctx.beginPath()
 for(let left=Math.ceil(x/finish.w)*finish.w;left<=x+w;left+=finish.w){
  ctx.moveTo(left,z)
  ctx.lineTo(left,z+d)
 }
 for(let top=Math.ceil(z/finish.h)*finish.h;top<=z+d;top+=finish.h){
  ctx.moveTo(x,top)
  ctx.lineTo(x+w,top)
 }
 ctx.stroke()
 ctx.restore()
}