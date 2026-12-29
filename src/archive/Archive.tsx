import {useContext,useState} from 'react'
import {bikeName} from '../model'
import {ArchiveContext} from './Capture'
import {angleNames,manualIssue,comparison,createSession,download,notice,report,setupFields,type Session} from './session'
import './archive.css'

export function Archive({close}:{close:()=>void}){
 const {bike,busy,persist}=useContext(ArchiveContext)!
 const items=bike.sessions??[]
 const [draft,edit]=useState<Session>()
 const [error,fail]=useState('')
 const [selected,select]=useState('')
 const current=items.find(s=>s.id===selected)??items[0]
 async function pdf(s:Session){
  fail('')
  try{(await import('./pdf')).exportPdf(s)}
  catch{fail('PDF non disponibile. Riprova o scarica il JSON.')}
 }
 if(draft) return <form className="archive" onChange={()=>fail('')} onInvalid={event=>{
  const details=(event.target as HTMLElement).closest('details')
  if(details) details.open=true
 }} onSubmit={async e=>{
  e.preventDefault()
  for(const key of ['before','after'] as const){
   const stage=draft[key]
   const issue=stage.source==='Manuale'&&manualIssue(stage.angles)
   if(issue){
    fail((key==='before'?'Prima · ':'Dopo · ')+issue)
    const panel=e.currentTarget.querySelectorAll('details')[key==='before'?0:1]
    panel.open=true
    panel.querySelector('summary')?.focus()
    return
   }
  }
  fail('')
  const next=[draft,...items.filter(s=>s.id!==draft.id)]
  if(await persist(next)){select(draft.id);edit(undefined)}
 }}>
 <h1>Sessione · {draft.bicycle}</h1>
 <p>Le quote iniziali provengono dalla scheda della bici alla creazione. Inserisci solo i dati conosciuti. Modificare la sessione non cambia la scheda della bici.</p>
 <fieldset disabled={busy}>
 <label>Data sessione<input type="date" required value={draft.date} onChange={e=>edit({...draft,date:e.target.value})}/></label>
 {(['before','after'] as const).map(key=>{
  const stage=draft[key]
  const update=(patch:Partial<typeof stage>)=>edit({...draft,[key]:{...stage,...patch}})
  const keys=stage.source==='Manuale'?angleNames:Object.keys(stage.angles)
  return <section key={key}>
   <h2>{key==='before'?'Prima':'Dopo'} · {stage.source}</h2>
   <label>Qualità e condizioni della ripresa<textarea rows={2} value={stage.quality} onChange={e=>update({quality:e.target.value})}/></label>
   <div className="fields">{setupFields.map(([name,label,type])=><label key={name}>{label}
   <input type="number" step="any" min={type==='positive'?0.01:undefined} value={stage.setup[name]??''}
    onChange={e=>update({setup:{...stage.setup,[name]:e.target.value}})}/></label>)}</div>
   <details><summary>Angoli in gradi · {stage.source==='Manuale'?'inserimento manuale':'rilievo acquisito'}</summary>
   {error.startsWith(key==='before'?'Prima · ':'Dopo · ')&&<p role="alert">{error}</p>}
   <div className="fields">{keys.map(name=><label key={name}>{name}
   <input type="number" step="any" min="0" max="180" readOnly={stage.source!=='Manuale'} value={stage.angles[name]??''}
    onChange={e=>update({angles:{...stage.angles,[name]:e.target.value}})}/></label>)}</div></details>
  </section>
 })}
 <label>Modifiche effettuate<textarea rows={3} value={draft.changes} onChange={e=>edit({...draft,changes:e.target.value})}/></label>
 <label>Osservazioni<textarea rows={3} value={draft.notes} onChange={e=>edit({...draft,notes:e.target.value})}/></label>
 <div className="actions"><button>Salva sessione</button><button type="button" className="light" onClick={()=>{fail('');edit(undefined)}}>Annulla</button></div>
 </fieldset></form>
 return <div className="archive">
 <small>{bikeName(bike)}</small><h1>Archivio sessioni</h1>
 <div className="actions"><button disabled={busy} onClick={()=>edit(createSession(bike))}>Nuova sessione</button>
 <button className="light" onClick={close}>Torna alla dashboard</button></div>
 {!current?<section>Puoi creare una sessione manuale oppure usare Salva rilievo nelle analisi di questa bici.</section>:
 <section>
 <label>Sessioni della bici ({items.length})<select value={current.id} onChange={e=>select(e.target.value)}>
 {items.map(s=><option key={s.id} value={s.id}>{s.date} · {s.before.source} · {s.id.slice(0,8)}</option>)}</select></label>
 <h2>{current.bicycle} · {current.date}</h2>
 {(['before','after'] as const).map(k=><p key={k}><strong>{k==='before'?'Prima':'Dopo'}</strong> · {current[k].source} · {current[k].quality||'Qualità non indicata'}</p>)}
 <div className="scroll"><table><caption>Confronto · differenza = dopo − prima</caption>
 <thead><tr>{['Misura','Prima','Dopo','Differenza'].map(h=><th key={h}>{h}</th>)}</tr></thead>
 <tbody>{comparison(current).map(([name,...cells])=><tr key={name}><th scope="row">{name}</th>{cells.map((c,i)=><td key={i}>{c}</td>)}</tr>)}</tbody></table></div>
 <p>Il trattino indica un dato mancante. {notice}</p>
 <h3>Modifiche effettuate</h3><p>{current.changes||'Non indicate'}</p>
 <h3>Osservazioni</h3><p>{current.notes||'Non indicate'}</p>
 <div className="actions"><button disabled={busy} onClick={()=>edit(current)}>Modifica sessione</button>
 <button className="danger" disabled={busy} onClick={()=>{if(confirm('Eliminare definitivamente questa sessione?')) persist(items.filter(s=>s.id!==current.id))}}>Elimina sessione</button></div>
 <h3>Esporta questa sessione</h3>
 <p>Il file include bici, misure e testi liberi. Controlla che non contengano informazioni personali. Il nome del ciclista e i contenuti multimediali sono esclusi.</p>
 <div className="actions"><button onClick={()=>pdf(current)}>Scarica PDF</button>
 <button className="light" onClick={()=>download(new Blob([JSON.stringify(report(current),null,2)],{type:'application/json'}),'bikefit-'+current.date+'.json')}>Scarica JSON</button></div>
 {error&&<p role="alert">{error}</p>}
 </section>}
 </div>
}
