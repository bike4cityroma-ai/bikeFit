import {Editor} from '../pose/Editor'
import type {Sample} from './cycles'
import {evaluatePass} from './pass'

type Props={samples:Sample[],side:number,index:number,select:(i:number)=>void,update:(s:Partial<Sample>)=>void}
export function PassReview({samples,side,index,select,update}:Props){
 const {frames,usableFrames,problems,best,variation}=evaluatePass(samples,side)
 const selected=samples[index], current=frames[index]
 const accepted=!problems.length && typeof current!=='string'
 return <>
 <section className="pass">
 <h2>Passaggio laterale · {side?'destra':'sinistra'}</h2>
 <p role="status">{usableFrames.length}/{samples.length} campioni centrali utilizzabili per il controllo</p>
 {usableFrames.length>=3&&<p>Variazione apparente del busto: {(variation*100).toFixed(1)}%</p>}
 {problems.length?<><h3>Attendibilità insufficiente</h3>
 <ul>{problems.map(reason=><li key={reason}>{reason}</li>)}</ul>
 <p>Verifica i punti e il lato. Se il problema persiste, ripeti il passaggio più lentamente, su una linea parallela al piano della camera.</p></>:
 <p>Controlli preliminari superati. Verifica che il telaio sia di profilo e i punti siano corretti prima di leggere gli angoli.</p>}
 <p>La fascia centrale copre il 40% della larghezza. La lunghezza proiettata del busto può cambiare anche per effetto della postura. Questi controlli non misurano l’angolo della fotocamera.</p>
 {best&&<button className="light" onClick={()=>select(best.i)}>Vai al campione più centrale</button>}
 <label>Campione {index+1} di {samples.length} · {selected.time.toFixed(2)} s
 <input type="range" min="0" max={samples.length-1} value={index} onChange={e=>select(Number(e.target.value))}/></label>
 <div className="actions">
 <button disabled={!index} onClick={()=>select(index-1)}>Precedente</button>
 <button disabled={index===samples.length-1} onClick={()=>select(index+1)}>Successivo</button>
 <button className="light" onClick={()=>update({excluded:!selected.excluded})}>{selected.excluded?'Reincludi campione':'Escludi campione'}</button>
 </div>
 <strong>{typeof current==='string'?current:accepted?'Campione selezionato per la lettura':'Solo revisione dei punti'}</strong>
 {problems.length===0&&<details><summary>Flessione del ginocchio nel passaggio</summary>
 <p>Seleziona un istante per controllarlo. Il tratto può coprire solo parte di un giro. Non applicare le soglie statiche.</p>
 <div className="actions">{usableFrames.map(f=><button key={f.i} className={index===f.i?'':'light'}
 onClick={()=>select(f.i)}>{samples[f.i].time.toFixed(2)} s · {f.angle.toFixed(1)}°</button>)}</div></details>}
 </section>
 <Editor source="Passaggio" quality={selected.time.toFixed(2)+' s · '+usableFrames.length+'/'+samples.length+' centrali. Variazione busto '+(variation*100).toFixed(1)+'%.'} profile="" videoSide={side} hideAngles={!accepted} lateral data={selected.data} url={selected.image} turn={0} change={data=>update({data})}/>
 </>
}
