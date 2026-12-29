import {Capture} from '../archive/Capture'
import {useState} from 'react'
import {types} from '../model'
import type {Frame} from '../pose/points'
import {evaluate,kneeRange,profiles} from './rules'
import './assessment.css'

type Props={source:string,angles:Record<string,string>,data:Frame,side:number,lateral:boolean,profile:string}
const degrees=(n:number)=>n.toLocaleString('it',{maximumFractionDigits:1})+'°'

export function Assessment({source,angles,data,side,lateral,profile}:Props){
 const [verified,verify]=useState(false)
 const [repeated,repeat]=useState(false)
 const [use,choose]=useState(types.includes(profile)?profile:'')
 const result=evaluate(data,side,lateral,verified)
 return <><section className="assessment">
 <small>ANALISI STATICA · ORIENTATIVA</small>
 <h2>{lateral?'Flessione del ginocchio · '+(side?'destro':'sinistro'):'Allineamento apparente delle ginocchia'}</h2>
 {result.kind==='retake'?<p role="status"><strong>Qualità insufficiente. Ripeti lo scatto.</strong> Inquadra chiaramente anca, ginocchio e caviglia {lateral?'del lato vicino':'di entrambi i lati'}. Verifica che i punti siano distinti e nella posizione corretta. Nessuna regolazione proposta.</p>:<>
 <label className="verify"><input type="checkbox" checked={verified} onChange={e=>{verify(e.target.checked);repeat(false)}}/>
 {lateral?'Confermo foto nitida, in piano e di lato, punti verificati sul lato vicino, pedivella verticale a ore 6 e piede in appoggio naturale.':
 'Confermo foto nitida, in piano e centrata sul telaio, pedivelle orizzontali e punti verificati su entrambe le gambe.'}</label>
 {result.kind==='pending'?<p>Verifica le condizioni prima del confronto. Se non puoi confermarle, ripeti lo scatto.</p>:<>
 <p><strong>Qualità del rilievo</strong> · Controlli geometrici superati, posa confermata da te. Punti manuali usati nella misura: {result.manual}. Precisione non stimata.</p>
 {result.kind==='frontal'?<>
 <h3>Scostamento dalla linea retta</h3>
 <p>Sinistra {degrees(result.deviations[0])} · Destra {degrees(result.deviations[1])} · Differenza assoluta {degrees(result.difference)}</p>
 <p>Il riferimento geometrico è 0° per tre punti in linea. Non esiste qui una fascia obiettivo. La differenza può dipendere dalla prospettiva e dalla diversa posizione dei pedali. Ripeti invertendo i pedali. Evita di modificare piedi o tacchette sulla base di questa sola immagine.</p>
 </>:<>
 <div className="comparison">
 <div>Flessione misurata<strong>{degrees(result.value)}</strong></div>
 <div>Intervallo orientativo<strong>{kneeRange.min}–{kneeRange.max}°</strong></div>
 </div>
 <h3>Possibile interpretazione</h3><p>{result.reading}</p>
 <h3>Prossima verifica</h3>
 {result.trial?<><p>Controlla l’appoggio del piede e ripeti la foto senza cambiare la bici. Se il risultato varia, verifica di nuovo la ripresa.</p>
 <label className="verify"><input type="checkbox" checked={repeated} onChange={e=>repeat(e.target.checked)}/>Ho ottenuto lo stesso scostamento su un secondo scatto nelle stesse condizioni.</label>
 {repeated&&<p role="status"><strong>{result.trial}</strong> Segna la posizione iniziale e rispetta i limiti del reggisella. In caso di dubbi rivolgiti alla ciclofficina.</p>}</>:<p>Mantieni l’altezza attuale se pedali comodamente.</p>}
 <p><strong>Limiti</strong> · Riferimento statico Holmes per adulti, in estensione con pedivella in basso. Non applicarlo a video o assetti speciali. La foto non isola la causa di uno scostamento. Gli altri angoli sono descrittivi.</p>
 <label>Profilo d’uso per questa verifica<select value={use} onChange={e=>choose(e.target.value)}>
 <option value="">Scegli il profilo</option>{types.map(t=><option key={t}>{t}</option>)}</select></label>
 {use&&<p>{profiles[use]}</p>}
 <details><summary>Controlli di comfort, uno alla volta</summary>
 <ul>
 <li>Arretramento. Verifica che il bacino resti stabile senza spingere sulle mani. Evita di avanzare la sella solo per avvicinare il manubrio.</li>
 <li>Inclinazione. Parti dal riferimento del produttore e verifica se scivoli o devi sostenerti sui polsi.</li>
 <li>Manubrio. Prova un’altezza che consenta di guardare avanti e azionare i freni senza irrigidire le spalle.</li>
 <li>Attacco. Dopo aver verificato la seduta, fai valutare una lunghezza diversa se la presa obbliga a distendere completamente le braccia.</li>
 <li>Piedi. Cerca un appoggio stabile senza forzare l’orientamento. Fai controllare le tacchette da una persona competente.</li>
 </ul></details>
 <p>Modifica un solo parametro per volta, di poco. Ripeti la foto e prova in sicurezza. Se il comfort peggiora, torna alla posizione iniziale. Per fastidi persistenti consulta un professionista.</p>
 </>}
 </>}
 </>}
 </section>
 {(result.kind==='lateral'||result.kind==='frontal')&&<Capture reading={{
  source:lateral?source+' · '+(side?'destra':'sinistra'):source,
  quality:'Controlli geometrici superati, posa confermata. Punti manuali nel controllo: '+result.manual+'. Precisione non stimata.',
  angles:result.kind==='lateral'?angles:{
   'Scostamento sinistro':result.deviations[0].toFixed(1),
   'Scostamento destro':result.deviations[1].toFixed(1),
   'Differenza assoluta':result.difference.toFixed(1)
  }
 }}/>}
 </>
}
