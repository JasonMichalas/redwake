import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const {abs,sin,cos,sqrt,PI,min,max,exp,floor,pow}=Math,tau=2*PI,V=(...a)=>new T.Vector3(...a),cl=x=>max(0,min(1,x)),smooth=x=>cl(x)**2*(3-2*cl(x)),mix=(x,y,k)=>x+(y-x)*k
let seed=4021;const rand=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),choose=a=>a[floor(rand(0,a.length))],both=[-1,1]
const master=location.search.includes('master'),sample=location.search.includes('sample'),video=master||sample,c=document.querySelector('canvas'),renderer=new T.WebGLRenderer({canvas:c,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:sample}),scene=new T.Scene(),cam=new T.PerspectiveCamera(59,16/9,.047,1240)
// Keep the full terrain, aircraft, creature and rider meshes for both play and capture.
const filmLook=true,smallGPU=false
const gl=renderer.getContext(),model=gl.getExtension('WEBGL_debug_renderer_info')
const onChip=!video&&(/Intel|UHD|Iris|Mali|Adreno|Swiftshader/i.test(model?gl.getParameter(model.UNMASKED_RENDERER_WEBGL):'')||matchMedia('(pointer:coarse)').matches)
function resize(){let w=master?3840:innerWidth,h=master?2160:innerHeight;renderer.setPixelRatio(video?1:min(2.5,devicePixelRatio,3840/w,3840/h));renderer.setSize(w,h,false);cam.fov=w<h?82:59;cam.aspect=w/h;cam.updateProjectionMatrix()}resize();onresize=resize
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(.5,20,14),cyl=new T.CylinderGeometry(.5,.5,1,24),cone=new T.ConeGeometry(.5,1,16),ring=new T.TorusGeometry(.5,.025,7,48),soft=new RoundedBoxGeometry(1,1,1,2,.14)
const C=0x142439,ink=0x101521,teal=0x126065,gold=0x86abce,brass=0xf25927,red=0xc31c12,cream=0xffedcc,leather=0x472225,slate=0x35415a
let palette=new Map()
function mat(m){if(m.isMaterial)return m;if(!palette.has(m))palette.set(m,new T.MeshStandardMaterial({color:m,metalness:[gold,brass].includes(m)?.48:.14,roughness:.43}));return palette.get(m)}
function add(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
const G=(p,...a)=>add(p,new T.Group(),...a)
function M(p,g,m,x,y,z,w=1,h=w,d=w){let o=add(p,new T.Mesh(g,mat(m)),x,y,z);o.scale.set(w,h,d);return o}
const B=(p,...a)=>M(p,cube,...a),S=(p,...a)=>M(p,sphere,...a),Y=(p,...a)=>M(p,cyl,...a),R=(p,...a)=>M(p,soft,...a),O=(p,...a)=>M(p,ring,...a)
function rod(p,m,x,y,z,X,U,Z,w){let v=V(X-x,U-y,Z-z),o=B(p,m,(x+X)/2,(y+U)/2,(z+Z)/2,w,v.length(),w);o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o}
const whiteMats=new Map()
function pack(p){
 p.updateMatrixWorld(true)
 const inv=p.matrixWorld.clone().invert(),map=new Map()
 p.traverse(o=>{
 if(!o.isMesh)return
 let m=o.material
 const batch=!m.map&&!m.transparent&&(m.isMeshStandardMaterial||m.isMeshBasicMaterial)
 if(batch){
 const key=m.type+'/'+m.metalness+'/'+m.roughness
 if(!whiteMats.has(key)){let a=m.clone();a.color.set(0xffffff);whiteMats.set(key,a)}
 m=whiteMats.get(key)
 }
 let k=o.geometry.uuid+m.uuid
 if(!map.has(k))map.set(k,[o.geometry,m,[]])
 map.get(k)[2].push([inv.clone().multiply(o.matrixWorld),batch?o.material.color:null])
 })
 p.clear()
 for(let [g,m,ms] of map.values()){
 let o=new T.InstancedMesh(g,m,ms.length)
 ms.forEach(([v,color],i)=>{o.setMatrixAt(i,v);if(color)o.setColorAt(i,color)})
 p.add(o)
 }
 return p
}

function tex(w,h,paint){let a=document.createElement('canvas');a.width=w;a.height=h;paint(a.getContext('2d'),w,h);let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=smallGPU?4:8;return t}
const disc=new T.CircleGeometry(.5,64)
function gradient(rgb,alpha){return tex(128,128,g=>{let a=g.createRadialGradient(64,64,0,64,64,64);[1,.51,.14,0].forEach((v,i)=>a.addColorStop([0,.27,.68,1][i],'rgba('+rgb+','+v*alpha+')'));g.fillStyle=a;g.fillRect(0,0,128,128)})}

const assets=[],maps=['__SAND__','__SANDN__','__STONE__','__STONEN__','__PAVE__','__PAVEN__','__ROAD__','__DRIFT__','__DRIFTN__','__FACET__','__FACETN__','__PAVEP__','__SANDP__','__STONER__','__ROCKR__','__WOOD__','__WOODN__','__WOODP__'].map((uri,i)=>{
 let map,job=new Promise((ok,no)=>{map=new T.TextureLoader().load('data:image/webp;base64,'+uri,ok,undefined,no)})
 assets.push(job);if(i===9||i===10||i===14)map.flipY=false;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=smallGPU?4:8;if([0,2,4,6,7,9,15].includes(i))map.colorSpace=T.SRGBColorSpace;return map
})
const plane=new T.PlaneGeometry()
