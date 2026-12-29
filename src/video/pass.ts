import {usable,measurements} from '../pose/points.ts'
import type {Sample} from './cycles.ts'

function inspect(sample:Sample,side:number){
 const {width:w,height:h,points}=sample.data
 const row=points[side]
 const [shoulder,,,hip,knee,ankle]=row
 if(sample.excluded) return 'Escluso manualmente'
 if(!shoulder||!hip||!knee||!ankle||![shoulder,hip,knee,ankle].every(usable))
  return 'Spalla o gamba non distinguibile'
 const x=hip.x/w
 if(x<.3||x>.7) return 'Anca fuori dalla fascia centrale'
 if([shoulder,hip,knee,ankle].some(p=>p.x<.03*w||p.x>.97*w||p.y<.03*h||p.y>.97*h))
  return 'Punto troppo vicino al bordo'
 const size=Math.hypot(shoulder.x-hip.x,shoulder.y-hip.y)/h
 const leg=Math.min(Math.hypot(knee.x-hip.x,knee.y-hip.y),Math.hypot(ankle.x-knee.x,ankle.y-knee.y))
 if(size<.12||leg<.05*h||shoulder.y>=hip.y||ankle.y<=hip.y) return 'Scala o posa non verificabile'
 return {x,size,y:hip.y/h,angle:measurements(row).knee.flexionDeg!}
}

export function evaluatePass(samples:Sample[],side:number){
 const frames=samples.map(s=>inspect(s,side))
 const usableFrames=frames.flatMap((f,i)=>typeof f==='string'?[]:[{...f,i}])
 const first=usableFrames[0],last=usableFrames.at(-1)
 const problems:string[]=[]
 let variation=0
 if(!first||!last||usableFrames.length<3){
  problems.push('Servono almeno tre campioni centrali con spalla e gamba visibili.')
 }else{
  const dx=last.x-first.x
  const gap=last.i-first.i+1
  if(usableFrames.length<gap*.8 || usableFrames.some((p,i)=>i>0&&p.i-usableFrames[i-1].i>2))
   problems.push('Troppi fotogrammi mancanti nel tratto centrale.')
  if(Math.abs(dx)<.1 || (first.x-.5)*(last.x-.5)>0)
   problems.push('Il ciclista deve attraversare il centro con la camera ferma.')
  if(usableFrames.some((p,i)=>i>0&&(p.x-usableFrames[i-1].x)*Math.sign(dx)<-.02))
   problems.push('Direzione irregolare. Seleziona un solo passaggio.')
  const sizes=usableFrames.map(p=>p.size)
  variation=Math.max(...sizes)/Math.min(...sizes)-1
  if(variation>.15+1e-9) problems.push('La scala apparente del busto varia troppo.')
  const heights=usableFrames.map(p=>p.y)
  if(Math.max(...heights)-Math.min(...heights)>.08+1e-9)
   problems.push('Quota dell’anca instabile. Controlla traiettoria e camera.')
 }
 const best=usableFrames.reduce<typeof first|undefined>((b,p)=>
  !b||Math.abs(p.x-.5)<Math.abs(b.x-.5)?p:b,undefined)
 return {frames,usableFrames,problems,best,variation}
}
