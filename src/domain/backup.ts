import {validateWork,type Work} from './writing'
import {questions,questionKey,advance,type Attempt,type Round,type Question} from './practice'
import {starKey,masteryKey,type Marks} from './review'

export type Entry={key:string,history:Attempt[],draft:string|null,star:boolean,mastered:string|null}
export type Backup={app:'EmbeddedLab',schemaVersion:1,createdAt:number,entries:Entry[],writing?:Work[]}
export const maxBytes=10*1024*1024
const byKey=new Map(questions.map(q=>[questionKey(q),q]))
function check(ok:unknown):asserts ok {
  if(!ok) throw Error('文件内容损坏，或与当前题库不兼容。')
}
function selection(q:Question,s:string){
  check(typeof s==='string' && (q.type==='multi'||s.length<=1))
  check([...new Set(s)].sort().join('')===s && [...s].every(id=>q.options.some(o=>o.id===id)))
}
export function validate(raw:unknown):Backup{
  const data=raw as Backup
  check(data?.app==='EmbeddedLab' && data.schemaVersion===1 && Array.isArray(data.entries))
  check(Number.isSafeInteger(data.createdAt) && data.createdAt>0 && data.createdAt<=8640000000000000)
  const seen=new Set<string>()
  const entries=data.entries.map(e=>{
    const q=byKey.get(e?.key)
    check(q && !seen.has(e.key) && Array.isArray(e.history) && typeof e.star==='boolean')
    seen.add(e.key)
    let lastMiss:string|null=null
    const history=e.history.map((a,i)=>{
      check(Array.isArray(a?.selectedIds) && a.selectedIds.every(id=>typeof id==='string'&&id.length===1))
      const selected=a.selectedIds.join('')
      selection(q,selected)
      check(Number.isSafeInteger(a.time)&&a.time>0&&a.time<=8640000000000000)
      const expected=advance({number:i+1,selected},{type:'submit',time:a.time},q).result
      check(expected && a.id===expected.id && a.questionId===q.id && a.version===q.version && a.correct===expected.correct)
      if(!expected.correct) lastMiss=a.id
      return expected
    })
    if(e.draft!==null) selection(q,e.draft)
    check(e.mastered===null || (lastMiss!==null && e.mastered===lastMiss))
    check(history.length||e.star||e.draft)
    return {key:e.key,history,draft:e.draft,star:e.star,mastered:e.mastered}
  })
  const writing=validateWork(data.writing)
  return {app:'EmbeddedLab',schemaVersion:1,createdAt:data.createdAt,entries,...(writing.length?{writing}:{})}
}

export function snapshot(records:Attempt[],rounds:Map<string,Round>,marks:Marks):Backup{
  const entries:Entry[]=[]
  const grouped=new Map<string,Attempt[]>()
  for(const a of records){
    const key=a.questionId+'@'+a.version
    check(byKey.has(key))
    if(!grouped.has(key)) grouped.set(key,[])
    grouped.get(key)!.push(a)
  }
  for(const q of questions){
    const key=questionKey(q)
    const history=(grouped.get(key)??[]).sort((a,b)=>Number(a.id.split(':')[1])-Number(b.id.split(':')[1]))
    const round=rounds.get(key)
    const star=!!marks[starKey(q)]
    const draft=round && !round.result ? round.selected:null
    if(!history.length && !star && !draft) continue
    const lastMiss=history.filter(a=>!a.correct).at(-1)
    const mastered=lastMiss && marks[masteryKey(q)]===lastMiss.id ? lastMiss.id:null
    entries.push({key,history,draft,star,mastered})
  }
  return validate({app:'EmbeddedLab',schemaVersion:1,createdAt:Date.now(),entries})
}

export function plan(local:Backup,incoming:Backup){
  const additions:Attempt[]=[]
  const rounds=new Map<string,Round>()
  const marks:Marks={}
  const conflicts:string[]=[]
  let duplicates=0, drafts=0
  for(const e of incoming.entries){
    const own=local.entries.find(x=>x.key===e.key)
    const prior=own?.history??[]
    const n=prior.length
    const extra=e.history.slice(n)
    const common=Math.min(n,e.history.length)
    const mismatch=prior.slice(0,common).some((a,i)=>JSON.stringify(a)!==JSON.stringify(e.history[i]))
    const hasDraft=own?.draft!=null && own.draft!==''
    if(mismatch || (hasDraft && (extra.length || (n===e.history.length && e.draft!==null && e.draft!==own.draft)))){
      conflicts.push(e.key)
      continue
    }
    duplicates+=common
    additions.push(...extra)
    const q=byKey.get(e.key)!
    if(e.star && !own?.star) marks[starKey(q)]='1'
    if(e.mastered && e.history.length>=n && e.mastered!==own?.mastered) marks[masteryKey(q)]=e.mastered
    if(e.draft!==null && e.history.length>=n && (extra.length||own?.draft!==e.draft)){
      rounds.set(e.key,{number:e.history.length+1,selected:e.draft})
      if(e.draft) drafts++
    } else if(extra.length){
      const result=extra[extra.length-1]
      rounds.set(e.key,{number:e.history.length,selected:result.selectedIds.join(''),result})
    }
  }
  const writing:Work[]=[]
  for(const item of incoming.writing??[]){
    const own=local.writing?.find(w=>w.key===item.key)
    if(!own)writing.push(item)
    else if(JSON.stringify(own)!==JSON.stringify(item))conflicts.push(item.key)
  }
  return {additions,rounds,marks,duplicates,drafts,conflicts,writing}
}

export const fingerprint=(b:Backup)=>JSON.stringify([b.entries,b.writing??[]])
