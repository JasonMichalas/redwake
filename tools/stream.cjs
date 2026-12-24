const fs=require('fs'),http=require('http'),{chromium}=require('playwright-core')
const {spawn}=require('child_process')
const start=Date.now(),first=0,end=+process.argv[2],file=end===3600?'Redwake 4K60.mp4':'probe.mp4'
if(![120,3600].includes(end)||fs.existsSync(file))throw Error('invalid frame count or existing output')
const enc=spawn('ffmpeg',['-v','error','-n','-r','60','-f','h264','-i','pipe:0','-i','mix.wav','-c:v','copy','-af','afade=t=out:st=59.6:d=0.4','-c:a','aac','-b:a','320k','-movflags','+faststart','-t',String(end/60),file],{stdio:['pipe','inherit','inherit']})
const exit=new Promise(resolve=>enc.once('close',resolve))
enc.stdin.on('error',e=>console.error(e.message))
const server=http.createServer(async(req,res)=>{
 if(req.url=='/?master')return res.writeHead(200,{'Content-Type':'text/html'}).end(fs.readFileSync('index.html'))
 if(req.url==='/favicon.ico')return res.writeHead(204).end();if(req.method!=='POST')return res.writeHead(404).end()
 let parts=[];for await(let c of req)parts.push(c)
 if(enc.stdin.destroyed)return res.writeHead(500).end();await new Promise(r=>enc.stdin.write(Buffer.concat(parts),r));console.log(req.url,Date.now()-start);res.end('ok')
})
server.listen(0,'127.0.0.1',async()=>{
let b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=d3d11','--disable-renderer-backgrounding']})
try{
let p=await b.newPage({viewport:{width:1280,height:720}})
p.on('console',m=>console.log(m.text()));p.on('pageerror',console.error)
await p.goto('http://127.0.0.1:'+server.address().port+"/?master",{timeout:120000})
await p.evaluate(()=>window.loaded);console.log("Ready at",Date.now()-start);let log=await p.evaluate(([a,b])=>window.ultra(a,b),[first,end])
fs.writeFileSync('actual.json',JSON.stringify(log));if(end==3600&&JSON.stringify(log)!==JSON.stringify(JSON.parse(fs.readFileSync('log.json','utf8'))))throw Error('event log mismatch')
console.log('captured',log.d,log.tricks,log.fails)
}finally{enc.stdin.end();server.close();if(await exit!==0)process.exitCode=1;await Promise.race([b.close(),new Promise(a=>setTimeout(a,2500))])}
})
