let cloud,account=null,persona=null,visit=null,revision=0,pending=Promise.resolve(),outstanding=0,conflict=false
let incoming={},outgoing={},unsub=[],rows=[],epoch=0,renderId=0
let appearance='210003'
const social=$('social')
const uidOK=id=>typeof id==='string'&&/^[A-Za-z0-9_-]{10,64}$/.test(id)
function message(s){$('socialMessage').textContent=s}
function showPanel(panel,title){
 $('socialTitle').textContent=title
 for(const id of ['welcome','avatarForm','contacts','copyForm'])$(id).hidden=panel!==id
 social.classList.toggle('wide',panel==='avatarForm')
 message('')
 if(!social.open)social.showModal()
 social.scrollTop=0
}
function errorText(e){
 if(e.code==='auth/popup-closed-by-user'||e.code==='auth/cancelled-popup-request')return 'Вход отменён.'
 if(e.code==='auth/popup-blocked')return 'Разреши всплывающие окна для входа через Google.'
 if(String(e.code).toLowerCase().includes('permission'))return 'Нет доступа. Проверьте, что вы по-прежнему друзья.'
 return 'Не удалось подключиться. Проверь интернет и повтори попытку.'
}
function action(fn){
 return async e=>{
  e.preventDefault()
  const b=e.currentTarget
  b.disabled=true
  try{await fn()}catch(err){message(errorText(err))}
  finally{b.disabled=false}
 }
}
function refreshVisit(){
 document.body.classList.toggle('visiting',!!visit)
 $('atFriend').hidden=!visit
 if(!visit)return
 $('hostLabel').textContent='В гостях · '+visit.nick
 $('copySpace').hidden=!activeRoom||activeRoom.id===2
 $('visitHelp').textContent=activeRoom?'Чтобы погулять вместе, нажми «От лица».':'Выбери комнату на модели или в списке, чтобы скопировать её.'
 $('overview').hidden=!!activeRoom
}
function loadPlan(plan){
 const data=JSON.parse(plan)
 if(!data||typeof data!=='object'||!allRooms.every(r=>Array.isArray(data[r.id]?.items)))throw Error('plan')
 return loadHouse(data)
}
function compactPlan(){
 const state=structuredClone(house)
 for(const p of [...state.reserve,...allRooms.flatMap(room=>state[room.id].items)]){
  for(const field of ['name','family','color'])delete p[field]
 }
 return JSON.stringify(state)
}
function syncHome(){
 if(visit||!persona||!account)return
 const plan=compactPlan(),owner=account,generation=epoch
 if(conflict||plan.length>220000){
  $('saving').textContent=conflict?'Сохранение приостановлено. Обнови страницу, чтобы получить версию из облака.':'Дом слишком большой для сохранения. Удали несколько предметов.'
  return
 }
 outstanding++
 $('saving').textContent='Сохраняем дом…'
 pending=pending.then(async()=>{
  if(generation!==epoch||conflict)return
  await cloud.put('homes/'+owner,{plan,rev:revision+1})
  if(generation===epoch)revision++
 }).catch(()=>{
  if(generation===epoch)conflict=true
 }).finally(()=>{
  outstanding--
  if(generation===epoch&&!outstanding)$('saving').textContent=conflict?'Не сохранено. Возможно, дом изменён на другом устройстве. Обнови страницу.':'Сохранено в облаке'
 })
 return pending
}
window.addEventListener('beforeunload',e=>{if(outstanding||conflict){e.preventDefault();e.returnValue=true}})
function showAvatar(){
 showPanel('avatarForm',persona?'Мой персонаж':'Создай персонажа')
 $('nickname').value=persona?.nick||''
 appearance=persona?.look||'210003'
 $('importLabel').hidden=!!persona
 $('useGuest').checked=false
 $('saveAvatar').textContent=persona?'Сохранить образ':'Создать персонажа'
 drawAvatar()
}
function drawAvatar(turn=0){
 for(const b of $('features').querySelectorAll('button')){
  b.setAttribute('aria-pressed',appearance[b.dataset.part]===b.dataset.choice)
 }
 sceneView?.people.portrait(appearance,turn)
}
for(const [part,[label,values]] of looks.entries()){
 const line=document.createElement('div')
 const title=document.createElement('b')
 title.textContent=label
 line.append(title)
 for(const [choice,value] of values.entries()){
  const b=document.createElement('button')
  b.type='button'
  b.dataset.part=part
  b.dataset.choice=choice
  if(value.startsWith('#')){
   b.style.setProperty('--swatch',value)
   b.className='pigment'
   b.setAttribute('aria-label',label+' · '+(choice+1))
  }else b.textContent=value
  b.onclick=()=>{
   appearance=appearance.slice(0,part)+choice+appearance.slice(part+1)
   drawAvatar()
  }
  line.append(b)
 }
 $('features').append(line)
}
$('randomize').onclick=()=>{appearance=looks.map(([,v])=>Math.floor(Math.random()*v.length)).join('');drawAvatar()}
$('rotateDoll').onclick=()=>drawAvatar(Math.PI/4)
new ResizeObserver(()=>{if(social.open&&!$('avatarForm').hidden)drawAvatar()}).observe($('doll'))
function openAccount(){
 if(account)return showAvatar()
 showPanel('welcome','Добро пожаловать в Домики')
 if(!cloud)message('Нет подключения. Проверь интернет и обнови страницу.')
}
$('account').onclick=openAccount
$('socialClose').onclick=()=>social.close()
$('google').onclick=action(async()=>{await cloud.login()})
$('logout').onclick=action(async()=>{await pending;await cloud.logout()})
$('avatarForm').onsubmit=action(async()=>{
 const nick=$('nickname').value.trim()
 if(!/^[a-zA-Z0-9а-яА-ЯёЁ _-]{2,20}$/.test(nick))return message('Введи от 2 до 20 букв или цифр. Можно использовать пробел, дефис и подчёркивание.')
 const first=!persona,uid=account
 if(!uid)return
 $('saveAvatar').disabled=true
 try{
  const profile={nick,look:appearance}
  if(first&&!revision){
   if(!$('useGuest').checked)house=loadHouse(null)
   await cloud.patch({['profiles/'+uid]:profile,['homes/'+uid]:{rev:1,plan:compactPlan()}})
   revision=1
  }else await cloud.put('profiles/'+uid,profile)
  if(uid!==account)return
  persona=profile
  $('account').textContent=nick
  if(first){
   historyStack.length=0
   openView(floors[1],null)
   listenFriends()
   $('saving').textContent='Сохранено в облаке'
  }
  social.close()
 }finally{$('saveAvatar').disabled=false}
})
function stopListeners(){
 for(const fn of [...unsub,...rows])fn()
 rows=[];unsub=[]
 renderId++
}
async function authChanged(uid){
 const currentEpoch=++epoch
 stopListeners()
 if(walker)leaveWalk()
 if(studio.open)exitStudio()
 if($('destination').open)$('destination').close()
 social.close()
 if(visit)visit.stop()
 visit=null
 drag=null
 historyStack.length=0
 account=uid;persona=null;incoming={};outgoing={};revision=0;conflict=false
 $('account').textContent=uid?'Профиль':'Войти'
 $('people').textContent='Друзья'
 $('saving').textContent=''
 document.querySelector('main').inert=!!uid
 $('account').disabled=$('people').disabled=$('walk').disabled=true
 house=loadHouse()
 openView(floors[1],null)
 if(uid)try{
  const [profile,home]=await Promise.all([cloud.read('profiles/'+uid),cloud.read('homes/'+uid)])
  if(currentEpoch!==epoch)return
  if(home){house=loadPlan(home.plan);revision=home.rev}
  if(profile&&validLook(profile.look)){
   persona=profile
   $('account').textContent=profile.nick
   openView(floors[1],null)
   listenFriends()
   if(!home)syncHome()
  }else showAvatar()
 }catch{
  if(currentEpoch!==epoch)return
  showPanel('welcome','Не удалось загрузить дом')
  message('Проверь соединение и обнови страницу. Твоя планировка в облаке не изменена.')
  await cloud.logout()
  return
 }
 document.querySelector('main').inert=false
 $('account').disabled=$('people').disabled=false
 $('walk').disabled=!sceneView
}
async function initSocial(){
 $('account').disabled=$('people').disabled=true
 try{
  cloud=await import('./cloud.js')
  $('google').disabled=false
  cloud.observe(authChanged)
 }catch{
  $('account').disabled=$('people').disabled=false
  $('account').textContent='Нет связи'
  $('google').disabled=true
  message('Вход недоступен. Обнови страницу.')
 }
}