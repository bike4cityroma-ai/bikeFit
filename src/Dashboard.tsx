import {Plus,Pencil,Trash2,Bike as Cycle} from 'lucide-react'
import {bikeName,riderName,bikeFields,riderFields,type Rider,type Bike,type Field} from './model'
type Props={
 riders:Rider[]
 current?:Rider
 choose:(id:string)=>void
 edit:(page:'new'|'edit'|'bike'|'photos'|'video'|'pass',bike?:Bike)=>void
 remove:(bike?:Bike)=>void
 clear:()=>void
}
function Details({item,fields}:{item:Bike,fields:Field[]}){
 const rows=fields.filter(([key])=>item.data[key])
 return <details><summary>Mostra misure e dettagli</summary>
 {rows.length?<dl>{rows.map(([key,label])=><div key={key}><dt>{label}</dt><dd>{item.data[key]}</dd></div>)}</dl>:<p>Nessun dato inserito</p>}</details>
}
export function Dashboard({riders,current,choose,edit,remove,clear}:Props){
 return <>
 <div className="actions"><h1>Dashboard</h1><button onClick={()=>edit('new')}><Plus/>Nuovo ciclista</button></div>
 {current?<>
 <section>
 <label>Ciclista attivo<select value={current.id} onChange={event=>choose(event.target.value)}>
 {riders.map(r=><option key={r.id} value={r.id}>{riderName(r)} · {r.id.slice(-5)}</option>)}</select></label>
 <Details fields={riderFields} item={current}/>
 <div className="actions"><button className="light" onClick={()=>edit('edit')}><Pencil/>Modifica profilo</button>
 <button className="danger" onClick={()=>remove()}><Trash2/>Elimina profilo</button></div>
 </section>
 <div className="actions"><h2>Biciclette ({current.bikes.length})</h2><button onClick={()=>edit('bike')}><Plus/>Aggiungi bici</button></div>
 {!current.bikes.length && <p>Registra la prima bicicletta di questo ciclista.</p>}
 <div className="cards">{current.bikes.map(b=><section key={b.id}><Cycle/><h2>{bikeName(b)}</h2>{b.data.type}
 <Details item={b} fields={bikeFields}/><button onClick={()=>edit('photos',b)}>Foto statiche</button><button className="light" onClick={()=>edit('video',b)}>Video su rullo</button><button className="light" onClick={()=>edit('pass',b)}>Video senza rullo</button>
 <div className="actions"><button className="light" onClick={()=>edit('bike',b)}>Modifica bici</button>
 <button className="danger" onClick={()=>remove(b)}>Elimina bici</button></div></section>)}</div>
 </>:<section><h2>Inizia dal ciclista</h2><p>Crea un profilo, anche anonimo, per aggiungere le tue biciclette.</p></section>}
 <h2>Funzioni future</h2>
 <div className="cards">{['Archivio sessioni e report'].map(title=><section key={title}><small>IN PROGRAMMA</small><h3>{title}</h3></section>)}</div>
 {current&&<button className="danger" onClick={clear}><Trash2/>Cancella tutti i dati locali</button>}
 </>
}
