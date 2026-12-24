import {Reflector} from 'three/examples/jsm/objects/Reflector.js'
// Linear lighting through the ACES filmic curve. The sky and UI are display-referred.
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.104
scene.fog.color.setHex(0xf6c29b)
for(let [material,slot,occlusionStrength,rough] of [[road,11,.96,.96],[sand,12,1.3,1],[stone,13,1.28,1],[shell,13,1.4,.833],[rootMat,13,1.32,.97],[bridgeMat,17,.96,.96],[scan,14,1.12,1],[hide,12,.84,.83]]){
 material.aoMap=material.roughnessMap=maps[slot]
 material.aoMapIntensity=occlusionStrength
 material.roughness=rough
}
const sourceVector=V(-47,33,-61).normalize()
function scatterThrough(m,col,mask,key){
 let hook=m.onBeforeCompile
 m.onBeforeCompile=function(shader){
  hook.call(m,shader)
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 N=normalize(normal), Veye=normalize(vViewPosition);
   vec3 sunRay=normalize(mat3(viewMatrix)*vec3(-.562,.394,-.73));
   float fres=pow(max(0.,1.-abs(dot(N,Veye))),4.);
   float wrap=clamp(.19-.81*dot(N,sunRay),.0,1.);
   float lobe=pow(max(.0,dot(-sunRay,Veye)),3.);
   float thinPart=${mask};
   // Thin-shell approximation. The lookup is masked by distance to the enamel tip or cloth hem.
   outgoingLight+=${col}*thinPart*(.68*wrap*lobe+.19*wrap+.67*fres*max(.12,dot(sunRay,N)+.42));
   #include <opaque_fragment>`)
 }
 m.customProgramCacheKey=()=>key
}
scatterThrough(toothMat,'vec3(.53,.26,.069)','smoothstep(.26,.99,vMapUv.y)','amber-enamel')
for(let r of ribbons)scatterThrough(r.material,'vec3(.64,.056,.006)','(.36+.51*pow(abs(vMapUv.x-.5)*2.,2.))','scarf-transmission')
scatterThrough(shell,'vec3(.24,.119,.052)','(.3+.59*texture2D(map,vMapUv).g)','shell-light')
for(let m of hullMaterials.values())scatterThrough(m,'vec3(.25,.263,.22)','1.','paint-film-'+m.uuid)
const brineClock={value:0},brineGroup=G(scene)
const levelY=-50.16,basinX=pathX(827),basinD=827
// Shallow mineral water where the flash flood has receded. Curved bed and a narrow salt crust.
const brineBed=new T.MeshStandardMaterial({map:maps[7],normalMap:maps[8],normalScale:new T.Vector2(.47,.47),roughnessMap:maps[12],roughness:.98,aoMap:maps[12]})
brineBed.onBeforeCompile=sh=>{
 sh.uniforms.flow=brineClock
 sh.vertexShader='varying vec3 bath;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n bath=position;')
 sh.fragmentShader='varying vec3 bath; uniform float flow;\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 float depth=-50.16-bath.y;
 float flood=smoothstep(-.04,.24,depth);
 float chalk=1.-smoothstep(.03,.24,abs(depth+.11));
 vec3 clay=diffuseColor.rgb;
 diffuseColor.rgb=mix(vec3(.32,.147,.058)+.64*clay,clay*vec3(.32,.71,.67)*exp(-depth*.57),flood)+vec3(.43,.39,.295)*chalk;
 vec2 u=bath.xz*1.93;
 vec3 e=vec3(u.x,u.y,flow*.44);
 const mat3 twist=mat3(-2.,-1.,2., 3.,-2.,1., 1.,2.,2.);
 vec3 a=e*twist*.42;
 vec3 b=a*twist*.33;
 vec3 j=b*twist*.288;
 float arcs=min(length(fract(a)-.5),min(length(fract(b)-.5),length(fract(j)-.5)));
 float shafts=pow(max(.01,arcs*1.64),5.);
 float shallow=smoothstep(.03,.34,depth)*(1.-smoothstep(.46,2.1,depth));
 diffuseColor.rgb+=vec3(.39,.54,.42)*min(1.0,shafts)*shallow;
 `)
}
let flats=grid(218,294,(i,j)=>{
 let x=basinX+(i-.5)*102,d=basinD+(j-.5)*162
 let shore=abs(x-pathX(d))+.98*sin(d*.34+x*.59)+1.4*cos(x*.5+.14*d)
 let y=levelY-1.024+.46*sin(x*.59+.37*d)+.38*cos(d*.55-x*.214)+.29*sin(x*1.67+d*.67)+1.92*smooth((shore-6.1)/21.6)
 y+=1.1*(1-pulse(d,749,899,16))
 return [x,y,-d,x*.28,d*.28]
},brineBed,brineGroup)
brineBed.side=T.DoubleSide
for(let d=765;d<896;d+=3.5)for(let s of both){
 let x=pathX(d)+s*rand(5.62,17.74),a=rand(.38,1.71)
 M(brineGroup,monolith,scan,x,levelY-.31,-d,8*a,8*a,6*a).rotation.y=rand(-PI,PI)
}
const specularPool=new Reflector(new T.PlaneGeometry(90,148),{textureWidth:video?1280:640,textureHeight:video?720:360,clipBias:.001,multisample:0})
specularPool.rotation.x=-PI/2;specularPool.position.set(basinX,levelY,-basinD);brineGroup.add(specularPool)
const mirror=specularPool.material
mirror.transparent=true;mirror.depthWrite=false;mirror.uniforms.seconds=brineClock
mirror.vertexShader='varying vec3 waterP;\n'+mirror.vertexShader.replace('vUv =','waterP=(modelMatrix*vec4(position,1.)).xyz; vUv =')
mirror.fragmentShader=`varying vec4 vUv;
varying vec3 waterP;
uniform sampler2D tDiffuse;
uniform float seconds;
void main(){
 vec2 uv=waterP.xz;
 float f=seconds;
 vec2 grad=vec2(.045*cos(uv.x*4.+uv.y*1.3+f*2.7),.059*sin(uv.y*2.9-uv.x*1.7+f*2.1));
 grad+=.029*vec2(sin(uv.y*15.-f*2.9+2.*sin(uv.x*1.43)),cos(uv.x*11.+uv.y*3.+f*2.3));
 vec3 n=normalize(vec3(grad.x,1.,grad.y));
 vec3 v=normalize(cameraPosition-waterP);
 float fres=.045+.88*pow(1.-clamp(dot(n,v),0.,1.),5.);
 vec3 r=texture2D(tDiffuse,vUv.xy/vUv.w+grad*.091).rgb;
 float spec=pow(max(0.,dot(reflect(-v,n),vec3(-.562,.394,-.73))),202.);
 vec3 body=vec3(.044,.211,.198);
 gl_FragColor=vec4(mix(body,r,.18+.78*fres)+spec*vec3(3.2,2.4,1.5),.39+.57*fres);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
function brineUpdate(time,D){
 brineGroup.visible=D>701&&D<908
 brineClock.value=time
}

// Iron oxide and the dry outer hide keep a broad highlight. Reserve gloss for wet rocks.
for(let surfMat of [stone,scan,shell]){
 const base=surfMat.onBeforeCompile,prior=surfMat.customProgramCacheKey()
 surfMat.onBeforeCompile=function(sh){
  base.call(surfMat,sh)
  sh.fragmentShader=sh.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=.49+.46*roughnessFactor;')
 }
 surfMat.customProgramCacheKey=()=>prior+'-matte'
}
for(let D=758;D<900;D+=12){
 const fittings=G(world)
 for(let s of both)for(let k=0;k<12;k+=1){
  let d=D+k
  if(d>=900||s>0&&d>800&&d<838)continue
  let x=span(d)*s,y=bed(d),p=G(fittings,pathX(d)+x,y,-d)
  p.rotation.y=yaw(d)
  if(k%2===0){
   B(p,iron,0,.03,0,.36,.078,.28)
   B(p,0xb1683e,0,.09,0,.211,.09,.2)
   for(let j of both)Y(p,0x927756,-s*.13,.081,j*.089,.047,.035,.047)
   B(p,0xefbf84,0,.338,.015,.082,.054,.21)
  }
  for(let n of [0,.5])Y(p,iron,-s*.276,-.033,n,.069,.083,.069)
 }
 tiles.push([show(fittings),D,88])
}
