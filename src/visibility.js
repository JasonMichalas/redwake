// Static visibility lists. Cull camera and light separately, preserving all near detail.
// All scenery has a fixed mesh choice. No in-frame LOD swaps on approaches.
const sight=new T.Frustum(),lightBox=new T.Frustum(),clip=new T.Matrix4(),bounds=new T.Sphere(),localMatrix=new T.Matrix4(),product=new T.Matrix4()
const sets=[]
function optimisePass(){
 // Keep the entire dark tower silhouette, thin only the rings at distance.
 const middle=new Map(),distant=new Map()
 for(const tower of towers){
  for(const [table,along,vertical] of [[middle,2,onChip?2:1],[distant,onChip?3:2,onChip?3:2]]){
   const next=new T.BufferGeometry(),indices=[]
   for(const name in tower.attributes)next.setAttribute(name,tower.attributes[name])
   for(let j=0;j<57;j+=vertical)for(let k=0;k<57;k+=along){
    let a=j*58+k,b=j*58+min(57,k+along),h=(min(57,j+vertical)-j)*58
    indices.push(a,a+h,b,a+h,b+h,b)
   }
   for(let i=57*57*6;i<tower.index.count;i++)indices.push(tower.index.array[i])
   next.setIndex(indices);table.set(tower,next)
  }
 }
 // Thin the far sides of the height field while keeping shared edges identical.
 let terrainIndex=null
 for(let [root,start] of tiles){
 if(!video&&root.material===sand){
  if(!terrainIndex){
   let xs=[0],idx=[]
   for(let i=0;i<274;){
    let h=abs(i-137)
    i=min(i+(h>104?5:h>74?3:h>47?2:1),274);xs.push(i)
   }
   for(let j=0;j<147;j++)for(let n=0;n<xs.length-1;n++){
    let a=j*275+xs[n],b=j*275+xs[n+1]
    idx.push(a,a+275,b,a+275,b+275,b)
   }
   terrainIndex=new T.Uint16BufferAttribute(idx,1)
  }
  root.geometry.setIndex(terrainIndex)
 }
 root.traverse(o=>{
  if(!o.isInstancedMesh||o.count<2)return
  let g=o.geometry,geo=g
  if(!g.boundingSphere)g.computeBoundingSphere()
  let b=[],spanX=0
  for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,localMatrix);product.multiplyMatrices(o.matrixWorld,localMatrix)
   let sphere=g.boundingSphere.clone().applyMatrix4(product)
   b.push(sphere)
   spanX+=abs(sphere.center.x-pathX(-sphere.center.z))/o.count
  }
  if(!video&&middle.has(g)&&spanX>43)o.geometry=spanX>86?distant.get(g):middle.get(g)
  const all=o.instanceMatrix.array.slice(),cols=o.instanceColor?.array.slice()
  sets.push({root,o,b,all,cols,shadow:o.castShadow,selection:new Int32Array(o.count).fill(-1)})
  o.frustumCulled=false
 })
 }
}
function clipSectors(){
 cam.updateMatrixWorld()
 sun.target.updateMatrixWorld();sun.updateMatrixWorld()
 sun.shadow.updateMatrices(sun)
 const shadowCam=sun.shadow.camera
 sight.setFromProjectionMatrix(clip.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
 lightBox.setFromProjectionMatrix(clip.multiplyMatrices(shadowCam.projectionMatrix,shadowCam.matrixWorldInverse))
 for(const {root,o,b,all,cols,shadow,selection} of sets){
  if(!root.visible)continue
  let n=0,dirt=false,depth=false
  for(let i=0;i<b.length;i++){
   // Skip shadows of subpixel litter far from the skater.
   if(!video&&b[i].radius<.27&&b[i].center.distanceToSquared(cam.position)>((b[i].radius*(onChip?274:688))+5)**2)continue
   if(onChip&&b[i].radius<4.2&&b[i].center.distanceToSquared(cam.position)>((b[i].radius*37)+41)**2)continue
   let sh=shadow&&lightBox.intersectsSphere(b[i])
   if(!sh&&!sight.intersectsSphere(b[i]))continue
   depth ||= sh
   if(selection[n]!==i){
    selection[n]=i
    o.instanceMatrix.array.set(all.subarray(16*i,16*i+16),n*16)
    if(cols)o.instanceColor.array.set(cols.subarray(3*i,3*i+3),n*3)
    dirt=true
   }
   n++
  }
  o.visible=n!==0;o.count=n;o.castShadow=depth
  if(dirt){o.instanceMatrix.needsUpdate=true;if(cols)o.instanceColor.needsUpdate=true}
 }
}

// Bake rigid clothing details per joint. The IK targets, scarf, wheels and bone
// relationships stay live. Each material family now needs one draw per joint.
function combineTailoring(){
 man.updateMatrixWorld(true)
 const joints=[chest,skull,surf,...wheelsG,...legs.flatMap(({upper,lower,shoe})=>[upper,lower,shoe]),...arms.flatMap(({arm,fore})=>[arm,fore])]
 const matrix=new T.Matrix4(),local=new T.Matrix4(),full=new T.Matrix4(),normal=new T.Matrix3(),rgb=new T.Color(),v=new T.Vector3(),white=new T.Color(0xffffff)
 for(let joint of joints){
  const inv=joint.matrixWorld.clone().invert(),layers=new Map(),retire=[]
  function part(o){
   if(o!==joint&&joints.includes(o))return
   if(o.isMesh&&o.material.isMeshStandardMaterial){
    const g=o.geometry,m=o.material
    if(!g.attributes.uv||m.transparent)return
    let key=[m.map?.uuid,m.normalMap?.uuid,m.normalScale.x,m.roughness,m.metalness,m.envMap?.uuid,m.side,m.customProgramCacheKey()].join('/')
    if(!layers.has(key))layers.set(key,{m,index:[],verts:[],uv:[],rgb:[],normal:[]})
    let layer=layers.get(key)
    matrix.multiplyMatrices(inv,o.matrixWorld)
    let {position:pt,normal:no,uv}=g.attributes
    for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
     rgb.copy(m.color)
     if(o.isInstancedMesh){
      o.getMatrixAt(i,local);full.multiplyMatrices(matrix,local)
      if(o.instanceColor){o.getColorAt(i,white);rgb.multiply(white)}
     }else full.copy(matrix)
     normal.getNormalMatrix(full)
     let off=layer.verts.length/3
     for(let k=0;k<pt.count;k++){
      v.fromBufferAttribute(pt,k).applyMatrix4(full)
      layer.verts.push(v.x,v.y,v.z)
      v.fromBufferAttribute(no,k).applyNormalMatrix(normal)
      layer.normal.push(v.x,v.y,v.z)
      layer.uv.push(uv.getX(k),uv.getY(k));layer.rgb.push(rgb.r,rgb.g,rgb.b)
     }
     if(g.index){for(let j of g.index.array)layer.index.push(off+j)}
     else for(let j=0;j<pt.count;j++)layer.index.push(off+j)
    }
    retire.push(o)
   }
   for(let c of o.children)part(c)
  }
  part(joint)
  for(let o of retire)o.removeFromParent()
  for(let {m,index,verts,uv,rgb:col,normal:no} of layers.values()){
   const geo=new T.BufferGeometry()
   for(let [semantic,data,n] of [['position',verts,3],['normal',no,3],['color',col,3],['uv',uv,2]])geo.setAttribute(semantic,new T.Float32BufferAttribute(data,n))
   geo.setIndex(index)
   const mat=m.clone();mat.onBeforeCompile=m.onBeforeCompile;mat.color.setHex(0xffffff);mat.vertexColors=true
   const o=new T.Mesh(geo,mat);o.receiveShadow=o.castShadow=true;joint.add(o)
  }
 }
}
