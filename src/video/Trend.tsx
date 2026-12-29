import {useState} from 'react'
import {labels,type analyze} from './cycles'

type Props={rows:ReturnType<typeof analyze>['rows'],index:number,select:(i:number)=>void}
export function Trend({rows,index,select}:Props){
 const [metric,choose]=useState(0)
 const values=rows.map(r=>r.y===null?null:r.values[metric])
 const x=(i:number)=>40+i*540/(rows.length-1)
 const y=(v:number)=>196-v
 const current=values[index]
 return <>
 <label>Andamento nel tratto<select value={metric} onChange={e=>choose(Number(e.target.value))}>
 {labels.map((label,i)=><option key={label} value={i}>{label}</option>)}</select></label>
 <svg role="img" aria-label={labels[metric]+' nel tempo, da 0 a 180 gradi'} viewBox="0 0 600 216"
 style={{width:'100%',cursor:'crosshair'}} onClick={e=>{
  const m=e.currentTarget.getScreenCTM()
  if(!m)return
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse())
  select(Math.round(Math.min(1,Math.max(0,(p.x-40)/540))*(rows.length-1)))
 }}>
 {[0,45,90,135,180].map(v=><g key={v}><text x="0" y={y(v)+5} fill="#103c40">{v}°</text>
 <line x1="40" x2="580" y1={y(v)} y2={y(v)} stroke="#b8d5cc"/></g>)}
 {values.map((v,i)=>{
  const prior=values[i-1]
  return v===null?null:<g key={i} fill="#006e60">
  {prior!=null&&<line x1={x(i-1)} x2={x(i)} y1={y(prior)} y2={y(v)} stroke="#006e60" strokeWidth="2"/>}
  <circle cx={x(i)} cy={y(v)} r="2"/></g>
 })}
 <line x1={x(index)} x2={x(index)} y1="10" y2="200" stroke="#ad4426" strokeWidth="2"/>
 </svg>
 <p>{labels[metric]} · {current===null?'Dato escluso':current.toFixed(1).replace('.',',')+'°'} · Tocca il grafico o usa il cursore per esaminare i campioni. I vuoti indicano dati mancanti o esclusi.</p>
 </>
}
