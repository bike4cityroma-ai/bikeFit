import {useEffect,useRef,useState} from 'react'
import {Download,WifiOff,CheckCircle2} from 'lucide-react'
import './offline.css'

interface InstallEvent extends Event {
 prompt:()=>Promise<void>
 userChoice:Promise<{outcome:string}>
}

export function Offline(){
 const [network,online]=useState(navigator.onLine)
 const [install,setInstall]=useState<InstallEvent>()
 const [installed,standalone]=useState(matchMedia('(display-mode: standalone)').matches)
 const [waiting,update]=useState<ServiceWorker>()
 const [ready,prepared]=useState(false)
 const [error,warn]=useState('')
 const [retry,again]=useState(0)
 const applying=useRef(false)
 useEffect(()=>{
  let active=true
  const events=new AbortController()
  const options={signal:events.signal}
  const connectivity=()=>online(navigator.onLine)
  window.addEventListener('online',connectivity,options)
  window.addEventListener('offline',connectivity,options)
  window.addEventListener('beforeinstallprompt',event=>{
   event.preventDefault()
   setInstall(event as InstallEvent)
  },options)
  window.addEventListener('appinstalled',()=>{standalone(true);setInstall(undefined)},options)
  async function register(){
   if(!navigator.serviceWorker){
    warn('Per la modalità offline serve un browser compatibile su HTTPS o localhost.')
    return
   }
   const sw=navigator.serviceWorker
   sw.addEventListener('controllerchange',()=>{
    if(applying.current) location.reload()
    else prepared(true)
   },options)
   sw.addEventListener('message',e=>{
    if(e.data==='other-pages'){
     applying.current=false
     warn('Chiudi le altre finestre di BikeFit e premi di nuovo Aggiorna.')
    }
   },options)
   if(sw.controller) prepared(true)
   try{
    const registration=await sw.register('/sw.js',{updateViaCache:'none'})
    if(!active)return
    function observe(){
     const worker=registration.installing
     if(!worker)return
     worker.addEventListener('statechange',()=>{
      if(worker.state==='installed'&&sw.controller) update(worker)
      if(worker.state==='redundant') warn('Download incompleto. Verifica rete e spazio sul dispositivo.')
     },options)
    }
    registration.addEventListener('updatefound',observe,options)
    window.addEventListener('online',()=>{registration.update().catch(()=>warn('Aggiornamento non disponibile. Riprova quando la connessione è stabile.'))},options)
    observe()
    if(registration.waiting) update(registration.waiting)
    if(retry) await registration.update()
    if(!registration.active&&!registration.installing&&!registration.waiting) throw Error()
    await sw.ready
    if(active) prepared(true)
   }catch{
    if(active&&!sw.controller) warn('Preparazione offline non riuscita. Controlla rete e spazio disponibile.')
   }
  }
  register()
  return ()=>{active=false;events.abort()}
 },[retry])

 return <div className="offline">
 <span role="status">{!network?<WifiOff/>:ready?<CheckCircle2/>:null}
 {!network?'Senza rete':ready?'Pronta offline':error?'Offline non disponibile':'Preparazione offline…'}</span>
 {waiting&&<button onClick={()=>{
  if(confirm('Aggiornare e ricaricare? Le modifiche non salvate, le foto e i video aperti andranno persi.')){
   applying.current=true
   waiting.postMessage('apply')
  }
 }}>Aggiorna BikeFit</button>}
 {install&&!installed&&ready&&<button onClick={async()=>{
  setInstall(undefined)
  await install.prompt()
  await install.userChoice
 }}><Download/>Installa BikeFit</button>}
 {!installed&&!install&&<details><summary>Come installare</summary>
 <p>Attendi “Pronta offline”. Su Android o PC usa il menu del browser e scegli Installa app. Su iPhone e iPad usa Condividi in Safari, poi Aggiungi alla schermata Home. Se l’app è già installata, aprila dalla sua icona.</p></details>}
 {error&&<p role="alert">{error}</p>}
 {error&&!waiting&&<button className="light" onClick={()=>{warn('');again(n=>n+1)}}>Riprova</button>}
 </div>
}
