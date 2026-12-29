import {Save} from 'lucide-react'
import {bikeFields,riderFields,type Sheet} from './model'

type Props={
 bike:boolean
 initial?:Sheet
 commit:(data:Sheet)=>void
 cancel:()=>void
 busy:boolean
}
export function SheetForm({bike,initial,commit,cancel,busy}:Props){
 return <form onSubmit={event=>{
  event.preventDefault()
  const data:Sheet={}
  new FormData(event.currentTarget).forEach((value,key)=>data[key]=String(value).trim())
  commit(data)
 }}>
 <h1>{bike?'Scheda bicicletta':'Scheda antropometrica'}</h1>
 <p>{bike?'Inserisci solo le misure che conosci. Valori positivi indicano sella arretrata, punta verso l’alto e manubrio più basso della sella.':'Tutti i campi sono facoltativi. Lascia vuoto il nome per generare un codice anonimo. Evita dati identificativi nelle note.'}</p>
 <div className="fields">{(bike?bikeFields:riderFields).map(([name,label,kind])=>{
  const props={name,defaultValue:initial?.[name]??''}
  return <label key={name}>{label}
   {Array.isArray(kind)?<select {...props}><option value="">Non indicato</option>{kind.map(x=><option key={x}>{x}</option>)}</select>
   :kind==='notes'?<textarea {...props} rows={3}/>
   :kind?<input {...props} type="number" step="any" min={kind==='positive'?0.01:undefined}/>
   :<input {...props} maxLength={100}/>}
  </label>
 })}</div>
 <div className="actions"><button disabled={busy}><Save/> Salva scheda</button>
 <button disabled={busy} type="button" className="light" onClick={cancel}>Annulla</button></div>
 </form>
}
