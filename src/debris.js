// Fall and rebuild. World metres and clip seconds use separate clocks across the checkpoint.
const rebootFx=new Audio('data:audio/mpeg;base64,__RESET__')
let elapsed=0,airborneLoss=false,sideLoss=0,lossD=0,dropTime=0,checkpoint=0,deathSpan=0
const shards=new T.InstancedMesh(cube,lit(0xffffff),292),fragment=new T.Object3D(),scatter=[]
scene.add(shards);shards.frustumCulled=false
for(let i=0;i<292;i++){
 let phi=i*2.39996,r=.35+2.56*rand()**.59
 let matColor=choose([0x473225,0x3c3530,0x7d6853,0xf7cd95,0xb9975a,0xac3221,0xd78e55,0x221b18,0xffe6bc])
 shards.setColorAt(i,new T.Color(matColor))
 scatter.push([cos(phi)*r,rand(-.71,3.8),sin(phi)*r,rand(.062,.193),rand(-.41,.4),rand(-.76,.8)])
}
let rebootMat=new T.MeshBasicMaterial({transparent:true,opacity:0,depthTest:false,depthWrite:false,fog:false,map:tex(768,144,g=>{
 g.fillStyle='#22180eef';g.beginPath();g.moveTo(6,123);g.lineTo(39,14);g.lineTo(757,14);g.lineTo(724,123);g.fill()
 g.fillStyle='#ffedc5';g.fillRect(61,16,656,5)
 g.font='900 italic 57px Arial';g.textAlign='center';g.fillText('R E B O O T',384,91)
 for(let s of [-1,1])for(let i=0;i<3;i++){g.fillStyle=i===1?'#ff634a':'#ebbc84';g.fillRect(384+s*(250+i*21),53,11,38)}
})})
let resetLabel=M(cam,plane,rebootMat,0,-.249,-1,.54,.101,1);resetLabel.renderOrder=1111
let wipeMat=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{amount:{value:0}},vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy*2.,0.,1.);}`,fragmentShader:`varying vec2 v;uniform float amount;void main(){
 vec2 tile=floor(v*vec2(64.,36.));
 float n=fract(sin(dot(tile,vec2(31.7,91.3)))*4573.);
 gl_FragColor=vec4(mix(vec3(.085,.055,.04),vec3(.76,.51,.28),smoothstep(.73,.98,n)*.72),smoothstep(n*.58,n*.58+.35,amount));
}`})
let wipe=M(cam,plane,wipeMat,0,0,-1);wipe.frustumCulled=false;wipe.renderOrder=1110
