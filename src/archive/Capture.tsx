import {createContext,useContext,useState} from 'react'
import type {Bike} from '../model'
import {createSession,snapshot,type Reading,type Session} from './session'

type Store={bike:Bike,busy:boolean,persist:(items:Session[])=>Promise<boolean>}
export const ArchiveContext=createContext<Store|null>(null)

export function Capture({reading}:{reading:Reading}){
 const store=useContext(ArchiveContext)
 const [target,choose]=useState('')
 const [message,setMessage]=useState('')
 if(!store||!Object.values(reading.angles).some(Boolean)) return null
 const {bike,busy,persist}=store
 const items=bike.sessions??[]
 const compatible=items.filter(s=>s.before.source===reading.source)
 async function record(){
  const item=compatible.find(s=>s.id===target)
  if(target&&!item)return
  if(item && !confirm('Sostituire le misure finali di questa sessione con il rilievo e le quote attuali della bici?'))return
  const next=item?items.map(s=>s===item?{...s,after:snapshot(bike,reading)}:s):[createSession(bike,reading),...items]
  const ok=await persist(next)
  setMessage(ok?'Rilievo salvato nell’archivio della bici.':'Salvataggio non riuscito.')
 }
 return <section>
 <h3>Archivia il rilievo</h3>
 <p>{reading.source} · {reading.quality}</p>
 <p>Salva valori e quote della bici senza immagini. Per il confronto scegli lo stesso lato, la stessa posizione e la stessa fase del movimento.</p>
 <label>Destinazione<select value={target} onChange={e=>{choose(e.target.value);setMessage('')}}>
 <option value="">Nuova sessione · prima</option>
 {compatible.map(s=><option key={s.id} value={s.id}>Dopo · {s.date} · {s.id.slice(0,8)}</option>)}
 </select></label>
 <button disabled={busy} onClick={record}>Salva rilievo</button>
 {message&&<p role="status">{message}</p>}
 </section>
}
