// Longboarder. Each joint follows a two-bone chain. Shoes stay in board coordinates.
const man=G(scene),truck=G(man),deck=G(truck),chest=G(man),skull=G(chest,0,.605,0),legs=[],arms=[]
const cloth=(color,r=.86)=>new T.MeshStandardMaterial({color,normalMap:maps[1],normalScale:new T.Vector2(.143,.143),roughness:r})
const canvas=cloth(0xca8248),wax=cloth(0x563627),twill=cloth(0x494850),twill2=cloth(0x5b575a),scarf=cloth(0xbc2817),linenM=cloth(0xedca95),tar=cloth(0x211c1a),belt=cloth(0x35201b),laces=cloth(0xb8996e)
const bronze=new T.MeshStandardMaterial({color:0xb99353,metalness:.53,roughness:.36}),nickel=new T.MeshStandardMaterial({color:0x9f9482,metalness:.66,roughness:.32})
function garment(p,matl,y,h,profile,wrinkle=.05,shift=0){
 let g=tubeProfile(video?36:24,video?38:29,(u,v)=>{
 let a=u*tau,z=v*(profile.length-1),k=min(profile.length-2,floor(z)),r=mix(profile[k][0],profile[k+1][0],smooth(z-k)),w=mix(profile[k][1],profile[k+1][1],smooth(z-k))
 let wav=v*38+sin(3*a+5*v)+1.2*cos(a+11*v),l=sin(wav)*.6+.26*sin(2*wav)+.28*sin(9*a+3*v)+.16*cos(17*a+2*v)
 let f=1+l*wrinkle
 return [sin(a)*r*f,(v-.5)*h+.006*sin(a*3+2*v),cos(a)*w*f+shift*v,u*2,v*1.6,1,1,1]})
 let m=matl.clone();m.side=T.DoubleSide;return M(p,g,m,0,y,0)
}
garment(chest,twill,.015,.263,[[.114,.105],[.174,.132],[.165,.125],[.143,.106]])
garment(chest,canvas,.32,.599,[[.176,.148],[.206,.147],[.177,.131],[.189,.137],[.208,.152],[.226,.129],[.201,.097],[.105,.075]],.066)
garment(chest,wax,.137,.057,[[.197,.157],[.197,.149]])
for(let s of both){
 let belt1=G(chest,s*.135,.343,.111);belt1.rotation.z=-s*.18
 R(belt1,belt,0,0,0,.05,.402,.078);R(belt1,bronze,0,-.116,.043,.058,.035,.017)
 R(belt1,wax,0,-.117,.053,.035,.023,.009)
 R(chest,belt,s*.173,.127,.016,.047,.129,.135)
 R(chest,wax,s*.181,.143,.022,.051,.056,.151).rotation.z=-s*.136
 S(chest,bronze,s*.211,.129,.012,.014)
}
let bag=G(chest,.036,.332,.181);bag.rotation.z=.17
R(bag,tar,0,0,0,.29,.327,.134);R(bag,wax,0,.01,.042,.28,.285,.094)
R(bag,belt,0,-.051,.095,.23,.145,.05);R(bag,canvas,0,.077,.089,.286,.147,.063)
for(let s of both){
 R(bag,tar,s*.082,.011,.123,.032,.228,.017);R(bag,bronze,s*.082,-.008,.135,.041,.046,.008)
 R(bag,wax,s*.082,-.008,.14,.026,.032,.008)
 for(let i=0;i<8;i++)S(bag,linenM,s*.082,.084-.018*i,.144,.004)
}
Y(bag,wax,0,.147,.018,.118,.332,.118).rotation.z=PI/2
for(let s of both)Y(bag,belt,.106*s,.147,.018,.122,.025,.122).rotation.z=PI/2
S(chest,tar,0,.602,0,.157,.18,.165)
S(skull,wax,0,.117,-.01,.209,.266,.224)
S(skull,tar,0,.127,-.066,.219,.119,.172)
S(skull,linenM,0,.171,.003,.258,.224,.266)
 for(let k=0;k<5;k++){
  let p=O(skull,k==2?laces:linenM,0,.132+k*.024,.007,.264-.012*k*k*.18,.297-.0019*k*k,.37);p.rotation.set(1.47+.062*k,.13*sin(k),.034)
 }
 for(let k=0;k<7;k++){
 let w=O(chest,k===3?wax:canvas,0,.215+k*.041,0,.359+.009*k,.253+.005*k,.57)
 w.rotation.set(1.55+.04*sin(k),.157*sin(k),0)
 }
 R(skull,belt,0,.142,.133,.178,.033,.016);R(skull,wax,0,.144,.139,.068,.041,.013)
 R(skull,bronze,.013,.141,.15,.043,.027,.006)
 for(let s of both){S(skull,bronze,.089*s,.139,.12,.021);R(chest,belt,s*.109,.342,-.126,.031,.41,.026).rotation.z=-s*.18}
for(let i=0;i<6;i++){
 let k=i/5,w=.272-.056*k**3
 let a=Y(skull,linenM,0,.128+.021*i,.009,w,.043,w*1.09)
 a.rotation.set(-.21+.047*i,.05,.145*sin(i*1.41))
}
for(let s of both){
 R(skull,tar,.054*s,.128,-.131,.118,.067,.054).rotation.y=-s*.32
 S(skull,bronze,.05*s,.126,-.152,.089,.055,.038)
 R(skull,belt,s*.117,.131,-.009,.029,.035,.21)
 R(skull,bronze,s*.132,.129,.045,.009,.042,.033)
}
for(let i=0;i<5;i++){
 let a=S(chest,scarf,0,.576+i*.028,0,.344-i*.021,.103,.341-i*.016)
 a.rotation.z=.21*sin(i);a.rotation.x=.25
}
let ribbons=[]
for(let j=0;j<2;j++){
 let geo=new T.PlaneGeometry(1,1,6,40),m=scarf.clone()
 m.color.setHex(j?0x982211:0xc93815);m.side=T.DoubleSide
 ribbons.push(M(man,geo,m))
}
function clothWind(t,k,X,Y,Z,lean){
 let g=ribbons[k].geometry,p=g.attributes.position
 for(let j=0;j<=40;j++)for(let i=0;i<=6;i++){
 let u=j/40,v=i/6-.5,a=6.9*u-10*t+.8*k,l=(1-.13*k)*u
 let flap=.156*sin(a)+.06*sin(1.81*a+2*v)+.16*lean
 let w=(k?.142:.192)*(1-.41*u)*(1-.34*smooth((u-.92)*12))
 p.setXYZ(i+j*7,X+l*(.44*lean-.49+.142*sin(6*t-4*u)+.13*k)+v*w*cos(a*.44),Y+l*(flap-.19-.135*k)+v*w*sin(a*.44)+.028*cos(v*5)+.011*sin(v*18+j*.28+t*4),Z+1.48*l-.08*abs(v)*u)
 }
 p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere()
}
const palm=G(man)
function limb(p,m,len,width,fore=false){
 let g=G(p)
 garment(g,m,-len*.51,len*1.14,[[.6,.59],[.83,.77],[.96,.89],[.97,.91],[1,.98],[1.08,1.04],[1.12,1.11],[.84,.93],[.44,.55]].map(([a,b])=>[a*width,b*width]),fore?.139:.103)
 S(g,m,0,-len*.11,0,2.01*width,.54*len,2.06*width)
 return g
}
for(let s of both){
 let upper=limb(man,twill,.446,.105),lower=limb(man,twill2,.443,.081,true),shoe=G(man)
 S(lower,twill,0,-.004,0,.162,.178,.177);Y(lower,tar,0,-.383,0,.156,.06,.153)
 R(upper,twill2,s*.036,-.236,.074,.135,.182,.067)
 R(upper,tar,s*.036,-.19,.107,.116,.052,.025)
 R(shoe,tar,0,-.025,-.054,.127,.121,.254);S(shoe,wax,0,-.036,-.152,.129,.087,.113);R(shoe,linenM,0,-.075,-.056,.131,.035,.289)
 R(shoe,tar,0,-.093,-.055,.129,.01,.284);S(shoe,wax,0,-.035,-.155,.126,.074,.09)
 R(shoe,wax,0,.008,.024,.135,.094,.117)
 for(let i=0;i<5;i++)B(shoe,laces,0,.039-i*.004,-.026-i*.021,.101,.008,.011).rotation.y=.19*(i%2?.95:-.95)
 legs.push({s,upper,lower,shoe})
 let arm=limb(man,canvas,.32,.081),fore=limb(man,canvas,.285,.062,true)
 Y(arm,wax,0,-.2,0,.175,.038,.17);Y(fore,wax,0,-.244,0,.121,.064,.125)
 S(fore,belt,0,-.318,0,.094,.129,.104)
 for(let j=0;j<4;j++)S(fore,tar,.01,-.384+.009*abs(j-1),.031-.021*j,.033,.081,.026).rotation.z=.15
 S(fore,wax,.024,-.334,-.052,.051,.086,.038).rotation.x=.41
 arms.push({s,arm,fore})
}
const surf=G(truck)
for(let [z,m] of [[.008,tar],[0,linenM],[-.008,0x842817]]){
 let g=tubeProfile(16,54,(u,v)=>{
 let a=u*2-1,b=2*v-1,rad=sqrt(1-cl((abs(b)-.71)/.29)**2)
 return [.144*a*rad,z+.061*smooth((abs(b)-.63)/.4)+.011*a*a,b*.56,u,v,1,1,1]})
 let q=mat(m).clone();q.side=T.DoubleSide;M(surf,g,q)
}
for(let s of both){
 let curve=[]
 for(let j=0;j<=44;j++){
 let v=j/22-1,r=sqrt(1-cl((abs(v)-.71)/.29)**2)
 curve.push(V(.143*r*s,.061*smooth((abs(v)-.63)/.4)+.011,v*.56))}
 M(surf,new T.TubeGeometry(new T.CatmullRomCurve3(curve),52,.01,6),laces)
}
const wheelsG=[]
for(let k of both){
 B(surf,nickel,0,-.031,.328*k,.079,.05,.123)
 Y(surf,nickel,0,-.072,.328*k,.037,.25,.037).rotation.z=PI/2
 for(let s of both){
 let p=G(surf,.118*s,-.072,.328*k);wheelsG.push(p)
 Y(p,linenM,0,0,0,.093,.057,.093).rotation.z=PI/2
 Y(p,tar,s*.028,0,0,.052,.007,.052).rotation.z=PI/2
 Y(p,nickel,s*.036,0,0,.021,.012,.021).rotation.z=PI/2
 for(let f of both)Y(surf,nickel,s*.031,.01,.328*k+f*.044,.008,.005,.008)
 }}
const smudge=new T.MeshBasicMaterial({map:gradient('23,13,7',.96),depthWrite:false,transparent:true})
const contact=M(scene,plane,smudge,0,.012,0,1.15,1.85,1);contact.rotation.x=-PI/2
man.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}})
const down=V(0,-1,0)
function bone(obj,a,b){
 obj.position.copy(a);obj.quaternion.setFromUnitVectors(down,b.clone().sub(a).normalize())
}
function solve(top,bottom,start,end,pole,length){
 let v=end.clone().sub(start),d=v.length();v.normalize()
 let k=start.clone().lerp(end,.5).addScaledVector(pole.addScaledVector(v,-pole.dot(v)).normalize(),sqrt(max(0,length**2-.25*d*d)))
 bone(top,start,k);bone(bottom,k,end)
 top.scale.y=bottom.scale.y=max(1,d/(length*2))
}
function stance(t,lean,h,j,load,speed,mode,push){
 let air=sin(PI*j)**1.4,kick=smooth((j-.185)/.59),sway=sin(2.6*t),tuck=cl(.34+.2*sin(t*1.9)+.25*abs(lean)+load+.15*speed)
 let lift=.118+h
 truck.position.set(0,lift-.167*air,0);truck.rotation.set(.189*air*sin(tau*j),mode===2?tau*kick:0,-lean*.112+(mode===1?tau*kick:0),'YXZ')
 for(let wheel of wheelsG)wheel.rotation.x=-t*433
 let high=.816-.216*tuck-.151*air-.061*push
 chest.position.set(-.012+lean*.218,high+lift,-.021+.025*sway-.045*push)
 chest.rotation.set(-.41-.442*tuck-.114*air,.79+lean*.37+.102*sway-.37*push,-.24*lean-.13,'YXZ')
 skull.rotation.set(.096+.22*tuck+.052*air,-.69-.39*lean-.12*sway+.31*push,.066*lean+.081)
 for(let {s,upper,lower,shoe} of legs){
 let back=s==-1?push:0
 let toe=V(.025-back*.286,.114+lift-.08*air-.135*back+.031*back*cos(PI*t*2),-.313*s-.048*air*s+.032*back)
 toe.z+=back*.38*sin((t-(t<10?4.31:36.15))*4.1)
 toe.y=max(.112,toe.y)
 let start=chest.position.clone().add(V(.048*s,0,-.113*s))
 solve(upper,lower,start,toe,V(-1,.03,-.38*s),.445)
 shoe.position.copy(toe);shoe.rotation.set(-.12*air+.14*back,(1.365-.236*s)*(1-.82*back),-.07*lean+.119*air*s,'YXZ')
 }
 for(let {s,arm,fore} of arms){
 let start=V(.231*s,.492,0).applyQuaternion(chest.quaternion).add(chest.position)
 let target=V(-.084+.25*s+.326*lean+.091*sin(t*2.7+s)+s*air*.15,-.346+.21*abs(lean)+.269*air+.13*lean*s+.05*sin(3.1*t+s),-.32*s-.14*s*air+.148*tuck+.231*push*s).add(start)
 solve(arm,fore,start,target,V(.54*s,.08,1),.309)
 }
 let anchor=V(.055,.614,.123).applyQuaternion(chest.quaternion).add(chest.position)
 for(let k=0;k<2;k++)clothWind(t,k,anchor.x,anchor.y,anchor.z,lean)
}
