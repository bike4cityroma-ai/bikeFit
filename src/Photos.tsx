import {Editor} from './pose/Editor'
import {frame,type Frame} from './pose/points'
import {useEffect,useRef,useState} from 'react'
import {Camera,ImagePlus,RotateCw,Check} from 'lucide-react'
import {riderName,bikeName,type Rider,type Bike} from './model'
import './photos.css'

const views=[
 ['Laterale','Posiziona la fotocamera di lato, perpendicolare al telaio. Porta in basso il pedale più vicino alla fotocamera, con il piede in posizione naturale.'],
 ['Anteriore','Centra la fotocamera davanti alla ruota anteriore, in linea con il telaio. Tieni la ruota dritta, le mani simmetriche e le pedivelle orizzontali.'],
 ['Posteriore','Allinea la fotocamera dietro la ruota posteriore, al centro della sella. Tieni le pedivelle orizzontali e lascia visibili entrambi i talloni.']
]
type Shot={url:string,turn:number,data?:Frame}
type Props={rider:Rider,bike:Bike,mark:(value:boolean)=>void,close:()=>void}

export function Photos({rider,bike,mark,close}:Props){
 const [index,select]=useState(0)
 const [shots,setShots]=useState<(Shot|null)[]>(()=>views.map(()=>null))
 const [error,setError]=useState('')
 const [loading,setLoading]=useState(false)
 const urls=useRef(new Set<string>())
 const [running,run]=useState(false)
 const preview=useRef<HTMLImageElement>(null)
 const camera=useRef<HTMLInputElement>(null)
 const files=useRef<HTMLInputElement>(null)
 const shot=shots[index]
 const count=shots.filter(Boolean).length

 useEffect(()=>{
  const active=urls.current
  return ()=>{
   active.forEach(url=>URL.revokeObjectURL(url))
   active.clear()
  }
 },[])

 function release(url:string){
  urls.current.delete(url)
  URL.revokeObjectURL(url)
 }
 function update(next:Shot|null){
  if(shot && shot.url!==next?.url) release(shot.url)
  const result=shots.map((old,i)=>i===index?next:old)
  setShots(result)
  mark(result.some(Boolean))
  setError('')
 }
 async function analyze(manual=false){
  if(!shot || !preview.current) return
  const image=preview.current
  const {url,turn}=shot
  run(true)
  setError('')
  try{
   await image.decode()
   const w=image.naturalWidth,h=image.naturalHeight
   const result=manual?frame(turn%180?h:w,turn%180?w:h):await (await import('./pose/detect')).detect(image,turn)
   if(!urls.current.has(url)) return
   if(typeof result==='string'){
    setError((result==='empty'?'Nessun ciclista rilevato.':'Più persone rilevate.')+' Ripeti la foto con un solo ciclista interamente visibile.')
   }else update({...shot,data:result})
  }catch{
   setError('Riconoscimento locale non disponibile. Verifica il supporto WebAssembly e WebGL del browser o inserisci i punti a mano.')
  }finally{run(false)}
 }
 async function load(input:HTMLInputElement){
  const file=input.files?.[0]
  input.value=''
  if(!file) return
  const invalid='Foto non leggibile. Scegli un’immagine JPEG, PNG o WebP valida.'
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)){
   setError(invalid)
   return
  }
  setLoading(true)
  setError('')
  const url=URL.createObjectURL(file)
  urls.current.add(url)
  try{
   const image=new Image()
   image.src=url
   await image.decode()
   if(urls.current.has(url)) update({url,turn:0})
  }catch{
   release(url)
   setError(invalid)
  }finally{setLoading(false)}
 }
 return <div className="photos">
 <small>{riderName(rider)} · {bikeName(bike)}</small>
 <h1>Foto statiche</h1>
 <p>Su un piano stabile, chiedi a una persona di sostenere la bici mentre sei in sella. Appoggia le mani sul manubrio. Tieni la fotocamera in piano all’altezza dell’anca, senza grandangolo.</p>
 <p><strong>Solo in memoria.</strong> Uscendo o ricaricando la pagina perderai le anteprime. Gli originali sul dispositivo restano invariati.</p>
 <fieldset disabled={loading||running}>
 <div className="views">{views.map(([name],i)=>
  <button key={name} aria-pressed={i===index} className={index===i?'':'light'}
   onClick={()=>{select(i);setError('')}}>{shots[i]?<Check aria-label="Foto presente"/>:i+1} {name}</button>)}</div>
 <section className="capture">
 <div>
 <small role="status">{loading?'Apertura foto…':count+' di 3 foto presenti'}</small>
 <h2>Vista {views[index][0].toLowerCase()}</h2>
 <p>{views[index][1]}</p>
 <p>Controlla luce, nitidezza e inquadratura da testa a piedi, ruote comprese. Se la foto è inclinata o sfocata, ripeti lo scatto.</p>
 <input hidden ref={camera} type="file" accept="image/*" capture="environment" onChange={e=>load(e.currentTarget)}/>
 <input hidden ref={files} type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>load(e.currentTarget)}/>
 <div className="actions">
 <button onClick={()=>camera.current?.click()}><Camera/>{shot?'Scatta di nuovo':'Scatta foto'}</button>
 <button className="light" onClick={()=>files.current?.click()}><ImagePlus/>{shot?'Sostituisci foto':'Scegli foto'}</button>
 </div>
 <p>JPEG, PNG o WebP. Su PC il pulsante di scatto può aprire la selezione file.</p>
 {error&&<p role="alert">{error}</p>}
 </div>
 <div>
 <div className="preview">{shot?
 <img ref={preview} src={shot.url} alt={'Anteprima '+views[index][0].toLowerCase()} style={{transform:'rotate('+shot.turn+'deg)'}}/>
 :<Camera size={56} strokeWidth={1.2}/>}</div>
 {shot&&<div className="actions">
 <button className="light" onClick={()=>update({url:shot.url,turn:(shot.turn+90)%360})}><RotateCw/>Ruota 90°</button>
 <button className="danger" onClick={()=>update(null)}>Rimuovi foto</button></div>}
 </div>
 </section>
 {shot&&!shot.data&&<div className="actions">
 <button onClick={()=>analyze()}>{running?'Elaborazione locale…':'Rileva punti'}</button>
 <button className="light" onClick={()=>analyze(true)}>Inserisci punti a mano</button></div>}
 {shot?.data&&<>
 <Editor source={"Foto "+views[index][0].toLowerCase()} profile={bike.data.type || rider.data.use} key={shot.url} data={shot.data} url={shot.url} turn={shot.turn} lateral={index===0}
 change={data=>update({...shot,data})}/>
 <button className="light" onClick={()=>update({url:shot.url,turn:shot.turn})}>Azzera punti</button>
 <p>Ruotando o sostituendo la foto perderai i punti di questa vista.</p></>}
 <div className="actions">
 {shot&&count<3&&<button onClick={()=>{select(shots.indexOf(null));setError('')}}>Prossima vista</button>}
 <button className="light" onClick={close}>Torna alla dashboard</button>
 </div>
 </fieldset>
 </div>
}
