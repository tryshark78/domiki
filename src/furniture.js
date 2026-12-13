function makeFurniture(T,box,rod,group,p){
 const wood='wood:'+p.id+':0.75',oak='wood:'+p.id+':1'
 const white='#fffcf0',metal='accent:'+p.id,green='accent:'+p.id
 const add=(...args)=>box(group,...args)
 const pole=(...args)=>rod(group,...args)
 const colors=['#c76443','#536d76','#eee0b9','#789888','#453e39','#c69264']
 function books(x,y,z,n){
  for(let i=0;i<n;i++){
   const height=16+(i*7)%9
   add(x+i*4,y+height/2,z,3.8,height,15,colors[i%6],.4)
   add(x+i*4,y+4,z+7.6,3,.8,.2,white)
  }
 }
 function plant(x,y,z){
  pole(x,y+5,z,6,10,'#c77352')
  pole(x,y+10,z,5.3,.5,'#4e392c')
  for(let i=0;i<9;i++){
   const a=i*2.4
   const leaf=add(x+Math.cos(a)*4,y+15+(i%3)*2,z+Math.sin(a)*4,4,14,2,i%2?'#547655':'#82945b',.95)
   leaf.rotation.order='YXZ'
   leaf.rotation.y=Math.PI/2-a
   leaf.rotation.x=.45+i*.08
  }
 }
 if(p.type==='ballGym'){
  group.scale.set(p.w/65,p.h/65,p.d/65)
  const ball=pole(0,32.5,0,1,1,metal)
  ball.geometry=new T.SphereGeometry(32.5,28,20)
  for(const y of [-20,-15,-10,-5,0,5,10,15,20]){
   pole(0,32.5+y,0,Math.sqrt(32.5**2-y*y)+.4,.8,metal+':0.78')
  }
  return
 }
 if(types.get(p.type).family!==undefined)return buildModel(group,p,add,pole,books,plant)
 switch(p.type){
 case 'door':
  group.scale.set(p.w/82,p.h/206,p.d/4)
  add(0,103.5,0,82,205,4,wood,.55)
  for(const sign of [-1,1]){
   for(const [y,height] of [[43,64],[141,104]]){
    add(0,y,sign*2.1,66,height,.5,'wood:'+p.id+':0.48')
    add(0,y,sign*2.42,63,height-3,.6,oak)
   }
   add(34,101,sign*3.4,4,12,2,metal,.45)
   add(34,103,sign*5,2,2,5,metal,.4)
   add(28,103,sign*7,14,2,2,metal,.45)
  }
  for(const y of [25,180])pole(-40,y,0,1.3,12,metal)
  break
 case 'bed':
  group.scale.set(p.w/160,p.h/55,p.d/200)
  add(0,14,0,156,24,198,wood,3)
  add(0,42,-96,160,82,8,'wood:'+p.id+':0.54',3)
  add(0,36,3,157,24,190,white,8)
  add(0,44,31,160,22,138,green,8)
  add(0,55,-28,159,6,22,'accent:'+p.id+':1.32',2.8)
  for(const x of [-38,38]){
   const pillow=add(x,54,-65,67,16,43,'#fff6df',7.9)
   pillow.rotation.x=.15
   pillow.rotation.y=x/800
  }
  add(0,54,65,159,5,39,'#d7ad71',2)
  for(const z of [49,52,78,81])add(0,56.6,z,155,.4,1.3,'#fff0c8')
  break
 case 'side':
  group.scale.set(p.w/40,p.h/50,p.d/40)
  add(0,26,-1,40,48,38,wood,1)
  for(const y of [16,37]){
   add(0,y,18.95,38,19,2,oak,.7)
   pole(0,y,21,1.6,2,metal).rotation.x=Math.PI/2
  }
  pole(0,51,0,7,2,metal)
  pole(0,62,0,1,22,metal)
  pole(0,76,0,10,14,'#ffe2ac')
  break
 case 'pc':
 case 'desk':
  group.scale.set(p.w/140,p.h/75,p.d/60)
  add(0,73,0,140,4,60,oak,1)
  for(const x of [-64,64]){
   for(const z of [-24,24])add(x,36,z,4,72,4,metal,.6)
   add(x,3,0,4,4,51,metal)
  }
  if(p.type==='pc'){
   add(0,76,-14,27,2,15,metal,1)
   add(0,91,-18,4,28,4,metal)
   add(0,104,-16,66,38,4,'#202a30',1.8)
   add(0,104,-13.9,63,35,.4,'#456679')
   add(0,76,12,83,1,31,'#334647',.5)
   add(-6,78,11,45,2,15,'#abb8b4',.8)
   for(let i=0;i<4;i++)add(-6,79.1,6+i*3,42,.35,1.9,metal)
   add(28,78,11,6,4,10,white,1.9)
   add(-47,30,-5,22,58,43,metal,1)
   for(const y of [18,41])pole(-47,y,17,8,1,'#698983').rotation.x=Math.PI/2
   plant(53,75,-13)
  }else{
   add(11,76,4,36,2,25,'#92543e',.6).rotation.y=.12
   add(11,77.2,4,34,.5,24,white).rotation.y=.12
   add(11,77.6,4,.5,.5,24,wood).rotation.y=.12
   add(-14,76,3,1,1,17,metal).rotation.y=-.3
   books(41,75,-16,6)
  }
  break
 case 'rack':
  group.scale.set(p.w/90,p.h/155,p.d/45)
  for(const x of [-43,43]){
   for(const z of [-18,18])pole(x,3,z,3,3,metal).rotation.z=Math.PI/2
   add(x,8,0,3,4,45,metal,1)
   pole(x,81,0,1.6,146,metal)
  }
  for(const y of [13,153])pole(0,y,0,1.6,89,metal).rotation.z=Math.PI/2
  for(let i=0;i<7;i++){
   const x=-33+i*10,c=colors[(i+2)%6],length=73+(i%3)*10
   pole(x,147,0,.7,12,metal)
   add(x,139,0,8,9,38,c,3)
   add(x,137-length/2,0,8,length,33,c,3)
   for(const side of [-1,1])add(x,118,side*18,7,46,7,c,3).rotation.x=-side*.09
  }
  break
 case 'closet':
  group.scale.set(p.w/80,p.h/120,p.d/50)
  add(0,60,-1,80,120,48,wood,1)
  for(const x of [-20,20]){
   add(x,61,23,39,116,3,oak,1)
   add(x/4,66,25,2,18,1,metal,.4)
  }
  plant(-18,120,-6)
  break
 case 'shelf':
  group.scale.set(p.w/75,p.h/145,p.d/30)
  for(const x of [-36,36])add(x,72.5,0,3,145,30,wood,.5)
  for(const y of [3,38,73,108,143])add(0,y,0,72,3,30,oak,.5)
  books(-31,40,3,9)
  books(6,110,3,7)
  for(const [x,y] of [[-17,17],[16,17],[11,87]]){
   add(x,y,0,29,24,26,'#d6ccac',1.5)
   add(x,y+4,13,9,3,1,metal)
  }
  plant(-17,110,0)
 }
}
