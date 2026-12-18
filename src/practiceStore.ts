import { advance, initial, questionKey, type Question, type Attempt, type Action, type Round } from './domain/practice'

type Status = 'loading' | 'saving' | 'saved' | 'memory' | 'conflict'
function open():Promise<IDBDatabase> {
  return new Promise((resolve,reject)=>{
    const request = indexedDB.open('embeddedlab-study',1)
    request.onupgradeneeded = ()=>{
      request.result.createObjectStore('rounds')
      request.result.createObjectStore('attempts',{keyPath:'id'})
    }
    request.onerror = () => reject(request.error)
    let blocked = false
    request.onblocked = () => {blocked=true; reject(new Error('blocked'))}
    request.onsuccess = ()=>{
      const db = request.result
      if(blocked) return db.close()
      db.onversionchange = ()=>db.close()
      resolve(db)
    }
  })
}

let connection:Promise<IDBDatabase> | undefined
const stores = new Map<string,ReturnType<typeof createStore>>()
export function practiceStore(item:Question) {
  const key=questionKey(item)
  if(!stores.has(key)) stores.set(key,createStore(item))
  return stores.get(key)!
}

const temporary=new Map<string,Attempt>()
export async function readAttempts() {
  await Promise.all([...stores.values()].map(s=>s.settled()))
  try {
    const db=await (connection ??= open())
    const records=await new Promise<Attempt[]>((resolve,reject)=>{
      const tx=db.transaction('attempts')
      const read=tx.objectStore('attempts').getAll()
      tx.oncomplete=()=>resolve(read.result)
      tx.onabort=()=>reject(tx.error)
    })
    const all=new Map(records.map(a=>[a.id,a]))
    temporary.forEach((a,id)=>{if(!all.has(id)) all.set(id,a)})
    return {records:[...all.values()],limited:temporary.size>0}
  } catch {return {records:[...temporary.values()],limited:true}}
}

function createStore(item:Question) {
  const key=questionKey(item)
  let state:{round:Round,status:Status} = {round:initial,status:'loading'}
  const listeners = new Set<()=>void>()
  const snapshot = () => state
  function subscribe(fn:()=>void) {
    listeners.add(fn)
    return ()=>{listeners.delete(fn)}
  }
  function publish(round:Round,status:Status) {
    if(status==='memory' && round.result) temporary.set(round.result.id,round.result)
    state = {round,status}
    listeners.forEach(fn=>fn())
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
  let ready:Promise<void> | undefined
  function loadRound() {
    if(ready) return
    connection ??= open()
    ready=connection.then(async connection=>{
      db=connection
      publish(await transact(db),'saved')
    }).catch(()=>publish(initial,'memory'))
  }

  // Update the screen immediately. Queue durable writes in the same order as taps.
  let queue = Promise.resolve()
  let generation = 0
  function dispatch(action:Action) {
    if(state.status==='loading') return
    const before=state.round
    const after=advance(before,action,item)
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
  async function reviewAgain(){
    loadRound()
    await ready
    await queue
    if(state.status!=='memory'){
      try {publish(await transact(db),'saved')}
      catch {publish(state.round,'memory')}
    }
    // An unfinished retry may already contain a draft.
    if(state.round.result) dispatch({type:'retry'})
    await queue
  }
  return {subscribe,snapshot,loadRound,dispatch,reviewAgain,settled:()=>queue}
}

// Stage mark changes with the study records. Replay on startup if interrupted.
export const pendingKey='backup:pendingMarks'
export async function studyDatabase(){
  await Promise.all([...stores.values()].map(s=>s.settled()))
  if(temporary.size || [...stores.values()].some(s=>s.snapshot().status==='memory'))
    throw Error('存在仅本次有效的记录，无法安全备份或恢复。')
  return connection ??= open()
}
