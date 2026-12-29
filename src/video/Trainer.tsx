import {Capture} from '../archive/Capture'
import {PassReview} from './PassReview'
import {evaluatePass} from './pass'
import {Trend} from './Trend'
import {useEffect,useRef,useState} from 'react'
import {bikeName,riderName,type Bike,type Rider} from '../model'
import {Editor} from '../pose/Editor'
import {analyze,labels,rate,type Sample} from './cycles'
import {sample} from './sample'
import './trainer.css'

type Props={pass:boolean,rider:Rider,bike:Bike,mark:(present:boolean)=>void,close:()=>void}
const sec=(t:number)=>t.toFixed(2).replace('.',',')+' s'
const deg=(v:number)=>v.toFixed(1).replace('.',',')+'°'

export function Trainer({pass,rider,bike,mark,close}:Props){
 const minimum=pass?0.5:2
 const player=useRef<HTMLVideoElement>(null)
 const task=useRef<AbortController|null>(null)
 const [url,setUrl]=useState('')
 const [duration,length]=useState(0)
 const [start,begin]=useState(0)
 const [end,finish]=useState(0)
 const [confirmed,confirmPose]=useState(false)
 const [side,choose]=useState(0)
 const [error,fail]=useState('')
 const [progress,report]=useState<number|null>(null)
 const [samples,save]=useState<Sample[]>([])
 const [index,select]=useState(0)
 const busy=progress!==null
 const result=analyze(samples,side)
 const selected=samples[index]
 const row=result.rows[index]
 useEffect(()=>()=>{task.current?.abort();if(url)URL.revokeObjectURL(url)},[url])
 function reset(){
  save([]);select(0);fail('')
 }
 function replace(file?:File){
  reset();length(0);begin(0);finish(0);confirmPose(false)
  mark(!!file);setUrl(file?URL.createObjectURL(file):'')
 }
 async function run(){
  const video=player.current!
  video.pause()
  const controller=task.current=new AbortController()
  report(0); reset()
  try{
   const frames=await sample(video,start,end,controller.signal,report)
   if(!controller.signal.aborted){
    save(frames)
    if(pass) select(evaluatePass(frames,side).best?.i??Math.floor(frames.length/2))
   }
  }catch{
   if(!controller.signal.aborted)fail('Analisi interrotta. Verifica codec, supporto WebAssembly e disponibilità del modello locale. Prova un filmato più breve.')
  }finally{report(null)}
 }
 function update(changes:Partial<Sample>){
  save(samples.map((s,i)=>index===i?{...s,...changes}:s))
 }
 return <div className="trainer">
 <small>{riderName(rider)} · {bikeName(bike)}</small>
 <h1>{pass?'Video senza rullo':'Video su rullo'}</h1>
 <section>
 {pass?<p>Usa un’area pianeggiante chiusa al traffico. Fissa la camera fuori dalla traiettoria, in piano all’altezza dell’anca, perpendicolare al percorso. Fai un solo passaggio rettilineo a velocità moderata. Non seguire il ciclista con la camera. Inquadra tutta la bici, senza zoom o grandangolo.</p>:<p>Usa un rullo stabile e una camera fissa, di lato e all’altezza dell’anca. Inquadra un solo ciclista, piedi compresi, con luce uniforme. Pedala regolarmente per almeno quattro giri. Usa velocità reale, preferibilmente 30 fotogrammi al secondo o più.</p>}
 <p>Video e punti restano in memoria fino alla rimozione o all’uscita. Una nuova analisi sostituisce le correzioni.</p>
 <label>Scegli video locale (MP4 o WebM)<input type="file" accept="video/mp4,video/webm" disabled={busy} onChange={e=>{
  const file=e.target.files?.[0];e.target.value=''
  if(file) replace(file)
 }}/></label>
 {url&&<>
 <video key={url} ref={player} src={url} muted playsInline controls={!busy} preload="auto"
 onLoadedMetadata={e=>{
  const v=e.currentTarget
  if(!Number.isFinite(v.duration)||!v.videoWidth) return fail('Durata o immagine non disponibile. Prova un altro file.')
  length(v.duration);finish(Math.min(5,v.duration))
 }} onError={()=>fail('Video non leggibile. Prova MP4 o WebM con un codec supportato dal browser.')}/>
 <fieldset disabled={busy}>
 <button className="danger" onClick={()=>replace()}>Rimuovi video</button>
 {duration>0&&<>
 <p>Metti in pausa e imposta gli estremi del tratto da analizzare ({pass?'0,5':'2'}–8 secondi).</p>
 <div className="actions">
 <button className="light" onClick={()=>{reset();begin(player.current!.currentTime)}}>Inizio qui · {sec(start)}</button>
 <button className="light" onClick={()=>{reset();finish(player.current!.currentTime)}}>Fine qui · {sec(end)}</button>
 </div>
 <label>Lato vicino alla fotocamera<select value={side} onChange={e=>{choose(Number(e.target.value));confirmPose(false)}}>
 <option value="0">Sinistro</option><option value="1">Destro</option></select></label>
 <label className="verify"><input type="checkbox" checked={confirmed} onChange={e=>confirmPose(e.target.checked)}/>{pass?'Confermo area chiusa al traffico, camera fissa, lato vicino corretto e passaggio nitido di profilo al centro.':'Confermo ripresa laterale nitida, lato corretto e pedalata regolare sul rullo.'}</label>
 {end-start<minimum||end-start>8?<p role="alert">Seleziona un tratto tra {pass?'0,5':'2'} e 8 secondi, con la fine dopo l’inizio.</p>:
 <button disabled={!confirmed||busy} onClick={run}>Analizza tratto</button>}
 </>}
 </fieldset>
 </>}
 {busy&&<div className="actions"><span role="status">Analisi locale · {progress}%</span><button onClick={()=>task.current?.abort()}>Interrompi</button></div>}
 {error&&<p role="alert">{error}</p>}
 </section>
 {selected&&confirmed&&pass&&<PassReview samples={samples} side={side} index={index} select={select} update={update}/>}
 {selected&&confirmed&&!pass&&<>
 <section>
 <h2>Pedalata · {side?'destra':'sinistra'}</h2>
 <p role="status">{result.valid}/{samples.length} campioni utilizzabili per il ginocchio · {result.cycles.length} giri completi stimati</p>
 {!result.reliable?<p><strong>Qualità insufficiente. Ripeti la ripresa.</strong> Servono almeno due giri completi e l’80% di campioni utilizzabili. Verifica anche il lato scelto.</p>:
 <><h3>Estremi nei giri completi</h3>
 <dl>{labels.map((name,i)=>{
  const range=result.ranges[i]
  return <div key={name}><dt>{name}</dt><dd>{range?deg(range.min)+' – '+deg(range.max)+' · '+range.count+'/'+result.total+' campioni':'Copertura insufficiente'}</dd></div>
 })}</dl></>}
 <p>Stima a {rate} campioni/s dalla quota della caviglia rispetto all’anca. I punti alto e basso sono approssimativi. Controlla lo scheletro prima di usare i risultati. Le soglie statiche non si applicano.</p>
 {result.cycles.map(({start,bottom,end},i)=><div className="actions" key={start}>Giro {i+1}
 <button className="light" onClick={()=>select(start)}>Alto {sec(samples[start].time)}</button>
 <button className="light" onClick={()=>select(bottom)}>Basso {sec(samples[bottom].time)}</button>
 <button className="light" onClick={()=>select(end)}>Fine {sec(samples[end].time)}</button></div>)}
 {result.reliable&&<Capture reading={{
  source:'Rullo · estremi · '+(side?'destra':'sinistra'),
  quality:result.cycles.length+' giri stimati · '+result.valid+'/'+samples.length+' campioni utilizzabili.',
  angles:Object.fromEntries(labels.flatMap((name,i)=>{
   const range=result.ranges[i]
   return [[name+' min',range?.min.toFixed(1)??''],[name+' max',range?.max.toFixed(1)??'']]
  }))
 }}/>}
 <Trend rows={result.rows} index={index} select={select}/>
 <label>Campione {index+1} · {sec(row.time)} · {row.y===null?'Non utilizzabile':row.phase}
 <input type="range" min={0} max={samples.length-1} value={index} onChange={e=>select(Number(e.target.value))}/></label>
 <div className="actions">
 <button disabled={!index} onClick={()=>select(index-1)}>Precedente</button>
 <button disabled={index===samples.length-1} onClick={()=>select(index+1)}>Successivo</button>
 <button className="light" onClick={()=>update({excluded:!selected.excluded})}>{selected.excluded?'Reincludi campione':'Escludi campione'}</button>
 </div>
 <p>La correzione riguarda solo il campione selezionato. I risultati si aggiornano a ogni modifica.</p>
 </section>
 <Editor source={row.y===null?undefined:'Rullo · campione'} quality={row.time.toFixed(2)+' s · '+row.phase+' · '+(result.reliable?'Copertura sufficiente':'Copertura insufficiente')} profile={bike.data.type} url={selected.image} data={selected.data} videoSide={side} turn={0} lateral change={data=>update({data})}/>
 </>}
 <button className="light" disabled={busy} onClick={close}>Torna alla dashboard</button>
 </div>
}
