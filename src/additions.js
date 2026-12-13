// Local centimetres. Back faces the wall at -D. B and C start at the given height.
function modelHome(t){
 const {k,w,d,h,W,D,sides,oak,wood,a,dark,light,ink,steel,snow,blue,B,C,disc,beam}=t
 if(k==='oneDoor'){
  B(0,0,-2,w-4,9,d-7,wood)
  B(0,9,-1.7,w,h-9,d-3.4,wood,.45)
  B(0,9,D-3.2,w-.6,h-9.6,.6,ink)
  B(0,8,D-2,w-.6,h-8.3,1.9,oak,.35)
  disc(-W+6,97,D-1,2.4,.65,steel)
  disc(-W+6,97,D-.5,1.95,1.2,a)
  return
 }
 if(k==='squareBath'){
  B(0,0,0,w-6,9,d-6,dark,3)
  B(0,9,0,w,8,d,a,3)
  for(const s of sides){
   B(0,17,s*59,w,40,12,a,2)
   B(s*59,17,0,12,40,106,a,2)
  }
  B(0,43,0,107,1,107,'#86bfc7',.4)
  for(const x of [-25,25])B(x,51,55,33,8,16,ink,3)
  tap(t,38,57,-60,11)
  for(const x of [25,31])C(x,57,-60,2,3,steel)
  return
 }
 if(k==='plasma'){
  B(0,19,-2,48,31,3,ink)
  B(0,0,1.1,w,h,4,a,.9)
  B(0,1.1,3.2,w-2.2,h-2.2,.35,'#192a35')
  for(const x of [-32,-22])B(x,8.5,3.41,x===-32?9:3,52,.1,'#213643').rotation.z=-.42
  B(0,.35,3.2,5,.4,.3,steel)
  disc(W-4,.58,3.25,.25,.3,'#ec8046')
  return
 }
 if(k.startsWith('socket')){
  B(0,0,-.55,w,h,1.9,a,.8)
  for(let x=4-W;x<W;x+=7){
   B(x,.7,.5,6.6,6.6,.6,light,.28)
   disc(x,4,.9,2.7,.45,dark)
   disc(x,4,1.18,2.3,.3,a)
   for(const s of sides){
    disc(x+s*.95,4,1.38,.35,.2,ink)
    B(x,3.8+s*2,1.3,1,.45,.34,steel)
   }
  }
  return
 }
 const pipe=(x,X,y,z,r,c)=>beam(x,y,z,X,y,z,r*2,c)
 for(const s of sides){
  const y=s===1?h-4:4
  pipe(s*(W-8),s*(W-1),y,0,1.65,steel)
  pipe(s*(W-3),s*W,y,0,1.85,snow)
  B(s*(W-7),y-1,-D/2,4,2,D,steel)
 }
 if(k==='pipes'){
  for(const y of [3,177])pipe(-14,14,y,0,2.9,a)
  for(let i=0;i<6;i++){
   const x=(i-2.5)*5
   C(x,2,1,1.8,176,a)
   for(const y of [3,177])disc(x,y,1,2.45,5,a)
  }
 }else if(k==='sections'){
  for(const y of [5,53])pipe(-56,56,y,-1,2,dark)
  for(let i=0;i<14;i++){
   const x=(i-6.5)*8
   B(x,0,5,7.65,49,1.7,a,.7)
   B(x,1,0,.7,56,10,a)
   B(x,1,-4,7.6,56,1,a,.4)
   for(const y of [52,55])B(x,y,2,7.6,.55,6,a)
   B(x,56.8,2.3,7.6,1.2,7.1,light,.5)
  }
 }else{
  B(0,0,0,w-10,h,9,a,.6)
  B(0,4,4.6,w-14,h-8,.5,a+':0.82')
  for(let x=-56;x<=56;x+=4)B(x,3,5.25,2.8,h-6,1.4,a,.6)
  B(0,h-1,0,w-12,1.2,7,ink)
  for(let x=-58;x<=58;x+=2)B(x,h-.3,0,.9,.65,7,a)
 }
}

function modelGym({k,w,d,h,sides,oak,wood,a,dark,ink,steel,snow,B,C,disc,beam,pi}){
 const bar=(x,y,z,length,r,c)=>beam(x-length/2,y,z,x+length/2,y,z,r*2,c)
 function weight(x,y,z,length,r){
  bar(x,y,z,length,1.6,steel)
  bar(x,y,z,length*.33,2,ink)
  for(const s of sides){
   for(let i=0;i<3;i++)bar(x+s*length*(.23+.085*i),y,z,length*.078,r*(1-i*.1),i===1?a:ink)
   bar(x+s*length*.46,y,z,length*.06,3,steel)
  }
 }
 function screen(y,z){
  B(0,y,z,32,19,4,ink,1.6)
  B(0,y+3,z+2,27,13,1,'#41606b')
  for(let i=0;i<6;i++)B(-10+i*4,y+4,z+2.6,2,2+i%4*2,.4,i===5?snow:'#8ed8cc')
 }
 function pad(y,z,t){B(0,y,z,34,8,t,ink,3);B(0,y+6,z,33,3,t-1,a,1.4)}
 switch(k){
 case 'weights':
  for(const s of sides)weight(0,11.5,s*13.4,44,11.5)
  break
 case 'rackWeights':
  for(const s of sides){
   B(54*s,0,0,9,5,56,ink,1)
   beam(54*s,3,19,54*s,80,-17,6,a)
  }
  for(let i=0;i<3;i++){
   const y=15+i*29,z=13-i*13
   for(const s of sides)B(0,y-6,z+s*6,110,4,3,steel)
   for(const x of [-33,0,33])weight(x,y,z,32,10-i*1.5)
  }
  break
 case 'treadmill':
  B(0,3,0,82,12,d,ink,4)
  B(0,15,12,61,1,156,'#424d50')
  B(0,14,-78,78,11,29,a,4)
  for(let i=-6;i<=6;i++)B(0,16.1,12+i*11,59,.3,.8,'#525e5f')
  for(const s of sides){
   B(36*s,14,13,9,3,156,steel,1)
   beam(37*s,13,-44,37*s,116,-70,7,a)
   beam(37*s,108,-73,37*s,99,-16,5,ink)
   B(36*s,0,83,9,4,12,ink)
  }
  B(0,107,-70,86,12,26,ink,3)
  B(0,117,-74,56,28,8,a,2)
  screen(122,-69)
  bar(0,102,-46,73,2,steel)
  B(0,102,-46,9,5,6,'#cf593c',1)
  break
 case 'wallBars':
  for(const s of sides){
   B(s*37,0,-17,6,h,14,oak,1)
   for(const y of [20,200])B(s*37,y,-24,7,9,7,a)
   B(s*34,225,-1,5,6,49,a)
   beam(s*34,187,-13,s*34,225,17,4,a)
  }
  for(let y=16;y<230;y+=19)bar(0,y,-13,70,1.8,wood)
  bar(0,228,24,88,2,ink)
  break
 case 'cycle':
 case 'elliptic':{
  const bike=k==='cycle',front=11-D,back=D-11
  for(const s of sides)bar(0,3.5,s*back,w,3.5,ink)
  beam(0,6,front,0,6,back,7,steel)
  const z=bike?-15:36
  bar(0,30,z,19,24,a)
  bar(0,30,z,21,17,dark)
  bar(0,30,z,24,6,steel)
  beam(0,12,front,0,h-17,front+12,7,a)
  screen(h-19,front+14)
  for(const s of sides){
   if(bike){
    beam(0,95,front+10,s*25,105,front+24,4,ink)
    beam(s*25,105,front+24,s*25,119,front+9,4,ink)
    beam(s*13,30,z,s*13,30+s*14,z,3,steel)
    B(s*18,29+s*14,z,12,3,9,ink)
   }else{
    beam(s*19,25,front,s*19,30+s*12,z,4,steel)
    beam(s*19,25,front,s*19,160,front+20+s*9,4,ink)
    beam(s*19,124,front+20+s*9,s*19,166,front+29+s*9,5,a)
    B(s*19,26+s*5,-17,15,6,40,ink,2)
   }
  }
  if(bike){
   beam(0,16,5,0,89,33,7,steel)
   beam(0,16,5,0,60,-27,8,a)
   B(0,86,30,27,8,27,ink,3)
  }
  break
 }
 case 'rower':
  for(const s of sides)bar(0,4,s*92,56,4,ink)
  B(0,5,91,9,25,8,a)
  B(0,23,14,12,8,181,steel)
  B(0,31,38,35,10,26,ink,4)
  bar(0,31,-74,22,28,a)
  bar(0,31,-74,24,22,ink)
  bar(0,31,-74,26,8,steel)
  for(const s of sides)B(14*s,12,-38,15,32,6,ink,1).rotation.x=.45
  beam(0,41,-73,0,77,-54,5,steel)
  screen(71,-52)
  bar(0,53,-45,49,2,ink)
  break
 case 'kettle':
  for(let i=0;i<3;i++){
   const x=(i-1)*27,r=9+i*1.8
   B(x,0,0,2*r,1.8*r,2*r,i===1?a:ink,r*.83)
   for(const s of sides)beam(x+s*r*.69,r,0,x+s*r*.72,r*2.52,0,3.5,steel)
   bar(x,2.52*r,0,r*1.6,1.9,steel)
   disc(x,r,r-.2,4,1,i===1?snow:a)
  }
  break
 case 'benchGym':
 case 'press':
  for(const s of sides){
   B(0,3,s*53,7,33,7,steel)
   bar(0,3,s*53,54,3,ink)
  }
  B(0,30,0,8,6,120,ink)
  pad(36,43,46)
  if(k==='benchGym'){
   B(0,53.5,-23,34,9,100,a,3).rotation.x=.5
   beam(0,32,-49,0,68,-46,5,steel)
  }else pad(36,-27,90)
  if(k==='benchGym')break
  // The press and power rack share the same bar and supports.
 case 'squat':{
  const rack=k==='squat',z=rack?-47:-51
  for(const s of sides){
   B(s*55,0,0,7,6,d,ink)
   B(s*55,5,z,6,h-(rack?5:21),6,a)
   B(s*55,h-39,z+6,6,4,15,steel)
   for(let y=45;y<h-45;y+=12)disc(s*55,y,z+3.1,1.1,.5,ink)
   if(rack){
    B(s*55,6,46,6,h-6,6,a)
    B(s*55,210,0,7,7,99,ink)
    B(s*55,84,0,6,6,89,steel)
   }
  }
  if(rack)bar(0,213,45,110,2,ink)
  bar(0,5,z,110,3,ink)
  weight(0,h-33,z+7,w,21)
  break
 }
 case 'cable':
  B(0,0,0,50,6,d,ink)
  for(const s of sides)B(s*21,6,-57,5,202,5,a)
  for(let y=9;y<93;y+=6)B(0,y,-57,36,5.4,28,ink,1)
  B(0,202,-21,15,10,109,steel)
  beam(0,92,-57,0,203,-57,1.5,steel)
  beam(0,202,28,0,177,28,1.5,steel)
  bar(0,177,28,112,2,a)
  B(0,5,37,8,39,9,steel)
  pad(40,37,42)
  B(0,50,9,33,78,9,a,4)
  bar(0,30,66,47,9,ink)
  break
 case 'bars':
  for(const s of sides){
   B(s*32,0,0,8,7,d,ink)
   B(s*32,5,-21,6,209,6,a)
   B(s*32,116,7,8,6,61,steel)
   B(s*32,122,1,13,5,39,ink,2)
   C(s*32,120,34,2,19,ink)
   beam(s*32,181,-21,s*32,217,14,6,a)
  }
  B(0,30,-21,62,7,7,steel)
  B(0,103,-19,62,53,8,ink,3)
  bar(0,218,14,108,2.5,ink)
  break
 case 'punch':
  C(0,0,0,31,22,ink)
  C(0,22,0,22,7,steel)
  C(0,29,0,8,33,dark)
  C(0,55,0,19,117,a)
  for(const y of [55,64,158,166])C(0,y,0,19.5,5,ink)
  C(0,172,0,17,6,ink)
  break
 case 'yoga':
  B(0,0,0,w,.8,d,a,.35)
  for(const s of sides)for(const y of [62,72,82])B(0,.8,s*y,48,.2,1.4,snow)
  B(0,.8,0,12,.2,12,dark).rotation.y=pi/4
  break
 case 'platformGym':
  for(const s of sides)for(const y of [0,6])B(s*36,y,0,24,5.8,34,a,2)
  B(0,12,0,w,7,d,ink,3)
  for(let x=-40;x<=40;x+=5)B(x,19,0,2,1,30,steel)
  break
 case 'jumpBox':
  B(0,0,0,w,h,d,oak,2)
  for(const s of sides)B(0,58,s*24.8,20,6,1,ink,.45)
  for(const x of [-25,25])for(const y of [6,69])disc(x,y,25,.75,.3,steel)
  break
 case 'roller':
  for(const s of sides)bar(s*3,10,0,5,10,ink)
  bar(0,10,0,12,7,a)
  bar(0,10,0,34,2,steel)
  for(const s of sides)bar(s*12,10,0,10,2.5,ink)
  break
 case 'matGym':
  for(let i=-1;i<=1;i++)B(0,0,i*66.6,w,h,66.4,i?a:dark,2)
 }
}