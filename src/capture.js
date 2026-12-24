window.ultra=async (first,end)=>{
 auto=true
 reset()
 let payload=[],error=null,n=0
 const config={codec:'avc1.640034',width:c.width,height:c.height,bitrate:96500000,framerate:60,hardwareAcceleration:'no-preference',avc:{format:'annexb'},latencyMode:'realtime'}
 if(!(await VideoEncoder.isConfigSupported(config)).supported)throw Error('encoder unsupported')
 let enc=new VideoEncoder({output:chunk=>{let b=new Uint8Array(chunk.byteLength);chunk.copyTo(b);payload.push(b);n++},error:e=>{error=e}})
 enc.configure(config)
 for(let i=0;i<end;i++){
 frame(i)
 if(i<first)continue
 draw()
 if(renderer.getContext().isContextLost())throw Error("Lost GPU at "+i);if(i%30===0)console.log("Rendering "+i)
 let f=new VideoFrame(c,{timestamp:Math.round((i-first)*1e6/60),duration:16667})
 enc.encode(f,{keyFrame:(i-first)%120===0});f.close()
 while(!error&&enc.encodeQueueSize>5)await new Promise(a=>setTimeout(a,3))
 if(error)throw error
 if((i-first)%120===119||i===end-1){
 await enc.flush()
 let buf=new Uint8Array(payload.reduce((a,b)=>a+b.length,0)),k=0
 for(let b of payload){buf.set(b,k);k+=b.length}
 let res=await fetch('/'+i,{method:'POST',body:buf})
 if(!res.ok)throw Error(i);payload=[]
 }
 }
 enc.close()
 if(n!==end-first)throw Error('frame count '+n)
 return state()
}
