const studio=$('studio')
const lessMotion=matchMedia('(prefers-reduced-motion: reduce)')
let preview,draft,isNew,materialKey,spinning,azimuth,elevation,grip,frameId,previousTime
const dims=['w','d','h']
const sampleFor=key=>key==='wood'?woods:fabric(draft)?fabrics:metals
grains.forEach((g,i)=>studio.style.setProperty('--grain'+i,'url('+g.toDataURL()+')'))
function drawSample(){
 if(!studio.open)return
 if(preview){
  preview.show(draft,azimuth,elevation)
  return
 }
 const canvas=$('footprint'),ctx=canvas.getContext('2d')
 canvas.width=canvas.clientWidth*2
 canvas.height=canvas.clientHeight*2
 const factor=.8*Math.min(canvas.width/draft.w,canvas.height/draft.d)
 ctx.translate(canvas.width/2,canvas.height/2)
 ctx.scale(factor,factor)
 ctx.fillStyle=paintOf(draft)
 ctx.fillRect(-draft.w/2,-draft.d/2,draft.w,draft.d)
 ctx.fillStyle=draft.accent
 ctx.fillRect(-draft.w*.43,-draft.d*.25,draft.w*.86,draft.d*(draft.type==='bed'?.7:.09))
}
function tick(time){
 if(!studio.open||!spinning)return
 if(time-previousTime>=32){
  azimuth+=Math.min(80,time-previousTime)*.00039
  previousTime=time
  drawSample()
 }
 frameId=requestAnimationFrame(tick)
}
function spin(on){
 spinning=on
 cancelAnimationFrame(frameId)
 $('spin').textContent=on?'Пауза':'Вращать'
 $('spin').setAttribute('aria-pressed',on)
 previousTime=performance.now()
 if(on)frameId=requestAnimationFrame(tick)
}
lessMotion.onchange=()=>{if(lessMotion.matches)spin(false)}
$('spin').onclick=()=>spin(!spinning)
$('step').onclick=()=>{spin(false);azimuth+=Math.PI/4;drawSample()}
$('sample').onpointerdown=e=>{
 if(grip||e.button!==0)return
 spin(false)
 grip={x:e.clientX,y:e.clientY,a:azimuth,t:elevation,id:e.pointerId}
 e.target.setPointerCapture(e.pointerId)
}
$('sample').onpointermove=e=>{
 if(grip?.id!==e.pointerId)return
 azimuth=grip.a+(grip.x-e.clientX)*.013
 elevation=Math.min(1.48,Math.max(.05,grip.t+(e.clientY-grip.y)*.007))
 drawSample()
}
$('sample').onlostpointercapture=()=>{grip=null}
new ResizeObserver(drawSample).observe($('stage'))

function syncSample(){
 const match=sampleFor(materialKey).find(s=>s.color===draft[materialKey])
 const plain=materialKey==='wood'&&draft.solid
 $('finishName').textContent=plain?'ЛДСП · '+draft.wood.toUpperCase():match?.title||'Свой цвет · '+draft[materialKey].toUpperCase()
 $('surfaceType').textContent=draft.solid?'ЛДСП':'Дерево'
 $('openBoard').setAttribute('aria-pressed',!!draft.solid)
 $('measure').textContent=[draft.w,draft.d,draft.h].join(' × ')+' см'
 for(const key of ['wood','accent'])$('s'+key).value=draft[key]
 for(const b of $('swatches').children)b.setAttribute('aria-pressed',!plain&&b.dataset.color===draft[materialKey])
 drawSample()
}
function normalizeQuery(s){return s.toLowerCase().replaceAll('ё','е').trim()}
function scrollButtons(){
 const list=$('swatches')
 $('prevSet').disabled=list.scrollTop<=1
 $('nextSet').disabled=list.scrollTop+list.clientHeight>=list.scrollHeight-1
}
$('swatches').onscroll=scrollButtons
new ResizeObserver(scrollButtons).observe($('swatches'))
for(const [id,direction] of [['prevSet',-1],['nextSet',1]]){
 $(id).onclick=()=>{
  const list=$('swatches')
  list.scrollBy({top:direction*Math.max(65,list.clientHeight-100),behavior:lessMotion.matches?'instant':'smooth'})
 }
}
function filterPalette(){
 const terms=normalizeQuery($('query').value).split(/\s+/)
 const list=$('swatches')
 let count=0
 for(const b of list.children){
  b.hidden=!terms.every(t=>b.dataset.search.includes(t))
  if(!b.hidden)count++
 }
 $('total').textContent=count?'Найдено '+count:'Нет совпадений'
 list.scrollTop=0
 scrollButtons()
}
function showMaterial(key){
 materialKey=key
 $('woodTab').setAttribute('aria-pressed',key==='wood')
 $('otherTab').setAttribute('aria-pressed',key==='accent')
 $('query').value=''
 const list=$('swatches')
 list.replaceChildren()
 for(const {color,title,code} of sampleFor(key)){
  const b=document.createElement('button')
  b.dataset.color=color
  b.dataset.search=normalizeQuery(title+' '+code+' '+color)
  b.textContent=title
  if(code){
   const sub=document.createElement('small')
   sub.textContent=code
   b.append(sub)
  }
  b.style.setProperty('--swatch',color)
  if(key==='wood')b.style.setProperty('--grain','var(--grain'+grainType(color)+')')
  b.onclick=()=>{
   if(key==='wood')draft.solid=false
   draft[key]=color
   syncSample()
  }
  list.append(b)
 }
 filterPalette()
 syncSample()
}
function palette(open){
 $('board').hidden=true
 $('spec').hidden=open
 $('palette').hidden=!open
 $('settings').scrollTop=0
 if(open){
  showMaterial(materialKey)
  $('backSpec').focus()
 }else $('openPalette').focus()
}
$('woodTab').onclick=()=>showMaterial('wood')
$('otherTab').onclick=()=>showMaterial('accent')
$('query').oninput=filterPalette
$('openPalette').onclick=()=>{
 if(!noWood(draft))materialKey='wood'
 palette(true)
}
$('backSpec').onclick=()=>palette(false)
for(const key of ['wood','accent']){
 const input=$('s'+key)
 input.oninput=input.onchange=()=>{
  materialKey=key
  draft[key]=input.value
  syncSample()
 }
}
function readSize(){
 if(draft.type==='door')return true
 let next=readDimensions(draft,'s')
 if(!next){
  $('studioError').textContent='Проверь размеры и допустимый диапазон значений.'
  $('findPlace').hidden=true
  return false
 }
 if(!isNew&&mounted(next)){
  next=wallPlace(next,activeRoom,house[activeRoom.id].items,footprint(draft),draft.q)||next
 }
 draft=next
 const issue=isNew?'':problem(activeRoom,draft,house[activeRoom.id].items)
 $('studioError').textContent=issue
 $('findPlace').hidden=!issue
 syncSample()
 return true
}
for(const k of [...dims,'lift','diagonal'])$('s'+k).oninput=readSize
$('findPlace').onclick=()=>{
 const next=locate(draft)
 if(!next){noSpace();return}
 draft=next
 $('placement').textContent='Новое место на плане. Слева '+next.x+' см, сверху '+next.z+' см.'
 readSize()
}
function noSpace(){
 $('studioError').textContent='Нет свободного места для такого размера. Проверь габариты и высоту от пола.'
 if($('spec').hidden)palette(false)
}
function openStudio(create,colors=false,type,stored=null){
 if(visit||drag||studio.open||(!create&&!current()))return
 isNew=create
 draft=stored?{...stored}:create?{...piece(type,crypto.randomUUID()),q:0}:{...current()}
 const rack=noWood(draft),bed=draft.type==='bed',door=draft.type==='door'
 if(door&&!configureDoor()){showShelf('placed');return}
 $('slotLabel').hidden=!door
 $('sizeHeading').textContent=door?'Установка':'Размеры, см'
 $('spec').querySelector('.fields').hidden=door
 $('board').hidden=true
 $('openBoard').hidden=rack
 materialKey=rack?'accent':'wood'
 $('studioTitle').textContent=draft.name
 $('commit').textContent=create?(door?'Установить дверь':'Поставить в комнату'):'Сохранить'
 $('spec').hidden=false
 $('palette').hidden=true
 $('timber').hidden=rack
 $('woodTab').hidden=rack
 $('bedNote').hidden=!bed
 $('otherTab').textContent=$('surface').textContent=accentName(draft)
 $('placement').textContent=door?'Размеры подогнаны под проём. Наведи прицел на дверь и нажми E.':mounted(draft)?'При перетаскивании предмет крепится к ближайшей свободной стене. Отступ от пола измеряется до нижнего края.':create?'После добавления перетащи предмет на нужное место в комнате.':'Поворот в окне просмотра не меняет положение в комнате.'
 $('studioError').textContent=''
 $('findPlace').hidden=true
 $('swatches').replaceChildren()
 dimensionFields(draft,'s')
 azimuth=-.62
 elevation=bed?.6:.36
 if(sceneView&&!preview){
  try{preview=sceneView.makePreview()}catch{preview=null}
 }
 preview?.build(draft)
 $('sample').hidden=!preview
 $('stageTools').hidden=!preview
 $('footprint').hidden=!!preview
 if(!preview)$('placement').textContent='Без WebGL доступен схематичный вид сверху.'
 studio.showModal()
 $('settings').scrollTop=0
 if(colors==='board')showBoard()
 else if(colors)palette(true)
 else syncSample()
 spin(!!preview&&!lessMotion.matches)
}
function exitStudio(){
 spin(false)
 grip=null
 studio.close()
}
$('cancel').onclick=$('dismiss').onclick=exitStudio
studio.oncancel=e=>{e.preventDefault();exitStudio()}
$('spec').onsubmit=e=>{
 e.preventDefault()
 const door=draft.type==='door'
 if(!readSize()||(!door&&!isNew&&problem(activeRoom,draft,house[activeRoom.id].items))){
  if($('spec').hidden)palette(false)
  const bad=$('spec').querySelector(':invalid')
  if(bad)bad.focus()
  else $('findPlace').focus()
  return
 }
 if(isNew&&!door&&house[activeRoom.id].items.length>=100){$('studioError').textContent='Лимит комнаты — 100 предметов.';return}
 const next=isNew&&!door?locate(draft):draft
 if(!next){noSpace();return}
 exitStudio()
 if(!isNew&&Object.keys(next).every(k=>next[k]===current()[k]))return
 remember()
 if(door){
  if(!isNew)delete house.doors[current().slot]
  house.doors[next.slot]=next
 }else if(isNew){
  house.reserve=house.reserve.filter(p=>p.id!==next.id)
  house[activeRoom.id].items.push(next)
 }
 else Object.assign(current(),next)
 changed(next.id)
 if(innerWidth<940)view.scrollIntoView({block:'start'})
}
