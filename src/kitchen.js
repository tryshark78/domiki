function tap({C,B},x,y,z,height=26){
 C(x,y,z,2,height,'#9badae')
 B(x,y+height-4,z+7,4,4,16,'#9badae',1)
 C(x,y+height-8,z+14,2,6,'#9badae')
}
function modelKitchen(t){
 const {k,w,d,h,W,D,sides,oak,wood,a,dark,light,ink,steel,snow,ivory,blue,brass,B,C,disc,beam,feet,plant}=t
 function oven(x,y,z,u,gas=false){
  B(x,y,z,u,60,3,steel,1)
  B(x,y+4,z+1.6,u-6,43,1,ink,1)
  B(x,y+8,z+2.3,u-14,28,1,'#40535b')
  B(x,y+39,z+3.4,u-10,3,2,steel,1)
  for(const i of [-2,-1,0,1,2])disc(x+i*u/6,y+54,z+2.5,2.4,2,gas?ink:snow)
 }
 function burner(x,y,gas){
  B(x,y,0,56,2,51,ink,1)
  for(const s of sides)for(const j of sides){
   const X=x+s*13,Z=j*12,r=s===j?10:8
   C(X,y+2,Z,r,1,steel)
   C(X,y+3,Z,r-1,1,'#394249')
   if(gas)for(const angle of [0,Math.PI/2])B(X,y+4,Z,21,2,1.4,ink).rotation.y=angle
  }
 }
 function sink(x,height){
  B(x,89,2,50,2,37,steel,1)
  B(x,91,2,44,1,31,'#758889')
  C(x,92,2,3,1,ink)
  tap(t,x,89,-21,height-89)
 }
 function lower(x,u,y=86,cols=1,rows=1,z=0){
  B(x,0,z,u-6,9,47,ink)
  if(k==='kitchen'&&x===60)B(x,9,z-2,u,y-9,55,wood)
  else t.cabinet(x,9,z+25,u,y-9,54,cols,rows,a,brass)
 }
 if(k==='kitchen'||k==='galley'){
  const full=k==='kitchen'
  const u=full?60:76
  for(let i=0;i<w/u;i++){
   const x=u*(i+.5)-W
   lower(x,u,86,1,i===0?3:1)
   if(full&&i===3){
    oven(x,25,26,60)
    burner(x,90,true)
    B(x,154,-9,60,9,43,steel)
    B(x,163,-19,30,65,23,steel)
    continue
   }
   t.cabinet(x,147,3,u,h-147,34,2,1,oak,ink)
  }
  B(0,86,0,w,4,d,ivory,1)
  B(0,89,-30,w,60,2,'#d4dfd9')
  sink(full?-60:37,117)
  if(!full)burner(-38,90,false)
  else plant(124,90,-7)
  return
 }
 switch(k){
 case 'island':
  B(0,0,-6,150,7,68,wood)
  t.cabinet(0,7,28,150,80,68,3,3,a,brass)
  for(const s of sides)B(s*78,0,0,6,89,d)
  B(0,87,0,w,5,d,ivory,1.5)
  break
 case 'sink':
  lower(0,w,86,2)
  B(0,86,0,w,4,d)
  sink(0,h)
  break
 case 'drawers':
  lower(0,w,86,1,3)
  B(0,86,0,w,4,d)
  break
 case 'pantry':
 case 'tower':
  B(0,0,-2,w,6,d-4,wood)
  if(k==='pantry'){
   t.cabinet(0,6,D-4,w,68,d-4,1,2,a,brass)
   t.cabinet(0,74,D-4,w,152,d-4,1,1,oak,a)
  }else{
   t.cabinet(0,6,D-5,w,62,d-5,1,2,a,brass)
   B(0,68,-4,w,97,d-8,wood)
   oven(0,68,D-5,w)
   B(0,130,D-4,w,34,4,ink)
   B(-5,135,D-1,41,24,1,blue)
   disc(22,147,D-1,3,2,steel)
   t.cabinet(0,165,D-5,w,55,d-5,1,1,oak,a)
  }
  break
 case 'cart':
  for(const s of sides)for(const j of sides){
   disc(s*34,5,j*18,5,4,ink)
   B(s*37,7,j*20,4,83,4,a)
  }
  for(const y of [10,43,81]){
   B(0,y,0,w,3,d)
   for(const s of sides)B(0,y+3,s*23,w,5,2,wood)
  }
  for(let i=0;i<4;i++){C(-25+i*12,46,3,5,13,ivory);C(-25+i*12,59,3,5.4,2,a)}
  break
 case 'fridge':
 case 'doubleFridge':
 case 'retro':{
  const side=k==='doubleFridge',vintage=k==='retro',cut=vintage?111:66
  B(0,0,0,w-6,6,d-9,ink)
  B(0,4,-4,w,h-4,d-8,dark,vintage?8:3)
  for(let i=0;i<2;i++){
   const x=side?(i-.5)*W:0
   B(x,side||!i?4:cut,D-6,side?W-1:w,side?h-5:i?h-cut:cut-6,8,a,vintage?3.9:2)
   if(side)B((i?1:-1)*6,64,D-2,3,70,4,steel,1)
   else if(vintage)B(-16,cut+(i?10:-14),D-2,23,4,4,brass,1)
   else B(-24,cut+(i?8:-39),D-2,3,31,4,steel,1)
  }
  if(side){
   B(-27,77,D-2,26,40,2,ink)
   B(-27,79,D-.8,21,24,1,steel)
   B(-27,109,D-.6,14,4,1,blue)
  }
  if(vintage)disc(17,135,D-1,4,2,brass)
  break
 }
 case 'freezer':
  B(0,0,0,w-6,6,d-7,ink)
  B(0,5,-2,w,74,d-4,a,3)
  B(0,79,-2,w,2,d-4,dark)
  B(0,81,-2,w,7,d-4,light,2)
  B(0,79,D-2,37,4,4,steel)
  B(36,12,D-2,17,7,1,ink)
  break
 case 'range':
 case 'induction':
  B(0,0,-2,w,86,d-4,a,2)
  oven(0,23,25,w-1,k==='range')
  burner(0,86,k==='range')
  B(0,5,27,56,15,2,dark)
  break
 case 'dish':
  B(0,0,-1,w,h,d-3,a,2)
  B(0,0,D-2,w-5,8,2,ink)
  B(0,68,D-2,w,13,3,steel)
  B(0,71,D-.5,22,4,1,ink)
  disc(20,74,D-1,3,2,ink)
  break
 case 'water':
  B(0,0,0,w,56,d,a,2)
  B(0,55,-12,w,39,11,dark)
  B(0,91,0,w,10,d,a,2)
  B(0,56,4,w-6,2,22,steel)
  for(const s of sides)C(s*8,81,5,2,10,s===1?blue:'#b34a32')
  C(0,101,0,7,8,blue)
  C(0,108,0,14,27,blue)
  for(const y of [110,129])C(0,y,0,15,3,'#9cc5d0')
 }
}