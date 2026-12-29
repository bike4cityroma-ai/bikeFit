import {internalDeg} from '../geometry/angles.ts'
import {measurements,usable,type Frame} from '../pose/points.ts'

export const profiles:Record<string,string>={
 'Urbana':'Controlla se puoi guardare avanti e raggiungere i freni con le spalle rilassate. Se necessario valuta un manubrio leggermente più alto.',
 'Cicloturismo':'Prova la presa abituale con il carico previsto. Se tendi a scivolare, verifica prima il sostegno e l’inclinazione della sella.',
 'Trekking':'Verifica di poter alternare le prese mantenendo la seduta stabile. Controlla l’arretramento prima di valutare la distanza dalle manopole.',
 'Gravel':'Verifica la presa sui comandi e la stabilità del busto con gomiti morbidi. Se la presa richiede uno sforzo, valuta la posizione del manubrio.',
 'Bici da corsa':'Prova la presa sui comandi senza bloccare i gomiti. Se devi allungarti, fai verificare la lunghezza dell’attacco dopo aver stabilizzato la seduta.',
 'MTB':'Verifica l’accesso alle leve con i gomiti liberi. Controlla l’appoggio dei piedi sui pedali. La posizione seduta non descrive la guida in discesa.',
 'E-bike':'A motore spento, controlla di raggiungere freni e comandi senza spostare il bacino. Verifica prima la posizione del manubrio.'
}

export const kneeRange = {min:25,max:35}
export function compareKnee(degrees:number){
 const value=Math.round(degrees*10)/10
 if(value<kneeRange.min) return {value,reading:'La gamba appare più estesa del riferimento.',trial:'Valuta un lieve abbassamento della sella.'}
 if(value>kneeRange.max) return {value,reading:'Il ginocchio appare più flesso del riferimento.',trial:'Valuta un lieve rialzo della sella.'}
 return {value,reading:'La flessione rientra nel riferimento. Questo dato da solo non conferma il comfort.',trial:null}
}

// Il controllo riguarda solo i tre punti impiegati per la misura.
function leg(data:Frame, side:number){
 const [hip,knee,ankle]=data.points[side].slice(3,6)
 if(!hip||!knee||!ankle||![hip,knee,ankle].every(usable)) return null
 if(!(hip.y<knee.y && knee.y<ankle.y)) return null
 const minimum=Math.max(12,Math.max(data.width,data.height)*0.04)
 if(Math.min(Math.hypot(hip.x-knee.x,hip.y-knee.y),
             Math.hypot(knee.x-ankle.x,knee.y-ankle.y))<minimum) return null
 return {hip,knee,ankle,manual:[hip,knee,ankle].filter(p=>p.manual).length}
}

export function evaluate(data:Frame,side:number,lateral:boolean,verified:boolean){
 const selected=leg(data,side)
 const other=leg(data,1-side)
 if(!selected||(!lateral&&!other)) return {kind:'retake'} as const
 if(!verified) return {kind:'pending'} as const
 if(lateral){
  const angle=measurements(data.points[side]).knee.flexionDeg
  if(angle===null || !Number.isFinite(angle) || angle<10 || angle>50) return {kind:'retake'} as const
  return {kind:'lateral',manual:selected.manual,...compareKnee(angle)} as const
 }
 // Deviazione senza segno dalla rettilineità nel piano dell'immagine.
 const deviations=data.points.map(row=>180-internalDeg(row[3],row[4],row[5])!)
 return {kind:'frontal',manual:selected.manual+other!.manual,deviations,
  difference:Math.abs(deviations[0]-deviations[1])} as const
}
