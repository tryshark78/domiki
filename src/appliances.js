function modelWash(t){
 const {k,w,d,h,W,D,sides,oak,wood,a,dark,light,ink,steel,snow,blue,B,C,disc,beam,panels}=t
 function drum(y,dryer){
  B(0,y,-2,60,85,58,a,2)
  B(0,y+69,27,59,13,2,dryer?ink:steel)
  B(-19,y+72,28,16,7,2,a)
  B(16,y+72,28,18,6,2,'#345563')
  disc(-1,y+75,29,4,4,dryer?steel:ink)
  disc(0,y+40,28,24,3,dryer?dark:steel)
  disc(0,y+40,30,20,2,ink)
  disc(0,y+40,31,16,1,'#506c7a')
  B(0,y+1,27,57,9,2,dark)
  if(dryer)for(let i=-23;i<=23;i+=4)B(i,y+2,28,1,7,1,ink)
  else disc(19,y+6,28,3,2,a)
 }
 switch(k){
 case 'bath':
  for(const s of sides)for(const j of sides)C(s*50,0,j*20,5,12,steel)
  for(let i=0;i<5;i++)C(0,10+i*10,0,70+i*3.5,10,a,29+i*2)
  C(0,60,0,85,4,light,38)
  C(0,63,0,78,1.1,dark,32)
  C(0,64,0,73,.3,'#9cc8ce',28)
  break
 case 'shower':
  B(0,0,0,w,12,d,a,3)
  B(0,12,0,w-10,1,d-10,dark)
  B(0,12,-45,91,201,3,a)
  for(const s of sides){
   for(const j of sides)B(s*45,11,j*45,3,203,3,steel)
   B(s*45,12,0,1,198,88,'glass')
   B(s*22,12,45,43,198,1,'glass')
   B(s*45,210,0,3,4,93,steel)
   B(s*5,94,46,2,30,2,ink)
  }
  B(0,210,45,91,4,3,steel)
  B(0,12,45,2,201,2,steel)
  C(0,85,-38,2,113,steel)
  B(0,194,-21,4,4,37,steel)
  C(0,191,-4,13,4,steel)
  B(0,93,-36,27,5,6,steel)
  break
 case 'wc':
  C(0,0,0,14,32,a,22)
  C(0,26,8,19,15,a,26)
  C(0,41,9,19,3,dark,24)
  C(0,44,9,19,3,light,24)
  B(0,14,-24,36,64,20,a,4)
  B(0,77,-24,39,4,21,light,2)
  C(0,81,-24,3,1,steel)
  break
 case 'basin':
  B(0,0,0,77,9,42,wood)
  B(0,9,-2,w,72,46,oak)
  panels(0,11,22,w,69,1,2)
  B(0,81,0,w,5,d,snow)
  C(0,86,3,31,11,snow,18)
  C(0,96,3,27,1.5,steel,14)
  tap(t,0,86,-19)
  B(0,85,-23,w,105,4,wood)
  B(0,111,-20,72,72,3,'#b5ced3')
  B(0,108,-16,78,3,17,a)
  break
 case 'pedestal':
  C(0,0,-6,14,74,dark)
  C(0,72,0,31,15,a,24)
  C(0,86,2,26,1.2,steel,17)
  tap(t,0,86,-20,16)
  break
 case 'washer':drum(0,false);break
 case 'dryer':drum(0,true);break
 case 'stack':
  drum(0,false)
  B(0,85,0,65,7,67,steel)
  drum(92,true)
  break
 case 'ironing':
  for(const s of sides){
   beam(49*s,2,s*4,-38*s,86,s*4,5,steel)
   B(49*s,0,0,6,4,43,ink)
  }
  B(6,84,0,111,4,43,steel)
  C(-37,87,0,33,4,a,22)
  B(12,87,0,96,4,44,a,2)
  B(64,84,0,12,2,34,ink)
 }
}
function modelDevice({k,w,d,h,W,D,sides,pi,oak,wood,a,dark,light,ink,steel,snow,blue,B,C,disc,beam,feet,panels}){
 switch(k){
 case 'media':
  feet(73,15,10,5,a)
  B(0,9,-2,w,40,40,wood)
  panels(0,12,19,w-2,34,3,1)
  B(0,49,0,w,3,d)
  for(const s of sides)for(const j of sides)beam(46*s,61,0,54*s,53,14*j,3,a)
  B(0,59,0,145,83,6,ink,2)
  B(0,62,3,139,77,1,'#344e5c')
  B(0,60,4,5,1,1,snow)
  break
 case 'speaker':
  B(0,0,-2,w,h,d-4,a,2)
  for(const [y,r] of [[22,12],[51,12],[78,9],[96,5]]){
   disc(0,y,14,r,3,ink)
   disc(0,y,16,r*.8,1,steel)
   disc(0,y,17,r*.42,1,ink)
  }
  break
 case 'fan':
  C(0,0,0,22,4,a)
  C(0,4,0,4,59,dark)
  C(0,63,0,2,44,steel)
  disc(0,106,-3,9,22,ink)
  disc(0,106,2,24,3,dark)
  for(let i=0;i<5;i++){
   const t=i*pi*.4
   B(Math.sin(t)*12,96+Math.cos(t)*12,5,9,20,3,a,1).rotation.z=-t-.3
  }
  for(let i=0;i<20;i++){
   const t=i*pi/10
   beam(0,106,11,24*Math.sin(t),106+24*Math.cos(t),7,.7,steel)
   beam(24*Math.sin(t),106+24*Math.cos(t),7,24*Math.sin(t+pi/10),106+24*Math.cos(t+pi/10),7,1,ink)
  }
  disc(0,106,11,5,3,a)
  break
 case 'vacuum':
  B(0,0,6,w,7,20,ink,3)
  B(0,5,8,29,4,10,a,2)
  beam(0,6,1,0,88,-7,5,steel)
  C(0,75,-6,8,25,dark)
  disc(0,98,1,12,24,a)
  disc(0,98,14,9,3,blue)
  B(0,98,-12,5,19,5,ink)
  B(0,113,-4,6,5,19,ink)
  break
 case 'piano':
  for(const s of sides)B(s*64,0,0,5,73,d,wood)
  B(0,11,-14,w-5,33,4,wood)
  for(let i=-1;i<=1;i++)B(i*7,4,-5,4,3,18,a)
  B(0,66,0,w,10,d,wood)
  B(0,75,-12,w,10,18,oak)
  B(0,83,-12,58,22,3,wood).rotation.x=-.14
  for(let i=0;i<52;i++){
   const x=(i-25.5)*2.5
   B(x,76,9,2.38,3,22,snow)
   if(i<51&&![1,4].includes(i%7))B(x+1.24,79,4,1.4,2,12,a)
  }
 }
}