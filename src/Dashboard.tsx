import {Plus,Pencil,Trash2,Bike as Cycle} from 'lucide-react'
import {bikeName,riderName,bikeFields,riderFields,type Rider,type Bike,type Field} from './model'
type Props={
 riders:Rider[]
 current?:Rider
 choose:(id:string)=>void
 edit:(page:'new'|'edit'|'bike'|'photos'|'video'|'pass'|'archive',bike?:Bike)=>void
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
 {current.bikes.length>0&&<details className="guide"><summary>Prima volta? Scegli come iniziare</summary>
 <ol><li><b>Foto statiche</b> · Con la bici stabile e un aiutante, scatta di lato per misurare gli angoli.</li>
 <li><b>Video su rullo</b> · Riprendi più giri completi a ritmo regolare.</li>
 <li><b>Video senza rullo</b> · Usa una camera fissa su un tratto piano chiuso al traffico.</li></ol>
 <p>Inquadra tutto il corpo. Controlla i punti prima di salvare. Prova una sola modifica e ripeti la ripresa nelle stesse condizioni.</p></details>}
 <div className="cards">{current.bikes.map(b=><section key={b.id}><Cycle/><h2>{bikeName(b)}</h2>{b.data.type}
 <Details item={b} fields={bikeFields}/><div className="modes"><button onClick={()=>edit('photos',b)}>Foto statiche</button><button className="light" onClick={()=>edit('video',b)}>Video su rullo</button><button className="light" onClick={()=>edit('pass',b)}>Video senza rullo</button><button className="light" onClick={()=>edit('archive',b)}>Archivio sessioni ({b.sessions?.length??0})</button></div>
 <div className="actions"><button className="light" onClick={()=>edit('bike',b)}>Modifica bici</button>
 <button className="danger" onClick={()=>remove(b)}>Elimina bici</button></div></section>)}</div>
 </>:<section><h2>Inizia dal ciclista</h2><p>Crea un profilo, anche anonimo, per aggiungere le tue biciclette.</p></section>}
 {current&&<button className="danger" onClick={clear}><Trash2/>Cancella tutti i dati locali</button>}
 </>
}
