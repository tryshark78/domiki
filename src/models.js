// All model parts use the same material keys, shadows and picking as the original furniture.
// B and C take the lower Y coordinate. Sloping beams are specified by their endpoints.
function buildModel(group,p,add,pole,books,plant){
 const {w,d,h,family}=types.get(p.type)
 group.scale.set(p.w/w,p.h/h,p.d/d)
 const W=w/2,D=d/2,k=p.type,sides=[-1,1],pi=Math.PI
 const oak='wood:'+p.id+':1',wood='wood:'+p.id+':0.66',a='accent:'+p.id
 const dark=a+':0.6',light=a+':1.32',ink='#273237',steel='#9aa8aa',snow='#fff8e9',ivory='#eddfc9',blue='#7097ac',brass='#d5a565'
 const B=(x,y,z,u,v,t,c=oak,r=0)=>add(x,y+v/2,z,u,v,t,c,Math.min(r,u*.48,v*.48,t*.48))
 function C(x,y,z,r,height,c=a,depth=r){
  const part=pole(x,y+height/2,z,r,height,c)
  part.scale.z=depth
  return part
 }
 function disc(x,y,z,r,t,c){
  const part=pole(x,y,z,r,t,c)
  part.rotation.x=pi/2
  return part
 }
 function beam(x,y,z,X,Y,Z,t,c=wood){
  const dx=X-x,dy=Y-y,dz=Z-z
  const part=pole((x+X)/2,(y+Y)/2,(z+Z)/2,t/2,Math.hypot(dx,dy,dz),c)
  part.rotation.order='YXZ'
  part.rotation.y=Math.atan2(dx,dz)
  part.rotation.x=Math.atan2(Math.hypot(dx,dz),dy)
 }
 function feet(x,z,height,t=4,c=wood,splay=0,y=0){
  for(const i of sides)for(const j of sides){
   if(splay)beam(i*x,y,j*z,i*(x-splay),y+height,j*(z-splay),t,c)
   else B(i*x,y,j*z,t,height,t,c,.6)
  }
 }
 function panels(x,y,z,width,height,cols,rows,mat=oak,handle=a){
  const u=width/cols,v=height/rows
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
   const X=x-width/2+u*(i+.5),Y=y+j*v
   B(X,Y+.6,z,u-1.2,v-1.2,2,mat,.55)
   if(rows===1)B(X+(i%2?-1:1)*(u/2-6),Y+v*.45,z+1.6,1.8,Math.min(18,v*.3),1.6,handle,.6)
   else B(X,Y+v*.68,z+1.6,u*.38,1.7,1.6,handle,.65)
  }
 }
 function runners(x,span,rise,c=wood){
  for(const s of sides)for(let i=-5;i<5;i++){
   const z=j=>j*span/10,y=j=>2+rise*(j/5)**2
   beam(s*x,y(i),z(i),s*x,y(i+1),z(i+1),4,c)
  }
 }
 const tools={k,w,d,h,W,D,sides,pi,oak,wood,a,dark,light,ink,steel,snow,ivory,blue,brass,B,C,disc,beam,feet,panels,runners,books,plant}
 if(family===9)return modelGym(tools)
 if(family===8||['oneDoor','plasma','squareBath'].includes(k))return modelHome(tools)
 ;[modelTable,modelSeat,modelStorage,modelSleep,modelKitchen,modelWash,modelDevice][family](tools)
}

function modelTable({k,w,d,h,W,D,sides,pi,oak,wood,a,dark,ink,steel,snow,blue,brass,B,C,disc,beam,feet,panels,books,plant}){
 const top=['student','workbench','vanity'].includes(k)?76:h
 function slab(y=top,c=oak){B(0,y-4,0,w,4,d,c,1.3)}
 if(k==='tulip'||k==='oval'){
  C(0,h-4,0,W,4,oak,D)
  if(k==='tulip'){
   C(0,0,0,31,3,a)
   for(let i=0;i<7;i++)C(0,3+i*2,0,22-i*2.5,2,a)
   C(0,17,0,7,h-25,a)
   C(0,h-8,0,22,4,a)
  }else for(const s of sides){
   C(s*40,0,0,19,h-4,wood)
   for(let i=0;i<20;i++)C(s*40+19*Math.sin(i*pi/10),0,19*Math.cos(i*pi/10),1.5,h-4,oak)
   C(s*40,0,0,21,3,a)
  }
  return
 }
 if(k==='nest'){
  for(const [x,z,r,y] of [[-22,-1,27,48],[26,5,23,34]]){
   C(x,y-3,z,r,3,y===48?oak:wood)
   for(let i=0;i<3;i++){
    const t=i*pi*2/3
    C(x+Math.sin(t)*18,0,z+Math.cos(t)*18,1.5,y-3,a)
   }
  }
  return
 }
 if(k==='architect'){
  feet(50,30,68,5,a)
  B(0,64,0,115,5,66,wood)
  B(0,80.7,0,w,4,79,oak,1).rotation.x=.4
  B(0,83.7,0,84,.6,58,snow).rotation.x=.4
  B(0,70,34,120,4,3,a)
  for(const i of sides)beam(i*49,66,-24,i*49,94,-31,4,a)
  return
 }
 if(k==='glassTable'){
  C(0,h-4,0,44,4,'glass')
  for(let i=0;i<3;i++){
   const t=i*pi*2/3
   B(0,0,0,73,4,4,wood).rotation.y=t
   beam(-32*Math.cos(t),2,32*Math.sin(t),32*Math.cos(t),h-5,-32*Math.sin(t),5,a)
  }
  C(0,17,0,11,5,oak)
  return
 }
 if(k==='tray'){
  for(const i of sides){
   for(const j of sides)beam(i*23,1,j*18,i*20,55,-j*18,3,a)
   B(0,54,i*20,w,8,2,wood)
   B(i*28,54,0,2,8,38,wood)
  }
  B(0,54,0,w-2,2,d-2)
  return
 }
 slab()
 switch(k){
 case 'dining':
  feet(W-6,D-6,top-4,8)
  for(const i of sides){B(0,62,i*34,w-15,10,3);B(i*74,4,0,8,3,80,a)}
  break
 case 'trestle':
 case 'cross':
  for(const i of sides){
   for(const j of sides)beam(i*60,2,j*36,i*60,top-5,k==='cross'?-j*31:j*6,7,k==='cross'?a:wood)
   B(i*60,18,0,6,6,k==='cross'?48:62,oak)
   B(i*60,top-8,0,8,4,76,a)
  }
  B(0,21,0,130,8,5,wood)
  break
 case 'bar':
 case 'lift':
  for(const s of sides){
   const x=s*(W-14)
   B(x,0,0,10,4,d-6,a,1)
   B(x,3,0,9,55,10,a)
   B(x,58,0,7,h-62,7,steel)
   B(x,h-9,0,8,5,d-8,a)
  }
  B(0,k==='bar'?25:76,0,w-28,5,5,a)
  if(k==='lift')B(46,h-8,32,14,4,5,ink)
  break
 case 'islandDesk':
  for(const i of sides){
   B(i*56,3,0,43,69,60,wood)
   B(i*56,0,0,38,3,55,a)
   panels(i*56,4,31,43,68,1,i>0?1:3)
  }
  B(0,34,-28,75,37,3,wood)
  break
 case 'vanity':
 case 'console':
  feet(W-5,D-5,top-20,4,a,3)
  B(0,top-20,-2,w-3,16,d-5,wood)
  panels(0,top-20,D-3,w-3,16,k==='vanity'?2:3,1)
  if(k==='vanity'){
   disc(0,110,-20,35,5,a)
   disc(0,110,-17,32,1,'#b3cbd3')
   plant(-36,76,3)
  }
  break
 case 'magazine':
  feet(49,25,39,4,a)
  B(0,9,0,109,3,59,wood)
  B(21,12,0,3,27,54)
  for(let i=0;i<3;i++)B(-23,12+i*4,5,33,4,27,[blue,snow,brass][i])
  break
 case 'student':
 case 'workbench':{
  const work=k==='workbench'
  feet(W-6,D-6,72,work?7:4,work?a:wood)
  B(0,76,4-D,w-3,h-76,4,work?a:wood)
  if(work){
   B(0,11,0,158,5,56,wood)
   for(let x=-70;x<=70;x+=10)for(let y=88;y<160;y+=12)disc(x,y,-28.8,1,.6,ink)
   for(let i=0;i<4;i++){B(-52+i*12,105,-25,3,30,3,steel);B(-52+i*12,101,-25,5,13,5,brass)}
   B(40,119,-20,64,3,20)
   B(36,122,-19,40,16,16,'#a94e37',2)
  }else{
   for(const s of sides)B(s*55,76,-16,3,60,25)
   B(0,104,-16,110,3,25)
   B(0,133,-16,110,3,25)
   B(10,76,-16,3,59,24)
   books(-47,107,-13,10)
   plant(35,76,-14)
  }
  break
 }
 case 'fold':
  B(0,0,0,27,70,39,wood)
  for(const s of sides){B(s*14,0,0,3,70,44);B(0,4,s*22,80,65,2,oak,1);B(0,63,s*22,16,2,2,a)}
 }
}