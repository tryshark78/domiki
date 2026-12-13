const thumbnails=/*THUMBNAILS*/{}
const originalsByFamily=[['pc','desk'],[],['closet','rack','side','shelf'],['bed'],[],[],[],['door']]
const families=collections.map(([name,cover,rows],i)=>({
 name,cover,ids:[...rows.map(row=>row[0]),...(originalsByFamily[i]||[])]
}))
const future={
 walls:['Обои','Стеновые панели','Полки','Плитка','Декоративная штукатурка','Молдинги'],
 floors:['Плитка','Ламинат','Паркет','Кварцвинил','Ковролин','Плинтусы']
}
const departmentButtons=[...$('departments').children]
let shelf,category=null
function showShelf(next){
 shelf=next
 const browse=next==='items',placed=next==='placed',edit=next==='edit'
 const section=placed||edit?'items':next
 for(const button of departmentButtons)button.setAttribute('aria-pressed',button.dataset.section===section)
 $('browse').hidden=section!=='items'
 $('surfaces').hidden=section==='items'
 $('catalog').hidden=!browse
 $('placed').hidden=!placed&&!edit
 $('overview').hidden=!!activeRoom||!placed
 $('description').hidden=browse&&activeRoom?.id!==2
 $('showPlaced').textContent=browse?(activeRoom?'В комнате · '+contents().length:'Помещения'):'← Каталог'
 $('categoryName').textContent=browse?category?.name||'Категории':activeRoom?'В комнате':'Помещения'
 if(!browse&&!placed&&!edit){
  $('wallPaint').parentElement.hidden=next!=='walls'
  $('floorPaint').parentElement.hidden=next!=='floors'
  $('future').replaceChildren(...future[next].map(label=>{
   const button=document.createElement('button')
   button.disabled=true
   button.textContent=label
   return button
  }))
 }
 if(activeRoom?.id===2){
  $('browse').hidden=true
  $('description').hidden=false
 }
}
function topShelf(){
 document.querySelector('aside').scrollTop=0
 if(innerWidth<940)$('departments').scrollIntoView({block:'start'})
}
function resetCatalog(){
 category=null
 $('lookup').value=''
 displayCatalog()
}
for(const button of departmentButtons)button.onclick=()=>{
 if(selected)select(null)
 if(button.dataset.section==='items')resetCatalog()
 else showShelf(button.dataset.section)
 topShelf()
}
$('showPlaced').onclick=()=>{
 if(selected)select(null)
 if(shelf==='items')showShelf('placed')
 else displayCatalog()
 topShelf()
}
function tile(id,name,detail){
 const button=document.createElement('button')
 const img=document.createElement('img'),label=document.createElement('b'),size=document.createElement('span')
 img.src=thumbnails[id]
 img.alt=''
 img.width=135
 img.height=94
 label.textContent=name
 size.textContent=detail
 button.append(img,label,size)
 return button
}
function addToRoom(id){
 if(activeRoom){
  openStudio(true,false,id)
  return
 }
 const item=types.get(id)
 $('picked').textContent=item.name+' · '+floor.number+' этаж'
 $('choices').replaceChildren()
 for(const room of floor.rooms){
  if(room.id===2)continue
  const b=document.createElement('button')
  b.textContent=room.name+' №'+room.id+' · '+room.area+' м²'
  b.onclick=()=>{
   $('destination').close()
   openView(floor,room)
   openStudio(true,false,id)
  }
  $('choices').append(b)
 }
 $('destination').showModal()
}
$('destClose').onclick=()=>$('destination').close()
for(const family of families){
 const button=tile(family.cover,family.name,family.ids.length)
 button.onclick=()=>{
  category=family
  displayCatalog()
  topShelf()
  $('allKinds').focus({preventScroll:true})
 }
 $('categories').append(button)
}
const searchAliases={
 sections:'радиатор батареи секции',pipes:'радиатор трубчатый батареи',panelRad:'радиатор батареи',
 oneDoor:'шкаф с одной дверцей 1 дверь',squareBath:'ванная квадратная',plasma:'плазма тв телевизор на стену',
 weights:'гантель гантели',cycle:'велосипед',elliptic:'эллипсоид орбитрек',wallBars:'турник лестница',
 cradle:'люлька колыбель детская кровать качалка',crib:'детская кровать',
 pc:'пк компьютер',media:'тв телевизор',wc:'туалет',range:'газовая плита духовка',
 washer:'стиралка',dish:'посудомойка',loftBed:'чердак',piano:'синтезатор'
}
function displayCatalog(){
 const query=normalizeQuery($('lookup').value)
 const root=!category&&!query
 $('categories').hidden=!root
 $('matches').hidden=root
 $('products').replaceChildren()
 showShelf('items')
 if(root)return
 const ids=category?category.ids:families.flatMap(f=>f.ids.filter(id=>{
  const label=normalizeQuery([types.get(id).name,f.name,searchAliases[id]].join(' '))
  return query.split(/[\s-]+/).every(word=>label.includes(word))
 }))
 $('resultCount').textContent=ids.length?'Найдено '+ids.length:'Ничего не найдено'
 for(const id of ids){
  const {name,w,d,h}=types.get(id)
  const size=id==='door'?'По проёму':id==='plasma'?'55″ · 16∶9':[w,d,h].join(' × ')+' см'
  const button=tile(id,name,size)
  button.dataset.type=id
  button.setAttribute('aria-label','Добавить · '+name+' · '+size)
  button.title='Добавить · '+name
  button.onclick=()=>addToRoom(id)
  $('products').append(button)
 }
}
$('allKinds').onclick=()=>{
 const index=families.indexOf(category)
 resetCatalog()
 topShelf()
 ;(index<0?$('lookup'):$('categories').children[index]).focus()
}
$('lookup').oninput=()=>{category=null;displayCatalog()}