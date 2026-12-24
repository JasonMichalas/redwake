// The swallowed road. Local +Z points back to the jaws. Flex the lumen with
// a pressure wave, then pull the lips apart around the same moving rider.
const belly=G(scene),canal=G(belly)
belly.visible=false
const gutU={clock:{value:0},cursor:{value:0},lightOut:{value:0},mixInside:{value:0},foamAt:{value:0},vein:{value:maps[2]},grain:{value:maps[3]},grain2:{value:maps[10]}}
const gutCommon=`
uniform float clock,cursor,lightOut,mixInside,foamAt;
uniform sampler2D vein,grain,grain2,webbing;
varying vec3 vLocal;
varying vec2 vST;
varying float vShade;varying vec3 vBend;
float ease(float x){x=clamp(x,0.,1.);return x*x*(3.-2.*x);}
float sq(float a){return a*a;}
float billow(float a,float s){
 return .19*sin(3.*a-.41*s)+.17*cos(a*7.+s*.44)+.15*sin(9.*a-.3*s)+.086*sin(a*22.+s*.57);
}
float swell(float s){return .5+.5*cos(s*.224-clock*3.4+sin(.39*s));}
float centre(float s){return 1.84*sin(.111*s)*sin(.046*s)+.42*cos(s*.28);}
float wall(float a,float s){
 float h=s*.966+billow(a,s)+.21*sin(2.*a+clock*.8)+.31*cos(4.*a+s*.16);
 return .5+.5*cos(h*1.59);
}
float flow(float s,float a){
 return (.18+.82*pow(wall(a,s),.43))*(.96+.16*cos(.23*s+a*2.));
}
`
const gutLight=`
vec3 relief(vec2 st,vec3 p,float power){
 vec3 n=normalize(cross(dFdx(p),dFdy(p)));
 vec3 tangent=normalize(dFdx(p)+vec3(1e-6));
 vec3 bitan=normalize(cross(n,tangent));
 vec2 map=texture2D(grain,st).rg-.5;
 vec2 small=texture2D(grain2,st*3.).rg-.5;
 return normalize(n+(tangent*(map.x+small.y*.39)+bitan*(map.y+small.x*.39))*power);
}
float caustic(vec2 uv) {
 float q=0.;
 for(int i=1;i<=3;i++){
  uv+=.51*cos(uv.yx*1.51+vec2(.72,-.51)*clock+float(i));
  q+=abs(sin(uv.x+.31*clock)+cos(uv.y-.44*clock));
 }
 return pow(clamp(1.0-q*.29,0.,1.),4.);
}
vec3 fogOrgan(vec3 c,vec3 p){
 float farV=ease((-p.z-6.)/34.);
 vec3 haze=mix(vec3(.024,.004,.012),vec3(.24,.055,.022),swell(cursor)*.34);
 float iris=lightOut*ease(-p.z/10.);
 return mix(c,mix(haze,vec3(1.8,.85,.39),iris),farV*.87);
}`
const lumenMat=new T.ShaderMaterial({uniforms:gutU,side:T.DoubleSide,vertexShader:gutCommon+`
void main(){
 float a=uv.x*6.2831853;
 float s=uv.y*138.;
 float z=cursor-s;
 float band=flow(s,a);
 float per=swell(s);
 float cavity=sin(s*.161+.3)*.74+.25*cos(s*.38);
 float soft=ease(s/9.)*ease((138.-s)/13.);
 float r=7.52+soft*(cavity*.55+billow(a,s)*.6-per*.74-band*.72+.12*sin(31.*a+s))+(.53*band-.14)*(1.-soft);
 float b=(centre(s)-centre(cursor))*.56;
 float y=3.12+cos(a)*(r*.86+.43*sin(s*.088)*soft);
 float tilt=clamp((flow(s+.055,a)-flow(s-.055,a))/.11,-1.,1.);
 vBend=normalize(vec3(-sin(a),-cos(a),.89*tilt));
 vLocal=vec3(sin(a)*r*1.15+b,y,z);vShade=band;
 vST=vec2(uv.x*7.,s*.133);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(vLocal-vec3(0.,0.,cursor),1.);
}`,fragmentShader:gutCommon+gutLight+`
void main(){
 vec3 p=vLocal;
 vec3 viewDir=normalize(vec3(foamAt,1.56,3.54)-p);
 float s=cursor-p.z;
 vec2 st=vST+vec2(.032*sin(s*.51),.019*cos(vST.x*11.+clock*.56));
 vec3 fibers=texture2D(vein,st*vec2(1.01,2.4)).rgb;
 vec2 marbling=texture2D(grain,st*.35+clock*.0042).rg;
 float wrinkles=texture2D(vein,st*vec2(6.6,1.42)+marbling*.43).r;
 float capillary=texture2D(webbing,st*.83+.017*marbling+.013*wrinkles).r;
 float tide=swell(s);
 vec2 dn=texture2D(grain,st*vec2(1.33,.81)).rg-.5;
 vec3 db=normalize(vBend+vec3(dn,.06*cos(s*.85))*.71);
 vec3 n=normalize(db+normalize(vec3(-p.x,3.-p.y,0.))*.46);

 float edge=pow(1.-clamp(dot(n,viewDir),0.,1.),4.);
 float ao=clamp(vShade*1.04,.02,1.);
 vec3 blood=mix(vec3(.108,.007,.023),vec3(.44,.082,.043),ao);
 blood=mix(blood,vec3(.65,.245,.14),tide*.35);
 blood*=.58+1.4*wrinkles+1.69*fibers.r-.95*capillary;
 float band=pow(.5+.5*sin(p.z*.41-.5*clock+1.65),3.);
 vec3 lamp=vec3(.4*sin(.31*s),6.4+sin(.93*s),-7.+3.*sin(clock));
 vec3 ray=lamp-p;
 vec3 lightDir=normalize(ray);
 float key=max(0.,dot(n,lightDir));
 float rough=.068+.21*wrinkles+.072*(1.-vShade);
 float spec=pow(max(0.,dot(normalize(lightDir+viewDir),n)),14./max(.05,rough));
 float back=pow(max(0.,dot(-viewDir,lightDir)),4.);
 float glow=.095+band*.53+.36*exp(-abs(p.z+11.)*.09);
 vec3 pool=vec3(.058,.383,.091)*(1.+2.8*caustic(vec2(p.x+s*.3,p.z+p.y)*1.44));
 float height=1.-smoothstep(.15,4.35,p.y);
 vec3 base=blood*(.21+glow*.92+key*.55)*(.42+.62*ao);
 base+=vec3(.62,.094,.035)*(.21+.41*band)*clamp(tide*ao+.3*back,0.,1.);
 base+=vec3(1.,.76,.49)*(spec*3.4+edge*.08)*(.23+.91*glow);
 base+=pool*(.11+.69*height)*height*(.45+.84*ao);
 base+=vec3(.11,.35,.052)*pow(max(0.,dot(n,normalize(vec3(-p.x*.24,-2.3,-1.7)+viewDir*2.96))),44.);
 base+=lightOut*vec3(1.3,.51,.18)*(.1+edge+spec)*ease((s-103.)/36.);
 base*=vec3(.185,.13,.208);
 base*=.2+ao*.76;
 float smallWet=pow(max(0.,dot(normalize(lightDir+viewDir),db)),33.);
 base+=vec3(.15,.077,.043)*smallWet;
 base+=vec3(.017,.13,.071)*pow(marbling.g*.93,3.)*height;
 base+=vec3(.046,.029,.028)*spec*.75;
 base+=vec3(.024,.146,.069)*pow(1.-vShade,3.)*height;
 base+=vec3(.24,.046,.017)*capillary*band*.135;
 gl_FragColor=vec4(fogOrgan(base,p),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`})
const tubeWall=M(canal,new T.PlaneGeometry(1,1,onChip?128:224,onChip?620:1160),lumenMat)
tubeWall.frustumCulled=false
// Flexible green film, warped reflections, specular bubbles, the board's wake.
// The wake is coupled to the contact patch. The mirror only runs in this chamber.
const acid=new Reflector(new T.PlaneGeometry(1,1,onChip?92:152,onChip?408:616),{textureWidth:video?1280:onChip?512:768,textureHeight:video?720:onChip?288:432,clipBias:.001,multisample:0})
acid.rotation.x=-PI/2;canal.add(acid)
acid.frustumCulled=false
const acidMat=acid.material
Object.assign(acidMat.uniforms,gutU,{planing:{value:1},steer:{value:0},impulse:{value:0}})
const seaCommon=gutCommon+`
uniform float planing,steer,impulse;
varying vec4 vMirror;
vec2 offset(vec2 pos){
 float z=pos.y;
 return vec2(pos.x-foamAt+steer*z*.16,z);
}
float heel(vec2 p){
 return abs(p.x)-.115-max(0.,p.y+.26)*.405;
}
float wake(vec2 p){
 return planing*ease((p.y+.33)*2.65)*exp(-abs(heel(p))*5.)*(1.-ease(p.y*.16));
}`
acidMat.vertexShader=seaCommon+`
uniform mat4 textureMatrix;
void main(){
 float s=uv.y*141.-3.,x=(uv.x-.5)*mix(13.67,22.,ease(s/10.)*ease((138.-s)/10.)),z=cursor-s;
 vec2 p=offset(vec2(x,z));
 float l=ease((abs(p.x)-.18)/3.);
 float wave=.061*sin(1.61*s+clock*2.7+.83*x)+.126*cos(.94*s-clock*1.68+x*2.)+.057*sin(s*3.1-x)*cos(x*4.86+.92*clock);
 float y=.049+(l+.086)*wave-7.9*(1.-ease((cursor+28.)/17.));
 y+=.147*wake(p)*(.87+.22*sin(14.*x+5.*clock));
 y+=.035*sin(s*.71+clock*4.)*ease(abs(z)/1.8);y-=6.9*(1.-ease((s+3.)/3.5))+.31*(1.-ease((138.-s)/2.5));
 vLocal=vec3(x,y,z);vST=vec2(x,s);vShade=l;
 vec4 q=vec4(x,s,y,1.);
 vMirror=textureMatrix*q;
 gl_Position=projectionMatrix*modelViewMatrix*q;
}`
acidMat.fragmentShader=seaCommon+gutLight+`
uniform sampler2D tDiffuse;
void main(){
 vec3 p=vLocal;
 vec2 uvp=vST;
 float s=uvp.y;
 vec3 V=normalize(vec3(foamAt,1.56,3.8)-p);
 vec2 f1=texture2D(grain,uvp*vec2(.123,.071)+vec2(.061,.098)*clock).rg-.5;
 vec2 f2=texture2D(grain2,uvp*vec2(.283,.211)-vec2(.012,.29)*clock).rg-.5;
 float wave=sin(s*2.12+2.7*clock-p.x*1.27)+cos(p.x*4.5-2.1*clock+s*2.2);
 vec2 q=offset(p.xz);
 float f=heel(q),vw=wake(q);
 float behind=ease((p.z+.27)*3.);
 float track=abs(q.x);
 float foamBand=abs(f);
 float ripple=sin(f*21.+5.*clock)*exp(-foamBand*1.86)*behind;
 vec2 slope=f1*.25+f2*.19+.043*vec2(wave,cos(wave))+.076*vec2(ripple,-ripple);
 slope+=vec2(.046*cos(.8*s+p.x*2.16+clock),.054*sin(s*1.61-clock*1.27));
 vec3 n=normalize(vec3(slope.x,1.,slope.y));
 float nv=max(0.,dot(n,V)),fres=.035+.965*pow(1.-nv,4.62);
 vec3 ref=reflect(-V,n);
 vec2 current=uvp*.81+slope*1.32+vec2(.0,clock*.51);
 float beams=caustic(current*1.8);
 float body=texture2D(vein,current*.17).r;
 float froth=texture2D(vein,current*.73+f1*.25).r;
 float a=.5+.5*sin(.83*s-1.11*p.x+.26*wave+clock);
 vec3 deep=mix(vec3(.0009,.019,.009),vec3(.004,.099,.026),a*.41+.43*vShade);
 vec3 scatter=vec3(.041,.37,.097)*(beams*.63+body*.34+.017*wave);
 vec2 loc=vMirror.xy/vMirror.w;
 vec3 r=texture2D(tDiffuse,clamp(loc+.119*slope+.02*vw,.004,.996)).rgb;
 vec3 surface=mix(deep+scatter,min(vec3(3.),r)*vec3(.28,.65,.42),clamp(.19+fres*.73,.0,.87));
 float light=pow(max(0.,dot(ref,normalize(vec3(.28,.29,-1.)))),207.)+pow(max(0.,dot(ref,normalize(vec3(-.25,.25,-1.)))),88.);
 surface+=light*vec3(.48,.75,.49)*(.35+lightOut*.65);
 surface+=vec3(.33,.56,.47)*pow(max(0.,ref.y),34.);
 surface+=vec3(.028,.114,.044)*pow(clamp(.58+.42*wave,0.,1.),4.)*.23;
 float contact=exp(-sq(p.z*1.21)-sq(track*2.58));
 surface*=1.-.6*contact*planing;
 float crest=foamBand+.12*(f1.x+f2.y)+.076*sin(7.*p.z+6.*clock);
 float lace=1.-smoothstep(.008,.102+.043*behind,crest+froth*.051+.09*f2.r);
 float tail=behind*(1.-smoothstep(.0,.29,track))*.46;
 float churn=planing*behind*(lace*.81+tail*.42+vw*.71)*(1.37+3.*froth);
 float flash=exp(-sq((length(p.xz)-.37-impulse*.69)*7.))*impulse;
 float splash=clamp(smoothstep(.35,1.32,churn+froth*.5)+flash,.0,1.);
 surface=mix(surface,vec3(.54,.91,.64)*(.32+1.72*froth),splash);
 surface+=vec3(.026,.13,.048)*exp(-abs(crest)*1.3)*behind*planing;
 gl_FragColor=vec4(fogOrgan(surface,p),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
// Two sheets of broken spray. Each edge of a strip has its own travel time and height.
const flumes=[]
for(let side of both){
 let sheet=new T.ShaderMaterial({uniforms:acidMat.uniforms,side:T.DoubleSide,transparent:true,depthWrite:false,vertexShader:`
 uniform float clock,steer,planing,impulse,foamAt;
 varying vec2 ts;
 void main(){
  float u=uv.x,k=uv.y,side=`+side+`.;
  float a=3.14159*u,burst=sin(a)*(.79+.31*sin(u*16.1+clock*13.+side*5.)+.13*cos(u*49.7-clock*11.));
  float power=planing*clamp(1.+impulse*.72-steer*side*.38,.1,1.89);
  float z=-.21+u*2.55;
  float r=.115+u*(.65+.78*k)+.106*burst*k;
  float y=.047+k*burst*power*(.61-.25*u);
  vec3 p=vec3(foamAt+r*side-z*steer*.16,y,z);
  ts=uv;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,fragmentShader:`
 varying vec2 ts;
 uniform float clock,planing;
 uniform sampler2D grain,vein;
 void main(){
  vec2 uv=ts*vec2(1.88,.8)-vec2(clock*1.4,clock*.43);
  vec2 curl=texture2D(grain,uv*.63).rg-.5;
  float f=texture2D(vein,uv+curl*.32).r;
  float e=clamp(.24+f*2.6+.41*curl.r,0.,1.);
  float a=(1.-ts.y*.92)*sin(ts.x*3.14159)*planing;
  a*=smoothstep(.03,.35,e-.41*ts.y);
  gl_FragColor=vec4(mix(vec3(.31,.72,.51),vec3(.93,1.,.85),e),.87*a);
 }`})
 let o=M(belly,new T.PlaneGeometry(1,1,65,10),sheet)
 o.renderOrder=75;o.frustumCulled=false;flumes.push(o)
}
const spray=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({transparent:true,opacity:.81,depthWrite:false}),onChip?302:728)
spray.frustumCulled=false;belly.add(spray)
for(let i=0;i<spray.count;i++)spray.setColorAt(i,new T.Color([0xd7ffdd,0x68cf94,0x9fe5ca,0xecfff5,0x79dfb5][i%5]))
function waterline(s,clock,xx,yy){
 const pop=sin(PI*smooth((j-.91)/.09))*.55
 const force=pulse(s,-1,134,3)*(1.-smooth((h+yy-.04)/.28))
 const boost=cl(load*.93+pop)
 acidMat.uniforms.planing.value=force
 acidMat.uniforms.steer.value=lean
 acidMat.uniforms.impulse.value=boost
 acid.visible=s<144
 spray.visible=force>.015
 for(let strip of flumes)strip.visible=spray.visible
 if(!spray.visible)return
 for(let i=0;i<spray.count;i++){
   let k=(i*.618034+clock*(2.76+.49*(i%7)))%1,side=i%2?1:-1
   let size=(.0039+.019*(i*.4315%1)**3)*sin(k*PI)**.56*force
   let reach=i*.7562734%1
   let z=(i%3===0?-.3:.23)+k*(1.71+1.61*(i*.364%1))
   let p=4*k*(1.-k)
   let r=(.115+k*(.67+reach*.974)),y=(.072+.65*(i*.7512%1)**3)*p
   bead.position.set(xx+r*side-z*.16*lean,.058+y*force*(1.+boost*.87-side*lean*.48),z)
   bead.rotation.set(-1.2+k*2,side*.54,side*.19)
   bead.scale.set(size*.76,size*(1.2+reach),size)
   bead.updateMatrix();spray.setMatrixAt(i,bead.matrix)
 }
 spray.instanceMatrix.needsUpdate=true
}
// Elongated crowns, overlapping lip scales, recurved bristles and tooth roots.
const honey=new T.MeshStandardMaterial({color:0xe9aa5d,map:maps[0],normalMap:maps[1],side:T.DoubleSide,roughness:.27,emissive:0x471904,emissiveIntensity:.4})
const maroon=new T.MeshStandardMaterial({map:maps[2],normalMap:maps[3],side:T.DoubleSide,color:0xbb503d,roughness:.265,emissive:0x19030a})
const skinWet=shell.clone();skinWet.roughness=.38
const valve=[]
for(let edge of [0,1]){
 const root=G(canal,0,3.12,-138*edge),flesh=G(root),teeth=G(root),caps=G(root)
 if(edge)root.rotation.y=PI
 const hideG=tubeProfile(148,130,(u,v)=>{
   const a=tau*u,s=v*6.6,[rr,ll]=rib(a,s)
   const r=(.97+rr*.26+.075*sin(s*6+.5*sin(a*7))+.22*v+.048*cos(18*a))*7.68
   return [sin(a)*r*1.11,cos(a)*r,-v*16.-.3*sin(a*10),u*14,v*8,ll*.91,ll*.56,ll*.33]
 })
 M(flesh,hideG,skinWet)
 const jawG=tubeProfile(148,66,(u,v)=>{
   const a=tau*u,k=PI*v,r=7.65+1.01*cos(k)+.18*cos(22*a)+.11*sin(12*a)
   const c=.33+.22*sin(k)+.117*cos(23*a+2.*k)
   return [sin(a)*r*1.09,cos(a)*r,1.37*sin(k)-.87*v+.21*cos(a*8),u*12,v,c*1.64,c*.32,c*.18]
 })
 M(flesh,jawG,skinWet)
 for(let row=0;row<3;row++){
  for(let i=0;i<36;i++){
   let a=tau*(i+.33*row)/36,f=G(flesh,9.52*sin(a),8.56*cos(a),.12-row*2.7)
   f.rotation.z=-a
   M(f,leatherPlate,shell,0,0,0,4.7,7.35,5.6)
   if(row===0)M(f,crest,toothMat,0,.33,.41,2.1,2.47+.61*cos(i*27),2.62).rotation.x=.94
  }
  let ct=49+row*6
  for(let i=0;i<ct;i++){
   let a=(i+.41*row)*tau/ct+.014*cos(i*62),v=cos(a)
   if(v<-.28)continue
   let root=G(teeth,(7.47+row*.14)*sin(a),(6.8+row*.19)*cos(a),.84-row*1.32+.25*cos(a*8))
   root.rotation.z=-a
   let len=(1.68+.54*sin(i*52.7+row)+(i%4?0:.78))*(1-row*.144)
   S(root,maroon,0,.024,0,1.06,1.68,1.25)
   let tooth=M(root,fang,row===2?honey:toothMat,0,-.24,0,1.82,len,1.92)
   tooth.rotation.x=2.67+.29*sin(i*36.46)
  }
 }
 show(flesh,false);show(teeth,false)
 const plug=M(caps,disc,lit(0x2c110e),0,0,-2.36,20,20,1)
 const irisBloom=M(caps,plane,new T.MeshBasicMaterial({map:gradient('255,209,111',1),transparent:true,opacity:1,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}),0,0,-3.68,34,32,1)
 valve.push({root,teeth,caps,plug,irisBloom})
}
const lime=new T.MeshStandardMaterial({color:0x99ac37,emissive:0x314d05,metalness:.18,roughness:.12})
const cyst=new T.MeshStandardMaterial({color:0xebf87e,emissive:0x859e21,roughness:.19})
const darkRoot=new T.MeshStandardMaterial({color:0x793b2d,roughness:.36,normalMap:maps[10]})
const nodes=G(canal)
function sack(x,y,z,r){
 let q=G(nodes,x,y,z)
 S(q,lime,0,0,0,r*.98,r*1.14,r*.96)
 for(let a=0;a<8;a++){
  let b=2.4*a
  S(q,a%2?lime:cyst,r*.37*cos(b),r*.35*sin(b),r*.318,.19*r,.23*r,.13*r)
 }
 S(q,lit(0xffffc6),r*.16,r*.36,r*.321,.138*r,.124*r,.08*r)
}
for(let j=0;j<82;j++){
 let z=4+j*1.57,a=cos(j*3.4),side=j%2?1:-1
 let X=side*(4.33+.36*a),k=.19+.715*(.5+.5*sin(j*549))**3
 S(nodes,maroon,X,-.2,-z,k*2.7,k*1.89,k*2.35)
 for(let i=0;i<5;i++){
  let b=j*2.56+i*1.37
  sack(X+.5*k*cos(b),.1+.63*k+.24*k*sin(b),-z+.52*k*sin(b),k*(.44+.27*cos(i)))
 }
 if(j%2===0||j%3===0){
   const f=G(nodes,side*(3.52+.64*sin(j*3.16)),7.69,-z),l=1.05+1.51*(1+sin(j*3.7356))
   let slime=tubeProfile(8,13,(u,v)=>{
    let a=u*tau,r=.39*(1-v)**6+.035+.085*v**12
    return [sin(a)*r+v*.071,-v*l,r*cos(a),u,v,1,1,1]
   })
   M(f,slime,lime)
   S(f,cyst,.071,-l,0,.18,.28,.18)
 }
}
show(nodes,false)
const floater=[]
function relic(s,x,y,roll,heading){
 let obj=G(canal,x,y,-s)
 obj.rotation.set(-.05,heading,roll,'YXZ')
 floater.push([obj,x,y,s,roll]);return obj
}
const enamel=new T.MeshStandardMaterial({color:0xc43e22,roughness:.36,metalness:.28}),oldInk=0x291e1a,patina=0x35786c
function labelPanel(parent,txt,x,y,z,w,h,bg,fg){
 let m=new T.MeshBasicMaterial({map:tex(768,192,(g,W,H)=>{
 g.fillStyle=bg;g.fillRect(0,0,W,H);g.strokeStyle=fg;g.lineWidth=7;g.strokeRect(12,12,W-24,H-24)
 g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font='900 italic 130px Arial';g.fillText(txt,W/2,H*.54,W-68)
 })})
 M(parent,plane,m,x,y,z,w,h,1)
}
// A submerged survey ship with a sheared engine and a trail of bubbles.
const wreck=relic(68,-4.45,1.26,.24,.15)
let jetClone=squad[0].vehicle.children[0].clone(true)
wreck.add(jetClone);jetClone.rotation.set(.31,1.98,-.84)
jetClone.scale.setScalar(.79)
for(let a=0;a<12;a++)S(wreck,lime,.5*sin(a*17),.25+a*.101,1.65+.44*cos(a),.15+.087*sin(a*7))
// A working vending machine in the most impractical place in the desert.
const popBox=relic(38,3.91,1.86,-.22,-.43)
R(popBox,enamel,0,0,0,2.45,4.39,1.49)
R(popBox,0xf5c898,0,.06,.705,2.27,4.08,.16)
B(popBox,oldInk,-.13,-.046,.82,1.82,2.63,.085)
labelPanel(popBox,'SODA',0,1.73,.802,2.12,.51,'#a22315','#fff4d2')
for(let r=0;r<4;r++){
 for(let i=0;i<5;i++){
  let x=-.82+i*.341,y=.99-.61*r
  let col=[0xf1a020,0x098575,0xd03122,0xc0cef3,0xe3751c][(i+r)%5]
  Y(popBox,col,x,y,.91,.253,.414,.253)
  Y(popBox,cream,x,y+.18,.91,.255,.035,.255)
  Y(popBox,0xd4c293,x,y+.22,.91,.201,.066,.201)
  Y(popBox,cream,x,y-.01,.91,.261,.067,.261)
 }
 B(popBox,0x80766b,-.13,.718-r*.61,.94,1.82,.076,.24)
}
B(popBox,oldInk,.926,.06,.82,.22,2.1,.11)
for(let l=0;l<4;l++)R(popBox,l%2?0xaac66e:cream,.92,.6-.24*l,.891,.137,.116,.032)
R(popBox,0x241d21,-.14,-1.69,.815,1.32,.37,.09)
show(popBox,false)
// It swallowed the exit sign, too.
const signpost=relic(96,4.39,1.95,-.23,-.33)
Y(signpost,0x9d8e6e,0,-1.,0,.18,4.2,.18)
R(signpost,0xefddb0,0,.71,0,3.95,1.21,.23)
labelPanel(signpost,'EXIT  ↗',0,.71,.123,3.88,1.15,'#145e4b','#fff5dc')
for(let n of both)S(signpost,0x665848,1.84*n,.71,.135,.091)
Y(signpost,0x942e14,0,-.49,0,.202,.24,.21)
show(signpost,false)
// Lost boards caught in a mat of slime and two drifting wheel-side up.
const wreckBoards=[]
const deckArt=['#d33a16','#057473','#eda727','#355180','#ee6639']
for(const [i,[s,x,y,skew,spin,roll,size]] of [[23,-2.61,.12,.064,1.12,3.2,1.27],[50,3.12,.115,.04,-1.74,2.94,1.56],[81,-3.3,.102,.127,-.79,3.261,1.43],[113,-3.73,1.92,.93,-1.4,1.51,1.82],[114,-3.18,.23,-.27,.92,3.01,1.51],[125,3.2,.23,.33,-1.66,3.1,1.41]].entries()){
 let lost=G(canal,x,y,-s)
 let clone=surf.clone(true)
 lost.add(clone)
 let ink=deckArt[i%5]
 let coat=new T.MeshStandardMaterial({roughness:.29,metalness:.27,color:ink,side:T.DoubleSide})
 clone.children[2].material=coat
 clone.children[1].material=nickel
 clone.scale.setScalar(size)
 let art=tex(640,320,(g,w,h)=>{
   g.fillStyle=ink;g.fillRect(0,0,w,h)
   g.fillStyle='#ffefb6';g.beginPath();g.arc(318,161,135,0,Math.PI*2);g.fill()
   for(let j=0;j<12;j++){g.fillStyle=ink;g.fillRect(0,j*26,640,4)}
   g.fillStyle='#161617';g.transform(1,0,-.17,1,25,0)
   g.fillRect(37,87,570,149)
   g.textAlign='center';g.fillStyle='#fff9da';g.font='900 italic 126px Arial';g.fillText(['NOVA','MESA','SOL','REDWAKE','HUSH','DUST'][i],323,207,530)
 })
 let patch=M(clone,plane,new T.MeshBasicMaterial({map:art,side:T.DoubleSide}),0,-.012,0,.538,.242,1)
 patch.rotation.set(-PI/2,-PI/2,0,'YXZ')
 lost.rotation.set(skew,spin,roll,'YXZ')
 wreckBoards.push([lost,x,y,roll,i])
}
function hoard(t){
 for(let [o,x,y,r,i] of wreckBoards){
   o.position.y=y+.054*cos(3.41*t+i)+.022*sin(4.5*t)
   o.position.x=x+.072*sin(t*3.1+i*3)
   o.rotation.z=r+.12*sin(2.42*t+i*3.8)
 }
}
// Glistening palatal villi and tubular glands. Side light picks up wet crests.
const folds=G(canal)
const hotPearl=new T.MeshStandardMaterial({color:0x9cad50,roughness:.16,emissive:0x407116,emissiveIntensity:.69,metalness:.17})
const sap=new T.MeshStandardMaterial({color:0x408025,roughness:.138,metalness:.17,emissive:0x395818,emissiveIntensity:.37,normalMap:maps[1],normalScale:new T.Vector2(.11,.07)})
const cilia=tubeProfile(9,10,(u,v)=>{
 let r=(.17-.095*v)*(1.-v**9),a=tau*u
 return [r*cos(a)+v*v*.17,v,r*sin(a)+v*.18,u,v,1,1,1]})
for(let i=0;i<42;i++){
 let s=7+i*2.99,l=i%2?1:-1,k=(.5+.5*cos(i*5451.))
 let q=G(folds,l*(4.44+.51*k),.04,-s)
 for(let b=0;b<14;b++){
  let a=b*2.399,r=.27+.51*(b*.6257%1)
  let f=G(q,cos(a)*r,-.15,sin(a)*r)
  f.rotation.set(.26*sin(4*a),a,.29*l+.26*cos(a))
  let size=.43+(1.51*k+.94)*(b*.397%1)
  M(f,cilia,b%4?maroon:sap,0,0,0,.71,size,.71)
  S(f,b%3?lime:hotPearl,.121,size*.96,size*.17,.14,.21,.157)
 }
 let j=G(folds,l*(4.9+.67*k),4.63+1.19*cos(i*1.61),-s)
 j.rotation.set(.49,-.13,l*1.27)
 for(let n=0;n<11;n++){
  let a=n*2.399,rad=(n*.1967%1)*.84,r=.21+.44*(n*.13%1)
  S(j,n%4?maroon:darkRoot,rad*sin(a),-.76,rad*cos(a),r*1.58,r*4.83,r*1.7)
  S(j,n%3?sap:hotPearl,rad*sin(a),-.46+r*1.24,rad*cos(a),r*.81,r*.86,r*.81)
 }
}
show(folds,false)
// Instanced droplets in the digestive mist and the pressure jet.
const spitMist=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:.088,metalness:.07,emissive:0x172703}),460)
spitMist.frustumCulled=false;belly.add(spitMist)
const bead=new T.Object3D()
for(let i=0;i<460;i++)spitMist.setColorAt(i,new T.Color([0x99cc32,0xdae97b,0x597523,0xf0f6b1,0x88af26][i%5]))
function jetsam(s,clock,xx,yy){
 let blast=cl((s-130)/37),energy=sin(blast*PI)**.81
 const localCamera=cam.position.clone().sub(belly.position).applyQuaternion(belly.quaternion.clone().invert());spitMist.count=blast>0&&blast<1?460:s>0&&s<138?158:0
 for(let i=0;i<spitMist.count;i++){
   let k=(i*.618034+clock*(.73+.39*(i%7)))%1,phi=i*2.39996,scale=(.013+.069*(i*.4315%1)**3)
   if(i<158&&s<138){
    let xx0=i%2?1:-1
    if(i<77){
     let a=(clock*2.2+i*.614)%1
     bead.position.set(xx+.12*xx0+xx0*a*(.68+.21*cos(phi)),.036+(.16+.27*(i*.648%1))*4*a*(1-a),.14+2.86*a)
     scale*=.18*(1-a)*(1-cl(h*3.1))
    }else{
     let m=i*.23812%1
     bead.position.set(xx0*(2.9+1.5*m)+.074*sin(phi+clock),.17+2.45*k,1.-(m*24.+s)%24.)
     scale*=sin(k*PI)
    }
   }else{
    let A=i*.12291%1, rad=(.58+4.81*A)*(.45+blast*1.63)
    let z=-6+(i*.754%1)*9.+blast*10
    bead.position.set(xx+.52+cos(phi)*rad,max(.08,yy+.54+sin(phi)*rad+blast*(1+4.*A)-blast*blast*7.8),z)
    scale*=energy*1.53
    scale*=smooth((bead.position.distanceTo(localCamera)-.74)/2.12)
   }
   bead.rotation.set(phi+clock,phi,.36)
   bead.scale.set(scale,scale*1.42,scale)
   bead.updateMatrix();spitMist.setMatrixAt(i,bead.matrix)
 }
 spitMist.instanceMatrix.needsUpdate=true
}
const outsideSun=sun.color.clone(),outsideHemi=hemi.color.clone(),outsideBounce=hemi.groundColor.clone()
const gutRed=new T.Color(0xffad6a),gLime=new T.Color(0xb7f34c),gBlue=new T.Color(0xff9f81)
const gutFog=scene.fog.color.clone(),insideFog=new T.Color(0x59232a)
function insideRide(D,clock,xx,pitch,heading){
 let live=D>=177&&D<523,depth=pulse(D,296,451,14)
 belly.visible=live;world.visible=!(D>305.65&&D<422)
 const blind=D>303&&D<438
 drifting.visible=motes.visible=scud.visible=!blind
 if(blind){for(let {animal} of gliders)animal.visible=false}
 if(D>177&&D<477&&live){
   for(let {vehicle} of squad)vehicle.visible=false
   if(D>177&&D<454)mouth.visible=body.visible=spurs.visible=plumes.visible=false
 }
 sun.color.copy(outsideSun).lerp(gutRed,depth)
 sun.intensity=4.12-depth*2.6
 hemi.color.copy(outsideHemi).lerp(gBlue,depth)
 hemi.groundColor.copy(outsideBounce).lerp(gLime,depth*.81)
 hemi.intensity=1.64+depth*.17
 scene.fog.color.copy(gutFog).lerp(insideFog,depth)
 scene.fog.density=.00437+depth*.034
 if(!live)return
 if(D>279&&D<414)for(let [o,z] of tiles){if(z>=290&&z<665)o.visible=false}
 // Slide the jaws towards the lens. Bind the entrance and exit to a continuous rail.
 let s=D-304
 if(!auto)xx*=1.-pulse(D,286,451,16)*.44
 if(s<0)s*=1+.38*smooth(-s/23)

 let hunting=pulse(D,183,300,23)

 let flight=cl((D-435)/39),arc=4*flight*(1-flight),altitude=arc*5.36
 let airHeight=altitude+.034+.006*sin(7.*clock)
 const yaw0=yaw(D),centerY=height(D,0),baseY=centerY+.025
 const riderTilt=Math.atan((height(D+1.4,0)-height(D-1.4,0))/2.8*cos(yaw0))
 const rotator=new T.Quaternion().setFromEuler(new T.Euler(riderTilt,yaw0,0,'YXZ'))
 const center=V(pathX(D),baseY,-D)
 function follow(X,Y,Z){return V(X,Y,Z).applyQuaternion(rotator).add(center)}
 belly.position.copy(center);belly.quaternion.copy(rotator)
 strike(D,s,clock)
 const open=smooth((s-103)/30)
 gutU.clock.value=clock;gutU.cursor.value=s
 gutU.mixInside.value=depth;gutU.lightOut.value=open;gutU.foamAt.value=xx
 for(let [index,{root,teeth,caps,plug,irisBloom}] of valve.entries()){
    let hinge=index?open*(1.-smooth((s-144)/16)):smooth((s+39)/33)
    root.visible=index?s>-28:s<46
    teeth.rotation.z=.046*sin(clock*3.1)+index*.3
    teeth.scale.setScalar(.75+.25*hinge)
    teeth.scale.y=.7+.3*hinge
    caps.visible=index>0
    plug.visible=false;swallow(index,index?open*(1.-smooth((s-142)/16)):smooth((s+21)/20))
    irisBloom.visible=open>0&&s<138
    irisBloom.material.opacity=.61*sin(PI*cl((s-105)/33))
 }
 // True camera motion, including a reverse angle on the ejection.
 let ride=pulse(D,277,496,28)
 let px=(xx+.054)*.998
 let landing=pulse(D,472,481,4)
 let focusY=airHeight+.965+h*.22
 const bodyAt=follow(xx,airHeight,0)
 if(!dead){
  man.position.lerp(bodyAt,ride)
  let r=new T.Quaternion().setFromEuler(new T.Euler(riderTilt+.38*arc*(1.-2.*flight)-.14*landing,heading,-.071*lean-.12*arc,'YXZ'))
  man.quaternion.slerp(r,ride)
  contact.position.lerp(follow(xx,.044,0),ride)
  if(altitude>.1)contact.visible=false
  if(ride>.1)for(let spot of spots)spot.visible=false
 }
 if(D>183&&D<518){
   let direction=.069*sin(clock*2.4)-.11*pulse(D,318,341,9)+.13*pulse(D,347,373,10)-.09*pulse(D,383,401,7)
   let wrap=auto?pulse(D,434,513,31):.27*pulse(D,434,488,20)
   let angle=direction-wrap*2.64
   let boom=3.92+.31*hunting+.38*sin(.16*D)+1.85*wrap+.47*zoom+.37*arc
   let high=1.34-.92*hunting+.68*wrap+.31*pulse(D,335,369,12)+.48*zoom
   let behind=follow(px+sin(angle)*boom,high+airHeight+.21*h+.18*sin(clock*1.6)-.12*landing,cos(angle)*boom)
   let here=follow(px*.6-.66*pulse(D,190,228,15)+.43*pulse(D,229,286,22)+.73*pulse(D,319,342,9)-.98*pulse(D,351,372,10)+.67*pulse(D,382,401,7),focusY+.78*hunting+.41*pulse(D,203,294,37)+.29*wrap,-(1.86-1.4*wrap))
   let aim=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(behind,here,V(0,1,0)))
   let a=pulse(D,183,518,24)
   cam.position.lerp(behind,a)
   cam.quaternion.slerp(aim,a)
   cam.rotateZ(.034*a*sin(D*.075)+.065*arc)
 }
 for(let [obj,jx,jy,q,r] of floater){
    obj.rotation.z=r+.074*sin(clock*2.2+q)
    obj.position.y=jy+.12*cos(clock*2.4+q)
 }
 waterline(s,clock,xx,airHeight);hoard(clock);jetsam(s,clock,xx,airHeight)
 for(let o of canal.children)if(o!==valve[0].root&&o!==valve[1].root)o.visible=s>-28&&s<144

}
// An annular valve bunches into radial folds, opening only during passage.
// The same aperture closes behind the rider in the reverse angle.
const softValves=valve.map(({root},i)=>{
 let mat=new T.MeshStandardMaterial({color:0x7d201a,normalMap:maps[3],map:maps[2],emissive:0x250609,side:T.DoubleSide,roughness:.36,vertexColors:true})
 let part=tubeProfile(120,24,(u,v)=>[0,0,0,u*6,v*2,.24+v,.07+.54*v,.06+.5*v])
 let m=M(root,part,mat,0,0,-1.55)
 m.frustumCulled=false
 let endG=G(root,0,0,-1.44)
 for(let row=0;row<2;row++)for(let j=0;j<44;j++){
  let a=(j+.5*row)*tau/44,r=3.88+1.6*row
  let spike=claw(endG,honey,a,r,.25+.43*row,.96,1.08+.31*cos(j*22),2.59)
 }
 show(endG,false)
 return {part,m,endG}
})
function swallow(index,open){
 let {part,m,endG}=softValves[index],att=part.attributes.position
 m.visible=open<.999
 endG.visible=open<.95
 endG.scale.setScalar(1+open*.84)
 endG.scale.z=1-open
 if(!m.visible)return
 for(let i=0;i<=120;i++){
  const a=i/120*tau,dx=cos(a),dy=sin(a),groove=sin(a*16+.9*sin(a*7)+t*2)
  for(let n=0;n<=24;n++){
   const k=n/24,b=smooth(k*.93),ring=.25*sin(23*k+groove)
   const r=(.002+open*8.81)*(1-k)+8.7*k+k*(1.-k)*.84*groove
   const z=-2.79*(1.-b)+k*(.47*groove+.17*cos(a*41))+ring
   att.setXYZ(i+121*n,dx*r*1.12,dy*r,z)
  }
 }
 part.computeVertexNormals();att.needsUpdate=true
}
// An organic vein network gives thickness to the translucent inner folds.
gutU.webbing={value:tex(1024,1024,(ctx,w,h)=>{
 ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);let seed=183
 function num(){seed=(seed*16807)%2147483647;return seed/2147483647}
 ctx.lineCap='round'
 function vein(x,y,a,l,k){
  for(let i=0;i<6;i++){
   let ox=x,oy=y;a+=.73*(num()-.5)
   x+=l*cos(a);y+=l*sin(a)
   for(let dx of [-w,0,w])for(let dy of [-h,0,h]){
    ctx.beginPath();ctx.moveTo(ox+dx,oy+dy);ctx.lineTo(x+dx,y+dy)
    ctx.lineWidth=k*2.15+.67;ctx.strokeStyle='#863333';ctx.stroke()
    ctx.lineWidth=k;ctx.strokeStyle='#ffe9c3';ctx.stroke()
   }
   if(k>.95&&num()>.55)vein(x,y,a+(i%2?.9:-.9),l*.58,k*.59)
  }
 }
 for(let q=0;q<15;q++)vein(num()*w,num()*h,num()*tau,30+num()*48,3.8+num()*3)
})}
gutU.webbing.value.wrapS=gutU.webbing.value.wrapT=T.RepeatWrapping

// Hunt the rider from high above the canyon before diving over the camera.
// The neck follows the jaw tangent, then bends back down behind the mesas.
const diveGeo=bulkGeo.clone(),diveSkin=M(belly,diveGeo,shell)
diveSkin.frustumCulled=false;diveSkin.castShadow=true;diveSkin.receiveShadow=true
const diveQuills=new T.InstancedMesh(crest,rootMat,28*17)
belly.add(diveQuills);diveQuills.frustumCulled=false
function strike(D,s,clock){

 let dim=smooth((D-256)/48)
 let X=mix(-24,10.38,smooth((D-186)/73))*(1-smooth((D-252)/47))
 let high=mix(-28,37,smooth((D-183)/41))*(1-smooth((D-241)/55))+3.12*smooth((D-241)/55)+6.65*pulse(D,250,296,22)
 let far=D<304?(-s)*(.71+.55*(1.-smooth(-s/45))): -s
 let nose=V(X,high,-far)
 let toward=V(-X,1.05-high,far).normalize()
 let aim=new T.Quaternion().setFromUnitVectors(axis,toward)
 aim.slerp(new T.Quaternion(),smooth((D-264)/40))
 if(D>=304)aim.identity()
 canal.rotation.setFromQuaternion(aim)
 canal.position.copy(nose).addScaledVector(V(0,3.12,0).applyQuaternion(aim),-1)
 canal.position.y+=7.5*smooth((D-443)/14)-15*smooth((D-482)/32)
 let fade=pulse(D,194,298,8)
 let roll=(.09*cos(clock*2.7)+.095*sin(clock*1.5))*fade
 canal.rotateZ(roll)
 diveSkin.visible=diveQuills.visible=D<303
 if(D>=303)return
 const g=diveGeo.attributes.position,neck=V(0,0,-1).applyQuaternion(aim)
 const curve=(m)=>{
   let a=cl(m/116),rise=smooth(a*.94)
   return nose.clone().addScaledVector(neck,m*(1-.69*rise)).add(
     V((-41+19*cos(clock*.52))*rise + 16*sin(a*7.6+clock*1.6)*sin(a*PI)**2,
      -123*rise+14.2*sin(PI*a)*sin(clock*1.05+a)*a,
      -48*rise+23*rise*sin(clock*.65)))
 }
 let orient=new T.Quaternion(),point=V()
 for(let n=0;n<=rows;n++){
  let a=n/rows,m=1+a*133,bp=curve(m),R=7.65+.74*sin(a*PI*2+clock*2)
  let d1=curve(m-.1).sub(curve(m+.1)).normalize()
  orient.setFromUnitVectors(axis,d1)
  for(let i=0;i<=around;i++){
    let idx=(n*(around+1)+i),j=idx*3
    point.set(template[j]*R*1.05,template[j+1]*R,0).applyQuaternion(orient).add(bp)
    g.setXYZ(idx,point.x,point.y,point.z)
  }
  if(n%(rows/28)===0&&n<rows)for(let k=0;k<17;k++){
   let f=k*tau/17+.016*sin(n*.12),size=R*(k%3?.26:.37)
   bead.position.set(R*1.08*sin(f),R*1.04*cos(f),0).applyQuaternion(orient).add(bp)
   bead.rotation.set(-1.01,0,-f,'ZXY');bead.quaternion.premultiply(orient)
   bead.scale.set(size*1.46,size,size)
   bead.updateMatrix();diveQuills.setMatrixAt(n/(rows/28)*17+k,bead.matrix)
  }
 }
 g.needsUpdate=true;diveGeo.computeVertexNormals();diveQuills.instanceMatrix.needsUpdate=true
}
