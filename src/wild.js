// The scenery and contact solver share metre coordinates. Forward is -Z.
const world=G(scene),tiles=[],lit=color=>new T.MeshBasicMaterial({color}),sandTone=0xe6a66f
scene.add(cam)
T.ShaderChunk.shadowmap_pars_fragment=T.ShaderChunk.shadowmap_pars_fragment.replace('return mix( 1.0, shadow, shadowIntensity );','return mix(1.,shadow,shadowIntensity*(1.-smoothstep(.334,.49,max(abs(shadowCoord.x-.5),abs(shadowCoord.y-.5)))));')
T.ShaderChunk.fog_fragment += '\n gl_FragColor.rgb = clamp((gl_FragColor.rgb - vec3(.38)) * vec3(1.017,1.039,1.034)+ vec3(.38)+vec3(-.004,.003,.022)*(1.-gl_FragColor.r),0.,1.);\n'
scene.fog=new T.FogExp2(0xf9c9a0,.00437)
const sun=new T.DirectionalLight(0xffdeaa,4.12),hemi=new T.HemisphereLight(0xc0d9fa,0xd99064,1.64)
scene.add(sun,sun.target,hemi)
let rim=new T.DirectionalLight(0xffeddb,.72);rim.position.set(3,5,7);scene.add(rim)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
sun.castShadow=true;sun.shadow.mapSize.setScalar(onChip?2048:4096)
Object.assign(sun.shadow.camera,{left:-26,right:26,bottom:-26,top:26,near:.8,far:172})
sun.shadow.bias=-.00022;sun.shadow.normalBias=.012;sun.shadow.radius=2
const sky=new T.Mesh(new T.SphereGeometry(1020,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 v;
float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float f(vec2 p){float a=.51,r=0.;for(int i=0;i<7;i++){r+=a*noise(p);p=mat2(1.65,-1.23,1.23,1.65)*p+13.;a*=.5;}return r;}
void main(){vec3 d=normalize(v);float h=max(d.y,0.);
vec2 p=d.xz/(h+.125)*vec2(.75,1.47);
float n=f(p+f(p*.44)*1.8);float curl=f(p*2.7+vec2(n*3.1,-n*1.7));float cloud=smoothstep(.445,.775,n+.07*sin(p.x*1.1)+.14*(curl-.42))*smoothstep(.0,.13,h);
 float distant=smoothstep(.52,.75,f(p*vec2(1.46,2.1)+vec2(31.,14.)+curl*.82))*smoothstep(.035,.22,h)*(1.-smoothstep(.19,.51,h));
 float vapor=smoothstep(.5,.8,f(p*vec2(1.9,8.2)+n*.7))*.29;
float a=distance(d,normalize(vec3(-.57,.29,-1.)));
vec3 c=mix(vec3(.995,.734,.506),vec3(.083,.254,.443),smoothstep(.0,.565,pow(h,.72)));
c=mix(c,mix(vec3(1.,.817,.619),vec3(.49,.51,.56),smoothstep(.56,.86,n)),cloud*.86);
 c=mix(c,vec3(.91,.859,.813),vapor*smoothstep(.15,.43,h));
 c=mix(c,mix(vec3(.989,.817,.645),vec3(.596,.592,.593),smoothstep(.38,.84,n)),distant*.82);
 c+=vec3(.14,.08,.04)*exp(-6.*a)*smoothstep(.4,.66,curl);
c+=vec3(.55,.32,.148)*exp(-3.53*a)+vec3(1.,.81,.59)*exp(-19.*a);
c=mix(c,vec3(1.,1.,.945),1.-smoothstep(.035,.037,a));gl_FragColor=vec4(c,1.);}`}))
sky.renderOrder=10000;scene.add(sky)
const pathX=d=>11*sin(.024*d+.27)+7*sin(.042*d+.3)+15*sin(d*.009)
const yaw=d=>-Math.atan((pathX(d+.2)-pathX(d-.2))/.4)
const bed=d=>-d*.051+3.15*cos(d*.033+.7)+1.4*sin(d*.064)+2.12*cos(d*.019)
const pulse=(d,a,b,w)=>smooth((d-a)/w)*smooth((b-d)/w)
const rode=d=>pulse(d,297,667,29),bridge=d=>pulse(d,758,900,20)
const ridge=d=>bed(d)+rode(d)*(.37+46*sin(PI*cl((d-297)/370))**2+3.1*sin(.053*d)*pulse(d,320,643,50))
function height(d,x=0){return ridge(d)-rode(d)*x*x*.052-.007*x*x*(1-rode(d))*(1-bridge(d))+.011*sin(3*d)*rode(d)}
function span(d){return 4.12-.49*rode(d)-1.04*bridge(d)}
const v3=(x,y,d)=>V(pathX(d)+x,y,-d)
function stage(d,x=0,y=0){let a=G(world,pathX(d)+x,height(d,x)+y,-d);a.rotation.y=yaw(d);return a}
function show(p,shadow=true){pack(p);p.traverse(o=>{if(o.isMesh){o.castShadow=shadow;o.receiveShadow=true}});return p}
const sand=new T.MeshStandardMaterial({map:maps[7],normalMap:maps[8],normalScale:new T.Vector2(.62,.62),color:0xffe6c6,roughness:.93})
sand.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 vec2 st=vMapUv;
 float wav=st.x*82.+st.y*63.+9.2*sin(st.x*3.3+st.y*2.)+2.85*sin(st.y*6.5+st.x*5.7)+2.17*sin(st.y*14.+st.x)+3.6*texture2D(map,st*.83).r;
 float edge=1.-smoothstep(.8,3.3,fwidth(wav));
 float rip=sin(wav+.7*sin(wav));
 diffuseColor.rgb=mix(vec3(.711,.339,.133),diffuseColor.rgb*vec3(1.05,.87,.66),.42)*(.95+edge*.124*rip*(.63+.32*sin(st.y*2.+st.x)))*(.92+.15*sin(st.x*.68+st.y*.51+sin(st.y*1.19)));
`)}
const stone=new T.MeshStandardMaterial({map:maps[2],normalMap:maps[3],normalScale:new T.Vector2(.86,.86),color:0xe9a276,roughness:.81,vertexColors:true})
let road=new T.MeshStandardMaterial({map:maps[4],normalMap:maps[5],normalScale:new T.Vector2(.97,.97),roughness:.82})
road.onBeforeCompile=sh=>{
 sh.uniforms.patchMap={value:maps[6]}
 sh.uniforms.washMap={value:maps[0]}
 sh.fragmentShader='uniform sampler2D patchMap;\nuniform sampler2D washMap;\n'+sh.fragmentShader.replace('#include <map_fragment>',`
 vec2 st=vMapUv;float x=abs(st.x*5.);
 vec2 q=vec2(st.x*.793+.027*sin(st.y*2.35)+.052*sin(st.y*1.16),st.y*.722);
 float detail=texture2D(patchMap,st*.28).r;
 float wear=texture2D(patchMap,st*.8).r;
 float grit=texture2D(washMap,st*3.).r;
 float chip=texture2D(map,q).g;
 float alt=texture2D(map,q.yx*vec2(.81,1.08)+.317).g;
 float edge=texture2D(washMap,st*.64).r;
 float aggregate=mix(chip,alt,.08+.65*smoothstep(.094,.29,detail));
 float bitumen=clamp(aggregate*8.15,.095,2.1);
 float roadSoil=clamp((wear-.155)*4.84,-.63,.66);
 float brake=abs(abs(st.x*5.-.47*sin(st.y*.79)-.1*sin(st.y*2.21))-.96);
 vec3 asphalt=mix(vec3(.068,.063,.059),vec3(.132,.12,.107),smoothstep(.056,.323,detail));
 asphalt*=bitumen*(1.+roadSoil);
 asphalt*=1.-.41*(1.-smoothstep(.018,.1+fwidth(brake),brake))*smoothstep(.082,.201,wear);
 asphalt*=1.-.31*exp(-9.*pow(abs(abs(x-1.94)-.86),2.));
 float seam=abs(fract(st.y*.418+st.x*.13+.021*grit+.035*wear+.018*sin(st.x*30.))-.5);
 asphalt*=1.-.57*(1.-smoothstep(.001,.006+fwidth(seam),seam))*smoothstep(.06,.22,detail)*(1.-smoothstep(.002,.013,fwidth(seam)));
 float fracture=min(chip,alt+.058);
 float tarLine=1.-smoothstep(.016,.052,fracture);
 float width=max(.003,fwidth(x));
 float stripe=max(1.-smoothstep(.045,.045+width,abs(x-.13)),1.-smoothstep(.07,.07+width,abs(x-3.68)));
 float flakes=smoothstep(.08,.38,aggregate*1.11+wear*.78+grit*.32);
 vec3 paint=x>2.?vec3(.79,.71,.569):vec3(.86,.526,.127);
 diffuseColor.rgb=mix(asphalt,paint*(.34+aggregate*4.68),stripe*flakes*.8);
 diffuseColor.rgb*=1.-tarLine*.67;
 float windward=sin(st.y*.83+st.x*1.37);
 float dune=smoothstep(2.71,4.78,x+.68*(windward+.3)+.26*sin(st.y*3.4)+edge*.83+.53*grit);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.69,.359,.157)*(.49+grit*1.92),dune*.87);
 `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 roughnessFactor=clamp(roughnessFactor*.59+.279+roadSoil*.18+aggregate*.39+.14*dune,.44,.966);`)
}


// Drift faces, washouts and windward lips. Suppress the displacement under the asphalt.
function swell(x,d){
 let dd=d*.143,p=.28*x+.25*sin(dd*1.7)+.4*sin(d*.029)
 let wave=p+.64*sin(p*.62+dd*.84)+.36*cos(dd*.63)+.167*sin(dd*.49+x*.64)
 let slip=.5+.5*sin(wave+.65*sin(wave-.32))
 let fold=sin(1.33*x+.89*sin(d*.77)+.31*d)
 let scour=sin(2.72*x+d*1.52+.64*cos(d*.56))
 let cut=sin(x*.48+dd*1.368+.88*sin(p*.88))
 return (.35+2.81*slip**2-.71*cut+.18*fold+.072*scour)*smooth((abs(x)-4.21)/5.28)+
 .091*(scour+.7*fold)*smooth((abs(x)-4.15)/.73)
}
function floorY(x,d){
 let u=abs(x),w=smooth((u-3.63)/14),a=smooth((u-11)/68)
 let q=d*.052+x*.104+1.9*sin(d*.013-x*.063),sw=sin(q+.83*sin(q+.9))
 let canyon=32*pulse(d,727,926,42)*(1-smooth((u-3)/46))
 return bed(d)-.229+.067*sin(d*1.05+x*.83)+w*(1.44+.6*sin(.27*x-.35*d)+1.67*sin(q)+.28*sin(x*1.58+.33*d))+a*(7+9*sw+4*cos(.049*d+.059*x)+3*sin(d*.084-x*.029))-canyon+swell(x,d)
}

function grid(nx,ny,pos,mat,parent=world,shadow=false){
 let g=new T.PlaneGeometry(1,1,nx,ny),pt=g.attributes.position
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){let [x,y,z,u,v]=pos(i/nx,j/ny);let k=j*(nx+1)+i;pt.setXYZ(k,x,y,z);g.attributes.uv.setXY(k,u,v)}
 g.computeVertexNormals();let o=M(parent,g,mat);o.receiveShadow=true;o.castShadow=shadow;return o
}
const bridgeMat=new T.MeshStandardMaterial({map:maps[15],normalMap:maps[16],normalScale:new T.Vector2(.75,.75),color:0xf8eae1,roughness:.96})
for(let D=-60;D<1560;D+=60){
 const terrain=grid(filmLook?274:(smallGPU?138:178),filmLook?147:(smallGPU?71:82),(i,j)=>{let o=(i-.5)*2,x=o*(22+137*o*o*o*o),d=D+60*(1-j);return [pathX(d)+x,floorY(x,d),-d,x/6,d/6]},sand)
 tiles.push([terrain,D,filmLook?370:265])
}
bridgeMat.onBeforeCompile=sh=>sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 vec2 st=vMapUv;
 float k=abs(fract(st.x*.771+floor(st.y*9.)*.618)-.5);
 float edge=(1.-smoothstep(.0,.003+fwidth(st.x),k))*(1.-smoothstep(.001,.012,fwidth(st.x)));
 float age=sin(floor(st.y*9.)*178.14);
 diffuseColor.rgb*=vec3(1.13,1.22,1.38)*(.97+.08*age)*(1.-edge*.72);
 diffuseColor.rgb*=1.-.33*smoothstep(.72,1.47,abs(st.x));
  `)
for(let [startD,endD,matl] of [[-60,308,road],[655,758,road],[758,900,bridgeMat],[900,1340,road]]){
 const surface=grid(22,(endD-startD)*2,(i,j)=>{let d=mix(endD,startD,j),x=(i-.5)*span(d)*2
 return [pathX(d)+x,height(d,x)-.018*rode(d),-d,x/(matl===bridgeMat?4.6:5),d/(matl===bridgeMat?3.13:5)]},matl)
 surface.castShadow=false
 for(let s of both)grid(1,endD-startD,(i,j)=>{let d=mix(endD,startD,j),x=s*span(d),y=(s===1?i:1-i)
 return [pathX(d)+x,height(d,x)-1.02*y,-d,d*.3,y*.44]},bridgeMat)
}
// Per-stratum angular erosion, talus shelves, fluted faces and sun-bleached caps.
function mesa(seed){
 let g=new T.CylinderGeometry(1,1,1,filmLook?57:(smallGPU?18:32),filmLook?57:(smallGPU?15:32)),a=g.attributes.position,cs=[],uv=g.attributes.uv
 for(let i=0;i<a.count;i++){
 let X=a.getX(i),Y=a.getY(i)+.5,Z=a.getZ(i),an=Math.atan2(X,Z),y=Y+.028*sin(3*X+Z*2+seed+Y*.9)+.011*sin(8*X+6*Z)
 let r=1-.39*Y+.047*sin(12*Y+seed)+.025*cos(46*Y+seed)+.14*(1-smooth(Y*3.4))-.12*smooth((Y-.9)*10)
 r*=1+.176*sin(3*an+seed+Y*.48)+.074*sin(7*an+seed*.5-Y*.25)+.039*sin(16*an+seed+Y*.92)+.021*cos(19*an+6.6*Y)
 let pocket=.014*sin(112*Y+sin(an*7))+.069*sin(Math.floor(Y*11.2)*2.1+seed)+.021*sin(58*Y+4*an+seed)+.015*cos(an*33+Y*4.32)
 r+=pocket+.033*sin(an*8+Y*3+seed)*sin(an*4+Y*5)
 a.setXYZ(i,r*X+.12*Y,y-.5+.008*cos(11*X+Z*8),Z*r)
 let l=.85+.108*sin(Y*31+seed)+.1*cos(Y*63+seed)+.15*Y-.12*(1-Y)
 l*=.87+.22*smooth(.5+11*pocket);cs.push(l,l*(.76+.22*sin(Y*17+seed)),l*(.65+.21*sin(Y*18+seed)))
 uv.setXY(i,uv.getX(i)*12,uv.getY(i)*6)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(cs,3));g.computeVertexNormals();return g
}
const towers=Array.from({length:6},(_,i)=>mesa(i*2.7))
const chipGeo=Array.from({length:4},(_,j)=>{
 let g=new T.IcosahedronGeometry(1,onChip?1:2),p=g.attributes.position,clrs=[]
 for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=.95+.22*sin(x*6+z*2+y*4+j);p.setXYZ(i,x*r+y*.24,y*r,z*r);clrs.push(.92+.17*y,.864+.2*y,.75+.2*y)}
 g.setAttribute('color',new T.Float32BufferAttribute(clrs,3));g.computeVertexNormals();return g})
function outcrop(p,x,d,w,h,off=0){
 let y=floorY(x,d)+off
 for(let k=0;k<5;k++){let s=k?rand(.19,.62):1,dx=k?rand(-1,1)*w:0,dz=k?rand(-.86,.86)*w:0
 let m=M(p,choose(towers),stone,pathX(d)+x+dx,y+h*s*.34-3.54,-d+dz,w*s,h*s,w*s*rand(.66,1.18));m.rotation.y=rand(0,6)}
}
const rust=0x653727,iron=0x403938,linen=0xe3c595
for(let d0=0;d0<1500;d0+=75){
 let p=G(world),q=G(world)
 for(let s of both){
 let tight=(d0<0||d0==150||d0==675||d0==900||d0==975)
 for(let j=0;j<4;j++){let d=d0+rand(0,75);outcrop(p,s*rand(49,156),d,rand(9,24),rand(29,88))}
 if(tight)for(let j=0;j<3;j++){let d=d0+8+j*24;outcrop(p,s*rand(22,29),d,rand(6,10),rand(24,43))}
 for(let i=0;i<155;i++){let x=s*rand(4.47,24),d=d0+rand(0,75),w=rand(.05,.29)+(i<32&&abs(x)>8?rand(.18,1.65):0)
 if(bridge(d)>.1)continue
 let peb=M(q,choose(chipGeo),stone,pathX(d)+x,floorY(x,d)-(filmLook?.042:.068)-.345*w,-d,w,w*rand(.49,1.13),w*rand(.65,1.34));peb.rotation.set(rand(-.3,.3),rand(0,6),rand(-.32,.32))}
 }
 tiles.push([show(p),d0,filmLook?360:263],[show(q),d0,100])
}

// Ragged clumps of dry grass, shoulders, wind-worn timber and a highway power line
const straw=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.92,vertexColors:true})
let tufts=[]
for(let j=0;j<3;j++){
 let g=new T.BufferGeometry(),pts=[],co=[],sides=onChip?3:5
 for(let k=0;k<57;k++){
 let a=rand(0,tau),r=rand(.05,.46),x=cos(a)*r,z=sin(a)*r,y=rand(.32,.93)*(1-r),w=rand(.009,.034)
 let v=rand(.61,1)
 if(onChip&&k>=46)continue
 let sx=sin(a+.47)*w*.55,sz=-cos(a+.47)*w*.55
 function leaf(t,b){
 let width=1-.98*t**1.9
 pts.push(x*(.61+1.24*t*t)+.126*t+.045*sin(t*4+a)+sx*b*width,
 -.056+t*y*(1.16-.27*t*t)-.21*r*t**3,z*(.53+1.27*t*t)+sz*width*b)
 let hue=.47+.12*cos(k*7.213)
 co.push(.052+v*t*(.21+hue)+b*.015,.039+v*t*hue,.023+v*t*(hue-.21))
 }
 for(let l=0;l<sides;l++){
 let a0=l/sides,b0=(l+1)/sides
 leaf(a0,-1);leaf(b0,-1);leaf(a0,1);leaf(b0,-1);leaf(b0,1);leaf(a0,1)
 }
 if(k%5===0){
 // Bent seed stem and a segmented, tapered inflorescence
 let top=y*1.21
 for(let l=0;l<=6;l++){
 function seedTip(seg,q){
 let f=[0,.47,.74,.8,.86,.92,.975,1][seg],wd=[.005,.004,.003,.009,.012,.008,.005,.0004][seg]
 let light=.13+.33*f+(seg>2?.165:0)+q*.04
 pts.push(x*(1+.18*f*f)+.19*f*f+wd*q,f*top-.035,z*(1+.15*f)+wd*q*.51)
 co.push(light,light*.69,light*.39)
 }
 seedTip(l,-1);seedTip(l+1,-1);seedTip(l,1);seedTip(l+1,-1);seedTip(l+1,1);seedTip(l,1)
 }
 }}
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('color',new T.Float32BufferAttribute(co,3));g.computeVertexNormals();tufts.push(g)
}

for(let D=0;D<1310;D+=40){
 let p=G(world)
 for(let s of both){
 for(let k=0;k<36;k++){
 let d=D+rand(0,40),x=s*rand(4.32,14.4);if(bridge(d))continue
 M(p,choose(tufts),straw,pathX(d)+x,floorY(x,d)-.059,-d,rand(.5,1.23)).rotation.y=rand(-1,1)}
 for(let j=0;j<4;j++){
 let d=D+10*j
 if(d>290&&d<670||d>751&&d<905)continue
 let a=G(p,pathX(d)+s*4.44,bed(d)-.24,-d);a.rotation.y=yaw(d);a.rotation.z=rand(-.09,.09)
 B(a,0x514539,0,.37,0,.115,1.24,.104);B(a,linen,0,.88,0,.119,.201,.11)
 B(a,0xa53315,0,.812,.062,.105,.05,.01)
 }
 }
 tiles.push([show(p),D,88])
}
let prevPole
for(let d=5;d<1290;d+=33){
 if(d>250&&d<677||d>715&&d<900){prevPole=null;continue}
 let x=pathX(d)+13.9,y=floorY(13.9,d),p=G(world)
 Y(p,0x553321,x,y+3,-d,.23,7.8,.23);B(p,0x644431,x,y+6.32,-d,3.8,.157,.18)
 for(let side of both){
 rod(p,iron,x,y+5.23,-d+.07,x+1.23*side,y+6.32,-d+.07,.057)
 B(p,iron,x+1.2*side,y+6.32,-d+.103,.13,.118,.053)
 }
 for(let j=0;j<3;j++)Y(p,iron,x,y+5.37+j*.14,-d,.265,.054,.265)
 B(p,linen,x,y+2.6,-d+.121,.24,.374,.019)
 B(p,iron,x,y+2.672,-d+.135,.14,.121,.011)
 for(let k of [-1,0,1]){
 let a=x+k*1.62;Y(p,linen,a,y+6.51,-d,.112,.341,.112)
 for(let j=0;j<3;j++)Y(p,iron,a,y+6.5+j*.072,-d,.17,.052,.17)
 if(prevPole){
 let [ex,ey,ed]=prevPole,last=V(ex+k*1.62,ey,ed)
 for(let m=1;m<=12;m++){let f=m/12,curr=V(mix(ex+k*1.62,a,f),mix(ey,y+6.64,f)-sin(f*PI)*.91,mix(ed,-d,f))
 rod(p,iron,...last.toArray(),...curr.toArray(),.025);last=curr}
 }
 }
 prevPole=[x,y+6.64,-d];tiles.push([show(p),d,220])
}
// Only the trestle has a missing deck. The outer shoulder crumbles away.
const opening=d=>pulse(d,804,840,5)
for(let d=758;d<900;d+=2){
 let y=bed(d),p=G(world),next=d+2
 for(let s of both){
 let x=s*span(d),xx=s*span(next)
 let l=pathX(d)+x,r=pathX(next)+xx
 if((d-758)%10===0){
 Y(p,iron,l,y-25,-d,.44,50,.44)
 rod(p,rust,l,y-.3,-d,pathX(d+10)+s*span(d+10),bed(d+10)-6,-d-10,.245)
 rod(p,rust,l,y-.3,-d,pathX(d-10)+s*span(d-10),bed(d-10)-6,-d+10,.245)
 }
 rod(p,rust,l,y-.56,-d,r,bed(next)-.56,-next,.61)
 if(s>0&&d>=800&&d<=838)continue
 B(p,iron,l,y-.08,-d,.14,1.21,.17)
 B(p,0xd78a44,l,y+.42,-d,.157,.14,.181)
 rod(p,iron,l,y+.33,-d,r,bed(next)+.33,-next,.056)
 }
 tiles.push([show(p),d,160])
}
const jumps=[{d:115,x:0},{d:236,x:-.6},{d:691,x:.86},{d:966,x:-.73},{d:1054,x:0}]
for(let {d,x} of jumps){
 let p=stage(d,x)
 for(let i=0;i<5;i++){let size=i===2?.52:rand(.16,.36)
 M(p,choose(chipGeo),stone,(i-2)*.465,.025,rand(-.1,.1),size*1.35,size,size*.99)}
 p.clear()
}
function banner(d,finish){
 let p=stage(d),m=new T.MeshStandardMaterial({roughness:.89,side:T.DoubleSide,map:tex(1536,256,(g,w,h)=>{
 g.fillStyle='#75261a';g.fillRect(0,0,w,h);g.fillStyle='#ffe4b2'
 for(let i=0;i<12;i++)for(let j=0;j<6;j++)if((i+j)%2==0)g.fillRect((i+(i>=6?24:0))*w/36,j*h/6,w/36,h/6)
 g.textAlign='center';g.font='900 italic 200px Arial';g.fillText('FINISH',w/2,198)
 })})
 for(let s of both){
 let a=G(p,4.52*s,-.6,0)
 Y(a,rust,0,3.32,0,.19,7.45,.19)
 for(let k=0;k<9;k++)Y(a,k%3?iron:linen,0,.74+.68*k,0,.203,.096,.203)
 for(let n of [-1,1])rod(a,iron,0,6,0,s*.65,.18,n*3.94,.04)
 }
 B(p,rust,0,5.45,0,9.36,.16,.17)
 M(p,plane,m,0,4.72,.05,9.04,1.46,1)
 for(let j=-10;j<=10;j++)for(let n=0;n<3;n++){
 let a=d+(n-1)*.39,b=j*.385,pt=B(world,(j+n)%2?0xefe2cb:0x322c2a,pathX(a)+b,height(a,b)+.013,-a,.392,.023,.411)
 pt.rotation.x=Math.atan(height(a+.5,b)-height(a-.5,b))
 }
 show(p)
}
banner(1125,true)
function positionWorld(d,x,y){
 sky.position.copy(cam.position)
 const sn=52/sun.shadow.mapSize.x
 let X=Math.round(x/sn)*sn,Z=Math.round((d+6)/sn)*sn
 sun.target.position.set(X,y,-Z);sun.position.set(X-47,y+33,-Z-61)
 for(let [p,start,r] of tiles){
 p.visible=start<d+r&&start>d-112
 if(!filmLook&&p.visible&&p.children.length){
 for(let q of p.children)q.castShadow=start<d+(smallGPU?48:77)
 }
 }
}
