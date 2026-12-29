import type {Rider} from './model'

function open(){
 return new Promise<IDBDatabase>((resolve,reject)=>{
  const req=indexedDB.open('bike4city-bikefit',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('riders',{keyPath:'id'})
  req.onsuccess=()=>resolve(req.result)
  req.onerror=()=>reject(req.error)
 })
}

// Una sola transazione evita sovrascritture tra schede aperte.
export async function profiles(change?:(store:IDBObjectStore,refresh:()=>void)=>void){
 const db=await open()
 try {
  return await new Promise<Rider[]>((resolve,reject)=>{
   const tx=db.transaction('riders',change?'readwrite':'readonly')
   const store=tx.objectStore('riders')
   tx.onabort=()=>reject(tx.error)
   function refresh(){
    const all=store.getAll()
    tx.oncomplete=()=>resolve(all.result)
   }
   if(change) change(store,refresh)
   else refresh()
  })
 } finally {db.close()}
}

export function save(previous:Rider|undefined,next?:Rider){
 return profiles((store,refresh)=>{
  if(!previous){store.add(next); return refresh()}
  const request=store.get(previous.id)
  request.onsuccess=()=>{
   if(JSON.stringify(previous)!==JSON.stringify(request.result)) return store.transaction.abort()
   else if(next) store.put(next)
   else store.delete(previous.id)
   refresh()
  }
 })
}
