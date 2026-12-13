// Screen approximations. Catalogue numbers identify reference decors, not colour matches.
function samples(lines){
 return lines.trim().split('\n').map(line=>{
  const [hex,title,code='']=line.trim().split('|')
  return {color:'#'+hex,title,code}
 })
}
const woods=samples(`
cb8a3c|Золотой дуб
d8c6a9|Дуб Сонома
ab683b|Орех миланский
eddabb|Берёза
edce9b|Клён
452f29|Венге
e6d9c7|Дуб Крафт белый|Kronospan K001
c79156|Дуб Крафт золотой|Kronospan K003
87603e|Дуб Крафт табачный|Kronospan K004
d7c1a4|Дуб Винтаж светлый|Kronospan 3025
e4d7bf|Дуб Галифакс белый|EGGER H1176
c69762|Дуб Галифакс натуральный|EGGER H1180
885732|Дуб Галифакс табачный|EGGER H1181
9a714c|Орех Дижон натуральный|EGGER H3734
b7a187|Дуб Сонома трюфель
8b7763|Дуб Сонома тёмный
eee2ce|Дуб молочный
f1e8db|Дуб белёный
d7b485|Дуб натуральный
c59b67|Дуб рустикальный
be8242|Дуб медовый
997755|Дуб коньячный
806b5e|Дуб дымчатый
625344|Дуб морёный
a79d91|Дуб серый
726e67|Дуб графит
372f29|Дуб чёрный
965536|Орех итальянский
966d50|Орех американский
bb8557|Орех французский
835439|Орех испанский
b58763|Орех светлый
704934|Орех тёмный
583828|Орех шоколадный
5b4940|Орех антик
dec599|Берёза карельская
f4e4ca|Берёза полярная
e3bf8b|Клён канадский
f4e5cf|Клён белый
d8a969|Клён медовый
e4d3bb|Ясень шимо светлый
97816c|Ясень шимо тёмный
d1b18a|Ясень натуральный
b1aba0|Ясень серебристый
dbc9b0|Ясень жемчужный
dca675|Бук бавария
e8bd92|Бук натуральный
c68a5f|Бук розовый
ca875c|Ольха
ddac7a|Ольха горная
b56545|Вишня оксфорд
9f4f32|Вишня антик
a23f29|Вишня красная
f2e7d0|Сосна белая
ebc98d|Сосна карельская
d09651|Сосна медовая
e4c698|Лиственница
ccc3b7|Лиственница серая
ba875c|Вяз натуральный
97664c|Вяз тёмный
b98248|Тик
744534|Палисандр
743226|Махагон
773b29|Сапеле
ac744b|Зебрано светлый
654433|Зебрано тёмный
332627|Венге тёмный
53443d|Венге магия
2b2420|Эбен
edd5ad|Бамбук
d6b87e|Акация
cdb28f|Каштан
`)
const metals=samples(`
282a2d|Чёрный матовый
454b4d|Графит
818887|Сталь
bfc5ca|Хром
d6d6d2|Алюминий
f9f8f2|Белый
e7ded2|Слоновая кость
cfad63|Латунь
dbb245|Золото
b96d4e|Медь
896544|Бронза
7c9184|Шалфей
284939|Зелёный мох
39456a|Индиго
864843|Бордовый
`)
const fabrics=samples(`
f2edde|Молочный
d6c6ab|Лён
c69b6b|Песочный
aab3a4|Эвкалипт
527973|Хвоя
3d5d4c|Изумруд
859ba8|Голубой
425572|Джинсовый
ceb4c4|Сирень
daafa5|Пудра
9e5e56|Терракота
884355|Вишня
ddaa57|Горчица
939695|Серый
40454a|Антрацит
`)
const woodByColor=new Map(woods.map(s=>[s.color,s]))
function grainType(color){
 const name=woodByColor.get(color)?.title||''
 if(/^(Клён|Берёза|Бук|Ольха|Лиственница)/.test(name))return 1
 if(/^(Венге|Зебрано|Эбен|Палисандр|Бамбук)/.test(name))return 2
 if(/^(Орех|Вишня|Махагон|Сапеле)/.test(name))return 3
 return 0
}
function drawGrain(style){
 const grain=document.createElement('canvas')
 grain.width=512
 grain.height=256
 const pen=grain.getContext('2d')
 pen.fillStyle='#fffcf8'
 pen.fillRect(0,0,512,256)
 const wave=[1,.5,.16,1.7][style],alpha=[.38,.22,.52,.45][style]
 for(let row=-24;row<550;row++){
  pen.beginPath()
  const y=row*.5
  const shade=135+Math.round(75*Math.sin(row*17))
  pen.strokeStyle='rgba('+shade+','+shade+','+shade+','+alpha+')'
  pen.lineWidth=.6+Math.sin(row*.7)*.4
  for(let x=0;x<=512;x+=4){
   const knot=Math.exp(-((x-166)**2+(y-90)**2*4)/1800)
   pen.lineTo(x,y+wave*(5*Math.sin(x*.018+y*.08)+2*Math.cos(x*.033+y*.31)+knot*12*Math.sin(y*.13)))
  }
  pen.stroke()
 }
 return grain
}
const grains=[0,1,2,3].map(drawGrain)