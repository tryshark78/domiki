const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
const assert=require('node:assert/strict')
require('node:fs').mkdirSync('design/shots',{recursive:true})
const errors=[]
const url='http://127.0.0.1:8312'
;(async()=>{const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const http=require('node:http').createServer((req,res)=>{
 const script=req.url==='/cloud.js'
 res.setHeader('content-type',script?'text/javascript':'text/html;charset=UTF-8')
 const contents=require('fs').readFileSync('design/test/'+(script?'cloud.js':'index.html'),'utf8')
 res.end(script?contents:contents.replace('\ninitSocial()',`
 window.tourTest={
  pose:(x,z,heading,pitch)=>{
   Object.assign(walker,{x,z,heading,pitch})
   drawWalk()
  },
  gym:()=>{
   const saved=house[5].items
   house[5].items=[{...piece('treadmill','qa-run'),x:450,z:0},{...piece('office','qa-seat'),x:60,z:250}]
   barriers=walkBlocks()
   sceneView.startTour()
   house[5].items=saved
   Object.assign(walker,{level:0,y:0})
  },
  peer:()=>[...live.others.values()][0]?.pose
 }
 initSocial()`))
})
await new Promise(r=>http.listen(8312,'127.0.0.1',r))
try{
const shot=async(p,id)=>p.screenshot({path:'design/shots/'+id+'.png'})
const page=async()=>{
 const p=await browser.newPage({viewport:{width:1440,height:900}})
 p.setDefaultTimeout(5800)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,200))})
 await p.goto(url)
 await p.waitForSelector('#categories button')
 await p.waitForTimeout(500)
 return p
}
const popup=async p=>{
 await p.click('#account')
 const login=p.waitForEvent('popup')
 await p.click('#google')
 const pop=await login
 await pop.waitForLoadState()
 await pop.waitForTimeout(250)
 return pop
}
const a=await page()
const register=async(p,id)=>{
const pop=await popup(p)
await pop.getByText('Add new account').click()
await pop.fill('#email-input','tester'+id+Date.now()+'@example.com')
await pop.getByText('Sign in with Google.com',{exact:true}).click()
await p.waitForSelector('#nickname')
await p.fill('#nickname','Mira'+id)
if(id===2)await p.click('#randomize')
if(id===1){
 for(const [width,height] of [[390,844],[768,1024],[1440,900]]){
  await p.setViewportSize({width,height})
  await p.waitForTimeout(300)
  console.log('viewport',await p.evaluate(()=>[innerWidth,document.body.scrollWidth,document.querySelector('#wardrobe').scrollWidth,document.querySelector('#wardrobe').clientWidth]))
  await shot(p,'doll-'+width)
  if(width===390){
   await p.locator('#wardrobe').evaluate(el=>el.scrollTop=el.scrollHeight)
   await shot(p,'end-390')
   await p.locator('#wardrobe').evaluate(el=>el.scrollTop=0)
  }
 }
}
await p.click('#saveAvatar')
await p.waitForTimeout(450)
console.log('profile',id,await p.textContent('#account'),await p.textContent('#socialMessage'))
await p.click('#people')
return await p.inputValue('#myId')
}
const idA=await register(a,1)
const b=await page(),idB=await register(b,2)
const access=async(p,id)=>p.evaluate(async uid=>{
 const db=await import('./cloud.js')
 try{await db.read('homes/'+uid);return true}catch{return false}
},id)
assert.equal(await access(b,idA),false)
await a.fill('#friendId',idB)
await a.click('#addPeer button')
await b.locator('#peers button').first().waitFor()
assert.equal(await access(b,idA),false)
await b.locator('#peers button').first().click()
await b.waitForFunction(()=>document.querySelector('#peers').innerText.includes('В гости'))
assert.equal(await access(b,idA),true)
assert.ok(await b.evaluate(async uid=>{
 const db=await import('./cloud.js')
 try{await db.put('homes/'+uid+'/rev',2);return false}catch{return true}
},idA))
await a.click('#socialClose')
await a.click('#walk')
await b.waitForFunction(()=>document.querySelector('#peers').innerText.includes('Вместе'))
await shot(b,'friends')
await b.locator('#peers button').nth(1).click()
await a.waitForFunction(()=>document.querySelector('#company').textContent.includes('Mira2'))
await b.waitForFunction(()=>document.querySelector('#company').textContent.includes('Mira1'))
await b.waitForTimeout(760)
console.log('joined',await b.innerText('#company'),await a.innerText('#company'))
await shot(a,'together')
await shot(b,'host')
const location=async()=>a.evaluate(async uid=>(await import('./cloud.js')).read('walks/'+uid+'/'+uid),idA)
let x=await location()
await a.keyboard.down('KeyW')
await a.waitForTimeout(520)
await a.keyboard.up('KeyW')
let y=await location()
assert.ok(Math.hypot(y.x-x.x,y.z-x.z)>0)
await b.evaluate(()=>tourTest.pose(465,992,.7,-.46))
await a.evaluate(()=>tourTest.pose(428,847,Math.PI/2,-.87))
await a.keyboard.press('e')
await b.waitForFunction(()=>tourTest.peer()?.activity==='lie')
assert.equal(await b.evaluate(()=>tourTest.peer().surface),55)
await shot(b,'friend-lying')
await a.keyboard.press('e')
await b.waitForFunction(()=>!tourTest.peer()?.activity)
for(const p of [a,b])await p.evaluate(()=>tourTest.gym())
for(const [action,player,observer] of [
 ['run',[493,235,0,-.88],[330,180,1.15,-.36]],
 ['sit',[93,386,0,-.78],[241,390,-.9,-.45]]
]){
 await b.evaluate(args=>tourTest.pose(...args),observer)
 await a.evaluate(args=>tourTest.pose(...args),player)
 await a.keyboard.press('e')
 await b.waitForFunction(activity=>tourTest.peer()?.activity===activity,action)
 await shot(b,'friend-'+action)
 await a.keyboard.press('e')
 await b.waitForFunction(()=>!tourTest.peer()?.activity)
}
await b.keyboard.press('Escape')
await b.click('#flat')
await shot(b,'viewplan')
await b.locator('#rooms button').nth(2).click()
console.log('read only',await b.isHidden('#browse'),await b.isHidden('#editor'))
await b.click('#copySpace')
console.log('targets',await b.locator('#copyTarget').innerText())
await b.selectOption('#copyTarget','5')
await b.click('#pasteSpace')
await b.waitForFunction(()=>document.querySelector('#saving').innerText.includes('облаке'))
console.log('copied',await b.textContent('#heading'),await b.locator('#list button').count())
await a.keyboard.press('Escape')
await a.click('#people')
await b.click('#people')
await b.locator('#peers button').first().click()
a.on('dialog',d=>d.accept())
await a.locator('#peers button').last().click()
await b.waitForSelector('#atFriend',{state:'hidden'})
assert.equal(await access(b,idA),false)
await b.reload()
await b.waitForFunction(()=>document.querySelector('#account').innerText==='Mira2')
await b.click('#first')
await b.click('#showPlaced')
await b.locator('#rooms button').nth(4).click()
assert.equal(await b.locator('#list button').count(),7)
await b.click('#account')
await b.click('#logout')
await b.waitForFunction(()=>document.querySelector('#account').innerText==='Войти')
await b.click('#walk')
assert.ok(await b.isVisible('#google') && !await b.isVisible('#tour'))
assert.deepEqual(errors,[])
console.log('Two-player flow passed')

}finally{http.close();await browser.close()}})()