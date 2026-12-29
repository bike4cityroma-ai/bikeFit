import {frame} from '../pose/points'
import {rate,type Sample} from './cycles'

function seek(video:HTMLVideoElement,time:number,signal:AbortSignal){
 return new Promise<void>((resolve,reject)=>{
  const timer=setTimeout(fail,10000)
  function clean(){
   clearTimeout(timer)
   signal.removeEventListener('abort',fail)
   video.removeEventListener('seeked',done)
   video.removeEventListener('error',fail)
  }
  function done(){clean();resolve()}
  function fail(){clean();reject(new Error('Frame non disponibile'))}
  signal.addEventListener('abort',fail)
  video.addEventListener('seeked',done)
  video.addEventListener('error',fail)
  video.currentTime=time
 })
}

export async function sample(video:HTMLVideoElement,start:number,end:number,signal:AbortSignal,progress:(n:number)=>void){
 const {videoModel}=await import('../pose/detect')
 signal.throwIfAborted()
 const model=await videoModel()
 try{
  const canvas=document.createElement('canvas')
  const scale=Math.min(1,800/Math.max(video.videoWidth,video.videoHeight))
  const w=canvas.width=Math.round(video.videoWidth*scale)
  const h=canvas.height=Math.round(video.videoHeight*scale)
  const ctx=canvas.getContext('2d')!
  const count=Math.ceil((end-start)*rate)
  const result:Sample[]=[]
  for(let i=0;i<count;i++){
   signal.throwIfAborted()
   const time=start+i/rate
   await seek(video,time,signal)
   signal.throwIfAborted()
   ctx.drawImage(video,0,0,w,h)
   const poses=model.detectForVideo(canvas,Math.round(time*1000)).landmarks
   result.push({time,data:frame(w,h,poses.length===1?poses[0]:[]),image:canvas.toDataURL('image/jpeg',.84)})
   progress(Math.round(100*(i+1)/count))
  }
  return result
 }finally{model.close()}
}
