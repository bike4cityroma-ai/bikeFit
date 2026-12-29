import type {Session} from './archive/session'
export type Sheet = Record<string,string>
export type Bike = {id:string, data:Sheet,sessions?:Session[]}
export type Rider = Bike & {bikes:Bike[]}
export type Field = [string,string, ('positive'|'signed'|'notes'|string[])?]
export const types=['Urbana','Cicloturismo','Trekking','Gravel','Bici da corsa','MTB','E-bike']
export const riderFields:Field[]=[
 ['name','Nome o identificativo anonimo'],
 ['use','Utilizzo principale',types],
 ['height','Altezza (cm)','positive'],
 ['inseam','Cavallo (cm)','positive'],
 ['torso','Lunghezza busto (cm)','positive'],
 ['arms','Lunghezza braccia (cm)','positive'],
 ['shoulders','Larghezza spalle (cm)','positive'],
 ['foot','Lunghezza piede (cm)','positive'],
 ['mobility','Mobilità articolare indicativa',['Limitata','Media','Elevata']],
 ['experience','Esperienza ciclistica',['Principiante','Intermedia','Avanzata']],
 ['notes','Fastidi riferiti (facoltativo)','notes']
]
export const bikeFields:Field[]=[
 ['brand','Marca'],['model','Modello'],['type','Tipologia',types],['size','Taglia telaio'],
 ['crank','Lunghezza pedivelle (mm)','positive'],
 ['height','Altezza sella (mm)','positive'],
 ['offset','Arretramento sella (mm)','signed'],
 ['tilt','Inclinazione sella (°)','signed'],
 ['reach','Distanza sella–manubrio (mm)','positive'],
 ['drop','Dislivello sella–manubrio (mm)','signed'],
 ['stem','Lunghezza attacco manubrio (mm)','positive'],
 ['width','Larghezza manubrio (mm)','positive'],
 ['pedals','Tipologia pedali',['Piattaforma','A sgancio rapido','Ibridi','Altro']]
]
export const riderName=(r:Rider)=>r.data.name||'Anonimo '+r.id.slice(0,5)
export const bikeName=(b:Bike)=>[b.data.brand,b.data.model].filter(Boolean).join(' ')||'Bici '+b.id.slice(0,5)
