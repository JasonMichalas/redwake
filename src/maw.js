// Fossil lamellae. The scales overlap around a muscular body. Their tips sweep back.
const shell=new T.MeshStandardMaterial({map:maps[2],normalMap:maps[3],normalScale:new T.Vector2(1.46,1.46),vertexColors:true,roughness:.64,side:T.DoubleSide})
const toothMat=new T.MeshStandardMaterial({map:maps[0],normalMap:maps[1],color:0xffe6ad,roughness:.51,side:T.DoubleSide})
const rootMat=new T.MeshStandardMaterial({map:maps[2],normalMap:maps[3],color:0x643423,roughness:.7,side:T.DoubleSide})
function tubeProfile(m,n,sample,wrap=true){
 let g=new T.PlaneGeometry(1,1,m,n),p=g.attributes.position,c=[]
 for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
 let k=i+(m+1)*j
 let [x,y,z,u,v,r,h,l]=sample(i/m,j/n)
 p.setXYZ(k,x,y,z);g.attributes.uv.setXY(k,u,v);c.push(r,h,l)}
 g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();return g
}
function hook(k=0){
 return tubeProfile(onChip?7:9,onChip?7:11,(u,v)=>{
 let a=u*tau,w=.148*(1-v)**.92*(.89+.14*cos(v*8.15)+.061*sin(a*5+v*5)+.043*sin(v*53)),bump=.228*v*v
 return [w*cos(a)+bump,v,w*sin(a)*1.31-v*v*(.25+.09*k),u,v,1,1,1]})
}
let fang=hook(),crest=hook(3)
function claw(p,m,a,r,z,w,length,slope,shape=fang){
 let f=G(p,r*sin(a),r*cos(a),z);f.rotation.z=-a
 let q=M(f,shape,m,0,0,0,w,length,w);q.rotation.x=slope;return q
}
const mouth=G(world),gulp=G(mouth),crown=G(mouth)
const throat=tubeProfile(smallGPU?72:120,smallGPU?55:82,(u,v)=>{
 let a=u*tau,f=v*11.3+.12*cos(5*a+v*16),rim=.5+.5*cos(f*tau),k=.98-.78*v+.052*rim+.026*sin(18*a+v*43)+.013*sin(37*a-v*8)
 let b=(.09+.72*rim**.7)*(1-.994*smooth(v*1.25))
 return [sin(a)*k,cos(a)*k,.19-2.85*v+.05*sin(6*a),u*6,v*4,b,b*.38,b*.26]})
M(gulp,throat,shell);S(gulp,lit(0x100b09),0,0,-2.31,.84,.84,1.12)
M(gulp,disc,lit(0x100b09),0,0,-2.011,.776)
for(let j=0;j<9;j++){
 let n=46-j*3
 for(let k=0;k<n;k++){
 let a=(k+.35*(j%2))*tau/n+.021*sin(k*2),r=1.008-j*.074+.015*sin(k*7.3)
 let l=rand(.145,.322)*(1-j*.049)*(k%4===0?1.54:1)
 claw(gulp,j>3?rootMat:toothMat,a,r,.151-j*.248+.044*sin(6*a),rand(.19,.317),l,2.37+rand(-.233,.322))
 }}
for(let n=0;n<3;n++){
 let flesh=tubeProfile(144,17,(u,v)=>{
  let a=u*tau,q=n*.236+.19*v,r=1.002-.328*q-.079*sin(v*PI)+.028*sin(25*a+q*7.84)+.015*sin(47*a+v*6.28),k=.32+.27*sin(v*PI)
  return [sin(a)*r,cos(a)*r,.169-2.85*q,u*8,v*.77,k,k*.25,k*.165]
 })
 M(gulp,flesh,shell)
}
show(gulp)
let leatherPlate=tubeProfile(smallGPU?10:18,smallGPU?9:16,(u,v)=>{
 let a=tau*u,r=(.58+.42*sin(v*PI))*sqrt(1-(2*v-1)**2)
 let k=.55+.23*sin(v*5)+.07*sin(33*v)
 return [.244*r*cos(a),.081*r*sin(a)+v*v*.134,v-.6,u*1.35,v*1.9,k,k*.68,k*.47]})
for(let row=0;row<3;row++){
 for(let i=0;i<21;i++){
 let a=(i+.5*(row%2))*tau/21+.022*sin(i*64.2+row),f=G(crown,sin(a)*1.073,cos(a)*1.073,-row*.434-.063)
 f.rotation.z=-a;M(f,leatherPlate,shell,0,0,0,1.17,1.41+.38*sin(i*18.31),1.32+.14*cos(i*511.2))
 if(!row)claw(crown,toothMat,a,1.088,.18,.39,rand(.28,.65),1.39+.29*sin(i*6.49))
 }}
for(let i=0;i<36;i++){
 let a=tau*i/36,f=G(crown,sin(a)*1.074,cos(a)*1.074,-.25)
 f.rotation.z=-a
 for(let b of both){
 let ridge=M(f,crest,rootMat,b*.056,.054,.21,.23,.337+.084*sin(i*41.42),.235);ridge.rotation.x=1.77+b*.28
 }
}
show(crown)
// Ribbed tube geometry in the local frame of the travelling head
function rib(a,q){
 let band=q+.062*sin(a*7+q*.16)+.038*sin(a*13-q*.15),f=band-floor(band)
 let plate=sin(PI*f)**.47,groove=cos(17*a+.39*sin(6*q))
 let ridge=exp(-92*(f-.17)**2)
 let r=1+.107*plate+.091*ridge+.033*groove+.012*cos(53*a+q)+.024*sin(7*a+.71*q)
 let light=.27+.46*plate+.43*ridge+.064*groove+.07*cos(49*a+2*q)
 return [r,light]
}
const rows=onChip?224:336,around=onChip?76:92
let bulkGeo=tubeProfile(around,rows,(u,v)=>{
 let a=u*tau,q=v*28,[r,k]=rib(a,q)
 return [r*sin(a),r*cos(a),-v*15,u*12,v*28,k*.62,k*.39,k*.268]})
const body=M(world,bulkGeo,shell);body.frustumCulled=false;body.castShadow=body.receiveShadow=true
const template=bulkGeo.attributes.position.array.slice()
const spurs=new T.InstancedMesh(crest,rootMat,28*17);spurs.frustumCulled=false;spurs.castShadow=true;spurs.receiveShadow=true;world.add(spurs)
const wrig=new T.Object3D(),axis=V(0,0,1),local=V(),B1=new T.Matrix4(),B2=new T.Matrix4(),rot=new T.Quaternion(),face=V(),tempQuat=new T.Quaternion()
const plumes=new T.Group();world.add(plumes)
let cloudMap=tex(256,256,(g,w,h)=>{
 for(let i=0;i<490;i++){
 let a=rand(0,tau),r=rand()**.59*91,x=128+cos(a)*r,y=128+sin(a)*r,sz=rand(7,38),gr=g.createRadialGradient(x,y,0,x,y,sz)
 gr.addColorStop(0,'rgba(255,244,227,'+(.34*(1-r/100))+')');gr.addColorStop(1,'rgba(255,229,199,0)');g.fillStyle=gr;g.fillRect(x-sz,y-sz,sz*2,sz*2)
 }})
const grit=new T.InstancedMesh(chipGeo[0],mat(0x925432),620),clouds=new T.InstancedMesh(plane,new T.MeshBasicMaterial({map:cloudMap,color:0xffc383,transparent:true,opacity:.66,depthWrite:false}),89)
plumes.add(grit,clouds);grit.frustumCulled=clouds.frustumCulled=false
for(let i=0;i<89;i++)clouds.setColorAt(i,new T.Color(choose([0xffdda9,0xc38963,0xe8c5a1,0xfffcf4])))
// Timing of separate arcs keeps each head legible before it crosses the sun.
const passes=[
 // seconds, barrier centre, lateral travel, height, radius, side, travel time, approach
 [-1.28,62,38,19,7.44,1,4.08,36],
 [9.44,299,49,32,10,-1,5.11,47],
 [19.41,529,77,82,12.4,1,6.37,75],
 [28.31,698,54,42,8.52,-1,4.86,56],
 [42,986,42,31,9.21,1,5.16,42],
 [49.83,1134,47,30,10.15,-1,5.21,46]
]
function monster(t){
 let ev=passes.findLast(a=>t>a[0]-.48)
 let [t0,D,W,H,R,side,Tm,app]=ev,Q=(t-t0)/Tm
 let centre=pathX(D)
 function at(q){return V(centre+(1-2*q)*W*side,bed(D)+4*H*q*(1-q)-2,-D+app*(q-.5)+3*sin(PI*q))}
 function transform(q){let pos=at(q),forward=at(q+.001).sub(at(q-.001)).normalize()
 face.copy(forward);rot.setFromUnitVectors(axis,forward);return pos}
 let live=Q<2.2
 body.visible=mouth.visible=spurs.visible=plumes.visible=live
 if(!live)return
 mouth.position.copy(transform(Q));mouth.quaternion.copy(rot)
 mouth.quaternion.slerp(tempQuat.setFromUnitVectors(axis,cam.position.clone().sub(mouth.position).normalize()),.78*pulse(Q,.065,.875,.28))
 mouth.scale.setScalar(R);gulp.scale.z=.57;gulp.rotation.z=Q*.36;crown.rotation.z=-Q*.08
 let p=bulkGeo.attributes.position,q=Q
 for(let j=0;j<=rows;j++){
 let w=R*(1-.18*j/rows)*(.96+.036*cos(j/46+Q*5))*(1-smooth((j/rows-.86)/.14))
 let stride=R*.041*(336/rows)/(sqrt((2*W)**2+(4*H*(1-2*q))**2+app**2))
 let pos=transform(q);q-=stride
 // Blend from the steering mouth to the ballistic spinal axis over the first three ribs.
 let by=1-smooth((j*(336/rows)-2)/42)
 if(by>0){
    let delta=pos.clone().sub(mouth.position).length()
    let along=V(0,0,-delta).applyQuaternion(mouth.quaternion).add(mouth.position)
    pos.lerp(along,by*.71);rot.slerp(mouth.quaternion,by)
 }
 for(let i=0;i<=around;i++){
 let ix=i+j*(around+1),k=ix*3
 local.set(template[k]*w,template[k+1]*w,-.36*R).applyQuaternion(rot).add(pos)
 p.setXYZ(ix,local.x,local.y,local.z)}
 if(j%(rows/28)===0&&j<rows){
 for(let k=0;k<17;k++){
 let a=k*tau/17+.016*sin(j*.12),size=w*(k%3?.26:.37)
 wrig.position.set(1.038*w*sin(a),1.038*w*cos(a),-.36*R).applyQuaternion(rot).add(pos)
 wrig.rotation.set(-1.01,0,-a,'ZXY');wrig.quaternion.premultiply(rot);wrig.scale.set(size*1.46,size,size)
 wrig.updateMatrix();spurs.setMatrixAt(j/(rows/28)*17+k,wrig.matrix)
 }}
 }
 p.needsUpdate=true;bulkGeo.computeVertexNormals();spurs.instanceMatrix.needsUpdate=true
 for(let i=0;i<620;i++){
 let edge=i%2,age=(Q-edge)*Tm+.24-(i*.761%1)*1.51
 let k=cl(age/(1.86+(i*.817%1)*1.7)),phi=i*2.39996,s=sin(PI*k)**.74
 let point=at(edge),rr=R*(.45+k*(1.11+(i*.391%1)*2.84))
 point.x+=cos(phi)*rr;point.z+=sin(phi)*rr;point.y+=3+4*k*(1-k)*R*(.86+(i*.473%1)*2.27)
 wrig.position.copy(point);wrig.rotation.set(phi,phi+6*k,9*k)
 wrig.scale.setScalar((.048+.74*(i*.16484%1)**6)*s);wrig.updateMatrix();grit.setMatrixAt(i,wrig.matrix)
 if(i<89){
 wrig.position.y-=(point.y-bed(D))*.42;wrig.quaternion.copy(cam.quaternion);wrig.rotateZ(phi+.4*k)
 wrig.scale.setScalar(R*s*(1.43+2.42*k));wrig.updateMatrix();clouds.setMatrixAt(i,wrig.matrix)
 }
 }
 clouds.instanceMatrix.needsUpdate=grit.instanceMatrix.needsUpdate=true
}

// The dorsal ridge itself forms the longboard line over the valley.
for(let D=292;D<672;D+=20){
 let g=tubeProfile(filmLook?124:(smallGPU?58:91),filmLook?198:(smallGPU?78:123),(u,v)=>{
 let d=D+v*20,a=(u-.5)*tau,q=(d-282)/3.45,[r,k]=rib(a,q)
 let on=smooth(abs(a)/.53),end=1-pulse(d,296,668,13),radius=8.6
 let x=sin(a)*radius*(1+on*.65*(r-1)),y=height(d,0)+(cos(a)-1)*radius+on*(r-1)*1.6-2*end
 let f=q+.075*cos(8*a)+.019*sin(21*a);f=f-floor(f)
 y+=(.012+.063*on)*sin(f*tau)+(.024+.183*on)*exp(-108*(f-.21)**2)
 k*=(.8+.24*on)*(.37+ .32*smooth(f/.44)+1.55*exp(-82*(f-.21)**2))
 return [pathX(d)+x,y,-d,u*15,d/4,k*.88,k*.66,k*.49]})
 let o=M(world,g,shell);o.receiveShadow=true;o.castShadow=true;tiles.push([o,D,smallGPU?185:240])
 let p=G(world)
 for(let s of both)for(let k=0;k<8;k++){
 let d=D+k*2.5
 if(d<302||d>663)continue
 let x=s*rand(4.35,4.7),v=G(p,pathX(d)+x,ridge(d)-1.51,-d)
 v.rotation.set(.1,yaw(d),-s*.24)
 M(v,leatherPlate,shell,0,.24,0,6.32,6.57,3.98)
 M(v,crest,k%5===1?toothMat:rootMat,0,.46,0,rand(1.3,2.4),rand(1.52,3.8),2.27).rotation.x=.67
 for(let j=0;j<3;j++)M(v,fang,toothMat,-s*.44,.65,.66*j-.85,.76,rand(.37,1.04),.95).rotation.x=.9
 }
 tiles.push([show(p),D,170])
}
const drifting=new T.InstancedMesh(plane,new T.MeshBasicMaterial({map:cloudMap,color:0xffc98d,transparent:true,opacity:.285,depthWrite:false}),84)
drifting.frustumCulled=false;scene.add(drifting)
function blow(t,d){
 for(let i=0;i<84;i++){
 let z=((((i*73.9-d)%249)+249)%249)-22,q=d+z,s=i%2?1:-1
 let x=pathX(q)+s*(12+28*(i*.382%1)+3*cos(t*.81+i))
 let size=(11+27*(i*.221%1))*smooth((z+22)/20)*smooth((218-z)/34)
 wrig.position.set(x,bed(q)+3+6*pow(sin(i*12.3),2)+cos(t+i),-q)
 wrig.quaternion.copy(cam.quaternion);wrig.rotateZ(i*.9+t*.12)
 wrig.scale.set(size,size*.73,1);wrig.updateMatrix();drifting.setMatrixAt(i,wrig.matrix)
 }
 drifting.instanceMatrix.needsUpdate=true
}

// Sandstone bridges, split by weathering. The two arches are cut to different spans.
function naturalArc(d,width,h,skew){
 let a=G(world,pathX(d),bed(d),-d),rocks=G(a)
 a.rotation.y=skew
 let g=tubeProfile(filmLook?54:32,filmLook?142:88,(u,v)=>{
 let angle=u*tau,p=PI*v,q=sin(p),size=3.12+9.7*(1-q)**1.39
 let k=1+.119*sin(p*21+u*4)+.065*cos(7*angle+v*11)+.038*sin(angle*14+v*93)+.022*cos(p*87)
 let x=(width+size*cos(angle)*k)*cos(p)
 let y=(h+size*cos(angle)*k)*q-4+.68*sin(v*19)+.19*cos(v*56+angle)
 let z=size*1.41*sin(angle)*k+1.04*sin(v*8)
 let b=.86+.116*sin(y*3+.73*v)+.065*cos(y*12)
 return [x,y,z,u*4,v*8,b,b*.7,b*.53]})
 let mm=stone.clone();mm.side=T.DoubleSide
 let arch=M(a,g,mm);arch.castShadow=arch.receiveShadow=true
 for(let s of both)for(let j=0;j<7;j++){
 let w=rand(2,7)
 M(rocks,choose(towers),stone,s*(width+rand(-2,10)),.25*h,rand(-4,7),w,h*rand(.92,1.66),w)
 }
 show(rocks)
}
naturalArc(157,19,17.1,-.28);naturalArc(1025,24,24.3,.19)
let dustM=new T.MeshBasicMaterial({map:cloudMap,color:0xffc991,opacity:.22,transparent:true,depthWrite:false}),scud=new T.InstancedMesh(plane,dustM,55)
scud.frustumCulled=false;scene.add(scud)
const motes=new T.InstancedMesh(cube,lit(0xe4ba89),225);motes.frustumCulled=false;scene.add(motes)
function windWake(t,d){
 let gust=max(pulse(d,265,684,40),pulse(d,0,45,17),pulse(d,913,974,20),pulse(d,1075,1156,14))
 for(let i=0;i<225;i++){
 let k=(i*.618034+t*.284)%1,s=i%2?1:-1,q=d+44-48*k
 let x=pathX(q)+s*(2.54+(i*.827%1)*5.58+.42*sin(t*4.3+i))
 let y=ridge(q)-.57+3.46*(i*.76175%1)+.19*cos(t*3+i)
 let w=(.005+.019*(i*.537%1))*sin(PI*k)*gust
 wrig.position.set(x,y,-q);wrig.rotation.set(i,0,i+t);wrig.scale.set(w,w*.66,w*1.61)
 wrig.updateMatrix();motes.setMatrixAt(i,wrig.matrix)
 if(i<55){
 wrig.position.x+=s*(2.8+1.4*cos(t*3.1+i))
 wrig.position.y=y-1.6
 wrig.quaternion.copy(cam.quaternion);wrig.rotateZ(.18*sin(i+t))
 let sz=7.8*gust*sqrt(sin(k*PI))
 wrig.scale.set(sz,sz*.71,1);wrig.updateMatrix();scud.setMatrixAt(i,wrig.matrix)}
 }
 motes.instanceMatrix.needsUpdate=scud.instanceMatrix.needsUpdate=true
}

// Segment collars are built as shallow frayed ridges. Keep the centre smoothed for skating.
for(let D=305;D<665;D+=30){
 let out=G(world)
 for(let row=0;row<5;row++){
 let baseD=D+row*6
 let lip=tubeProfile(smallGPU?40:78,smallGPU?6:9,(u,v)=>{
 let x=(u-.5)*12.1,n=abs(x)/6,delta=.53*n*n+.043*sin(x*3+row)+.023*sin(x*13+1.6*row)
 let d=baseD+delta+(v-.5)*(.6+.58*n)
 let bump=.042+.35*n*n+.058*n*cos(12*x+row),r=sin(v*PI)**1.27
 let y=height(d,x)+r*bump+.043-.07*(1-r)+.26*n*n-.43*n**5
 let b=.31+1.21*r+.09*sin(x*9)+.084*cos(x*23)
 return [pathX(d)+x,y,-d,u*3,v*.23,b,b*.76,b*.49]
 })
 M(out,lip,shell)
 for(let s of both){
 let x=s*(4.16+.2*sin(D)),d=baseD+.38
 let p=G(out,pathX(d)+x,height(d,x)+.09,-d)
 p.rotation.set(-.12,yaw(d),s*-.18,'YXZ')
 for(let j=0;j<5;j++){
 M(p,leatherPlate,shell,s*.14*j,.2-j*.021,.14*cos(j),1.31,1.44,2.1).rotation.y=-s*.18
 }
 if(row%3===0)M(p,crest,toothMat,0,.052,.09,1.84,2.04,1.61).rotation.set(.97,-s*.2,-s*.68)
 }}
 tiles.push([show(out),D,166])
}
let breath=new T.InstancedMesh(plane,new T.MeshBasicMaterial({map:cloudMap,color:0xff9e49,transparent:true,opacity:.58,depthWrite:false}),108)
breath.frustumCulled=false;world.add(breath)
for(let i=0;i<108;i++)breath.setColorAt(i,new T.Color(choose([0xffdfb7,0xf5c384,0xe29d57,0xfffcf4])))
function sandWake(d,t){
 let strength=pulse(d,265,685,53)*(.65+.35*cos((d-345)*.049))
 breath.visible=strength>.002
 if(!breath.visible)return
 for(let j=0;j<108;j++){
 let side=j%2?1:-1,k=(j*.618033+t*.241)%1,along=59-70*k,q=d+along,f=pow(sin(k*PI),.64)
 let u=sin(t*1.24+.829*j),n=.7+.3*cos(j*19)
 let X=pathX(q)+side*(7.58+3.46*n+u+7*k*k),y=ridge(q)-6+8*k*n+1.22*sin(j*7+t)
 wrig.position.set(X,y,-q)
 wrig.quaternion.copy(cam.quaternion);wrig.rotateZ(.69*j+.47*t)
 let r=strength*f*n*17.6
 wrig.scale.set(r,r*1.22,1);wrig.updateMatrix();breath.setMatrixAt(j,wrig.matrix)
 }
 breath.instanceMatrix.needsUpdate=true
}
// An arch on the far side of the spine, large enough to see the rider in silhouette against it.
naturalArc(604,32,55,.6)
