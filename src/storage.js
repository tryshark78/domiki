function modelStorage({k,w,d,h,W,D,sides,oak,wood,a,dark,ink,steel,snow,blue,brass,B,C,disc,beam,feet,panels,books,plant}){
 function carcass(x,y,u,v,t=d){
  B(x,y+3,1-D,u-6.4,v-6,2,wood)
  for(const s of sides)B(x+s*(u/2-1.6),y+3,t/2-D,3.2,v-6,t,wood)
  for(const Y of [y,y+v-3])B(x,Y,t/2-D,u,3,t)
 }
 function base(y,v,cols,rows,mat=oak){
  B(0,y,-2,w,v,d-4,wood)
  panels(0,y,D-3,w,v,cols,rows,mat)
  if(y)B(0,0,-1,w-7,y,d-7,a)
 }
 function bin(x,y,z=2){
  B(x,y,z,29,24,27,'#c69b6b',1.5)
  B(x,y+15,z+14,11,3,1,a)
 }
 switch(k){
 case 'sliding':
  base(5,h-5,2,1,a)
  for(const s of sides){
   B(s*49,10,D-1.8,94,h-17,1,s===1?'#aec2c8':oak)
   B(s*93,80,D-1,2,72,2,a)
  }
  break
 case 'triple':
  base(8,212,3,1)
  B(0,18,D-1.6,43,188,1,'#b4c7cc')
  B(19,100,D-.8,2,22,1,a)
  break
 case 'armoire':
  base(7,193,2,1)
  for(const s of sides){
   for(const [y,v] of [[15,64],[86,107]]){
    B(s*26,y,D-1.6,36,v,1,wood)
    B(s*26,y+2,D-.8,32,v-4,1,oak)
   }
  }
  B(0,200,0,w,4,d,a)
  break
 case 'column':
  base(5,102,1,1)
  carcass(0,107,w,97)
  for(const y of [139,171])B(0,y,0,w-4,3,d,a)
  books(-13,142,5,7)
  plant(0,110,1)
  break
 case 'showcase':
 case 'buffet':{
  const open=k==='buffet',y=open?85:39
  base(6,y-6,2,open?1:2)
  const t=open?31:d
  carcass(0,y,w,h-y,t)
  const low=open?132:y
  for(let i=0;i<3;i++){
   const Y=low+i*(h-low)/3
   B(0,Y,t/2-D,w-5,3,t)
   for(let j=0;j<3;j++){
    const x=(j-1)*23
    C(x,Y+3,0-D+t/2,6,9+j*2,[snow,blue,brass][j])
    C(x,Y+12+j*2,0-D+t/2,3,5,snow)
   }
  }
  B(0,low,t-D-2,w-5,h-low,2,'glass')
  B(0,low,t-D-1,4,h-low,2,a)
  for(const s of sides)B(s*4,low+27,t-D,2,12,2,a)
  if(open)plant(-39,85,5)
  break
 }
 case 'chest':
  base(9,83,1,4)
  B(0,92,0,w,3,d)
  break
 case 'lowboard':
  carcass(0,10,w,38)
  feet(78,15,10,5,a)
  for(const s of sides){B(55*s,13,1,3,32,d-2);panels(62*s,12,D-3,51,33,1,1)}
  B(0,26,1,74,3,d-2)
  B(0,29,5,52,9,26,ink)
  disc(20,33,18,1.3,1,snow)
  break
 case 'shoe':
  base(7,111,1,3)
  for(let i=0;i<3;i++)B(0,38+i*37,D-1.6,66,2,1,wood)
  break
 case 'locker':
  base(10,141,2,1)
  for(const s of sides)for(let y=21;y<145;y+=6)B(s*17.5,y,D-1.7,22,3,2,a,1).rotation.x=.28
  break
 case 'gridShelf':
 case 'stepShelf':{
  const steps=k==='stepShelf'
  for(let i=0;i<4;i++){
   const n=steps?i+1:3,x=-W+i*36+18
   B(x-16.5,0,0,3,n*36,36,wood)
   for(let j=0;j<=n;j++)B(x+1,j*(n*36-3)/n,0,34,3,36)
   if(i%2===0)bin(x,3)
   else books(x-12,3,6,6)
   if(n>=3)books(x-12,73,3,i+3)
   if(n>=2&&i===1)plant(x,38,1)
   if(steps&&i!==3)B(x+19,0,0,3,n*36,36,wood)
  }
  B(W-1.5,0,0,3,h,36,wood)
  break
 }
 case 'ladderShelf':
 case 'industrial':{
  const loft=k==='industrial'
  for(const s of sides){
   const x=s*(W-3)
   B(x,0,3-D,4,h,4,a)
   beam(x,1,D-3,x,h-1,loft?D-3:-6,4,a)
   if(loft)beam(s*(W-3),6,3-D,-s*(W-3),h-8,3-D,2,a)
  }
  for(let i=0;i<5;i++){
   const y=8+i*(loft?44:38),t=loft?d:d-6*i
   B(0,y,t/2-D,w,4,t)
   if(i===2)books(-W+9,y+4,0,8)
   if(i===0)bin(-10,y+4)
   if(i===1)plant(14,y+4,-3)
  }
  break
 }
 case 'asym':
  for(let i=0;i<5;i++){
   const s=i%2?1:-1
   B(0,i*34,0,w,4,d)
   B(s*(W-3),i*34,0,5,34,d,wood)
   B(-s*19,i*34,0,4,34,d,a)
   if(i%2)books(-9,i*34+4,3,6)
   else bin(-37,i*34+4)
  }
  B(0,170,0,w,5,d)
  break
 case 'library':
  base(4,51,4,1)
  for(let i=0;i<3;i++){
   const x=(i-1)*70
   carcass(x,55,70,179)
   for(let j=0;j<5;j++){
    const y=55+j*35
    B(x,y,0,66,3,d)
    if((i+j)%3===0)bin(x,y+3)
    else books(x-25,y+3,4,5+(i*3+j)%8)
   }
  }
  break
 case 'openWardrobe':
  carcass(0,0,w,h)
  B(20,0,0,4,h,d)
  for(let y=41;y<200;y+=40)B(45,y,0,48,3,d)
  for(const y of [4,44,124])bin(44,y)
  B(-24,40,0,86,3,d)
  panels(-24,3,D-3,86,37,2,1)
  beam(-69,177,0,18,177,0,3,a)
  for(let i=0;i<6;i++){
   const x=-59+12*i,c=[blue,snow,brass,a][i%4]
   C(x,162,0,1.2,15,a)
   B(x,79+i*5,0,10,85-i*5,39,c,4)
   B(x,145,0,11,19,46,c,4)
  }
  break
 case 'entry':
  base(6,42,3,1)
  for(let i=0;i<10;i++)B(i*11-49.5,48,-19,10,146,5)
  B(0,175,-5,w,5,34,wood)
  for(let i=0;i<4;i++){
   B(i*17-46,141,-12,3,4,11,a)
   B(i*17-46,141,-7,3,10,3,a)
  }
  B(34,58,-15,37,113,3,'#b7cfd5')
 }
}