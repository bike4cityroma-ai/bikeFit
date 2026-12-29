import {version} from '../package.json'
import {Offline} from './pwa/Offline'
import {ArchiveContext} from './archive/Capture'
import {Archive} from './archive/Archive'
import type {Session} from './archive/session'
import {Trainer} from './video/Trainer'
import {Photos} from './Photos'
import {useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Bike as Logo} from 'lucide-react'
import {Home} from './Home'
import {Dashboard} from './Dashboard'
import {SheetForm} from './SheetForm'
import {profiles,save} from './storage'
import {bikeName,riderName,type Rider,type Bike,type Sheet} from './model'
import '@fontsource-variable/manrope'
import './style.css'

type Page='archive'|'pass'|'video'|'photos'|'home'|'dash'|'new'|'edit'|'bike'
const id=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')

function App(){
 const [hasPhotos,markPhotos]=useState(false)
 const [page,setPage]=useState<Page>('home')
 const [rows,setRows]=useState<Rider[]>([])
 const [selected,choose]=useState('')
 const [bike,setBike]=useState<Bike>()
 const [error,fail]=useState('')
 const [busy,wait]=useState(true)
 const current=rows.find(r=>r.id===selected)??rows[0]

 const [unavailable,blocked]=useState(false)
 function load(){
  blocked(false)
  fail('')
  profiles().then(data=>{setRows(data); wait(false)})
   .catch(()=>{
    blocked(true)
    fail('Archivio non disponibile. Consenti il salvataggio dei dati del sito nel browser, poi riprova.')
   })
 }
 useEffect(load,[])
 useEffect(()=>{
  if(page!=='home') document.getElementById('contenuto')?.focus({preventScroll:true})
 },[page])


 function go(next:Page,item?:Bike){
  if(hasPhotos && !confirm('Uscire e rimuovere i contenuti temporanei dalla memoria dell’app?')) return
  fail('')
  markPhotos(false)
  setBike(item)
  setPage(next)
  window.scrollTo(0,0)
 }
 async function write(request:Promise<Rider[]>,active=selected){
  wait(true)
  try{
   setRows(await request)
   choose(active)
   fail('')
   go('dash')
  }catch{
   fail('Operazione non riuscita. Verifica lo spazio disponibile e le modifiche in altre schede. Ricaricando perderai i dati non salvati.')
   window.scrollTo(0,0)
  }finally{wait(false)}
 }
 async function persist(items:Session[]){
  if(!bike||busy) return false
  const updated={...bike,sessions:items}
  wait(true)
  try{
   const bikes=current.bikes.map(b=>b.id===bike.id?updated:b)
   setRows(await save(current,{...current,bikes}))
   setBike(updated)
   fail('')
   return true
  }catch{
   fail('Sessione non salvata. Verifica spazio e modifiche in altre schede.')
   window.scrollTo(0,0)
   return false
  }finally{wait(false)}
 }
 function commit(data:Sheet){
  if(page==='new'){
   const rider={id:id(),data,bikes:[]}
   return write(save(undefined,rider),rider.id)
  }
  if(page==='edit') return write(save(current,{...current,data}))
  const bikes=bike?current.bikes.map(b=>b.id===bike.id?{...b,data}:b):[...current.bikes,{id:id(),data}]
  return write(save(current,{...current,bikes}))
 }
 function remove(item?:Bike){
  if(item){
   if(confirm('Eliminare '+bikeName(item)+' e le sue sessioni?')) write(save(current,{...current,bikes:current.bikes.filter(b=>b.id!==item.id)}))
  }else if(confirm('Eliminare '+riderName(current)+' e tutte le sue biciclette?')) write(save(current),'')
 }
 return <>
 <a className="skip" href="#contenuto">Vai al contenuto</a>
 <header><nav aria-label="Principale">
 <button disabled={busy} onClick={()=>go('home')}><Logo/>BIKE<span>4</span>CITY <b>BikeFit</b></button>
 <button disabled={busy} aria-current={page==='home'?'page':undefined} onClick={()=>go('home')}>Home</button>
 <button disabled={busy} aria-current={page==='dash'?'page':undefined} onClick={()=>go('dash')}>Dashboard</button>
 </nav></header>
 {import.meta.env.PROD&&<Offline/>}
 <ArchiveContext.Provider value={bike?{bike,busy,persist}:null}>
 <main id="contenuto" tabIndex={-1}>
 {error&&<p role="alert">{error}</p>}
 {unavailable&&<button onClick={load}>Riprova apertura archivio</button>}
 {page==='home'?(!busy&&<Home existing={!!current} start={()=>go(current?'dash':'new')}/>)
 :page==='dash'?<fieldset disabled={busy}><Dashboard riders={rows} current={current} choose={choose} edit={go} remove={remove}
 clear={()=>{if(confirm('Cancellare definitivamente tutti i ciclisti e tutte le bici in questo browser?')) write(profiles((store,refresh)=>{store.clear();refresh()}),'')}}/></fieldset>
 :(page==='video'||page==='pass')&&bike?<Trainer pass={page==='pass'} rider={current} bike={bike} mark={markPhotos} close={()=>go('dash')}/>
 :page==='archive'&&bike?<Archive close={()=>go('dash')}/>
 :page==='photos'&&bike?<Photos rider={current} bike={bike} mark={markPhotos} close={()=>go('dash')}/>
 :<SheetForm bike={page==='bike'} initial={page==='edit'?current.data:bike?.data} commit={commit} cancel={()=>go('dash')} busy={busy}/>}
 </main></ArchiveContext.Provider>
 <footer>APS BIKE4CiTY ETS · InControPedale · BikeFit {version}
 <p>Strumento orientativo. Non è un dispositivo medico e non sostituisce una valutazione biomeccanica professionale.</p></footer>
 </>
}
createRoot(document.getElementById('root')!).render(<App/>)
