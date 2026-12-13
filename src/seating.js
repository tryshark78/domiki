function modelSeat({k,w,d,h,W,D,sides,pi,oak,wood,a,dark,light,ink,steel,snow,ivory,B,C,disc,beam,feet,runners}){
 const cushion=(y=41,width=w-3,depth=d-5)=>B(0,y,1,width,6,depth,a,2.9)
 function arms(y,base,x,length,m=wood){
  for(const s of sides){
   B(s*x,base,length*.35,4,y-base,4,m)
   B(s*x,y,-1,5,4,length,m,1.8)
  }
 }
 if(['spindle','ladder','shell','cane','cantilever','director'].includes(k)){
  if(k!=='director'&&k!=='cantilever')feet(W-3,D-3,42,3.8,wood,k==='shell'?6:2)
  B(0,39,0,w-2,4,d-3,wood,1.8)
  cushion(43)
  if(k==='shell'){
   B(0,45,-20,w,36,8,a,4).rotation.x=-.14
   for(const s of sides)B(s*22,44,-7,7,17,32,a,3).rotation.z=-s*.06
  }else if(k==='cantilever'){
   for(const s of sides){
    const x=s*20
    beam(x,2,-23,x,2,23,3,steel)
    beam(x,2,23,x,41,21,3,steel)
    beam(x,41,21,x,41,-21,3,steel)
    beam(x,41,-21,x,81,-24,3,steel)
   }
   B(0,1,-23,41,3,3,steel)
   B(0,56,-21,39,28,5,a,2)
  }else if(k==='director'){
   for(const s of sides){
    for(const j of sides)beam(s*25,1,j*19,-s*24,41,j*19,4)
    B(s*24,41,-21,4,47,4)
    B(s*25,46,16,4,19,4)
    B(s*25,62,-1,6,4,45)
   }
   B(0,65,-21,48,20,3,a,1)
  }else{
   for(const s of sides)B(s*(W-4),41,3-D,4,h-43,4,wood,1)
   B(0,h-8,3-D,w,8,5,oak,2)
   if(k==='spindle')for(let x=-15;x<=15;x+=5)C(x,48,3-D,1,34,oak)
   if(k==='ladder')for(let y=53;y<86;y+=11)B(0,y,3-D,w-8,6,3,oak,1)
   if(k==='cane'){
    for(let i=-16;i<=16;i+=4)B(i,54,-22,2,24,1,oak)
    for(let i=54;i<78;i+=4)B(0,i,-21,40,2,1,wood)
   }
  }
  return
 }
 switch(k){
 case 'stool':
  feet(15,15,37,4,wood,4)
  B(0,35,0,35,5,35,oak,2)
  B(0,40,0,38,5,38,a,2)
  break
 case 'high':
  feet(18,18,67,4,wood,8)
  for(const s of sides){B(0,24,s*15,31,3,3);B(s*15,24,0,3,3,31)}
  C(0,66,0,20,4,wood)
  C(0,70,0,21,5,a)
  break
 case 'highBack':
  C(0,0,0,21,3,ink)
  C(0,3,0,4,68,steel)
  B(0,28,9,3,3,18,steel)
  B(0,28,18,32,3,3,steel)
  B(0,70,0,45,4,43,oak,2)
  cushion(74)
  B(0,75,-20,46,26,7,a,3)
  break
 case 'office':
 case 'gamer':{
  const game=k==='gamer'
  for(let i=0;i<5;i++){
   const t=i*pi*.4,x=28*Math.sin(t),z=28*Math.cos(t)
   beam(0,12,0,x,7,z,5,ink)
   disc(x,4,z,4,5,ink)
  }
  C(0,10,0,4,33,steel)
  B(0,39,0,50,5,48,wood,2)
  B(0,43,0,53,9,50,a,4)
  B(0,46,-24,46,h-46,9,game?ink:dark,4).rotation.x=-.08
  B(0,54,-19,39,h-58,6,a,3).rotation.x=-.08
  for(const s of sides){
   B(s*28,41,1,4,23,6,ink)
   B(s*28,64,1,8,4,29,ink,2)
   if(game)B(s*22,61,-17,9,50,14,a,4).rotation.z=s*.07
  }
  if(game){B(0,101,-14,31,12,11,ivory,4);B(0,60,-11,35,14,12,ink,5)}
  else for(let i=0;i<6;i++)B(0,64+6*i,-15,32,1,1,dark)
  break
 }
 case 'rocker':
  runners(28,98,10)
  for(const s of sides){
   for(const j of sides)beam(s*28,4,j*22,s*28,44,j*18,5,wood)
   beam(s*28,40,-18,s*28,96,-36,5)
  }
  B(0,39,1,60,5,54)
  B(0,44,0,52,7,53,a,3)
  B(0,46,-25,54,51,9,a,4).rotation.x=-.32
  arms(62,41,28,52)
  break
 case 'tub':
  C(0,0,0,29,12,wood)
  C(0,12,0,36,20,dark)
  C(0,32,4,31,11,a)
  for(let i=-7;i<=7;i++){
   const t=i*.26
   B(Math.sin(t)*32,19,-Math.cos(t)*31,10,54-2*Math.abs(i),10,a,3).rotation.y=-t
  }
  break
 case 'pouf':
  C(0,0,0,25,5,wood)
  C(0,5,0,28,26,a)
  C(0,31,0,28,2,dark)
  C(0,33,0,27,9,light)
  C(0,41,0,3,1,dark)
  break
 case 'bench':
  feet(52,17,35,5,wood,4)
  B(0,12,0,98,3,32)
  B(0,32,0,w,5,d)
  B(0,37,0,w,11,d,a,5)
  for(let x=-40;x<=40;x+=20)C(x,47,0,1.7,1,dark)
  break
 default:{
  const wing=k==='wing',relax=k==='recliner',z=relax?-23:0
  for(const s of sides)for(const j of sides)B(s*32,0,z+j*32,6,18,6,wood)
  B(0,14,z,w-4,17,76,dark,5)
  B(0,29,z+5,w-20,16,66,a,7)
  B(0,29,z-30,w-7,h-29,18,a,8).rotation.x=-.1
  B(0,45,z-20,w-24,h-51,15,light,7).rotation.x=-.1
  for(const s of sides){
   B(s*(W-7),19,z+4,14,42,73,a,6)
   if(wing)B(s*(W-9),57,-20,13,51,34,a,6).rotation.x=-.2
  }
  if(relax){
   for(const s of sides)beam(s*22,15,9,s*22,28,54,4,ink)
   B(0,28,43,62,12,47,a,5).rotation.x=.12
  }
 }
 }
}