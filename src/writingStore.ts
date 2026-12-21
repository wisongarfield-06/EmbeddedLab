import {studyDatabase} from './practiceStore'
import {emptyWork,validateWork,type Work} from './domain/writing'

const memory=new Map<string,Work>()
let queue=Promise.resolve()
export async function flushWriting(){
  await queue
  if(memory.size)throw Error('有未写入本机的手写记录，请先复制草稿。')
}
export async function loadWork(key:string){
  await queue
  if(memory.has(key))return {work:memory.get(key)!,status:'仅本次有效'}
  try{
    const db=await studyDatabase()
    const record=await new Promise<Work|undefined>((resolve,reject)=>{
      const req=db.transaction('rounds').objectStore('rounds').get(key)
      req.onsuccess=()=>resolve(req.result)
      req.onerror=()=>reject(req.error)
    })
    return {work:record?validateWork([record])[0]:emptyWork(key),status:record?'已保存':'待作答'}
  }catch{return {work:emptyWork(key),status:'仅本次有效'}}
}
export function saveWork(before:Work,work:Work){
  const save=queue.then(async()=>{
    try{
      const db=await studyDatabase()
      await new Promise<void>((resolve,reject)=>{
        const tx=db.transaction('rounds','readwrite')
        const store=tx.objectStore('rounds')
        const read=store.get(work.key)
        read.onsuccess=()=>{
          if(JSON.stringify(read.result??emptyWork(work.key))!==JSON.stringify(before)){
            tx.abort();return
          }
          store.put(work,work.key)
        }
        tx.oncomplete=()=>resolve()
        tx.onabort=()=>reject(tx.error??new Error('conflict'))
      })
      memory.delete(work.key)
      return '已保存'
    }catch(e){
      memory.set(work.key,work)
      return e instanceof Error && e.message==='conflict'?'其他页面已修改，请复制草稿后刷新':'仅本次有效'
    }
  })
  queue=save.then(()=>{})
  return save
}
