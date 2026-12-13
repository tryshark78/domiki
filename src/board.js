const boardRanges=['hue','sat','light'].map($)
function rgbHex(h,s,l){
 const a=s/100*Math.min(l/100,1-l/100)
 return '#'+[0,8,4].map(n=>{
  const k=(n+h/30)%12
  const channel=l/100-a*Math.max(-1,Math.min(k-3,9-k,1))
  return Math.round(channel*255).toString(16).padStart(2,'0')
 }).join('')
}
function setBoardColor(hex){
 if(hex){
  const [r,g,b]=hex.slice(1).match(/../g).map(c=>parseInt(c,16)/255)
  const max=Math.max(r,g,b),min=Math.min(r,g,b),diff=max-min,l=(max+min)/2
  const h=!diff?0:max===r?(g-b)/diff:max===g?2+(b-r)/diff:4+(r-g)/diff
  const s=diff?diff/(1-Math.abs(2*l-1)):0
  $('hue').value=Math.round((h*60+360)%360)
  $('sat').value=Math.round(s*100)
  $('light').value=Math.round(l*100)
 }
 const [h,s,l]=boardRanges.map(r=>Number(r.value))
 draft.wood=hex||rgbHex(h,s,l)
 $('boardPicker').value=draft.wood
 $('boardHex').value=draft.wood.toUpperCase()
 $('boardHex').removeAttribute('aria-invalid')
 $('sat').style.setProperty('--track','linear-gradient(to right,'+rgbHex(h,0,50)+','+rgbHex(h,100,50)+')')
 $('light').style.setProperty('--track','linear-gradient(to right,black,'+rgbHex(h,s,50)+',white)')
 boardRanges.forEach((r,i)=>r.previousElementSibling.value=r.value+(i?'%':'°'))
 syncSample()
}
function showBoard(){
 materialKey='wood'
 draft.solid=true
 $('spec').hidden=true
 $('palette').hidden=true
 $('board').hidden=false
 $('settings').scrollTop=0
 setBoardColor(draft.wood)
 $('backBoard').focus()
}
for(const input of boardRanges)input.oninput=()=>setBoardColor()
$('boardPicker').oninput=$('boardPicker').onchange=e=>setBoardColor(e.target.value)
$('boardHex').oninput=e=>{
 const value='#'+e.target.value.trim().replace(/^#/,'').toLowerCase()
 if(validColor(value))setBoardColor(value)
 else e.target.setAttribute('aria-invalid',true)
}
$('boardHex').onblur=e=>{e.target.value=draft.wood.toUpperCase();e.target.removeAttribute('aria-invalid')}
$('boardHex').onfocus=e=>e.target.select()
$('quickBoard').onclick=()=>openStudio(false,'board')
$('openBoard').onclick=showBoard
$('backBoard').onclick=()=>{
 $('board').hidden=true
 $('spec').hidden=false
 $('openBoard').focus()
}