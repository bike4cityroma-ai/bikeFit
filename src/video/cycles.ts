import {measurements,usable,type Frame} from '../pose/points.ts'

export const labels=['Flessione ginocchio','Anca interna','Busto','Flessione gomito','Caviglia']
export const rate=15
export type Sample={time:number,image:string,data:Frame,excluded?:boolean}
export function analyze(samples:Sample[],side:number){
 const rows=samples.map(({time,data,excluded})=>{
  const points=data.points[side]
  const a=measurements(points)
  const [hip,knee,ankle]=points.slice(3,6)
  const good=!excluded && hip && knee && ankle && [hip,knee,ankle].every(usable)
   && a.knee.flexionDeg!==null && ankle.y>hip.y
   && Math.min(Math.hypot(hip.x-knee.x,hip.y-knee.y),Math.hypot(knee.x-ankle.x,knee.y-ankle.y))>=data.height*.05
  return {time,y:good?(ankle!.y-hip!.y)/data.height:null,
   values:[a.knee.flexionDeg,a.hipInternalDeg,a.trunkFromHorizontalDeg,a.elbow.flexionDeg,a.ankleDeg],
   phase:'Fuori ciclo',cycle:0}
 })
 const valid=rows.filter(r=>r.y!==null).length
 const cycles:{start:number,bottom:number,end:number}[]=[]
 // Estremi locali della quota relativa, senza attraversare campioni mancanti.
 let top=-1,bottom=-1
 for(let i=1;i<rows.length-1;i++){
  const prev=rows[i-1].y, y=rows[i].y, next=rows[i+1].y
  if(prev===null||y===null||next===null){top=bottom=-1;continue}
  if(y>prev && y>=next && top>=0 && (bottom<0||y>rows[bottom].y!)) bottom=i
  if(y<prev && y<=next){
   // Un piccolo rimbalzo della stima non conclude la pedalata.
   if(top>=0 && i-top<=30){
    if(bottom<0 || rows[bottom].y!-rows[top].y!<.08){
     if(y>=rows[top].y!) continue
    }else if(rows[bottom].y!-y<.08) continue
   }
   if(top>=0 && bottom-top>=3 && i-bottom>=3 && i-top>=8 && i-top<=30 &&
      rows[bottom].y!-Math.max(rows[top].y!,y)>=.08 &&
      Math.abs(rows[top].y!-y)<=.08){
    cycles.push({start:top,bottom,end:i})
    for(let j=top;j<=i;j++){
     rows[j].cycle=cycles.length
     rows[j].phase=j===top||j===i?'Punto alto':j===bottom?'Punto basso':j<bottom?'Discesa':'Risalita'
    }
   }
   top=i
   bottom=-1
  }
 }
 const complete=rows.filter(r=>r.cycle>0)
 const reliable=cycles.length>=2 && valid>=rows.length*.8
 const ranges=labels.map((_,i)=>{
  const values=complete.map(r=>r.values[i]).filter(v=>v!==null)
  return reliable && values.length>=complete.length*.8 ?
   {min:Math.min(...values),max:Math.max(...values),count:values.length}:null
 })
 return {rows,cycles,valid,reliable,ranges,total:complete.length}
}
