const ui=document.querySelector('section'),message=document.querySelector('#message'),pauseKey=document.querySelector('#pause')
const music=new Audio('data:audio/mpeg;base64,__TRACK__'),wheels=new Audio('data:audio/mpeg;base64,__WHEELS__'),fx=new Audio('data:audio/mpeg;base64,__FX__')
const stomachFx=new Audio('data:audio/mpeg;base64,__SWALLOW__')
const thrusters=new Audio('data:audio/mpeg;base64,__JET__')
const coast=new Audio('data:audio/mpeg;base64,__COAST__')
music.volume=.67;music.loop=true;coast.volume=.16;coast.loop=true
let t,d,x,v,h,auto=video,dead,fails,paused,done,start=false,muted=false,events,mode,tricks,jumpTime,j,load,speed,lean,wide=false,zoom=0,recover=0,frozen,queue,faceAngle,fast,score,record=999
const buttons=new Set(),playing=new Set(),lip=1125
try{record=Number(localStorage.getItem('redwake-salt-pass-v2')||999)}catch{}
const trickClock=()=>auto?t:elapsed*1.26
const state=()=>({t,d,x,v,h,elapsed,events,fails,dead,done,tricks,speed});window.state=state
function reset(){
 stomachFx.pause();stomachFx.currentTime=0;music.volume=.67
 after=t=d=x=v=h=dead=fails=j=load=speed=lean=zoom=recover=fast=elapsed=tricks=mode=0;if(auto){x=-.32;v=2.8}jumpTime=-5;events=[];last=-1;queue=null;paused=done=false;faceAngle=yaw(0)
 ui.hidden=true;message.hidden=true;pauseKey.hidden=video||!start;buttons.clear();finger=null
}
function sound(k){
 events.push([elapsed,k,x])
 if(k===6){
 if(!video&&start){stomachFx.currentTime=0;stomachFx.volume=.94;stomachFx.muted=muted;stomachFx.play().catch(()=>{})}
 return
 }
 if(!video&&!muted&&start){let a=(k===4?thrusters:k===5?rebootFx:k===0?wheels:fx).cloneNode()
 a.volume=(k===4?.72:k===1?.39:.61)*(1.-.54*pulse(t,14.88,23.4,.31));a.currentTime=k===1?5.5:k===0?.27:0;a.loop=false
 playing.add(a);a.play().catch(()=>{});setTimeout(()=>{a.pause();playing.delete(a)},k===4?3900:k===5?1460:k===0?480:660)}
}
function pop(kind){
 if(dead||done||paused)return
 if(trickClock()-jumpTime<.87){if(trickClock()-jumpTime>.62)queue=kind;return}
 mode=kind;jumpTime=trickClock();sound(1)
}
function bail(side){
 dead=side?1.83:1.55;deathSpan=dead;dropTime=side?.53:.15;lossD=d;sideLoss=side;fails++
 checkpoint=max(0,d-(auto?23.4:36))
 for(let rock of jumps)if(abs(checkpoint-rock.d)<(auto?21:29))checkpoint=max(0,rock.d-(auto?23:36))
}
function loopBack(dt){
 let u=deathSpan-dead
 if(u<dropTime&&u+dt>=dropTime)sound(5)
 dead-=dt
 if(dead>0)return
 dead=0;d=checkpoint;t=d/20;v=x=j=h=load=lean=0;queue=null;faceAngle=yaw(d);jumpTime=trickClock()-5;recover=.23;buttons.clear()
}
const popPoints=[110,231,300,363,444,536,611,686,749,855,961,1049,1106]
function step(dt){
 if(paused)return
 if(done){
   if(after<3.75){
    after=min(3.75,after+dt)
    let cruise=(auto?20:27+speed*9)*exp(-1.16*after)
    d+=dt*cruise;t=d/20
    v*=exp(-4*dt);lean*=exp(-3*dt);h*=exp(-5*dt);load*=exp(-5*dt);j+=(1-j)*(1-exp(-11*dt))
    faceAngle+=(yaw(d)-faceAngle)*(1-exp(-6.4*dt))
   }
   return
 }
 elapsed+=dt;recover=max(0,recover-dt)
 if(dead){loopBack(dt);return}
 let hold=buttons.has('KeyS')||buttons.has('ArrowDown')||buttons.has('ShiftLeft')
 speed+=((auto?0:hold?1:buttons.has('KeyB')?-7/9:0)-speed)*(1-exp(-4.3*dt))
 let pace=auto?20:27+speed*9;t+=pace*dt/20;d=t*20
 if(t>=14&&t-pace*dt/20<14)sound(6)
 for(let pass of sorties){if(pass===17.95)continue;let cue=pass-.67;if(t>=cue&&t-pace*dt/20<cue)sound(4)}
 if(auto){
 let arc=1.27*sin(1.71*t)+.64*sin(t*.891-.6)+.16*sin(t*3.8+.24)
 let next=arc
 let vv=(next-x)/dt;v+=(vv-v)*(1-exp(-14*dt));x=next
 for(let [i,z] of popPoints.entries())if(d>=z-2.95&&d-pace*dt<z-2.95)pop([1,0,2,1,0,2][i%6])
 }else{
 let s=Number(buttons.has('KeyD')||buttons.has('ArrowRight'))-Number(buttons.has('KeyA')||buttons.has('ArrowLeft'))
 if(finger&&abs(finger.dist)>.02)s=Math.sign(finger.dist)*cl(abs(finger.dist))
 v+=(s*8.15-v)*(1-exp(-(h>0?5.2:13.6)*dt));x+=v*dt
 }
 let age=trickClock()-jumpTime;j=cl((age-.121)/.704);h=3.63*j*(1-j)
 load=cl(sin(PI*cl(age/.155))*.86+sin(PI*cl((age-.812)/.27))*.84)
 if(age>=.825&&age-dt*(auto?pace/20:1.26)<.825){tricks++;sound(0)}
 if(queue!==null&&age>=.88){pop(queue);queue=null}
 let turn=(yaw(d-2)-yaw(d+2))*3.5
 lean+=(max(-1,min(1,v*(auto?.148:.127)+turn))-lean)*(1-exp(-6.8*dt))
 faceAngle+=(yaw(d)-faceAngle)*(1-exp(-(auto?6.4:9.75)*dt))
 zoom+=((wide?1:0)-zoom)*(1-exp(-5*dt))
 if(abs(x)>span(d)+.02)bail(Math.sign(x))
 else if(jumps.some(r=>abs(d-r.d)<.68&&abs(x-r.x)<1.17&&h<.435))bail(0)
 if(d>=lip-1e-7){
 done=true;pauseKey.hidden=true
 if(!auto){record=min(record,elapsed);try{localStorage.setItem('redwake-salt-pass-v2',record)}catch{}}
 message.hidden=true;finger=null;buttons.clear()
 if(!video){music.loop=false}
 }}
function breakView(pos){
 const u=deathSpan-dead,q=u-dropTime
 shards.visible=!!dead&&q>=0;resetLabel.visible=!!dead&&q>.31
 rebootMat.opacity=smooth((q-.31)/.13)
 wipeMat.uniforms.amount.value=dead?smooth((.27-dead)/.27):smooth(recover/.23);wipe.visible=wipeMat.uniforms.amount.value>0
 if(!dead)return
 if(q<0){man.rotation.z+=sideLoss*u*1.35;man.rotation.x=-u*.85;truck.rotation.x+=u*2;return}
 shards.position.copy(pos);shards.position.y+=.86
 scatter.forEach(([a,b,c,r,l,k],i)=>{
 let y=k+b*q-5.8*q*q,dx=l+a*q
 if(!sideLoss&&y<-.87)y=-.86+abs(sin(q*12+i))*.19*(1-cl(q))
 fragment.position.set(dx,y,c*q);fragment.rotation.set(i+q*7,q*9+i,q*4)
 fragment.scale.setScalar(r*(1-smooth((q-.66)/.58)));fragment.updateMatrix();shards.setMatrixAt(i,fragment.matrix)})
 shards.instanceMatrix.needsUpdate=true
}
function draw(){
 let u=dead?min(deathSpan-dead,dropTime):0,away=u*sideLoss*5.6,drop=-9.45*u*u
 let D=d+u*(sideLoss?14.77:2.4),X=x+away,cy=height(D,x),pos=v3(X,cy+drop,D)
 let pitch=Math.atan((height(D+1.93,x)-height(D-1.93,x))/3.86*cos(yaw(D)))
 let heading=yaw(D)-Math.atan(v/(auto?20:27+speed*9))*.77
 man.position.copy(pos)
 man.rotation.set(pitch,heading,-.039*lean-.107*x*rode(D),'YXZ')
 stance(t+u,lean,h,j,load,speed,mode,pulse(t,3.8,4.91,.39)+pulse(t,35.65,36.64,.35))
 contact.position.copy(pos);contact.position.y+=.017;contact.rotation.set(pitch-PI/2,heading,0,'YXZ')
 contact.visible=!dead;smudge.opacity=(1-.81*cl(h))
 man.visible=!dead||u<dropTime
 // Curved camera rail. The camera banks from filtered steering rather than key presses.
 let reveal=auto?pulse(t,14.2,18.71,2.19)-pulse(t,25.9,31.9,2.62)+.84*pulse(t,40.86,45.46,1.44)+.67*pulse(t,46.6,50.9,2.06):0
 let top=auto?pulse(t,18.3,25,3.3)*.65+pulse(t,31.3,36,2)+1.55*pulse(t,40.4,45.4,1.87):zoom+.62*pulse(t,40.86,45.46,1.5)
 let opening=1-smooth((t-1.9)/2.11)
 let breach=max(opening,pulse(t,8.8,14.46,1.86),pulse(t,19.5,26.49,2.1),pulse(t,28.73,34.3,1.75),pulse(t,41.46,47.87,2.21),pulse(t,49.21,55.55,1.72))
 let planeLook=max(...sorties.map(q=>pulse(t,q-.85,q+3.26,1.14)))
 let ang=faceAngle-.152*pulse(t,4.1,7.01,1.38)+.13*sin(.98*t)+.13+reveal*1.25+.175*opening-.17*planeLook
 let radius=3.31+.52*breach+.43*planeLook+top*1.46+.32*sin(.72*t)-.34*abs(reveal)
 let dist=V(sin(ang)*radius,0,cos(ang)*radius)
 let skyLook=pulse(t,.61,4.8,1.4)*.43+.64*pulse(t,10,15,2)+.54*pulse(t,20.2,25,1.8)+.38*pulse(t,43.7,48,1.3)+.53*pulse(t,51.4,55.6,1.45)
 let tilt=(height(D+9,0)-height(D-9,0))/18
 let forward=V(-sin(faceAngle),0,-cos(faceAngle))
 let vert=cy+1.37-.49*breach-.33*planeLook+top*1.57-.24*abs(reveal)+.3*h-tilt*dist.z+.048*sin(t*3.3)+drop*.75
 cam.position.set(pos.x+dist.x-.049*v+away*.25,vert,pos.z+dist.z)
 let look=pos.clone().addScaledVector(forward,2.26-2*abs(reveal))
 look.y+=1.063+.17*h+tilt*(2.26-2*abs(reveal))+skyLook*.21+.795*breach+.562*planeLook-.36*top
 if(!auto){cam.fov=(innerWidth<innerHeight?82:62)+speed*6;cam.updateProjectionMatrix()}
 if(done){
   const f=smooth(after/2.95),q=smooth(after/1.26)
   const portrait=cam.aspect<1.12,spin=ang+f*1.72
   const gap=mix(radius,portrait?3.5:2.63,q)
   cam.position.set(pos.x+sin(spin)*gap-.049*v,mix(vert,cy+1.02+.26*sin(after*.85),q),pos.z+cos(spin)*gap)
   const hero=pos.clone().add(V(0,portrait?1.52:.86,0))
   if(!portrait)hero.addScaledVector(V(-cos(spin),0,sin(spin)),gap*.437)
   look.lerp(hero,q)
 }
 cam.lookAt(look);cam.rotateZ(.022*lean+.011*sin(1.6*t))
 positionWorld(D,pos.x,cy);windWake(t,D);sandWake(D,t);subtle(t+u,D,heading,pitch,pos);monster(t+u);escort(t+u);kites(D,t);blow(t+u,D);breakView(pos)
 if(!video){
   music.volume=.67*(1-.5*pulse(t,14.57,22.58,.65))
   if(start&&!paused&&t>=14&&t<24&&!dead){
     stomachFx.playbackRate=auto?1:(27+speed*9)/20
     if(Math.abs(stomachFx.currentTime-(t-14))>.16)stomachFx.currentTime=t-14
     if(stomachFx.paused)stomachFx.play().catch(()=>{})
   }else if(!stomachFx.paused)stomachFx.pause()
   coast.volume=muted||dead?0:(1.-.98*pulse(t,14.88,23.87,.31))*exp(-1.3*after)*.204*(1-.95*cl(h/.24));coast.playbackRate=auto?1.01:1.15+speed*.21;coast.preservesPitch=false}
 brineUpdate(t,D);insideRide(D,t+u,X,pitch,heading);clipSectors()
 showResult();renderer.render(scene,cam)
}
let last=-1,finger=null
function frame(i){if(i<last){reset();last=-1}while(last<i){step(1/120);step(1/120);last++}}
if(video)window.take=i=>{frame(i);draw();return state()};window.ready=true
function launch(demo=false){auto=demo;start=true;cam.fov=innerWidth<innerHeight?82:59;cam.updateProjectionMatrix();reset();music.loop=!demo;for(let z of [coast,music]){z.currentTime=0;z.muted=muted;z.play().catch(()=>{})}}
function action(k){
 if(k==='KeyC'){wide=!wide;return}
 if(k==='KeyM'){stomachFx.muted=music.muted=coast.muted=muted=!muted;for(let a of playing)a.muted=muted;return}
 if(k==='KeyT'||k==='KeyR'||k==='Enter'||!start){launch(k==='KeyT');return}
 if(done)return
 if(k==='KeyP'){paused=!paused;pauseKey.hidden=paused;if(paused)stomachFx.pause();else if(t>14&&t<24)stomachFx.play().catch(()=>{});for(let a of [music,coast])paused?a.pause():a.play().catch(()=>{})
 message.hidden=!paused;message.innerHTML='<small>REDWAKE　/　'+floor(d)+' M</small><h2>PAUSED</h2>P OR TAP TO RESUME';buttons.clear();return}
 if(auto||paused||dead)return
 buttons.add(k)
 if(k==='Space'||k==='ArrowUp'||k==='KeyW')pop(0)
 if(k==='KeyX')pop(1);if(k==='KeyZ')pop(2)
}
reset()
window.loaded=Promise.all(assets).then(()=>{
 if(!video){
   sky.frustumCulled=false
   world.updateMatrixWorld(true)
   // Leave the entire jaw hierarchy live, including its instanced teeth and throat.
   for(const branch of world.children){
     if([mouth,plumes,breath,spurs,body].includes(branch)) continue
     branch.traverse(o=>{o.matrixAutoUpdate=false;o.matrixWorldAutoUpdate=false})
   }
   optimisePass()
   combineTailoring()
 }
 if(video){world.updateMatrixWorld(true);optimisePass();combineTailoring();return true}
 // Issue shader compilation before the first approach so it can finish during the opening.
 belly.visible=true;renderer.compile(belly,cam,scene);belly.visible=false
 draw();ui.hidden=false;document.querySelector("#load").remove()
 onkeyup=e=>buttons.delete(e.code)
 onkeydown=e=>{if(!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&/^(Key[BXSADZWPCTR]|KeyM|Arrow(Left|Right|Up|Down)|Space|Enter|ShiftLeft)$/.test(e.code)){e.preventDefault();action(e.code)}}
 onblur=()=>{buttons.clear();finger=null};document.addEventListener('visibilitychange',()=>{if(document.hidden&&start&&!paused&&!done)action('KeyP')})
 onpointerdown=e=>{
 if(paused||e.target===pauseKey){finger=null;action('KeyP');return}
 if(done&&after<.72)return
 if(!start||done){launch(e.target.id==='demo');return}
 if(!e.isPrimary){action('KeyX');return}
 finger={x:e.clientX,y:e.clientY,dist:0}}
 onpointermove=e=>{if(!finger||!e.isPrimary)return
 finger.dist=(e.clientX-finger.x)/74
 if(e.clientY<finger.y-29){action('Space');finger.y=e.clientY}
 if(e.clientY>finger.y+41)buttons.add('KeyS');else buttons.delete('KeyS')}
 onpointerup=onpointercancel=e=>{if(!e.isPrimary)return;finger=null;buttons.delete('KeyS')}
 let old=performance.now(),acc=0
 function loop(now){let delta=min(.1,(now-old)/1000);old=now
 if(start&&!paused&&(!done||after<3.75)){
   acc+=delta;while(acc>=1/120){step(1/120);acc-=1/120}draw()
   if(done&&after>=3.75){coast.pause();music.pause()}
 }requestAnimationFrame(loop)}
 requestAnimationFrame(loop);return true
})
