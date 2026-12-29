import {ArrowRight,Bike,UserRound,ShieldCheck} from 'lucide-react'
import {Figure} from './Figure'

export function Home({start,existing}:{start:()=>void,existing:boolean}){
 return <>
 <section className="hero">
 <div><small>INCONTROPEDALE • CICLOFFICINA SOCIALE • BETA</small>
 <h1>La tua bici,<br/><em>su misura.</em></h1>
 <p>Raccogli le tue misure e le regolazioni di ogni bicicletta. Puoi iniziare con una foto, anche senza rullo.</p>
 <button onClick={start}>{existing?'Apri dashboard':'Crea profilo'} <ArrowRight/></button></div>
 <Figure/>
 </section>
 <div className="cards">
 <section><UserRound/><h2>Il tuo profilo</h2><p>Annota le misure del corpo, la mobilità e le tue abitudini in sella.</p></section>
 <section><Bike/><h2>Le tue biciclette</h2><p>Conserva una scheda tecnica distinta per ogni bici, dalla urbana alla gravel.</p></section>
 <section><ShieldCheck/><h2>Privacy locale</h2><p>Usa un codice anonimo. Le schede restano in questo browser. Esporta i report prima di cancellare i dati.</p></section>
 </div></>
}
