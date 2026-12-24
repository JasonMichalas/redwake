// Saltwind look development. All surface shading is evaluated on actual geometry.
// Generate a seamless warp-and-weft texture at startup. Combine it with individual garment normals.
let fabricTile=tex(384,384,(g,w,h)=>{
 g.fillStyle='#ded8cb';g.fillRect(0,0,w,h)
 for(let i=0;i<192;i++){
 g.fillStyle=i%3?'#1e140c2c':'#72473635';g.fillRect(i*2,0,1,h)
 g.fillStyle=i%4?'#27170b34':'#bd937238';g.fillRect(0,i*2,w,1)
 }
 for(let i=0;i<750;i++){
 g.fillStyle=choose(['#ffffff32','#260c0b27','#28160215']);let y=rand(0,384)
 g.fillRect(rand(0,384),y,rand(1,8),1)
 }
})
fabricTile.wrapS=fabricTile.wrapT=T.RepeatWrapping
let sigil=tex(512,512,g=>{
 g.fillStyle='#ccaf78';g.fillRect(0,0,512,512);g.fillStyle='#613925';g.fillRect(11,11,490,490);g.fillStyle='#39281e';g.fillRect(22,22,468,468)
 g.fillStyle='#ecd6a7';g.textAlign='center';g.font='900 81px Arial';g.fillText('S A L T',256,102)
 g.beginPath();g.arc(256,279,128,0,tau);g.fillStyle='#b14820';g.fill()
 for(let n=0;n<3;n++){g.fillStyle=['#f1d8ae','#613924','#21191a'][n];g.beginPath();g.moveTo(48,279+46*n);g.quadraticCurveTo(180,116+23*n,269,270+24*n);g.quadraticCurveTo(340,342+12*n,471,194+44*n);g.lineTo(471,423);g.lineTo(48,423);g.fill()}
 g.fillStyle='#f6dcb1';g.font='900 62px Arial';g.fillText('1  /  0  7',256,471)
 for(let i=0;i<180;i++){g.fillStyle='#35271541';g.fillRect(rand(0,512),rand(0,512),rand(2,12),2)}
})
const sigMat=new T.MeshStandardMaterial({map:sigil,roughness:.79})
M(bag,plane,sigMat,0,.071,.122,.115,.115,1)
const gear=G(bag)
for(let s of both){
 let loop=G(gear,s*.151,-.016,.031)
 Y(loop,belt,0,0,0,.075,.217,.078);Y(loop,bronze,0,.113,0,.056,.031,.057)
 for(let i=0;i<5;i++)Y(loop,i==2?wax:tar,0,-.091+.039*i,0,.079,.011,.078)
 O(loop,bronze,.019*s,-.114,.012,.062,.091,.143)
 for(let j=0;j<8;j++){
 B(gear,linenM,s*.116,-.097+.009*j,.121,.0027,.0049,.003)
 B(gear,laces,s*.123,.065+.008*j,.121,.003,.004,.004)
 }
 Y(gear,bronze,s*.079,.086,.14,.012,.006,.012).rotation.x=PI/2
}
for(let j=0;j<17;j++)B(gear,laces,(j-8)*.012,-.111,.12,.007,.002,.003)
for(let j=0;j<4;j++)B(gear,bronze,-.028+j*.019,-.044,.127,.008,.047,.005).rotation.z=-.22
for(let s of both){
 let tag=G(skull,s*.114,.077,.034)
 Y(tag,wax,0,0,0,.039,.037,.039);O(tag,bronze,0,-.017,0,.029,.054,.127)
 S(skull,tar,.096*s,.122,.112,.025,.048,.03)
}
show(gear)
for(let {s,arm,fore} of arms){
 let pad=G(arm)
 M(pad,plane,sigMat,.023,-.123,.086,.081,.082,1).rotation.y=.26
 for(let j=0;j<4;j++)Y(pad,j===2?laces:belt,0,-.21+j*.012,0,.178,.006,.177)
 for(let j=0;j<3;j++)Y(fore,j==1?laces:tar,0,-.213+j*.014,0,.132,.007,.138)
 S(fore,wax,0,-.061,.042,.116,.148,.055)
 for(let k=0;k<4;k++)R(fore,wax,.012,-.329,.039-k*.024,.071,.036,.018)
 show(pad)
}
for(let {s,upper,lower,shoe} of legs){
 let trim=G(shoe)
 // Oil-tanned toe cap, stacked sole piping, lace eyelets, heel pull and contrasting stitching.
 R(trim,wax,0,-.031,.066,.132,.088,.054)
 R(trim,tar,0,-.023,.095,.044,.115,.016)
 R(trim,linenM,0,.004,.102,.03,.021,.005)
 for(let sign of both){
 for(let f=0;f<6;f++){
 S(trim,nickel,.054*sign,.036-f*.004,-.027-f*.019,.009)
 B(trim,laces,sign*.066,-.061,.052-f*.036,.004,.004,.019)
 }
 R(trim,tar,.062*sign,-.033,-.027,.017,.024,.153).rotation.x=-.19
 R(trim,linenM,.069*sign,-.039,-.042,.009,.012,.137).rotation.x=-.24
 }
 R(trim,tar,0,-.092,-.069,.133,.008,.275)
 for(let i=0;i<8;i++)B(trim,wax,0,-.097,.05-.03*i,.12,.005,.009)
 show(trim)
 for(let i=0;i<3;i++)Y(lower,i==1?laces:tar,0,-.333-.019*i,0,.159,.008,.156)
 S(lower,twill2,-.051,-.079,-.026,.117,.157,.146)
 R(upper,bronze,s*.037,-.204,.122,.031,.018,.009)
 for(let i=0;i<2;i++)R(upper,wax,s*.036,-.268+.011*i,.112,.091,.005,.005)
}
let under=G(surf)
M(under,plane,sigMat,0,-.011,0,.211,.255,1).rotation.x=PI/2
for(let s of both){
 for(let n=0;n<4;n++){
 B(under,n==1?laces:tar,s*.098,.014,(n-1.5)*.043,.05,.005,.019).rotation.y=-s*.51
 B(under,n===0?red:linenM,0,.014,s*(.181+n*.017),.238,.005,.009)
 }
 for(let z of [-.328,.328]){
 Y(under,bronze,.071*s,-.071,z,.039,.029,.039).rotation.z=PI/2
 rod(under,nickel,0,-.028,z+.026,.092*s,-.068,z,.02)
 Y(under,red,0,-.049,z,.049,.018,.049)
 }
}
show(under)
for(let i=0;i<wheelsG.length;i++){
 let wh=wheelsG[i],s=Math.sign(wh.position.x)
 Y(wh,bronze,.034*s,0,0,.038,.007,.038).rotation.z=PI/2
 O(wh,tar,s*.029,0,0,.065,.065,.082).rotation.y=PI/2
 for(let j=0;j<9;j++){let a=tau*j/9
 S(wh,iron,s*.03,.039*sin(a),.039*cos(a),.0035,.005,.005)}
}
// Wheel-level ambient occlusion follows each axle and fades off on a pop.
let footprintMat=new T.MeshBasicMaterial({map:gradient('17,10,5',1),transparent:true,opacity:.91,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})
let spots=wheelsG.map(w=>M(scene,plane,footprintMat,0,0,0,.233,.357,1))
// Apply fabric nap to all garment clones as well as their base materials.
let recipes=new Set()
man.traverse(o=>{
 if(!o.isMesh)return
 o.receiveShadow=o.castShadow=true
 let m=o.material
 if(m.normalMap!==maps[1]||recipes.has(m))return
 recipes.add(m);m.map=fabricTile;m.color.multiplyScalar(1.46);m.normalScale.set(.39,.39)
 m.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
  vec3 fibres=texture2D(map,vMapUv*1.16).rgb;
  float loose=texture2D(map,vMapUv*.11).r;
  diffuseColor.rgb*=mix(vec3(.64),fibres, .85)*(.8+.34*loose);
 `).replace('#include <opaque_fragment>',`
 float nap=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
 outgoingLight+=nap*(.052+diffuseColor.rgb*.28)*vec3(1.,.79,.52);
 #include <opaque_fragment>`)
 }
})
for(let ribbon of ribbons){
 let m=ribbon.material;m.color.setHex(0xc43119);m.normalScale.set(.13,.13)
 m.onBeforeCompile=sh=>sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',`
 vec2 co=vMapUv;
 float stitch=step(.49,fract(co.y*57.));
 float braid=smoothstep(.451,.466,abs(co.x-.5))*(1.-smoothstep(.471,.495,abs(co.x-.5)));
 float symbol=1.-smoothstep(.008,.028,abs(abs(co.y-.103)-.139*abs(co.x-.5)));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.84,.392,.115),braid*(.24+.38*stitch)+.77*symbol)*(.64+.55*texture2D(map,co*vec2(.5,2.)).r);
 `)
}

// Sunlit aeolian ripples and stratified rock. Textures carry independent macro, meso and micro frequency bands.
function appendShading(m,fragment,tag,worldPosition=false){
 let before=m.onBeforeCompile
 m.onBeforeCompile=shader=>{
 before.call(m,shader)
 if(worldPosition){
 shader.vertexShader='varying vec3 strataP;\n'+shader.vertexShader.replace('#include <project_vertex>',`
  vec4 terrainP=vec4(transformed,1.);
  #ifdef USE_INSTANCING
   terrainP=instanceMatrix*terrainP;
  #endif
  strataP=(modelMatrix*terrainP).xyz;
  #include <project_vertex>`)
 shader.fragmentShader='varying vec3 strataP;\n'+shader.fragmentShader
 }
 shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+fragment+'\n')
 }
 m.customProgramCacheKey=()=>tag
}
appendShading(stone,`
 vec3 pp=strataP*.75;
 float warp=texture2D(map,pp.xz*.08).r;
 float grit=texture2D(map,vec2(pp.x+pp.z,pp.y)*.48).g;
 float z0=pp.y+warp*1.367+.106*sin(pp.z*.53+pp.x*.28);
 float contour=sin(z0*4.4+.84*sin(z0*3.1)+.67*warp);
 float thin=sin(z0*32.+grit*4.);
 float meshMask=1.-smoothstep(.007,.14,fwidth(z0));
 float lip=1.-smoothstep(.016,.14+fwidth(z0),abs(fract(z0*.84)-.51));
 float ironOxide=smoothstep(.15,.43,warp+.095*contour);
 diffuseColor.rgb*=mix(vec3(.79,.71,.65),vec3(1.41,1.28,1.06),ironOxide);
 diffuseColor.rgb*=1.+.077*contour+.052*thin*meshMask+.39*(grit-.28)-.26*lip;
`,'ironoxide',true)
appendShading(sand,`
 float landgrain=texture2D(map,st*4.67).r;
 float shelf=smoothstep(.18,.38,texture2D(map,st*.28).g);
 float fines=.5+.5*cos(wav*1.78+2.6*sin(st.y*13.+st.x*4.));
 diffuseColor.rgb*=1.+edge*.096*(fines-.5)+.37*(landgrain-.29)+.15*(shelf-.51);
 diffuseColor.rgb+=vec3(.11,.062,.015)*smoothstep(.49,.69,landgrain)*edge;
`,'dunes')
appendShading(shell,`
 vec2 sq=vMapUv;
 float grain=texture2D(map,sq*4.2).r;
 float scaleWear=texture2D(map,sq*vec2(.72,2.38)).g;
 float microRidge=sq.x*233.+2.5*sin(sq.y*2.+3.3*grain);
 float alias=1.-smoothstep(.34,2.4,fwidth(microRidge));
 diffuseColor.rgb*=.79+grain*.46+scaleWear*.68+.105*alias*sin(microRidge);
 diffuseColor.rgb+=vec3(.055,.032,.011)*smoothstep(.32,.54,grain+.25*scaleWear);
`,'lamellate')
appendShading(toothMat,`
 float vein=texture2D(map,vMapUv*vec2(4.,.6)).r;
 diffuseColor.rgb*=mix(vec3(.325,.137,.064),vec3(1.78,1.65,1.46),smoothstep(.11,.89,vMapUv.y))*(.82+.73*vein);
`,'enamel')
// Erosion, service stitching and stamped alloy panels in object UV space.
const sheet=tex(512,512,(g,w,h)=>{
 g.fillStyle='#eee6d4';g.fillRect(0,0,w,h)
 for(let i=0;i<4;i++)for(let j=0;j<3;j++){
 let q=128*i,v=j*171
 g.strokeStyle='#61584a99';g.lineWidth=2;g.strokeRect(q+1,v+2,126,167)
 g.strokeStyle='#fffef0';g.strokeRect(q+3,v+4,123,164)
 for(let l=0;l<6;l++){
 g.fillStyle='#685345';g.fillRect(q+8+l*21,v+9,3,3);g.fillRect(q+8+l*21,v+155,3,3)
 }
 if(j===1&&i===1){g.fillStyle='#442e25';g.font='900 48px Arial';g.fillText('07',q+28,v+83)}
 if((i+j)%3===0){g.fillStyle='#6d6354';for(let k=0;k<6;k++)g.fillRect(q+21+k*14,v+37,8,36)}
 }
 for(let k=0;k<1000;k++){g.fillStyle=k%2?'#36211127':'#ffffff41';g.fillRect(rand(0,512),rand(0,512),rand(.7,11),1.4)}
})
const env=tex(512,256,(g,w,h)=>{
 let L=g.createLinearGradient(0,0,0,h)
 for(let [t,v] of [[0,'#42789b'],[.46,'#ffecbb'],[.51,'#99683e'],[.6,'#562b19'],[1,'#c8965c']])L.addColorStop(t,v)
 g.fillStyle=L;g.fillRect(0,0,w,h)
 g.fillStyle='#fffbec';g.fillRect(113,64,69,32);g.fillRect(379,85,11,12)
})
env.mapping=T.EquirectangularReflectionMapping
const hullMaterials=new Map()
for(let {vehicle} of squad)vehicle.traverse(o=>{
 if(!o.isMesh||!o.material.isMeshStandardMaterial||o.material.map)return
 let m=o.material
 if(!hullMaterials.has(m)){
 let n=m.clone()
 if(!smallGPU){n.envMap=env;n.envMapIntensity=.74}
 n.metalness=.35;n.roughness=.394
 if(o.geometry.attributes.uv){n.map=sheet;n.color.multiplyScalar(1.38)}
 hullMaterials.set(m,n)
 }
 if(o.geometry.attributes.uv)o.material=hullMaterials.get(m)
})
for(let m of [nickel,bronze])if(!smallGPU){m.envMap=env;m.envMapIntensity=1.38}
function subtle(now,D,heading,pitch,pos){
 footprintMat.opacity=.96*(1-cl(h/.19))
 man.updateMatrixWorld(true)
 for(let i=0;i<4;i++){
 let spot=spots[i];spot.visible=!dead&&h<.2
 if(!spot.visible)continue
 wheelsG[i].getWorldPosition(spot.position)
 let z=-spot.position.z,dx=spot.position.x-pathX(z)
 spot.position.y=height(z,dx)+.017+.013*rode(z)
 spot.rotation.set(pitch-PI/2,heading,0,'YXZ')
 }
}

// Inset cats' eyes sit between the two painted lines. Each casting follows local grade.
for(let D=0;D<1240;D+=80){
 let castings=G(world)
 for(let d=D+2;d<D+80;d+=8){
  if(d>288&&d<675||d>750&&d<902)continue
  let ob=G(castings,pathX(d),height(d)+.007,-d)
  ob.rotation.set(Math.atan((height(d+.3)-height(d-.3))/.6),yaw(d),0,'YXZ')
  B(ob,0x443c32,0,-.013,0,.135,.043,.178)
  B(ob,0x978161,0,.009,0,.104,.019,.083)
  B(ob,0xffb543,0,.01,.056,.091,.012,.043).rotation.x=.304
 }
 tiles.push([show(castings,false),D,88])
}
