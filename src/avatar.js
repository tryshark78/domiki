const looks=[
 ['Кожа',['#ffe1bd','#fac598','#df9f70','#c27f56','#965b43','#663f33']],
 ['Волосы',['#392c2b','#76452f','#c57340','#edbd71','#627586','#b76774']],
 ['Причёска',['Чёлка','Каре','Кудри','Пучки']],
 ['Свитер',['#278679','#d46940','#e6ac3c','#608aca','#a377af','#b55063']],
 ['Узор',['Листок','Полосы','Цветок','Карман']],
 ['Аксессуар',['Без него','Очки','Берет','Росток']]
]
const validLook=s=>typeof s==='string'&&/^[0-5][0-5][0-3][0-5][0-3][0-3]$/.test(s)
function peopleRenderer(T,scene,box,rod,mesh,dispose){
 const bodies=new Map()
 const stage=new T.Scene(),lens=new T.OrthographicCamera(-120,120,110,-110,1,1000)
 const lamp=new T.DirectionalLight('#fff0d6',2.2)
 lamp.position.set(1,2,2)
 stage.add(lamp,new T.HemisphereLight('#fff9ec','#c3b4a1',2))
 rod(stage,0,-7,0,66,10,'#cfa26a')
 rod(stage,0,-1,0,65.8,3,'#86aa8a')
 let renderer,model,angle=-.26
 function build(code){
  const [tone,dye,hair,shade,print,accessory]=Array.from(code,Number)
  const skin=looks[0][1][tone],locks=looks[1][1][dye],shirt=looks[3][1][shade]
  const dark='#342825',cream='#fff5dd',pant='#405466'
  const body=new T.Group(),limbs=[]
  const ball=(x,y,z,w,h,d,c,parent=body)=>{
   const m=mesh(parent,new T.SphereGeometry(1,20,14),x,y,z,c)
   m.scale.set(w,h,d)
   return m
  }
  const block=(x,y,z,w,h,d,c,r=1,parent=body)=>box(parent,x,y,z,w,h,d,c,r)
  for(const s of [-1,1]){
   const leg=new T.Group(),arm=new T.Group()
   body.add(leg,arm)
   leg.position.set(s*10,44,0)
   arm.position.set(s*21,81,0)
   limbs.push({leg,arm,s})
   rod(leg,0,-14,0,8,33,pant)
   rod(leg,0,-29,0,8.5,6,cream)
   block(0,-36,3,18,14,26,locks,6,leg)
   block(0,-41,3,19,5,27,cream,2,leg)
   ball(s*4,-12,0,8.4,19,9,shirt,arm).rotation.z=s*.22
   ball(s*7,-29,0,7,8,7,skin,arm)
   rod(arm,s*7,-24,0,8,5,cream)
  }
  block(0,44,0,39,19,29,pant,8)
  block(0,66,0,46,48,36,shirt,12)
  block(0,47,0,47,8,36,shirt,3)
  rod(body,0,89,0,16,6,cream)
  if(print===0){
   ball(-2,67,18,4,10,1.2,cream).rotation.z=.78
   ball(6,70,18,3,6,1.1,'#e3bf52').rotation.z=-.65
  }else if(print===1){
   for(const y of [55,66,77])block(0,y,0,46.6,4,36.5,cream,2)
  }else if(print===2){
   for(let i=0;i<5;i++)ball(7*Math.sin(i*1.257),66+7*Math.cos(i*1.257),18,4,4,1,cream)
   ball(0,66,19,4,4,1,'#f3af32')
  }else block(0,61,18,25,13,3,cream,1)
  ball(0,122,0,40,36,35,skin)
  ball(0,137,-5,42,30,36,locks)
  for(const s of [-1,1]){
   ball(s*39,118,0,6,8,6,skin)
   ball(s*34,hair===1?116:132,-5,10,hair===1?27:16,23,locks)
   if(hair===3)ball(s*34,150,-11,15,16,16,locks)
   ball(s*14,121,32.6,4.2,6.6,2.1,dark)
   ball(s*14-1,123,34.4,1.5,2,.8,cream)
   ball(s*23,112,26.8,5,2.8,1.1,'#ec9377').rotation.y=s*.67
   if(accessory===1){
    for(let i=0;i<18;i++){
     const a=i*Math.PI/9
     block(s*14+10*Math.sin(a),121+10*Math.cos(a),36,4,1.6,1.6,dark,.6).rotation.z=-a
    }
   }
  }
  if(accessory===1)block(0,122,36,8,2,2,dark)
  for(let i=-2;i<=2;i++)ball(i*1.95,109+i*i*.49,32.8,1.5,1.18,1.45,dark)
  for(let i=-2;i<=2;i++){
   ball(i*13,145+(hair===0?i*2:0),26-i*i*1.9,11,hair===2?11:13,10,locks).rotation.z=hair===0?.73:.17*i
  }
  if(accessory===2){
   ball(1,160,-3,41,14,34,shirt).rotation.z=.12
   ball(4,174,-3,4,5,4,shirt)
  }else if(accessory===3){
   rod(body,0,170,0,1.5,14,'#536337')
   for(const s of [-1,1])ball(s*7,178,0,10,4,5,s===1?'#63954b':'#9db850').rotation.z=s*.5
  }
  return {body,limbs,code}
 }
 function portrait(code,turn=0){
  const canvas=$('doll')
  if(!canvas.clientWidth)return
  if(!renderer){
   renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
   renderer.setPixelRatio(Math.min(2,devicePixelRatio))
  }
  if(model?.code!==code){
   if(model)dispose(model.body)
   model=build(code)
   stage.add(model.body)
  }
  angle+=turn
  model.body.rotation.y=angle
  const w=canvas.clientWidth,h=canvas.clientHeight,span=Math.max(111,76*h/w)
  renderer.setSize(w,h,false)
  Object.assign(lens,{left:-span*w/h,right:span*w/h,top:span,bottom:-span})
  lens.position.set(0,148,420)
  lens.lookAt(0,86,0)
  lens.updateProjectionMatrix()
  renderer.render(stage,lens)
 }
 function remove(id){
  const actor=bodies.get(id)
  if(actor)dispose(actor.body)
  bodies.delete(id)
 }
 function pose(id,p,step){
  if(bodies.get(id)?.code!==p.look){
   remove(id)
   const actor=build(p.look)
   bodies.set(id,actor)
   scene.add(actor.body)
  }
  const {body,limbs}=bodies.get(id)
  body.position.set(p.x,p.y+Math.abs(step)*2,p.z)
  body.rotation.y=Math.PI-p.yaw
  for(const {leg,arm,s} of limbs){
   leg.rotation.x=s*step*.48
   arm.rotation.x=-s*step*.43
  }
 }
 return {portrait,pose,remove}
}