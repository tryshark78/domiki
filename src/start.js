function moduleUrl(text){
 return URL.createObjectURL(new Blob([text],{type:'text/javascript'}))
}
try{
 const core=moduleUrl(atob('CORE_DATA'))
 const module=moduleUrl(atob('MODULE_DATA').replaceAll('./three.core.min.js',core))
 const T=await import(module)
 sceneView=makeScene(T)

}catch(error){
 console.warn(error)
 $('volume').disabled=true
 $('walk').disabled=true
 plan=true
 $('fallback').hidden=false
}
openView(floor,null)

initSocial()
