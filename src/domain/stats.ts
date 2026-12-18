import {questions,questionKey,type Attempt} from './practice'
import {attemptKey,summarize,type Marks} from './review'

const groups=[...new Set(questions.map(q=>q.group))]
const byKey=new Map(questions.map(q=>[questionKey(q),q]))
function score(records:Attempt[]){
  const count=records.length
  const correct=records.filter(a=>a.correct).length
  return {count,correct,rate:count?correct/count:null}
}

export function statistics(records:Attempt[],marks:Marks){
  const rows=summarize(records,marks)
  const grouped=new Map<string,Attempt[]>()
  let archived=0
  for(const a of records){
    const q=byKey.get(attemptKey(a))
    if(!q){archived++;continue}
    if(!grouped.has(q.group)) grouped.set(q.group,[])
    grouped.get(q.group)!.push(a)
  }
  const topics=groups.map(group=>{
    const items=rows.filter(r=>r.q.group===group)
    const missed=items.filter(r=>r.latest && !r.latest.correct && !r.mastered)
      .sort((a,b)=>b.latest!.time-a.latest!.time)
    return {group,...score(grouped.get(group)??[]),missed,
      covered:items.filter(r=>r.latest).length,size:items.length}
  })
  const focus=topics.filter(t=>t.missed.length).sort((a,b)=>a.rate!-b.rate!)[0]
  return {...score(records),topics,archived,focus,
    covered:rows.filter(r=>r.latest).length,
    next:rows.find(r=>!r.latest)?.q}
}
