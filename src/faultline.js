// The native Rock 07 vertex and index streams, packed exactly as supplied by Poly Haven.
const rockBytes=Uint8Array.from(atob('__ROCKDATA__'),ch=>ch.charCodeAt(0)).buffer
const monolith=new T.BufferGeometry()
for(let [n,o,w] of [['position',126624,3],['normal',221592,3],['uv',316560,2]])monolith.setAttribute(n,new T.BufferAttribute(new Float32Array(rockBytes,o,7914*w),w))
monolith.setIndex(new T.BufferAttribute(new Uint16Array(rockBytes,379872,44532),1))
monolith.translate(.003,-.048,.018)
const scan=new T.MeshStandardMaterial({map:maps[9],normalMap:maps[10],normalScale:new T.Vector2(1.05,1.05),roughness:.89,color:0xffbd91})
scan.onBeforeCompile=sh=>{
 sh.vertexShader='varying float worn;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n worn=smoothstep(-.032,.078,position.y);')
 sh.fragmentShader='varying float worn;\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  diffuseColor.rgb*=mix(vec3(.71,.61,.48),vec3(1.64,1.47,1.32),worn);
  diffuseColor.rgb*=1.+.139*sin(worn*25.+2.9*diffuseColor.r);
 `)
}
sand.roughness=.92
const preSand=sand.onBeforeCompile
sand.onBeforeCompile=sh=>{
 preSand(sh)
 sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 // A crest casts a small self occlusion on the leeward slope.
 float swale=sin(st.x*11.+st.y*7.+sin(st.y*13.+st.x*9.));
 float drive=cos(wav+.7*sin(wav))*(1.+.7*cos(wav));
 vec3 worldSlope=vec3(-drive*.129,.0,drive*.104);
 normal=normalize(normal+mat3(viewMatrix)*worldSlope*edge);
 diffuseColor.rgb*=1.+.086*swale+.041*cos(st.x*18.+st.y*25.+1.8*swale)-.12*edge*max(0.,-drive);
 `)
}
sand.customProgramCacheKey=()=>'barchan'
// Grounded pebble skirts. Orient the long axis across the bedding plane.
let foss=gradient('53,22,6',.81)
const occlusion=new T.MeshBasicMaterial({map:foss,transparent:true,opacity:.77,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,side:T.DoubleSide})
for(let D=0;D<1240;D+=40){
 let rockField=G(world),field=G(world),shade=G(world)
 for(let s of both){
  for(let n=0;n<3;n++){
   let d=D+rand(.4,39.6),x=s*(n==0?rand(6.65,8.35):rand(9.4,22)),u=n==0?rand(.59,1.43):rand(1.2,3.8)
   if(bridge(d)>.1||rode(d)>.07)continue
   let y=floorY(x,d)
   let r=M(rockField,monolith,scan,pathX(d)+x,y+u*.013,-d,11.38*u,rand(6.7,12.7)*u,rand(4,8.6)*u)
   r.rotation.set(rand(-.55,.55),rand(-3.14,3.14),rand(-.51,.51))
   for(let j=0;j<21;j++){
    let a=rand(0,tau),w=rand(.036,.257)*u
    let x1=x+cos(a)*(u+.13+rand(-.34,.9)),q=d+sin(a)*(u+.18+rand(-.26,1.74))
    if(abs(x1)<4.34)continue
    M(field,choose(chipGeo),stone,pathX(q)+x1,floorY(x1,q)+.04*w,-q,w,w*rand(.52,1.03),w*rand(.72,1.47)).rotation.set(rand(-.62,.65),rand(0,tau),rand(0,.39))
   }
   let sh=grid(9,9,(i,j)=>{
    let a=x+(i-.5)*u*3.74,q=d-(j-.5)*u*3.74
    return [pathX(q)+a,floorY(a,q)+.044,-q,i,j]
   },occlusion,shade)
   sh.receiveShadow=false
  }
  for(let k=0;k<93;k++){
   let x=s*(4.04+rand(0,1)**2*2.7),d=D+rand(0,40),s1=.021+rand(0,1)**3*.22
   if(bridge(d)>.03||rode(d)>.06)continue
   let y=abs(x)<4.12?height(d,x):floorY(x,d)
   M(field,choose(chipGeo),stone,pathX(d)+x,y,-d,s1,s1*.67,s1*1.35).rotation.y=rand(0,tau)
  }
 }
 tiles.push([show(rockField),D,118],[show(field),D,64],[shade,D,95])
}

// Carapace pads on soft rigging, tailor's double welts and courier equipment.
const hide=new T.MeshStandardMaterial({color:0x914720,map:maps[7],normalMap:maps[8],normalScale:new T.Vector2(.29,.29),roughness:.65})
const buckle=new T.MeshStandardMaterial({color:0xaba9a4,metalness:.71,roughness:.335,envMap:env,envMapIntensity:1.55})
for(let {s,upper,lower,shoe} of legs){
 let knee=G(lower)
 let shield=G(knee,-.077,-.029,.017)
 shield.rotation.z=-.16
 S(shield,belt,0,0,0,.113,.222,.175)
 S(shield,hide,-.019,0,.002,.107,.177,.169)
 for(let sign of both){
  S(shield,buckle,-.034,.046*sign,.072,.013)
  R(shield,tar,-.042,.016*sign,.069,.023,.009,.009)
 }
 for(let [y,diam] of [[-.084,.183],[-.157,.173]]){
 Y(knee,wax,0,y,0,diam,.027,diam)
 Y(knee,laces,0,y+.004,0,diam+.001,.003,diam+.001)
 R(knee,buckle,.024,y,.087,.028,.022,.005)
 }
 for(let i=0;i<5;i++){
 let loop=O(knee,i===4?wax:twill,0,-.254-.016*i,0,.157-i*.004,.161-i*.003,.17)
 loop.rotation.x=1.48+sin(i+1)*.172
 loop.rotation.z=s*.07
 }
 show(knee)
 let holder=G(upper)
 R(holder,hide,-.013,-.225,.115,.019,.099,.009)
 Y(holder,tar,0,-.31,0,.208,.028,.206)
 Y(holder,hide,0,-.321,0,.208,.009,.207)
 for(let i=0;i<11;i++){
 B(holder,laces,s*.032+.048,-.219-i*.009,.112,.002,.0045,.003)
 B(holder,laces,s*.032-.045,-.219-i*.009,.112,.002,.0045,.003)
 }
 for(let n=0;n<3;n++)R(holder,n==1?laces:tar,s*.028+n*.011,-.293,.112,.007,.026,.004).rotation.z=-.33
 show(holder)
 let sole=G(shoe)
 for(let r of both){
 R(sole,hide,r*.064,-.012,.025,.011,.081,.099).rotation.x=.17
 for(let j=0;j<4;j++)S(sole,buckle,r*.071,.011-j*.01,.011-j*.023,.008)
 R(sole,linenM,r*.069,-.032,-.059,.009,.013,.126).rotation.x=-.25
 }
 for(let i=0;i<3;i++)B(sole,bronze,.013*i-.013,-.031,.106,.007,.028,.004).rotation.z=-.28
 show(sole)
}
let belts=G(chest)
for(let sign of both){
 let sheath=G(belts,sign*.204,.137,.061)
 sheath.rotation.x=-.19;sheath.rotation.z=-sign*.19
 R(sheath,wax,0,0,0,.061,.16,.098)
 R(sheath,hide,0,.044,.008,.072,.067,.102)
 R(sheath,belt,.036*sign,-.007,0,.009,.146,.025)
 R(sheath,bronze,.042*sign,.003,0,.006,.029,.03)
 for(let j=0;j<6;j++)B(sheath,laces,sign*.036,-.018-.008*j,.037,.005,.004,.002)
}
show(belts)
for(let {s,arm,fore} of arms){
 let tool=G(fore)
 for(let i=0;i<6;i++)Y(tool,i===3?wax:canvas,0,-.088-i*.015,0,.123,.012,.12).rotation.x=.25*sin(i*.59)
 R(tool,belt,0,-.225,.066,.074,.072,.031)
 Y(tool,bronze,0,-.225,.086,.07,.012,.07).rotation.x=PI/2
 Y(tool,tar,0,-.225,.096,.056,.011,.056).rotation.x=PI/2
 for(let i=0;i<8;i++)B(tool,laces,sin(i*PI*.25)*.021,-.225+cos(i*PI*.25)*.021,.104,.003,.006,.002).rotation.z=-i*PI*.25
 B(tool,linenM,0,-.225,.104,.027,.003,.002).rotation.z=.62
 show(tool)
}
const strut=G(surf)
for(let s of both){
 for(let side of both){
  Y(strut,buckle,.101*side,-.068,.328*s,.058,.019,.058).rotation.z=PI/2
  for(let n=0;n<4;n++){
   let edge=side*.144
   rod(strut,n%2?hide:tar,edge,.001-n*.004,-.36,edge,.001-n*.004,.36,.004)
  }
  R(strut,buckle,.063*side,-.032,.328*s,.033,.018,.112)
  for(let k of both)S(strut,bronze,.064*side,-.043,.328*s+k*.033,.013)
 }
 Y(strut,buckle,0,-.056,.322*s,.042,.052,.042).rotation.x=-.19*s
 Y(strut,red,0,-.081,.322*s,.05,.01,.05)
 Y(strut,buckle,0,-.089,.322*s,.033,.008,.033)
}
show(strut)
for(let wheel of wheelsG){
 let side=Math.sign(wheel.position.x)
 let wheelTrim=G(wheel)
 O(wheelTrim,hide,.028*side,0,0,.081,.081,.098).rotation.y=PI/2
 O(wheelTrim,nickel,.032*side,0,0,.051,.051,.14).rotation.y=PI/2
 for(let i=0;i<5;i++){
  let a=tau*i/5
  Y(wheelTrim,tar,.035*side,.017*sin(a),.017*cos(a),.006,.004,.006).rotation.z=PI/2
 }
 show(wheelTrim)
}
// Scanned rockfalls protrude through the tarmac and shed small fragments beside the tyre line.
for(let {d,x} of jumps){
 let p=stage(d,x)
 for(let j=-2;j<=2;j++){
 let scale=j===0?1:rand(.46,.79)
 let r=M(p,monolith,scan,j*.429,.056,rand(-.14,.14),.5+3.89*scale,5.08*scale,3.54*scale)
 r.rotation.set(rand(-.33,.4),rand(-2.2,2.2),rand(-.5,.51))
 }
 for(let j=0;j<19;j++){
 let r=rand(.024,.137)
 let k=M(p,choose(chipGeo),stone,rand(-1.26,1.26),.017,rand(-.62,.65),r,r*.71,r)
 k.rotation.y=rand(0,tau)
 }
 tiles.push([show(p),d,119])
}
