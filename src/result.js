// Salt Pass timing board. Draw at master resolution on the GPU overlay.
// One draw per frame while visible. Bake the text only once per result.
let after=0, resultKey='',resultScreen
function timingCard(){
 const portrait=cam.aspect<1.12
 const id=[portrait,elapsed.toFixed(2),tricks,fails,auto,video].join()
 if(resultKey===id)return
 resultKey=id
 if(resultScreen){cam.remove(resultScreen);resultScreen.material.map.dispose();resultScreen.material.dispose()}
 const map=tex(2048,1184,(g,w,h)=>{
   const paper='#fff1d2', sand='#ffd496',red='#ff5938',ink='#291b18'
   g.scale(2,2)
   function label(text,x,y,size,color,weight=800,slant='',tracking=0){
     g.fillStyle=color;g.font=slant+' '+weight+' '+size+'px Arial'
     g.letterSpacing=tracking+'px';g.textAlign='left';g.fillText(text,x,y)
     g.letterSpacing='0px'
   }
   function tape(x,y,width,height,slant,color){
     g.fillStyle=color;g.beginPath();g.moveTo(x,y);g.lineTo(x+width,y);g.lineTo(x+width-slant,y+height);g.lineTo(x-slant,y+height);g.closePath();g.fill()
   }
   function flag(x,y,width,h,fill){
     g.save();g.translate(x,y);g.transform(1,0,-.22,1,0,0)
     for(let i=0;i<width;i++)for(let j=0;j<h;j++){g.fillStyle=(j+i)%2?ink:fill;g.fillRect(i*9,j*9,9,9)}
     g.restore()
   }
   const bg=g.createLinearGradient(0,0,980,0)
   bg.addColorStop(0,'rgba(22,12,10,.99)');bg.addColorStop(.8,'rgba(42,24,17,.965)');bg.addColorStop(1,'rgba(74,38,19,.93)')
   tape(47,24,963,528,40,bg);tape(47,24,810,7,.6,sand);tape(867,24,143,7,.6,red)
   flag(92,65,8,4,paper)
   label('REDWAKE',192,94,34,paper,900,'italic',.35)
   label('01   /   SALT PASS',625,93,26,sand,800,'',3)
   tape(81,132,410,70,14,red)
   label('FINISH TIME',104,182,47,'#fff7e2',900,'italic',2)
   for(let i=0;i<3;i++)tape(503+27*i,132,17,70,14,i===0?red:i===1?'#bd4129':'#7e3022')
   const time=elapsed.toFixed(2).split('.')
   const str=String(Math.floor(+time[0]/60)).padStart(2,'0')+':'+String(+time[0]%60).padStart(2,'0')
   label(str,45,363,192,paper,900,'italic',-10)
   const end=45+g.measureText(str).width-46
   label('.'+time[1],end,363,144,sand,900,'italic',-5)
   tape(65,401,841,2,0,'#956f52')
   label('1,125 M',63,459,35,paper,900,'italic')
   label(tricks+' TRICK'+(tricks===1?'':'S'),309,459,35,paper,900,'italic')
   label(fails?fails+' FALL'+(fails===1?'':'S'):'CLEAN RUN',623,459,35,fails?paper:sand,900,'italic')
   const bottom=video?'S A L T   P A S S      /      C O U R S E    0 1':auto?'ENTER OR TAP TO RIDE':'BEST  '+record.toFixed(2)+' s      /      ENTER OR TAP TO RETRY'
   if(video){tape(58,504,387,5,1,red);tape(455,504,206,5,1,'#b07448');tape(671,504,226,5,1,'#74452f')}
   else label(bottom,57,515,24,sand,700,'',1.8)
 })
 const material=new T.MeshBasicMaterial({map,transparent:true,opacity:0,depthTest:false,depthWrite:false,toneMapped:false,fog:false})
 resultScreen=M(cam,plane,material,0,0,-1)
 resultScreen.renderOrder=2000;resultScreen.frustumCulled=false
}
function showResult(){
 if(!done){if(resultScreen)resultScreen.visible=false;return}
 timingCard()
 const m=smooth((after-.79)/.45),portrait=cam.aspect<1.12,hh=2*Math.tan(cam.fov*PI/360),ww=hh*cam.aspect
 const w=portrait?min(ww*.93,hh*.81):min(ww*.477,hh*.924)
 resultScreen.scale.set(w,w*1184/2048,1)
 resultScreen.position.set(portrait?0:-ww*.442+w*.5-.057*ww*(1-m),portrait?hh*(.284-.034*(1-m)):hh*.018,-1)
 resultScreen.material.opacity=m;resultScreen.visible=m>0
}
