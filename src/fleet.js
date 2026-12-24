// Kestrel / courier escort. Nose is -Z. Wings and dorsal fins are lofted solids.
const exhaustMap=gradient('255,192,109',.87)
const titanium=new T.MeshStandardMaterial({color:0x92867c,roughness:.29,metalness:.48})
const icePaint=new T.MeshStandardMaterial({color:0xe0d4b8,roughness:.3,metalness:.21})
const aft=lit(0xfff0cc),burn=lit(0xe3984b)
function kestrel(index){
 let vehicle=G(scene),hull=G(vehicle),jets=[],tips=[]
 let paint=index===0?0xa1371d:index===1?0x5e624f:0xd89635
 function plate(parent,outline,z,thick,paint){
 let shape=new T.Shape()
 outline.forEach(([x,y],i)=>i?shape.lineTo(x*(parent.userData.side||1),y):shape.moveTo(x*(parent.userData.side||1),y))
 shape.closePath()
 let geo=new T.ExtrudeGeometry(shape,{depth:thick,bevelEnabled:false})
 M(parent,geo,paint,0,0,z)
 }
 S(hull,slate,0,0,3.015,.82,.59,.56)
 for(let j=0;j<4;j++)B(hull,j%2?paint:ink,0,-.116+j*.074,3.263,.396,.037,.061)
 R(hull,iron,0,-.447,.15,.55,.233,3.25)
 for(let s of both){
  for(let n=0;n<6;n++)B(hull,titanium,s*.293,-.433,n*.416-.9,.078,.115,.265)
  R(hull,paint,s*.758,-.474,.442,.14,.12,2.7)
  R(hull,ink,s*2.15,-.118,1.14,.12,.19,1.87)
  R(hull,icePaint,s*2.15,-.157,1.11,.22,.11,.84)
  B(hull,burn,s*2.15,-.114,2.072,.083,.073,.043)
 }
 let sections=[[-4.5,.025,.02],[-3.13,.37,.31],[-2.15,.56,.45],[-1.35,.72,.48],[.2,.84,.59],[2.25,.78,.42],[3.1,.38,.27]]
 let points=[],idx=[]
 sections.forEach(([z,w,h],j)=>{
 for(let i=0;i<16;i++){
 let a=i*tau/16
 points.push(w*cos(a),h*sin(a),z)
 let k=16*j+i,l=j*16+(i+1)%16
 if(j)idx.push(k-16,l-16,k,k,l-16,l)
 }
 })
 let geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(points,3));geo.setIndex(idx);geo.computeVertexNormals()
 let metal=icePaint.clone();metal.side=T.DoubleSide
 M(hull,geo,metal,0,0,0)
 S(hull,ink,0,.369,-1.98,.96,.93,2.4)
 S(hull,0x4b5c60,0,.447,-1.97,.83,.851,2.15)
 for(let z of [-2.59,-1.44])O(hull,slate,0,.36,z,.79,.91,.93)
 R(hull,ink,0,.43,.62,.48,.17,2.45)
 for(let i=0;i<8;i++)B(hull,titanium,0,.537,.07+i*.19,.45,.042,.054)
 for(let s of both){
 let wing=G(hull);wing.userData.side=s;wing.rotation.x=PI*.5
 plate(wing,[[.54,-2.1],[1.33,-.74],[4.03,1.53],[4.17,2.07],[2.77,1.85],[1.37,2.18],[.46,2.01]],-.06,.14,icePaint)
 plate(wing,[[.72,-1.64],[3.94,1.39],[4,1.68],[2.06,.31]],-.082,.185,ink)
 plate(wing,[[2.4,.51],[4.07,1.57],[4.15,2.08],[3.52,1.96]],-.104,.203,paint)
 plate(wing,[[1.22,1.07],[3.39,1.5],[3.5,1.87],[1.26,2.01]],-.09,.21,slate)
 plate(wing,[[.36,1.49],[2.56,2.69],[2.74,3.31],[.6,3.04]],-.177,.185,paint)
 let rudder=G(hull,s*.77,.27,1.55)
 rudder.rotation.set(0,-PI*.5,-s*.43,'ZXY')
 plate(rudder,[[-.78,0],[.74,1.32],[1.39,1.43],[1.2,.41],[1.51,0]],-.05,.105,C)
 plate(rudder,[[.46,1.06],[.77,1.34],[1.39,1.44],[1.34,1.16]],-.069,.14,paint)
 for(let j=0;j<3;j++)B(rudder,j==1?paint:cream,.87-j*.19,.65,0,.1,.38,.145).rotation.z=.62
 for(let j=0;j<7;j++)B(hull,titanium,1.59*s,.12,.16+.15*j,.28,.035,.057)
 let pod=G(hull,.81*s,-.035,.85)
 for(let [m,r,z,d] of [[slate,1.03,-.21,3.54],[ink,.94,-2.01,.22],[paint,1.08,-1.54,.22],[titanium,1.04,1.54,.55],[ink,.9,1.88,.34],[burn,.76,2.054,.058],[aft,.56,2.09,.05]]){
 Y(pod,m,0,0,z,r,d,r).rotation.x=PI/2
 }
 for(let i=0;i<18;i++){
 let a=tau*i/18
 B(pod,i%2?titanium:C,.49*sin(a),.49*cos(a),1.81,.131,.079,.52).rotation.z=-a
 }
 O(pod,bronze,0,0,2.044,.89,.89,1.2)
 S(hull,s<0?aft:bronze,4.07*s,0,1.88,.12,.16,.42)
 let plume=G(vehicle,.81*s,-.035,2.95)
 M(plume,cone,new T.MeshBasicMaterial({color:0xffcf9a,transparent:true,opacity:.17,blending:T.AdditiveBlending,depthWrite:false}),0,0,1,.65,2.1,.65).rotation.x=PI/2
 M(plume,cone,aft,0,0,.46,.39,1,.39).rotation.x=PI/2
 M(plume,plane,new T.MeshBasicMaterial({map:exhaustMap,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),0,0,.15,1.67,1.67,1)
 jets.push(plume)
 // Tapered wing root fillets, auxiliary tanks, service hatches and dust shields.
 let tank=G(hull,1.81*s,-.22,.93)
 S(tank,icePaint,0,0,.01,.371,.36,2.38)
 for(let z of [.16,.24,.31])Y(tank,paint,0,0,z,.368,.042,.368).rotation.x=PI/2
 B(tank,iron,0,-.116,.24,.056,.159,.74)
 for(let j=0;j<5;j++)B(hull,iron,s*(1.55+.265*j),-.112,1.73,.019,.012,.36)
 for(let j=0;j<7;j++){
 let a=j*PI/6
 B(hull,icePaint,.79*s+.505*cos(a),.504*sin(a)-.02,.16,.154,.082,2.75).rotation.z=a-PI/2
 }
 for(let z of [-1.17,-.55,.65,1.26]){
 O(hull,iron,s*.81,-.035,z,1.062,1.062,.54)
 }
 let number=tex(384,144,g=>{
 g.fillStyle='#efe3c9';g.fillRect(0,0,384,144);g.fillStyle='#342c1d';g.font='900 110px Arial';g.fillText('R / 0'+(index+1),22,112)
 })
 let st=new T.MeshStandardMaterial({map:number,roughness:.7,side:T.DoubleSide})
 let label=M(hull,plane,st,s*1.336,-.01,-.44,1.01,.36,1);label.rotation.y=s*PI/2
 for(let k=0;k<3;k++){
 let a=G(hull,s*(2.45+k*.23),.02,1.36+k*.14)
 B(a,k===1?paint:icePaint,0,0,0,.12,.258,.61).rotation.y=-s*.32
 }
 }
 // Canopy hoops and a vented engine cover align with the survey spine.
 for(let k=0;k<5;k++)R(hull,k%2?paint:iron,0,.608,.4+k*.235,.56,.14,.12)
 R(hull,paint,0,.724,1.63,.118,.24,.875)
 for(let s of both)rod(hull,iron,0,.68,-2.61,s*.396,.53,-1.44,.038)
 Y(hull,iron,0,0,-4.49,.044,.74,.044).rotation.x=PI/2
 for(let s of both){
 let panel=G(hull)
 for(let rect of [[.32,1.1,.37],[.28,1.7,.58],[.37,.14,.56]]){
 let [w,z,l]=rect
 R(panel,titanium,.34*s,-.543,z,w,.045,l)
 R(panel,iron,.34*s,-.574,z,w*.84,.034,l*.84)
 for(let j=0;j<4;j++)B(panel,icePaint,.34*s,-.597,z+(j-1.5)*l*.185,w*.81,.017,l*.081)
 }
 for(let n=0;n<10;n++){
 let a=n*.35+PI
 B(panel,titanium,.81*s+.512*sin(a),-.036+.517*cos(a),1.81,.105,.052,.77).rotation.z=-a
 }
 for(let j=0;j<6;j++){
 let l=.71-.066*j,x=(2.23+.259*j)*s
 B(hull,iron,x,-.105,1.31+.087*j,.014,.028,l)
 for(let z of both)S(hull,bronze,x,-.126,1.31+.087*j+z*l*.31,.039)
 }
 for(let j=0;j<8;j++){
 let k=.9+j*.102
 rod(hull,k%2?iron:titanium,s*k,-.236,-.95,s*(k+.67),-.166,.76,.019)
 }
 R(hull,iron,1.41*s,-.18,.66,.17,.265,1.33)
 Y(hull,paint,s*1.41,-.285,.42,.19,1.51,.19).rotation.x=PI/2
 S(hull,nickel,s*1.41,-.285,-.365,.197,.181,.22)
 }
 pack(hull)
 hull.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
 return {vehicle,jets,index}
}
const squad=[0,1,2].map(kestrel)
const sorties=[3.04,17.95,34.41,47.87]
function flightPoint(k,i,u){
 let side=(i===1?-1:1)*(k%2?1:-1)
 let D=(sorties[k]+i*.47)*20+u*41.7+4.4
 let x=pathX(D)+side*(3.31+i*.76+1.19*sin(1.38*u+i))
 let y=ridge(D)+5.48+.85*cos(u*1.83+i)+i*1.12
 if(k==1)y+=2.2
 let run=smooth((u-1.11)/2.54)
 y+=run*47
 if(k===0||k===3)y-=run*45*(1-smooth((D-(k?1038:170))/55))
 if(k===1)y+=14*smooth((u-.62)/1.8)
 return V(x,y,-D)
}
function escort(t){
 for(let {vehicle,jets,index:i} of squad){
 let k=sorties.findIndex(z=>t<z+4.93)
 let u=t-sorties[k]-i*.47
 vehicle.visible=k!==-1&&u>-1.19&&u<3.96&&!(i==2&&(k===0||k===3))
 if(!vehicle.visible)continue
 let P=flightPoint(k,i,u),T=flightPoint(k,i,u+.02).sub(flightPoint(k,i,u-.02)).normalize()
 vehicle.position.copy(P)
 let bank=(i===1?-1:1)*(k%2?1:-1)*(.43*cos(u*2.15+i)+.09)
 vehicle.rotation.set(Math.asin(T.y),Math.atan2(-T.x,-T.z),bank,'YXZ')
 let scale=(i?.86:1.04)*(1-smooth((u-2.95)/.96))
 vehicle.scale.setScalar(scale)
 for(let a of jets)a.scale.z=.91+.105*sin(22*t+i)
 }
}

// Thermal columns lift the scavengers above the pass.
const gliders=[]
let pinion=new T.Shape()
pinion.moveTo(.01,0);pinion.quadraticCurveTo(.4,.19,.88,.14)
for(let j=0;j<5;j++){pinion.lineTo(1.23-.05*j,.128-j*.077);pinion.lineTo(.88-.061*j,.083-j*.055)}
pinion.lineTo(.28,-.178);pinion.lineTo(0,-.074)
let feather=new T.ShapeGeometry(pinion)
for(let [z,x,n] of [[191,-7,7],[443,27,5],[652,-15,6],[847,0,9],[1049,9,6]]){
 for(let k=0;k<n;k++){
 let animal=G(scene),sails=[]
 let brown=new T.MeshStandardMaterial({color:0x322319,roughness:.87,side:T.DoubleSide})
 S(animal,brown,0,0,0,.165,.137,.61)
 S(animal,0xd4b681,0,.021,-.251,.127,.116,.166)
 for(let s of both){let a=G(animal);a.scale.x=s;let b=M(a,feather,brown,0,0,-.09);b.rotation.x=-PI*.5;sails.push(a)}
 gliders.push({animal,z,x,k,sails})
 }}
function kites(D,t){
 for(let {animal,z,x,k,sails} of gliders){
 animal.visible=z>D-41&&z<D+227
 if(!animal.visible)continue
 let a=.39*t+k*2.39,r=10+k*1.38
 animal.position.set(pathX(z)+x+sin(a)*r,ridge(z)+12+k*1.78+sin(a*1.31),-z+cos(a)*r)
 animal.rotation.set(.035*sin(a),a-PI/2,-.33,'YXZ')
 for(let j=0;j<2;j++)sails[j].rotation.z=(j?1:-1)*(.13+.29*sin(t*7+k)*sin(a*2)**6)
 }
}
