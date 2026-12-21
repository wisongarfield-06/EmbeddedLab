import {flushWriting} from './writingStore'
import {validateWork} from './domain/writing'
import {fingerprint,plan,snapshot,type Backup} from './domain/backup'
import type {Marks} from './domain/review'
import {studyDatabase,pendingKey} from './practiceStore'

export async function readBackup(marks:Marks,incoming?:Backup,expected?:string){
  await flushWriting()
  const db=await studyDatabase()
  return new Promise<Backup>((resolve,reject)=>{
    const tx=db.transaction(['attempts','rounds'],incoming?'readwrite':'readonly')
    const attempts=tx.objectStore('attempts'), rounds=tx.objectStore('rounds')
    const history=attempts.getAll(),keys=rounds.getAllKeys(),values=rounds.getAll()
    let local:Backup
    let problem:unknown
    values.onsuccess=()=>{
      try {
        if(keys.result.includes(pendingKey)) throw Error('有待完成的标记恢复，请刷新页面。')
        local=snapshot(history.result,new Map(keys.result.map((key,i)=>[String(key),values.result[i]])),marks)
        const writing=validateWork(values.result.filter((_,i)=>String(keys.result[i]).startsWith('write.')))
        if(writing.length)local.writing=writing
        if(!incoming) return
        if(fingerprint(local)!==expected) throw Error('本机记录已变化，请重新选择文件。')
        const changes=plan(local,incoming)
        for(const a of changes.additions) attempts.add(a)
        for(const w of changes.writing)rounds.add(w,w.key)
        changes.rounds.forEach((round,key)=>rounds.put(round,key))
        if(Object.keys(changes.marks).length) rounds.add(changes.marks,pendingKey)
      } catch(e){problem=e;tx.abort()}
    }
    tx.onabort=()=>reject(problem??Error('写入未完成，本机学习记录未更改。'))
    tx.oncomplete=()=>resolve(local)
  })
}

// Both writes are idempotent. Remove the journal only after preferences commit.
export async function completeMarks(preferences:IDBDatabase){
  const db=await studyDatabase()
  const marks=await new Promise<Marks|undefined>((resolve,reject)=>{
    const read=db.transaction('rounds').objectStore('rounds').get(pendingKey)
    read.onsuccess=()=>resolve(read.result)
    read.onerror=()=>reject(read.error)
  })
  if(!marks) return
  await new Promise<void>((resolve,reject)=>{
    const tx=preferences.transaction('settings','readwrite')
    for(const [key,value] of Object.entries(marks)) tx.objectStore('settings').put(value,key)
    tx.oncomplete=()=>resolve()
    tx.onabort=()=>reject(tx.error)
  })
  await new Promise<void>((resolve,reject)=>{
    const tx=db.transaction('rounds','readwrite')
    const store=tx.objectStore('rounds')
    const read=store.get(pendingKey)
    read.onsuccess=()=>{if(JSON.stringify(read.result)===JSON.stringify(marks)) store.delete(pendingKey)}
    tx.oncomplete=()=>resolve()
    tx.onabort=()=>reject(tx.error)
  })
}
