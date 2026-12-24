const {chromium}=require('playwright-core'),fs=require('fs')
;(async()=>{let b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=d3d11']})
try{
let p=await b.newPage({viewport:{width:1280,height:720}})
p.on('pageerror',console.error);p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(-800))})
await p.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href+'?sample')
await p.evaluate(()=>window.loaded);for(let i of process.argv.slice(2).map(Number)){
 await p.evaluate(i=>window.take(i),i)
 await p.screenshot({path:'test'+i+'.jpg',quality:94})
}
console.log(await p.evaluate(()=>state()))
}finally{await b.close()}})()
