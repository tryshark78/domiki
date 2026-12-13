// Screen-space ring stays circular even at a low camera angle.
const gizmo=$('gizmo'),handle=$('grip')
function showGizmo(project,viewAngle,px){
 const p=current()
 gizmo.hidden=!p||p.type==='door'||mounted(p)||!!visit||!!walker
 if(gizmo.hidden)return
 const c=footprint(p)
 const [x,y]=project(c.x,c.z,Math.min(p.h*.46,95))
 const size=Math.max(94,Math.min(246,view.clientWidth*.55,Math.hypot(p.w,p.d)*px+42))
 Object.assign(gizmo.style,{left:x+'px',top:y+'px',width:size+'px',height:size+'px'})
 const a=angleOf(p)-viewAngle
 handle.style.left=(50+46*Math.sin(a))+'%'
 handle.style.top=(50+46*Math.cos(a))+'%'
 handle.setAttribute('aria-label','Поворот предмета · '+degrees(p)+'°')
 $('angleReadout').style.top=Math.cos(a)<-.73?'100%':'0'
 $('angleReadout').textContent=degrees(p)+'°'
}
function pointerAngle(e){
 const r=gizmo.getBoundingClientRect()
 return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI
}
gizmo.onpointerdown=e=>{
 e.stopPropagation()
 if(drag||e.button!==0||gizmo.hidden)return
 gizmo.setPointerCapture(e.pointerId)
 drag={pointer:e.pointerId,turning:true,start:{...current()},offset:pointerAngle(e),original:structuredClone(house)}
 gizmo.classList.add('active')
 e.preventDefault()
}
gizmo.onpointermove=e=>{
 e.stopPropagation()
 if(!drag?.turning||drag.pointer!==e.pointerId)return
 const raw=degrees(drag.start)+drag.offset-pointerAngle(e)
 const angle=e.shiftKey?Math.round(raw/15)*15:Math.abs(raw-90*Math.round(raw/90))<3?90*Math.round(raw/90):Math.round(raw)
 const next=rotatePiece(drag.start,angle)
 update(next,false)
 drag.changed=degrees(current())!==degrees(drag.start)
 gizmo.classList.toggle('blocked',!!$('message').textContent)
}
gizmo.onlostpointercapture=e=>{
 e.stopPropagation()
 if(!drag?.turning)return
 if(drag.changed){remember(drag.original);save()}
 drag=null
 gizmo.classList.remove('active','blocked')
}
handle.onkeydown=e=>{
 if(!e.key.startsWith('Arrow')||drag)return
 e.preventDefault()
 e.stopPropagation()
 const direction=['ArrowRight','ArrowDown'].includes(e.key)?-1:1
 update(rotatePiece(current(),degrees(current())+direction*(e.shiftKey?15:1)))
}