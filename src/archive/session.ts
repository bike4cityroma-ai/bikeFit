import {bikeFields,bikeName,type Bike,type Sheet} from '../model.ts'

export const setupFields=bikeFields.filter(([, ,kind])=>kind==='positive'||kind==='signed')
export const angleNames=['Ginocchio · flessione','Ginocchio · interno','Anca · interno','Busto · orizzontale','Gomito · flessione','Gomito · interno','Caviglia · gamba e piede']
export type Reading={source:string,quality:string,angles:Sheet}
export type Snapshot=Reading & {setup:Sheet}
export type Session={id:string,date:string,bicycle:string,before:Snapshot,after:Snapshot,notes:string,changes:string}

export function snapshot(bike:Bike,reading?:Reading):Snapshot{
 return {source:'Manuale',quality:'',angles:{},...reading,
  setup:Object.fromEntries(setupFields.map(([key])=>[key,bike.data[key]||'']))}
}

export function createSession(bike:Bike,reading?:Reading):Session{
 const now=new Date()
 const date=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10)
 const id=Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>n.toString(16).padStart(2,'0')).join('')
 return {id,date,bicycle:bikeName(bike),notes:'',changes:'',before:snapshot(bike,reading),after:{...snapshot(bike),setup:{}}}
}

export function comparison({before,after}:Session){
 const rows=setupFields.map(([key,label])=>[label,before.setup[key],after.setup[key]])
 for(const key of new Set([...Object.keys(before.angles),...Object.keys(after.angles)])){
  rows.push([key+' (°)',before.angles[key],after.angles[key]])
 }
 return rows.filter(([,a,b])=>a||b).map(([label,a,b])=>{
  const delta=a&&b?Math.round((Number(b)-Number(a))*100)/100:null
  return [label,a||'—',b||'—',delta===null?'—':(delta>0?'+':'')+delta]
 })
}

export const notice='Valutazione orientativa 2D. Confronta solo pose, lati e fasi equivalenti. Una differenza non indica un miglioramento. Non sostituisce una valutazione biomeccanica professionale.'
export function report(session:Session){
 const {id,...fields}=session
 return {version:1,reference:id.slice(0,8),...fields,comparison:comparison(session),notice}
}

export function download(blob:Blob,name:string){
 const url=URL.createObjectURL(blob)
 const link=document.createElement('a')
 link.href=url
 link.download=name
 link.click()
 setTimeout(()=>URL.revokeObjectURL(url),30000)
}

// Accetta una sola delle due letture. Se presenti entrambe, ammette
// un decimo di grado per l'arrotondamento indipendente dei due valori.
export function manualIssue(angles:Sheet){
 for(const [joint,flex,internal] of [['Ginocchio',0,1],['Gomito',4,5]] as const){
  const a=angles[angleNames[flex]],b=angles[angleNames[internal]]
  if(a && b && Math.abs(Number(a)+Number(b)-180)>0.10000001)
   return joint+': flessione e angolo interno devono sommare 180°. Puoi anche inserire solo uno dei due valori.'
 }
 if(Number(angles[angleNames[3]])>90) return 'Il busto rispetto all’orizzontale deve essere compreso tra 0° e 90°.'
 return ''
}
