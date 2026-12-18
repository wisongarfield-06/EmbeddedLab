import { advance, initial, key, type Action, type Round } from './domain/practice'

type Status = 'loading' | 'saving' | 'saved' | 'memory' | 'conflict'
let state:{round:Round,status:Status} = {round:initial,status:'loading'}
const listeners = new Set<()=>void>()
export const snapshot = () => state
export function subscribe(fn:()=>void) {
  listeners.add(fn)
  return ()=>{listeners.delete(fn)}
}
function publish(round:Round,status:Status) {
  state = {round,status}
  listeners.forEach(fn=>fn())
}

function open():Promise<IDBDatabase> {
  return new Promise((resolve,reject)=>{
    const request = indexedDB.open('embeddedlab-study',1)
    request.onupgradeneeded = ()=>{
      request.result.createObjectStore('rounds')
      request.result.createObjectStore('attempts',{keyPath:'id'})
    }
    request.onerror = () => reject(request.error)
    request.onblocked = () => reject(new Error('blocked'))
    request.onsuccess = ()=>{
      const db = request.result
      if(state.status==='memory') return db.close()
      db.onversionchange = ()=>db.close()
      resolve(db)
    }
  })
}

// A read and conditional write share one transaction, including across browser tabs.
function transact(db:IDBDatabase, change?:{before:Round,after:Round}):Promise<Round> {
  return new Promise((resolve,reject)=>{
    const tx = db.transaction(['rounds','attempts'],change?'readwrite':'readonly')
    const rounds = tx.objectStore('rounds')
    const read = rounds.get(key)
    let current:Round
    read.onsuccess = ()=>{
      current = read.result ?? initial
      if (!change) return
      const {before,after} = change
      if(current.number!==before.number || current.selected!==before.selected ||
         Boolean(current.result)!==Boolean(before.result)) return
      if(after.result) tx.objectStore('attempts').add(after.result)
      rounds.put(after,key)
      current = after
    }
    tx.oncomplete = ()=>resolve(current)
    tx.onabort = ()=>reject(tx.error)
  })
}

let db:IDBDatabase
let started = false
export function loadRound() {
  if(started) return
  started = true
  open().then(async connection=>{
    db=connection
    publish(await transact(db),'saved')
  }).catch(()=>publish(initial,'memory'))
}

// Update the screen immediately. Queue durable writes in the same order as taps.
let queue = Promise.resolve()
let generation = 0
export function dispatch(action:Action) {
  if(state.status==='loading') return
  const before=state.round
  const after=advance(before,action)
  if(before===after) return
  if(state.status==='memory') return publish(after,'memory')
  publish(after,'saving')
  const token = generation
  queue = queue.then(async ()=>{
    if(token!==generation) return
    const current = await transact(db,{before,after})
    if(current!==after) {
      generation++
      publish(current,'conflict')
    } else if(state.round===after) publish(after,'saved')
  }).catch(()=>{
    generation++
    publish(state.round,'memory')
  })
}
