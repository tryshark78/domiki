function listenFriends(){
 const uid=account
 $('myId').value=uid
 for(const key of ['inbox','sent']){
  unsub.push(cloud.watch(key+'/'+uid,data=>{
   if(account!==uid)return
   if(key==='inbox')incoming=data||{}
   else outgoing=data||{}
   const count=Object.keys(incoming).filter(id=>!outgoing[id]).length
   $('people').textContent=count?'Друзья · '+count:'Друзья'
   if(visit&&(!incoming[visit.id]||!outgoing[visit.id]))returnHome('Доступ к дому закрыт.')
   if(social.open&&!$('contacts').hidden)renderFriends()
  }))
 }
}
function connect(id){
 return cloud.patch({['inbox/'+id+'/'+account]:true,['sent/'+account+'/'+id]:true})
}
function disconnect(id){
 const changes={}
 for(const [a,b] of [[id,account],[account,id]]){
  for(const key of ['sent','inbox','walks'])changes[key+'/'+a+'/'+b]=null
 }
 return cloud.patch(changes)
}
$('people').onclick=()=>{
 if(!persona)return openAccount()
 showPanel('contacts','Друзья')
 renderFriends()
}
social.addEventListener('close',()=>{
 renderId++
 rows.splice(0).forEach(stop=>stop())
})
$('copyId').onclick=async()=>{
 try{await navigator.clipboard.writeText(account);message('Код скопирован. Передавай его только знакомым.')}
 catch{$('myId').select();message('Скопируй выделенный код.')}
}
$('addPeer').onsubmit=action(async()=>{
 const id=$('friendId').value.trim()
 if(!uidOK(id)||id===account)return message('Введи код другого игрока.')
 if(outgoing[id])return message(incoming[id]?'Вы уже друзья.':'Заявка уже отправлена.')
 if(!await cloud.read('profiles/'+id))return message('Персонаж с этим кодом не найден.')
 await connect(id)
 $('friendId').value=''
 message(incoming[id]?'Теперь вы друзья.':'Заявка отправлена.')
})
async function renderFriends(){
 const token=++renderId
 rows.splice(0).forEach(stop=>stop())
 const ids=[...new Set([...Object.keys(incoming),...Object.keys(outgoing)])].filter(uidOK)
 $('peers').textContent=ids.length?'Загрузка…':'Здесь появятся друзья и заявки.'
 if(!ids.length)return
 const profiles=await Promise.all(ids.map(id=>cloud.read('profiles/'+id).catch(()=>null)))
 if(token!==renderId)return
 $('peers').replaceChildren()
 ids.forEach((id,i)=>{
  const p=profiles[i],both=incoming[id]&&outgoing[id]
  const row=document.createElement('div'),nick=document.createElement('b'),status=document.createElement('span')
  nick.textContent=p?.nick||'Игрок'
  status.textContent=both?'В друзьях':incoming[id]?'Входящая заявка':'Заявка отправлена'
  row.append(nick,status)
  function button(label,fn){
   const b=document.createElement('button')
   b.textContent=label
   b.onclick=action(fn)
   row.append(b)
   return b
  }
  if(both&&p){
   button('В гости',()=>goVisit(id,p,false))
   const join=button('Вместе',()=>goVisit(id,p,true))
   join.hidden=true
   rows.push(cloud.watch('walks/'+id+'/'+id,pose=>{
    join.hidden=!pose
    status.textContent=pose?'Гуляет дома':'В друзьях'
   },()=>{join.hidden=true}))
  }else if(incoming[id])button('Принять',()=>connect(id))
  button(both?'Удалить':incoming[id]?'Отклонить':'Отозвать',async()=>{
   if(!both||confirm('Удалить из друзей и закрыть доступ к дому?'))await disconnect(id)
  })
  $('peers').append(row)
 })
}
async function goVisit(id,profile,join){
 const uid=account
 await pending
 const home=await cloud.read('homes/'+id)
 if(!home)return message('Дом ещё не создан.')
 if(account!==uid||!incoming[id]||!outgoing[id]||!social.open)return
 const guestHome=loadPlan(home.plan)
 if(visit)returnHome()
 visit={id,nick:profile.nick,own:house,history:historyStack.splice(0),floor,room:activeRoom,stop:()=>{}}
 house=guestHome
 social.close()
 openView(floors[1],null)
 if(join)enterWalk({pointerType:'touch'})
 visit.stop=cloud.watch('homes/'+id,data=>{
  if(visit?.id!==id)return
  if(!data)return returnHome('Дом больше недоступен.')
  if(data.rev===home.rev)return
  const next=loadPlan(data.plan)
  home.rev=data.rev
  if(walker)leaveWalk()
  if(social.open&&!$('copyForm').hidden)social.close()
  drag=null
  house=next
  openView(floor,activeRoom)
 },()=>{if(visit?.id===id)returnHome('Доступ к дому закрыт.')})
}
function returnHome(note=''){
 if(!visit)return
 if(walker)leaveWalk()
 if(social.open&&!$('copyForm').hidden)social.close()
 const previous=visit
 previous.stop()
 visit=null
 drag=null
 house=previous.own
 historyStack.splice(0,historyStack.length,...previous.history)
 openView(previous.floor,previous.room)
 $('saving').textContent=note
}
$('returnHome').onclick=()=>returnHome()
function fitArrangement(room,items){
 // Preserve distances and orientations. Try the original position, then
 // slide the group inside the room or past the edge of a doorway.
 if(!items.length)return []
 const boxes=items.map(bounds)
 const left=Math.min(...boxes.map(p=>p.x)),top=Math.min(...boxes.map(p=>p.z))
 const right=Math.max(...boxes.map(p=>p.x+p.width)),bottom=Math.max(...boxes.map(p=>p.z+p.depth))
 if(right-left>room.width||bottom-top>room.depth)return null
 const xs=new Set([0,-left,room.width-right]),zs=new Set([0,-top,room.depth-bottom])
 for(const [x,z,w,d] of room.parts){
  xs.add(x-room.x-left).add(x+w-room.x-right)
  zs.add(z-room.z-top).add(z+d-room.z-bottom)
 }
 for(const {rect:[x,z,w,d]} of room.doors){
  if(w>d)zs.add(z<room.z?1-top:room.depth-bottom-1)
  else xs.add(x<room.x?1-left:room.width-right-1)
 }
 if(room.id===5)zs.add(36-top)
 const offsets=[...xs].flatMap(x=>[...zs].map(z=>({x,z,dist:x*x+z*z})))
 for(const {x,z} of offsets.sort((a,b)=>a.dist-b.dist)){
  const moved=items.map(p=>({...p,x:p.x+x,z:p.z+z}))
  if(moved.every(p=>!problem(room,p,[])))return moved
 }
 return null
}
$('copySpace').onclick=()=>{
 if(!visit||!activeRoom)return
 const source=house[activeRoom.id]
 showPanel('copyForm','Скопировать комнату')
 $('details').textContent=activeRoom.name+' · '+visit.nick+' · предметов '+source.items.length
 const target=$('copyTarget')
 target.replaceChildren()
 for(const room of allRooms){
  if(room.id===2||!fitArrangement(room,source.items))continue
  target.add(new Option((room.id>6?'2':'1')+' этаж · '+room.name+' №'+room.id+' · '+visit.own[room.id].items.length+' шт.',room.id))
 }
 target.value=activeRoom.id
 if(!target.value)target.selectedIndex=0
 $('pasteSpace').disabled=!target.value
 message('Если у стены есть проём, мебель может сдвинуться вместе. Расстояния между предметами сохранятся.')
}
$('pasteSpace').onclick=()=>{
 if(!visit||!activeRoom)return
 const room=allRooms.find(r=>r.id===Number($('copyTarget').value))
 const copy=structuredClone(house[activeRoom.id])
 if(!room)return
 copy.items=fitArrangement(room,copy.items)
 if(!copy.items)return
 for(const item of copy.items)item.id=crypto.randomUUID()
 returnHome()
 openView(floors[room.id>6?1:0],room)
 remember()
 house[room.id]=copy
 changed(null)
 $('guide').textContent='Комната скопирована. Предыдущую расстановку можно вернуть кнопкой «Отменить».'
}