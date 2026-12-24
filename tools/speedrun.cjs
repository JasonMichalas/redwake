const {chromium}=require('playwright-core'),assert=require('node:assert')
;(async()=>{
let b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=d3d11']})
let errors=[]
try{
 let p=await b.newPage({viewport:{width:960,height:540},hasTouch:true})
 p.setDefaultTimeout(90000)
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-800))})
 p.on('pageerror',err=>{errors.push(err.message);console.error(err.message)})
 await p.addInitScript(()=>{window.requestAnimationFrame=f=>{window.tick=f;return 1}})
 await p.goto(require('url').pathToFileURL(require('path').resolve(process.argv[2]||'index.html')).href)
 await p.evaluate(()=>window.loaded)
 await p.screenshot({path:'fastmenu.jpg'})
 let res=await p.evaluate(()=>{
 let time=performance.now()
 const key=(code,type='keydown')=>window.dispatchEvent(new KeyboardEvent(type,{code})),tick=(n=1)=>{for(let i=0;i<n;++i)window.tick(time+=99.9)}
 const check=(v,s)=>{if(!v)throw Error(s+JSON.stringify(state()))}
 key('KeyM');key('Enter')
 key('KeyD');tick(14);check(state().dead>0,'edge fall');tick(18);check(state().dead===0&&state().fails===1,'respawn')
 key('KeyR');tick(46);check(state().dead>0,'collision');tick(16);check(!state().dead&&state().fails===1,'rock reboot')
 key('KeyR');key('KeyS');tick(7);check(state().speed>.85,'tuck');key('KeyS','keyup')
 key('KeyP');let at=state().d;tick(8);check(at===state().d,'paused');key('KeyP');tick(2);check(at<state().d,'resume')
 key('KeyC');key('KeyR')
 for(let [type,x,y] of [['pointerdown',300,170],['pointermove',241,105]])dispatchEvent(new PointerEvent(type,{isPrimary:true,clientX:x,clientY:y,pointerType:'touch'}))
 tick(4);check(state().x<0&&state().h>.45,'touch steer & jump');dispatchEvent(new PointerEvent('pointerup',{isPrimary:true}))
 key('KeyR');key('KeyA');tick(3);key('KeyA','keyup');key('KeyD');tick(3);key('KeyD','keyup')
 key('KeyS');let hazards=[115,236,691,966,1054],commands=['KeyX','Space','KeyZ','KeyX','Space']
 for(let i=0;i<605&&!state().done;i++){
 let r=state()
 if(r.fails)throw Error('fell at '+r.d)
 if(hazards.length&&r.d>=hazards[0]-17){key(commands.shift());hazards.shift()}
 tick()
 }
 check(state().done&&state().fails===0&&state().tricks===5,'clear')
 tick(38);return state()})
 await p.screenshot({path:'speedrun.jpg'})
 console.log('Keyboard, pause, touch, crash, edge fall, respawn and full route',res)
 assert.equal(errors.length,0)
}finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
