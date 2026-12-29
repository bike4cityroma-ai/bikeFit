import {Capture} from '../archive/Capture'
import {Assessment} from '../assessment/Assessment'
import {useState} from 'react'
import {names,links,preferredSide,usable,measurements,type Frame,type Marker} from './points'

type Props={source?:string,quality?:string,hideAngles?:boolean,videoSide?:number,profile:string,url:string,turn:number,data:Frame,lateral:boolean,change:(next:Frame)=>void}
export function Editor({source,quality,hideAngles,videoSide,profile,url,turn,data,lateral,change}:Props){
 const {width:w,height:h,points}=data
 const [photoSide,setSide]=useState(()=>preferredSide(data))
 const side=videoSide??photoSide
 const [joint,setJoint]=useState(0)
 const row=points[side]
 const selected=row[joint]
 const radius=Math.max(w,h)/72
 const angles=measurements(row)
 const values:[string,number|null][]=[
  ['Ginocchio · flessione',angles.knee.flexionDeg],['Ginocchio · interno',angles.knee.internalDeg],
  ['Anca · interno',angles.hipInternalDeg],['Busto · orizzontale',angles.trunkFromHorizontalDeg],
  ['Gomito · flessione',angles.elbow.flexionDeg],['Gomito · interno',angles.elbow.internalDeg],
  ['Caviglia · gamba e piede',angles.ankleDeg]
 ]
 function move(x:number,y:number){
  if(!(x>=0 && x<=w && y>=0 && y<=h)) return
  const marker={x,y,visibility:selected?.visibility??0,manual:true}
  change({...data,points:points.map((r,s)=>s===side?r.map((p,i)=>i===joint?marker:p):r)})
 }
 function status(p:Marker|null){
  if(!p) return 'assente'
  if(p.manual) return 'manuale'
  return (usable(p)?'visibile':'incerto')+' '+Math.round(p.visibility*100)+'%'
 }
 const count=row.filter(usable).length
 return <><section className="editor">
 <div>
 <h2>Controlla i punti</h2>
 <p>Seleziona il lato del ciclista e il punto da correggere, poi tocca la posizione sulla foto. Con la tastiera usa le frecce sulla foto. Il cerchio bianco indica il punto scelto.</p>
 {videoSide===undefined&&<label>Lato anatomico<select value={side} onChange={e=>setSide(Number(e.target.value))}>
 <option value="0">Sinistro</option><option value="1">Destro</option></select></label>}
 <label>Punto articolare<select value={joint} onChange={e=>setJoint(Number(e.target.value))}>
 {names.map((name,i)=><option value={i} key={name}>{name} · {status(row[i])}</option>)}</select></label>
 </div>
 <svg className="skeleton" tabIndex={0} aria-label={'Posiziona '+names[joint]} viewBox={`0 0 ${w} ${h}`}
 onClick={e=>{
  const matrix=e.currentTarget.getScreenCTM()
  if(!matrix) return
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse())
  move(p.x,p.y)
 }}
 onKeyDown={e=>{
  const step=e.shiftKey?10:1
  const delta:Record<string,number[]>={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}
  if(!Object.hasOwn(delta,e.key)) return
  e.preventDefault()
  const [dx,dy]=delta[e.key]
  move((selected?.x??w/2)+dx,(selected?.y??h/2)+dy)
 }}>
 <image href={url} width={turn%180?h:w} height={turn%180?w:h}
 transform={`translate(${w/2} ${h/2}) rotate(${turn}) translate(${-(turn%180?h:w)/2} ${-(turn%180?w:h)/2})`}/>
 {[1-side,side].map(s=><g key={s} opacity={s===side?1:0.35}>
 {links.map(([i,j])=>{
  const a=points[s][i],b=points[s][j]
  return a&&b&&<line key={i+'-'+j} x1={a.x} y1={a.y} x2={b.x} y2={b.y}
   stroke="#14f6e0" strokeWidth={radius/2} strokeDasharray={usable(a)&&usable(b)?undefined:radius}/>
 })}
 {points[s].map((p,i)=>p&&<circle key={i} cx={p.x} cy={p.y} r={radius}
 fill={p.manual?'#89bfff':usable(p)?'#00edbe':'#ff9222'} stroke="#103c40" strokeWidth={radius/4}/>)}
 </g>)}
 {selected&&<circle cx={selected.x} cy={selected.y} r={radius*1.6} stroke="white" fill="none" strokeWidth={radius/3}/>}
 </svg>
 <div>
 {selected&&<div className="nudges" role="group" aria-label="Correzione fine">
 <b>{names[joint]} · 1 pixel</b>
 {([['←','sinistra',-1,0],['↑','alto',0,-1],['↓','basso',0,1],['→','destra',1,0]] as const).map(([icon,label,dx,dy])=>
 <button key={icon} className="light" aria-label={'Sposta verso '+label} onClick={()=>move(selected.x+dx,selected.y+dy)}>{icon}</button>)}
 </div>}
 <p role="status">{count}/8 punti utilizzabili sul lato scelto. {row.filter(p=>p?.manual).length} manuali.</p>
 <p>Verde indica visibilità stimata ≥ 65%, arancio un punto escluso, blu una correzione manuale. La visibilità non misura la precisione. Se il corpo è coperto, sfocato o in prospettiva, ripeti lo scatto.</p>
 {count<8&&<strong>Riacquisisci la foto se i punti mancanti o incerti non sono distinguibili.</strong>}
 </div>
 {hideAngles?<p>Angoli sospesi per questo campione. Correggi solo punti chiaramente distinguibili.</p>:lateral?<div><h3>Angoli 2D · {side?'destra':'sinistra'}</h3>
 <p>Verifica il lato vicino alla fotocamera. Il trattino indica un dato non calcolabile. Le correzioni manuali influiscono sui valori.</p>
 <dl>{values.map(([name,value])=><div key={name}><dt>{name}</dt><dd>{value===null?'—':value.toLocaleString('it',{maximumFractionDigits:1})+'°'}</dd></div>)}</dl></div>
 :<p>Gli angoli articolari sono disponibili solo nella vista laterale.</p>}
 </section>
 {videoSide!==undefined && source && !hideAngles && <Capture key={source+side} reading={{
  source:source+' · '+(side?'destra':'sinistra'),
  quality:[quality,count+'/8 punti utilizzabili, '+row.filter(p=>p?.manual).length+' manuali. Verifica visiva necessaria.'].filter(Boolean).join(' '),
  angles:Object.fromEntries(values.map(([name,value])=>[name,value===null?'':value.toFixed(1)]))
 }}/>}
 {videoSide===undefined&&<Assessment source={source??"Foto"} angles={Object.fromEntries(values.map(([name,value])=>[name,value===null?'':value.toFixed(1)]))} key={side+JSON.stringify(points)} data={data} side={side} lateral={lateral} profile={profile}/>}
 </>
}
