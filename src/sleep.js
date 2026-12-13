function modelSleep({k,w,d,h,W,D,sides,pi,oak,wood,a,dark,light,ink,steel,snow,ivory,brass,B,C,disc,beam,feet,runners,panels}){
 const pillow=(x,y,z,u,t)=>B(x,y,z,u,11,t,snow,5).rotation.x=.1
 function bunk(y,rail){
  B(0,y,-5,w-6,9,d-12,wood,1)
  B(0,y+9,-4,w-10,13,d-17,snow,5)
  B(26,y+17,-4,w-65,8,d-16,a,4)
  B(-26,y+24,-4,15,2,d-16,light)
  pillow(21-W,y+20,-6,32,d*.59)
  if(rail){
   for(const v of [13,29]){
    B(0,y+v,5-D,w-6,6,4)
    B(-25,y+v,D-11,w-57,6,4)
   }
   B(W-54,y,D-11,4,35,4)
  }
 }
 if(k==='cradle'||k==='crib'){
  const rocker=k==='cradle',base=rocker?26:21
  if(rocker){
   runners(W-8,d-5,8)
   for(const s of sides){
    B(s*(W-8),2,0,6,base,6,wood)
    B(s*(W-8),base-5,0,6,5,d-9,wood)
   }
   B(0,12,0,w-16,4,4)
  }else feet(W-4,D-4,base,5)
  B(0,base,0,w,8,d-4,wood,1)
  for(const s of sides){
   B(s*(W-2.5),base+6,0,5,h-base-7,d-5,oak,2)
   B(s*(W-3),h-4,0,6,4,d,wood,1.8)
   const z=s*(D-4)
   for(let x=10-W;x<W-8;x+=8)C(x,base+7,z,1.2,h-base-17,oak)
   B(0,h-11,z,w-8,5,5,wood,2)
  }
  B(0,base+8,0,w-11,9,d-12,snow,4)
  B(10,base+17,0,w-34,4,d-14,a,2)
  B(4-W/2,base+21,0,8,1,d-14,light)
  return
 }
 if(k==='bunk'||k==='loftBed'){
  feet(W-4,D-10,h,6)
  bunk(h-36,true)
  if(k==='bunk')bunk(21,false)
  else{
   B(0,71,-18,w-8,4,62)
   B(68,0,-18,47,71,55,wood)
   panels(68,6,11,45,65,1,3,oak,ink)
   B(-27,75,-32,7,17,5,ink)
   B(-27,87,-30,54,30,4,ink,1)
   B(-27,89,-27,50,26,1,'#577687')
  }
  for(const x of [W-47,W-9])B(x,0,D-4,5,h-2,5)
  for(let y=18;y<h-16;y+=23)B(W-28,y,D-4,42,4,5,wood)
  return
 }
 if(k==='houseBed'){
  feet(W-3,D-3,93,5)
  for(const s of sides){
   B(0,89,s*(D-3),w,5,5)
   for(const i of sides)beam(s*(W-3),92,i*(D-3),s*(W-3),145,0,5,wood)
   B(s*(W-3),46,0,4,5,d)
  }
  B(0,142,0,w,5,5)
  bunk(10,false)
  return
 }
 if(k==='daybed'){
  B(0,0,-3,w-3,29,d-7,wood)
  panels(0,2,D-4,w-6,27,3,1,oak,ink)
  B(0,27,4-D,w,56,8,oak,2)
  for(const s of sides)B(s*(W-4),27,0,8,47,d,oak,2)
  B(0,29,4,w-16,18,d-10,a,7)
  for(let i=-1;i<=1;i++)B(i*59,47,-25,54,35,20,light,8).rotation.x=-.14
  return
 }
 if(['single','platform','canopy','padded'].includes(k)){
  const low=k==='platform',soft=k==='padded',y=low?14:28
  B(0,0,0,w-25,y-6,d-24,wood,3)
  B(0,y-7,0,w,8,d,soft?dark:oak,3)
  B(0,3,6-D,w,low?49:soft?124:89,12,soft?a:wood,4)
  if(soft)for(let i=0;i<9;i++)B(20*(i-4),38,15-D,19,86,9,light,4)
  const u=w-(low?30:14)
  B(0,y,5,u,17,d-24,snow,7)
  B(0,y+12,31,u+3,10,d-75,a,5)
  B(0,y+21,66,u+2,3,37,ivory,1)
  B(0,y+23,77,u+1,2,3,brass)
  const count=k==='single'?1:2
  for(let i=0;i<count;i++)pillow(count===1?0:(i-.5)*u/2,y+16,40-D,u/count-10,35)
  if(k==='canopy'){
   feet(W-3,D-3,h,5)
   for(const s of sides){
    B(0,h-6,s*(D-3),w,6,5)
    B(s*(W-3),h-6,0,5,6,d)
    for(let i=0;i<5;i++)B(s*(W-7),16,10-D+i*7,6,h-20,6,i%2?snow:ivory,2)
   }
   B(0,h-3,0,w-8,2,d-7,snow)
  }
  return
 }
 const corner=k==='chaise',roll=k==='club',futon=k==='futon',one=k==='ottoman'
 const depth=corner?90:d,z=(depth-d)/2
 const n=k==='sofa'||corner?3:2,arm=futon?2:17,width=(w-arm*2)/n
 for(const s of sides)for(const j of sides)B(s*(W-12),0,z+j*(depth/2-9),7,14,7,wood)
 B(0,11,z,w-4,15,depth-4,futon?oak:dark,4)
 if(!one)B(0,22,12-D,w-6,h-29,23,dark,7)
 for(let i=0;i<n;i++){
  const x=(i-(n-1)/2)*width,long=corner&&i===n-1
  if(long){
   B(x,11,42,width,16,75,dark,4)
   for(const s of sides)B(x+s*26,0,69,6,13,6,wood)
  }
  B(x,25,long?10:z+(one?0:9),width-1,18,long?137:depth-(one?2:20),a,7)
  if(!one)B(x,42,23-D,width-1,h-(futon?45:44),21,light,8).rotation.x=futon?-.3:-.14
 }
 if(!futon)for(const s of sides){
  if(one&&s>0)continue
  const x=s*(W-9)
  B(x,15,z,18,one?60:47,depth,a,7)
  if(roll)disc(x,64,z,9,depth,light)
  else B(x-s*21,one?39:44,z-6,15,34,36,s===1?ivory:brass,7).rotation.z=s*.28
 }
}