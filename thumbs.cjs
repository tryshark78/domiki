// After node build.cjs run node thumbs.cjs [model IDs | --all], then build again. Missing previews are always generated.
const fs=require('node:fs')
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage()
  p.on('pageerror',e=>console.error(e.message.slice(0,200)))
  p.on('console',m=>console.log(m.text().slice(0,150)))
  const page=fs.readFileSync('docs/index.html','utf8').replace('\ninitSocial()','')
   .replace('top=new T.Box3().setFromObject(item).max.y',`const bounds=new T.Box3().setFromObject(item)
    top=bounds.max.y
    const err=Math.max(-bounds.min.x-p.w/2,bounds.max.x-p.w/2,-bounds.min.z-p.d/2,bounds.max.z-p.d/2,-bounds.min.y,top-p.h)
    if(!Number.isFinite(err)||err>1)console.log(p.name+' '+err.toFixed(1)+' '+JSON.stringify(bounds))`)
   .replace('))/h)*1.12','))/h)*1.04')
   .replace('</script>',`
    window.generate=()=>{
     const stage=$('sample')
     document.body.append(stage)
     stage.style.cssText='width:270px;height:188px'
     const renderer=sceneView.makePreview(),images={}
     for(const id of types.keys()){
      if(${!process.argv.includes('--all')}&&thumbnails[id]&&!${JSON.stringify(process.argv.slice(2))}.includes(id)){
       images[id]=thumbnails[id];continue
      }
      const p=piece(id,'preview')
      renderer.build(p)
      renderer.show(p,-.59,mounted(p)?.23:.43)
      images[id]=stage.toDataURL('image/webp',.89)
     }
     return images
    }
   </script>`)
  await p.setContent(page)
  await p.waitForFunction(()=>window.generate!==undefined,null,{timeout:5000})
  const images=await p.evaluate(()=>window.generate())
  if(Object.keys(images).length!==137||Object.values(images).some(s=>s.length<400))throw Error('Missing thumbnail')
  fs.writeFileSync('src/thumbs.json',JSON.stringify(images))
  console.log(Object.keys(images).length+' previews')
 }finally{await b.close()}
})()
