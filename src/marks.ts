import { completeMarks } from './backupStore'
import { useSyncExternalStore } from 'react'
import { openPreferences } from './preferences'
import type { Marks } from './domain/review'

const listeners=new Set<()=>void>()
let state:{marks:Marks,mode:'loading'|'ready'|'saving'|'memory'}={marks:{},mode:'loading'}
function publish(marks:Marks,mode:typeof state.mode) {
  state={marks,mode}
  listeners.forEach(fn=>fn())
}
const subscribe=(fn:()=>void)=>{
  listeners.add(fn)
  return ()=>{listeners.delete(fn)}
}
export const useMarks=()=>useSyncExternalStore(subscribe,()=>state)

let db:IDBDatabase
function refresh(){
  if(state.mode==='memory'||state.mode==='saving'||!db) return
  const tx=db.transaction('settings')
  const request=tx.objectStore('settings').openCursor()
  const marks:Marks={}
  const before=state
  request.onsuccess=()=>{
    const cursor=request.result
    if(!cursor) return
    const key=String(cursor.key)
    if(/^(star|mastered):/.test(key)) marks[key]=cursor.value
    cursor.continue()
  }
  tx.oncomplete=()=>{if(before===state) publish(marks,'ready')}
  tx.onabort=()=>publish(state.marks,'memory')
}
openPreferences().then(async connection=>{
  await completeMarks(connection)
  db=connection
  refresh()
  window.addEventListener('focus',()=>{
    try {refresh()} catch {publish(state.marks,'memory')}
  })
}).catch(()=>publish({},'memory'))

export function setMark(key:string,value:string){
  if(state.mode==='loading'||state.mode==='saving') return
  const marks={...state.marks,[key]:value}
  if(state.mode==='memory') return publish(marks,'memory')
  publish(marks,'saving')
  try {
    const tx=db.transaction('settings','readwrite')
    const store=tx.objectStore('settings')
    if(value) store.put(value,key)
    else store.delete(key)
    tx.oncomplete=()=>publish(marks,'ready')
    tx.onabort=()=>publish(marks,'memory')
  } catch {publish(marks,'memory')}
}
